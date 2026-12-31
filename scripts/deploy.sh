#!/usr/bin/env bash
# Bezpieczne wdrożenie na serwerze. Uruchamiać w głównym folderze projektu:
#   bash scripts/deploy.sh [gałąź]        (domyślnie: main)
#
# 1. kopia zdjęć i bazy   2. pobranie kodu   3. przywrócenie zdjęć
# 4. budowanie (stara wersja nadal działa)   5. podmiana i test
# 6. powrót do starej wersji, jeśli nowa nie odpowiada
set -euo pipefail

BRANCH="${1:-main}"
FILES_DIR="app/dist/files"
BACKUP_ROOT="${BACKUP_ROOT:-../hikeup-backup}"
API_CHECK="${API_CHECK:-http://localhost:6868/peaks}"
WEB_CHECK="${WEB_CHECK:-http://localhost:3000/}"

if [ -z "${ENV_FILE:-}" ]; then
  if [ -f .env.production ]; then ENV_FILE=.env.production; else ENV_FILE=.env; fi
fi

say() { printf '\n==> %s\n' "$*"; }
die() { printf '\nBŁĄD: %s\n' "$*" >&2; exit 1; }
dc() { docker compose --env-file "$ENV_FILE" "$@"; }

[ -f docker-compose.yml ] || die "uruchom skrypt w głównym folderze projektu"
[ -f "$ENV_FILE" ] || die "brak pliku $ENV_FILE"
[ -n "$(dc ps -q postgres)" ] || die "baza nie działa w tym projekcie Dockera - przerwano, nic nie zmieniono"
CURRENT_BRANCH="$(git branch --show-current)"
[ "$CURRENT_BRANCH" = "$BRANCH" ] || die "serwer jest na gałęzi $CURRENT_BRANCH, a nie $BRANCH - podaj właściwą: deploy.sh $CURRENT_BRANCH"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  git status --short --untracked-files=no
  die "na serwerze są niezapisane zmiany w kodzie (lista powyżej) - przerwano, nic nie zmieniono"
fi

BACKUP="$BACKUP_ROOT/$(date +%Y-%m-%d_%H%M%S)"
say "Kopia zapasowa: $BACKUP"
mkdir -p "$BACKUP/files" "$FILES_DIR"
chmod 700 "$BACKUP_ROOT"
cp -a "$FILES_DIR/." "$BACKUP/files/"
dc exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$BACKUP/baza.dump"
dc exec -T postgres pg_restore -l < "$BACKUP/baza.dump" > /dev/null || die "kopia bazy jest uszkodzona - przerwano, nic nie zmieniono"
git rev-parse HEAD > "$BACKUP/commit.txt"
echo "Zdjęcia: $(find "$BACKUP/files" -type f | wc -l), baza: $(du -h "$BACKUP/baza.dump" | cut -f1)"

say "Pobieranie kodu ($BRANCH)"
git fetch origin "$BRANCH"
# Git usuwa pliki, które przestał śledzić, więc zdjęcia wracają zawsze - także po błędzie.
restore_files() { mkdir -p "$FILES_DIR"; cp -an "$BACKUP/files/." "$FILES_DIR/" || true; }
trap restore_files EXIT
git merge --ff-only FETCH_HEAD
restore_files
missing="$(diff -rq "$BACKUP/files" "$FILES_DIR" | grep -F "Only in $BACKUP/files" || true)"
[ -z "$missing" ] || die "nie udało się przywrócić zdjęć: $missing"

say "Budowanie nowej wersji (stara nadal działa)"
declare -A IMAGE
for service in backend frontend; do
  IMAGE[$service]="$(dc config --images | grep -E -- "-$service\$" | head -n 1)"
  current="$(dc ps -q "$service")"
  if [ -n "$current" ]; then
    docker tag "$(docker inspect -f '{{.Image}}' "$current")" "${IMAGE[$service]}:rollback"
  fi
done
dc build backend frontend || die "budowanie nie powiodło się - strona nadal działa na starej wersji"

responds() {
  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "$API_CHECK" && curl -fsS -o /dev/null "$WEB_CHECK"; then return 0; fi
    sleep 2
  done 2> /dev/null
  return 1
}

say "Podmiana kontenerów (baza bez zmian)"
if dc up -d --no-deps backend frontend && responds; then
  say "Gotowe. Nowa wersja działa. Kopia: $BACKUP"
  exit 0
fi

dc logs --tail 30 backend || true
say "Nowa wersja nie odpowiada - wracam do poprzedniej"
for service in backend frontend; do
  docker tag "${IMAGE[$service]}:rollback" "${IMAGE[$service]}:latest"
done
dc up -d --no-deps --no-build --force-recreate backend frontend
if responds; then die "wdrożenie cofnięte, działa poprzednia wersja (kod w folderze jest już nowy)"; fi
die "poprzednia wersja też nie odpowiada - sprawdź: docker compose --env-file $ENV_FILE logs"
