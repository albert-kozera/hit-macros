# Changelog

Wszystkie istotne zmiany w projekcie. Format wg [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/),
wersje wg [Semantic Versioning](https://semver.org/lang/pl/):

- **MAJOR** — zmiana architektury, modelu danych lub sposobu wdrożenia,
- **MINOR** — nowa funkcja,
- **PATCH** — poprawka błędu.

## [Unreleased]

### Changed (breaking, backend 3.2.0)
- Accounts are single-person by default. Registration creates one person in its own household.
- Identities are UUIDs: `users.id`, `persons.id`. A person (not a name) owns measurements (`measurements.person_id`).
- Measurement API takes `personId` instead of `person`; responses include `personName`.
- Couples form by linking: invite code (person moves with its data) or claim of a start person
  (`GET /api/households/claimable`, `POST /api/households/claim`). Start data (Oliwia, Albert) stays unclaimed until an account takes it.
- `/api/auth/me` returns `personId` and the household's `persons`.
- Migration V4: persons table, UUID users, measurements re-pointed to persons.

### Added
- Frontend `frontend/` (Duommy): React 19 + Vite 8 + TypeScript. Login, registration, measurements (form, table, weight/waist charts), couple screen.
- Frontend built and served in containers (`node:22-alpine` build, `nginx:1.27-alpine` serving). Local dev: `docker compose --profile dev up`.
- Auth rate limit on `/api/auth/` (10 requests/min per IP).

### Previous unreleased notes (Polish)

### Dodane
- **Frontend `frontend/` (Duommy)**: React 19 + Vite 8 + TypeScript, nowy jasny UI.
  Logowanie, rejestracja, pomiary (formularz, tabela, wykresy wagi i talii SVG), ekran pary
  (kod zaproszenia, dołączanie). Plan dnia to na razie placeholder: czeka na endpointy planu w backendzie.
- Budowanie i uruchamianie frontendu wyłącznie w kontenerach (`node:22-alpine`, `nginx:1.27-alpine`).
  Lokalnie: `docker compose --profile dev up` (dev-server na http://127.0.0.1:5173).
- **Konta**: rejestracja (otwarta), logowanie (JWT, 30 dni), `GET /api/auth/me`. Hasła BCrypt.
- **Pary**: każde konto ma gospodarstwo. Kod zaproszenia (`POST /api/households/invites`, 7 dni,
  jednorazowy) i dołączenie (`POST /api/households/join`) łączą konta we wspólne dane.
  Para ma max 2 osoby; konto dołączające nie może mieć własnych pomiarów ani innych członków.
- **Panel admina (API)**: `GET /api/admin/users`, tylko rola ADMIN (pierwsze konto).
- Pomiary są zawężone do gospodarstwa zalogowanego konta; wymagają tokenu.
- Migracja V3: tabele `users`, `households`, `household_invites`; istniejące pomiary przypisane do pary pierwszej.
- Kopie zapasowe bazy na serwerze: codziennie 03:15 `pg_dump`, 5 najnowszych (`/backup/DB`).
- Backend `backend/` (Spring Boot 3.5, Java 21, Flyway, PostgreSQL): API pomiarów tygodniowych
  `GET/POST /api/measurements`, `PUT/DELETE /api/measurements/{id}`. Bez logowania na tym etapie.
- Pomiary w PostgreSQL: migracja `V1` tworzy tabelę, `V2` importuje 30 wierszy z `measurements.json`.
- Walidacja wejścia (osoba, tydzień >= 1, zakresy i jedno miejsce po przecinku) i konflikt
  `409` przy zdublowanym tygodniu. Testy na prawdziwym PostgreSQL 16 (embedded, bez Dockera).

### Planowane (refaktor)
- Baza PostgreSQL zamiast `data.js` / `measurements.json` jako źródła prawdy.
- Backend w Javie (Spring Boot 3, Flyway, JWT).
- Konta użytkowników: rejestracja (otwarta), logowanie, łączenie dwóch kont (wspólne dane), panel administratora.
- Frontend w React + Vite + TypeScript, build statyczny serwowany przez Nginx na Mikrusie.
- Przyszła aplikacja mobilna (Capacitor) — poza zakresem obecnego etapu.

## [2.0.0] - 2026-11-29

Stan wyjściowy przed refaktorem (commit `43ea150`). Pierwsza wersja opisana w changelogu.

### Funkcje
- **Plan dnia**: 13 dni z listą w sidebarze i ikonami statusu (✅ / ⚠️ / ❌ / ❓); tabela posiłków z podziałem na Oliwię i Alberta; makro na składnik, suma kcal, rozkład % B/T/W i białko g/kg masy ciała.
- **Lista zakupów** pod planem dnia: sumowanie gramatur, 5 kategorii, mnożnik ×1/×2/×3/×4/×7, odhaczanie pozycji (zapamiętywane per dzień i produkt), czyszczenie odhaczeń dla bieżącego dnia.
- **Nawigacja**: sidebar (na telefonie jako szuflada), zakładki Posiłki / Cele / AI / Kalkulator / Spalanie kalorii, pamięć ostatniego dnia i zakładki.
- **Wyszukiwarka** posiłków i produktów z podświetleniem znalezionego wiersza.
- **Narzędzia AI**: kopiowanie promptów „audit" i „balance" do zewnętrznego modelu.
- **Motyw** jasny / ciemny, z zapamiętaniem wyboru.
- **Cele i pomiary** (zakładka Cele): tabela pomiarów tygodniowych (waga, talia, brzuch, udo, klatka, biceps L/P), wykresy SVG, podsumowanie wagi (tempo, ETA do celu), edycja komórek i dodawanie/usuwanie tygodnia (wymaga tokenu GitHub).
- **Aktualne makro**: karty z celami kalorycznymi (1800 / 2800 kcal) — wartości statyczne.
- **Kalkulator wydajności**: surowe → gotowe, % straty, udział w porcji. Bez zapisu.
- **Spalanie kalorii**: mini-gra `5groszy.html` w ramce.

### Znane problemy
- Edycja pomiarów z poziomu UI jest niedostępna: w `index.html` brakuje elementów tokenu GitHub (`#meas-connect-btn`, `#meas-token-row`, `#meas-token-input`, `#meas-hint`, przycisk „↻ Odśwież").
- Produkt z kategorią spoza pięciu (np. „Inne") przerywa renderowanie listy zakupów. Obecnie nie występuje.
- Dni 4, 8 i 13 mają posiłki, ale oznaczone są ⚠️ zamiast ✅.
- Procenty makro dają NaN przy zerowej sumie kcal i nie zawsze sumują się do 100.
- Nazwy posiłków w wyszukiwarce wstrzykiwane do `onclick` (apostrof je łamie).
- Prompt „balance" odwołuje się do nieistniejącego pliku `dieta.html`.
