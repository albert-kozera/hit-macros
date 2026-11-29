# Duommy

A diet and body-measurements app for couples. Each person has an account; two accounts form a
**duo** and then share the meal plan, the shopping list and the measurements.

Live: https://duommy.mikrus.dev/

## Features

- **Meals**: 13 plan days with names and status. Per day: meals per person, ingredient amounts,
  kcal and macros (protein, fat, carbs), macro percentages and protein per kg of body weight.
  Shopping list for the day with a multiplier (x1, x2, x3, x4, x7) and ticks.
- **Measurements**: weekly weight and circumferences per person, editable inline, with a person
  filter and charts (weight and waist) that show the selected person's progress.
- **Calculator**: cooking yield (raw to cooked weight) and each person's share of the portion.
- **Account and couple**: invite code to link two accounts, claim the start data, pick your colour,
  choose which side your column is on, and pick a theme (light, dark, sepia, ocean).
- **Languages**: Polish and English, switched in the top bar.

## Architecture

| Part | Technology | Location |
|------|------------|----------|
| Frontend | React 19, Vite 8, TypeScript, react-router 7 | `frontend/` |
| Backend | Spring Boot 3.5, Java 21, Spring Security (JWT), Flyway | `backend/` |
| Database | PostgreSQL 16 | container `db` |
| Web server | Nginx (serves the React build, proxies `/api/`) | container `web` |
| Browser tests | Selenium 4 + pytest, run in containers | `e2e/` |

Production runs on a Mikrus VPS as three containers (`web`, `api`, `db`), see
`docs/SESSION_HANDOFF.md` for the deploy steps.

Backend packages: `account` (accounts, persons, households, invites, login throttling, settings),
`measurement`, `plan` (meal plan and shopping list, read-only), `web` (error format).

## Data model in short

- A **person** is the body being measured. Everything is keyed by UUID; names are labels only.
- An **account** is a login that points to one person.
- A **household** holds one or two persons. A new account starts as a single-person household.
  Linking two accounts (invite code) moves one person into the other household.
- Plan days, meals and shopping extras belong to a household. The product catalogue is shared.

Database changes are Flyway migrations in `backend/src/main/resources/db/migration/`. Applied
migrations are never edited.

## Run locally (containers only)

Nothing is installed on the host for the frontend: Node runs in a container.

```
cp .env.example .env            # set DB_PASSWORD and APP_JWT_SECRET (32+ characters)
cd backend && mvn -B -q -DskipTests package && cd ..   # backend jar (needs JDK 21 on the host)
docker compose --profile dev up -d db api web-dev
```

- App (dev server with hot reload): http://127.0.0.1:5173
- API: http://127.0.0.1:8080

## Tests

```
cd backend && mvn -B -q test                       # 23 backend tests, embedded PostgreSQL 16
docker compose --profile dev --profile e2e down -v # fresh database for the browser tests
docker compose --profile dev up -d db api web-dev
docker compose --profile dev --profile e2e run --rm e2e sh -c \
  'pip install -q -r requirements.txt && pytest -q test_app.py test_features.py'
```

The browser tests need a fresh database because the start data can be claimed only twice.
Do not run them against production: they create accounts.

## Deploy

1. Push to `main`. Tag a backend release with `backend-vX.Y.Z` and push the tag: a GitHub Action
   builds the jar and publishes it as a release.
2. On the server, pull the repo, download the jar into `backend/target/` and run
   `docker compose up -d --build api web`.

Details, server layout and the list of open tasks: `docs/SESSION_HANDOFF.md`.
Project rules for contributors and agents: `CLAUDE.md`. Version history: `CHANGELOG.md`.

## Repository layout

| Path | Contents |
|------|----------|
| `frontend/` | React app (`src/pages`, `src/components`, `src/i18n`) |
| `backend/` | Spring Boot application and migrations |
| `e2e/` | Selenium tests |
| `docs/` | Session handoff |
| `data.js`, `script.js`, `index.html`, `style.css` | Legacy single-page app from before the rewrite, kept for reference |
| `products.csv`, `categories.csv`, `meals.csv` | Plain copies of the original meal data |
| `measurements.json`, `measurements.xlsx` | Original measurement data (imported into the database) |
| `5groszy.html`, `mightguy.jpg` | Original mini-game, no longer used by the app |
