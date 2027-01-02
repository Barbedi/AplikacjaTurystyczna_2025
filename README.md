# HikeUp

Aplikacja do planowania wycieczek w góry: strona internetowa i aplikacja na
telefon ze wspólnym kontem i danymi.

[Dokumentacja projektowa](https://drive.google.com/file/d/1w6lGILBceVhF2-pBnC3qradM2XWm2F_Z/view?usp=sharing)

[Demo](http://158.180.33.62:3000/)

[Dokumentacja API](http://158.180.33.62:6868/api-docs/)

## Funkcjonalności

- **Planer tras:** trasa po szlakach przez punkty wskazane na mapie, z długością,
  czasem, profilem wysokości i oceną trudności.
- **Trasy:** własne, ulubione i proponowane, z opiniami. Trasę zgłoszoną do
  publikacji zatwierdza administrator.
- **Szczyty:** zdobyte szczyty, korony gór i statystyki.
- **Nagrywanie trasy GPS:** tylko w aplikacji mobilnej, także w tle.
- **Społeczność:** wątki z trasą lub bez, komentarze, odpowiedzi i polubienia.
- **Grupy:** dołącza się kodem. Grupa ma wspólną trasę, rozmowę i plan działania.
- **Powiadomienia:** lista pod dzwonkiem w aplikacji i na stronie, bez push.
- **Pogoda** na panelu głównym.

## Technologie

| Część | Technologie |
| --- | --- |
| Strona (`frontend`) | React 19, TypeScript, Vite, Tailwind CSS 4, Leaflet |
| Aplikacja mobilna (`mobile`) | React Native, Expo SDK 58, NativeWind, MapLibre |
| Serwer (`backend`) | Node.js, Express 5, TypeScript, Zod |
| Baza danych | PostgreSQL 15 z PostGIS |
| Usługi zewnętrzne | MapTiler (mapy i wysokości), OpenWeather (pogoda) |

Trasy wyznacza sam serwer na podstawie szlaków z `backend/data/exportMain.geojson`.

## Uruchomienie

Potrzebny jest Docker. W głównym folderze utwórz plik `.env`:

```bash
# Strona
VITE_CLIENT_API_URL=http://localhost:6868
# Klucz do pogody: https://openweathermap.org/api
VITE_OPENWEATHER_API_KEY=
VITE_WEATHER_CITY=Zakopane

# Baza danych
DB_HOST=postgres
DB_PORT=5432
DB_USER=hikeup
DB_NAME=hikeup
# Wymyśl hasło
DB_PASS=

# Serwer
# Dwa różne, długie i losowe teksty
SECRET_TOKEN=
REFRESH_SECRET_TOKEN=
# Klucz MapTiler: https://cloud.maptiler.com/account/keys/
API_KEY=
```

Wersja deweloperska, która sama odświeża się po zmianach w kodzie:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

| Adres | Co tam jest |
| --- | --- |
| http://localhost:3000 | strona |
| http://localhost:6868 | serwer |
| http://localhost:6868/api-docs | dokumentacja API |

Wersja produkcyjna, z ustawieniami w pliku `.env.production`:

```bash
docker compose --env-file .env.production up -d --build
```

### Baza danych

Backend przy starcie sam tworzy i aktualizuje bazę. Zmiany w bazie dodawaj jako
kolejny plik w `backend/migrations` (np. `007_opis.sql`); wykonanych już plików
nie zmieniaj.

Dane startowe (szczyty, schroniska, publiczne trasy) dla nowej, pustej bazy:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec backend npm run db:seed
```

### Testy

Testy serwera działają na osobnej, tymczasowej bazie:

```bash
docker compose -f docker-compose.test.yml run --build --rm tests
docker compose -f docker-compose.test.yml down -v
```

Kod strony i aplikacji mobilnej (po `npm ci` w obu folderach):

```bash
(cd frontend && npm run lint && npm run build)
(cd mobile && npm run typecheck)
```

### Wdrożenie

Po wypchnięciu zmian na `main` GitHub uruchamia testy serwera i sprawdza stronę.
Gdy wszystko przejdzie, wdraża nową wersję na serwer (`scripts/deploy.sh`).

## Aplikacja mobilna

Sama nie potrzebuje Dockera. Serwer może działać na innym komputerze w tej samej
sieci Wi-Fi.

Wymagania: Node 22.13+ (lub 24.3+) oraz

- iOS: Mac, Xcode 16.1+ i CocoaPods,
- Android: Android Studio z Android SDK.

```bash
cd mobile
cp .env.example .env   # uzupełnij adres backendu i klucze
npm ci
npx expo run:ios       # na podłączonym iPhonie: npx expo run:ios --device
npx expo run:android   # emulator albo telefon podłączony kablem
```

Adres backendu sprawdzisz przez `curl http://<IP>:6868`: powinno odpowiedzieć
„Witaj na HikeUP”. Po zmianie `.env` uruchom `npx expo start --clear`.
Po zmianie `app.json` lub pakietów: `npx expo prebuild --clean`, a potem znów
`npx expo run:ios` lub `npx expo run:android`.

W Expo Go aplikacja też się uruchomi, ale bez map, a nagrywanie w tle może nie działać.

## Widoki aplikacji

Zrzuty pokazują wcześniejszy wygląd aplikacji mobilnej oraz aktualny wyglad aplikacji webowej .

_Panel główny_
![Panel główny](./images/panel.png)

_Planer trasy_
![Planer trasy](./images/mapa_Planer.png)

_Aplikacja mobilna_
![Strona główna aplikacji mobilnej](./images/stronaglownaM.png)
