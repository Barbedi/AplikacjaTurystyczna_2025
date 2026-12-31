#!/usr/bin/env bash
# Bezpieczne wdrożenie na serwerze. Uruchamiać w głównym folderze projektu:
#   bash scripts/deploy.sh [gałąź]        (domyślnie: main)
# Zwykle uruchamia go GitHub Actions (.github/workflows/deploy.yml).
#
# FRONTEND_DIST=folder - gotowy build frontendu; bez niego buduje go serwer.
# ENV_FILE=plik        - domyślnie .env
#
# Ręczne zmiany w kodzie na serwerze trafiają do kopii (reczne-zmiany.patch)
# i ustępują miejsca kodowi z gita. Gdy pobranie kodu się nie uda, wracają.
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

ENV_FILE="${ENV_FILE:-.env}"
FRONTEND_DIST="${FRONTEND_DIST:-}"
MIN_FREE_KB=$((2 * 1024 * 1024))

say() { printf '\n==> %s\n' "$*"; }
die() { printf '\nBŁĄD: %s\n' "$*" >&2; exit 1; }
dc() { docker compose --env-file "$ENV_FILE" "$@"; }

[ -f docker-compose.yml ] || die "uruchom skrypt w głównym folderze projektu"
[ -f "$ENV_FILE" ] || die "brak pliku $ENV_FILE"
[ -z "$FRONTEND_DIST" ] || [ -f "$FRONTEND_DIST/index.html" ] || die "brak index.html w $FRONTEND_DIST"
[ "$(df -Pk . | awk 'NR==2 {print $4}')" -gt "$MIN_FREE_KB" ] || die "mniej niż 2 GB wolnego miejsca - przerwano, nic nie zmieniono"
[ -n "$(dc ps -q postgres)" ] || die "baza nie działa w tym projekcie Dockera - przerwano, nic nie zmieniono"
CURRENT_BRANCH="$(git branch --show-current)"
[ "$CURRENT_BRANCH" = "$BRANCH" ] || die "serwer jest na gałęzi $CURRENT_BRANCH, a nie $BRANCH - podaj właściwą: deploy.sh $CURRENT_BRANCH"
# Zdjęcia i build frontendu to nie kod: zdjęcia mają kopię, a build powstaje od nowa.
GENERATED=("$FILES_DIR" frontend/dist)
CODE=(. ":!$FILES_DIR" ":!frontend/dist")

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
MANUAL_PATCH=""
restore_all() {
  restore_files
  [ -n "$MANUAL_PATCH" ] || return 0
  if git apply --binary "$MANUAL_PATCH"; then
    echo "Ręczne zmiany wróciły na miejsce. Strona działa bez zmian."
  else
    echo "UWAGA: ręczne zmiany są tylko w pliku $MANUAL_PATCH" >&2
  fi
}
trap restore_all EXIT

git reset -q
if ! git diff --quiet -- "${CODE[@]}"; then
  say "Ręczne zmiany w kodzie - zapisuję w $BACKUP/reczne-zmiany.patch"
  # Tylko nazwy plików: log wdrożenia jest publiczny.
  git diff --name-only -- "${CODE[@]}"
  patch="$(cd "$BACKUP" && pwd)/reczne-zmiany.patch"
  git diff --binary --full-index --no-color --no-ext-diff -- "${CODE[@]}" > "$patch"
  git apply --check --reverse --binary "$patch" || die "nie udało się zapisać ręcznych zmian - przerwano, nic nie zmieniono"
  MANUAL_PATCH="$patch"
  git diff --name-only -z -- "${CODE[@]}" | xargs -0 git checkout -q --
fi
for path in "${GENERATED[@]}"; do git checkout -q -- "$path" 2> /dev/null || true; done
git merge --ff-only FETCH_HEAD || die "nie udało się wgrać nowego kodu (powód powyżej)"
MANUAL_PATCH=""
restore_files
missing="$(diff -rq "$BACKUP/files" "$FILES_DIR" | grep -F "Only in $BACKUP/files" || true)"
[ -z "$missing" ] || die "nie udało się przywrócić zdjęć: $missing"

say "Budowanie nowej wersji (stara nadal działa)"
declare -A IMAGE
for service in backend frontend; do
  IMAGE[$service]="$(dc config --images | grep -E -- "-$service\$" | head -n 1)"
  [ -n "${IMAGE[$service]}" ] || die "nie znaleziono nazwy obrazu dla $service - strona działa bez zmian"
  current="$(dc ps -q "$service")"
  if [ -n "$current" ]; then
    docker tag "$(docker inspect -f '{{.Image}}' "$current")" "${IMAGE[$service]}:rollback"
  fi
done
build_frontend() {
  if [ -z "$FRONTEND_DIST" ]; then dc build frontend; return; fi
  local context
  context="$(mktemp -d)" &&
    cp -r "$FRONTEND_DIST" "$context/site" &&
    cp frontend/nginx.conf "$context/nginx.conf" &&
    printf '%s\n' 'FROM nginx:alpine' \
      'COPY site /usr/share/nginx/html' \
      'COPY nginx.conf /etc/nginx/conf.d/default.conf' > "$context/Dockerfile" &&
    docker build -t "${IMAGE[frontend]}" "$context"
}
{ dc build backend && build_frontend; } || die "budowanie nie powiodło się - strona nadal działa na starej wersji"

responds() {
  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "$API_CHECK" && curl -fsS -o /dev/null "$WEB_CHECK"; then return 0; fi
    sleep 2
  done 2> /dev/null
  return 1
}

say "Podmiana kontenerów (baza bez zmian)"
if dc up -d --no-deps --no-build backend frontend && responds; then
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
