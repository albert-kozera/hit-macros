# Changelog

All notable changes to the project. Format per [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/),
versions per [Semantic Versioning](https://semver.org/lang/pl/):

- **MAJOR** — change of architecture, data model or deployment method,
- **MINOR** — new feature,
- **PATCH** — bug fix.

## [Unreleased]

### Changed (breaking, backend 3.2.0)
- Accounts are single-person by default. Registration creates one person in its own household.
- Identities are UUIDs: `users.id`, `persons.id`. A person (not a name) owns measurements (`measurements.person_id`).
- Measurement API takes `personId` instead of `person`; responses include `personName`.
- Couples form by linking: invite code (person moves with its data) or claim of a start person
  (`GET /api/households/claimable`, `POST /api/households/claim`). Start data (Oliwia, Albert) stays unclaimed until an account takes it.
- `/api/auth/me` returns `personId` and the household's `persons`.
- Migration V4: persons table, UUID users, measurements re-pointed to persons.

### Changed
- Meals screen (was "Plan dnia"): header with day name and previous/next arrows, list of all days in a dialog, meal cards with the person colour as a light tint, readable ingredient list and macro pills.
- Measurements: the person filter is mandatory (no "All"), the Person column is gone, and the two charts
  (weight, waist) are stacked for the selected person with their own scales.

### Fixed
- Login protection now counts failed attempts per account (5 failures lock that e-mail for 15 minutes,
  success clears the counter). The previous per-IP limit in Nginx was shared by all visitors, because the
  platform front proxy hides real client addresses, and it caused 503 errors on theme switching.

### Added
- **Account settings** (backend 3.4.0, migration V6): each person's colour (6 colours), column side
  (own column left or right), theme (light, dark, sepia, ocean). `PATCH /api/auth/settings`.
- **Calculator** (old feature): raw and cooked grams, yield, weight loss or gain, each person's share.
- **Measurements**: inline add and edit in the table, person filter, form section removed, chart y-axis in whole units.
- **Plan**: no flicker when switching day (previous day stays until the new data arrives); readable meal table.
- Duommy logo opens the plan; the Plan tab is removed from the menu.
- **Diet plan** (backend 3.3.0): product catalog, 13 plan days with status, meals per person, daily macros,
  percentages and protein per kg, shopping list with multiplier and day extras. Migration V5 imports the old data.
  Endpoints: `GET /api/plan/days`, `GET /api/plan/days/{day}`, `GET /api/plan/days/{day}/shopping?multiplier=`.
- **Plan screen** in the frontend: day strip with status icons, meal table, daily totals, shopping list with
  multiplier and ticks (kept per day and product).
- **Selenium end-to-end tests** (`e2e/`): run in containers (`selenium/standalone-chrome` + Python), 5 scenarios.
- Fixed: decimal input lost the dot while typing (`77.5` became `775`).
- Frontend `frontend/` (Duommy): React 19 + Vite 8 + TypeScript. Login, registration, measurements (form, table, weight/waist charts), couple screen.
- Frontend built and served in containers (`node:22-alpine` build, `nginx:1.27-alpine` serving). Local dev: `docker compose --profile dev up`.
- Auth rate limit on `/api/auth/` (10 requests/min per IP).

### Previous unreleased notes (originally in Polish)

### Added
- **Frontend `frontend/` (Duommy)**: React 19 + Vite 8 + TypeScript, new light UI.
  Login, registration, measurements (form, table, weight and waist SVG charts), couple screen
  (invite code, joining). The day plan is a placeholder for now: it waits for the plan endpoints in the backend.
- Building and running the frontend only in containers (`node:22-alpine`, `nginx:1.27-alpine`).
  Locally: `docker compose --profile dev up` (dev server at http://127.0.0.1:5173).
- **Accounts**: registration (open), login (JWT, 30 days), `GET /api/auth/me`. BCrypt passwords.
- **Couples**: every account has a household. Invite code (`POST /api/households/invites`, 7 days,
  one-time) and joining (`POST /api/households/join`) link accounts into shared data.
  A couple has max 2 people; a joining account cannot have its own measurements or other members.
- **Admin panel (API)**: `GET /api/admin/users`, ADMIN role only (the first account).
- Measurements are scoped to the logged-in account's household; they require a token.
- Migration V3: tables `users`, `households`, `household_invites`; existing measurements assigned to the first couple.
- Database backups on the server: daily at 03:15 `pg_dump`, 5 most recent (`/backup/DB`).
- Backend `backend/` (Spring Boot 3.5, Java 21, Flyway, PostgreSQL): weekly measurements API
  `GET/POST /api/measurements`, `PUT/DELETE /api/measurements/{id}`. No login at this stage.
- Measurements in PostgreSQL: migration `V1` creates the table, `V2` imports 30 rows from `measurements.json`.
- Input validation (person, week >= 1, ranges and one decimal place) and conflict
  `409` on a duplicated week. Tests on a real PostgreSQL 16 (embedded, no Docker).

### Planned (refactor)
- PostgreSQL database instead of `data.js` / `measurements.json` as the source of truth.
- Backend in Java (Spring Boot 3, Flyway, JWT).
- User accounts: registration (open), login, linking two accounts (shared data), admin panel.
- Frontend in React + Vite + TypeScript, static build served by Nginx on Mikrus.
- Future mobile app (Capacitor) — out of scope for the current stage.

## [2.0.0] - 2026-11-29

Starting state before the refactor (commit `43ea150`). First version described in the changelog.

### Features
- **Day plan**: 13 days with a list in the sidebar and status icons (✅ / ⚠️ / ❌ / ❓); meal table split between Oliwia and Albert; macros per ingredient, kcal total, B/T/W % split and protein g/kg of body mass.
- **Shopping list** under the day plan: summing amounts, 5 categories, multiplier ×1/×2/×3/×4/×7, checking off items (remembered per day and product), clearing the checks for the current day.
- **Navigation**: sidebar (as a drawer on phones), tabs Posiłki / Cele / AI / Kalkulator / Spalanie kalorii, remembers the last day and tab.
- **Search** for meals and products, with the found row highlighted.
- **AI tools**: copying the „audit" and „balance" prompts for an external model.
- **Theme** light / dark, with the choice remembered.
- **Goals and measurements** (Cele tab): weekly measurements table (weight, waist, belly, thigh, chest, biceps L/P), SVG charts, weight summary (pace, ETA to goal), cell editing and adding/removing a week (requires a GitHub token).
- **Current macros**: cards with calorie goals (1800 / 2800 kcal) — static values.
- **Yield calculator** (Kalkulator tab): raw → cooked, % loss, share of a portion. No saving.
- **Calorie burn**: mini-game `5groszy.html` in a frame.

### Known issues
- Editing measurements from the UI is unavailable: the GitHub token elements are missing from `index.html` (`#meas-connect-btn`, `#meas-token-row`, `#meas-token-input`, `#meas-hint`, the „↻ Odśwież" button).
- A product with a category outside the five (e.g. „Inne") breaks rendering of the shopping list. Currently does not occur.
- Days 4, 8 and 13 have meals but are marked ⚠️ instead of ✅.
- Macro percentages give NaN when the kcal total is zero, and do not always add up to 100.
- Meal names in search are injected into `onclick` (an apostrophe breaks them).
- The „balance" prompt refers to a non-existent file `dieta.html`.
