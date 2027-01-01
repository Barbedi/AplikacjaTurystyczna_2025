# HikeUp
_APLIKACJA TURYSTYCZNA DO PLANOWANIA PODRÓŻY W GÓRACH WEDŁUG RÓŻNYCH POZIOMÓW TRUDNOŚCI_


[Dokumentacja projektowa](https://drive.google.com/file/d/1w6lGILBceVhF2-pBnC3qradM2XWm2F_Z/view?usp=sharing)

[Demo](http://158.180.33.62:3000/)

[Dokumentacja API](http://158.180.33.62:6868/api-docs/)

## Funkcjonalności
- Zarządzanie użytkownikami
- Przeglądanie i wyszukiwanie tras
- Tworzenie i zarządzanie trasami
- Mapy i lokalizacja
- Szczyty górskie
- Funkcje społecznościowe
- Statystyki i historia

## Technologie
### Frontend (Web)
- React.js – budowa interfejsu użytkownika
- TypeScript – statyczne typowanie i bezpieczeństwo kodu
- Tailwind CSS – stylowanie interfejsu (utility-first)
### Aplikacja mobilna
- React Native – aplikacja mobilna Android/iOS
- Expo – środowisko i narzędzia developerskie
- NativeWind – stylowanie mobilne (Tailwind dla React Native)
### Backend
- Node.js – środowisko serwerowe
- Express.js – REST API i logika biznesowa
### Baza danych
- PostgreSQL – relacyjna baza danych
- PostGIS – obsługa danych geoprzestrzennych

### Integracje zewnętrzne
- API mapowe
- API pogodowe
- API wysokościowe

## Docker

Development with hot reload:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

Production:

```bash
docker compose --env-file .env.production up -d --build
```

### Baza danych

Backend przy starcie sam tworzy i aktualizuje bazę. Zmiany w bazie dodawaj jako
kolejny plik w `backend/migrations` (np. `003_opis.sql`); wykonanych już plików
nie zmieniaj.

Dane startowe (szczyty, schroniska, publiczne trasy) dla nowej, pustej bazy:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec backend npm run db:seed
```

### Testy

Działają na osobnej, tymczasowej bazie. GitHub uruchamia je przed każdym wdrożeniem.

```bash
docker compose -f docker-compose.test.yml run --build --rm tests
docker compose -f docker-compose.test.yml down -v
```

## Aplikacja mobilna

Nie potrzebuje Dockera. Na komputerze z aplikacją (np. na Macu) wystarczy Node,
a backend może działać na innym komputerze w tej samej sieci Wi-Fi.

Wymagania na Macu: Xcode 16.1+, Node 22.13+ (lub 24.3+) i CocoaPods.

```bash
cd mobile
cp .env.example .env   # uzupełnij adres backendu i klucze
npm ci
npx expo run:ios       # na podłączonym iPhonie: npx expo run:ios --device
```

Adres backendu sprawdzisz przez `curl http://<IP>:6868` - powinno odpowiedzieć
„Witaj na HikeUP”. Po zmianie `.env` uruchom `npx expo start --clear`.
Po zmianie `app.json` lub pakietów: `npx expo prebuild --clean`, a potem `npx expo run:ios`.

W Expo Go aplikacja też się uruchomi, ale bez map, a nagrywanie w tle może nie działać.

## Widoki apliakcji
_Panel glówny_
![Panel_glówny](./images/panel.png)
_Mapa planer_
![Mapa_planer](./images/mapa_Planer.png)
![Strona_główna_aplikacji_mobilnej](./images/stronaglownaM.png)
