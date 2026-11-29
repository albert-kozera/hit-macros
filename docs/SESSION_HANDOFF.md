# Session handoff: Duommy (hit-macros)

Snapshot of the project state, so work can continue in a new session. Keep this file up to date.
Last updated: 2026-11-29 (after the demo accounts were created and the meals screen was redesigned).

## 1. What the app is

Duommy: a diet and measurements app for couples. Each account is one person; two accounts form a
"duo" (one household with two persons) and then share the plan, the shopping list and the measurements.

Users of the production app: Albert (ADMIN, first account) and Oliwia (linked to the same duo).

## 2. Production (deployed)

- Public address: https://duommy.mikrus.dev/ (Mikrus server `wiktor254`, Ubuntu 24.04, 1 GB RAM). Old address hitmacros.mikrus.dev still answers but is not used.
- Containers in `/opt/hitmacros` (git clone of `albert-kozera/hit-macros`, branch `main`):
  - `hitmacros-web-1`: Nginx serving the React build (host port 127.0.0.1:8081).
  - `hitmacros-api-1`: Spring Boot backend, backend version **3.4.1** (host port 127.0.0.1:8080).
  - `hitmacros-db-1`: PostgreSQL 16 (no host port).
- Host Nginx (`/etc/nginx/sites-available/default`) proxies everything to port 8081.
- Schema version: Flyway **V6**. Data: 30 measurements (start data, household 1), 528 meal rows,
  13 plan days, plus the duo of Albert and Oliwia and the demo duo (see section 6).
- Secrets: `/opt/hitmacros/.env` (`DB_PASSWORD`, `APP_JWT_SECRET`), chmod 600. Never copy into the repo.
- Backups: `/usr/local/sbin/hitmacros-backup.sh`, cron `/etc/cron.d/hitmacros-backup` (03:15 daily,
  keeps 5 in `/backup/DB`). Manual run: `/usr/local/sbin/hitmacros-backup.sh`.
- System PostgreSQL 16 on the host is **stopped and disabled** on purpose (data kept in
  `/var/lib/postgresql/16/main`). Do not start it: the app uses the container.
- Server logbook: `/root/MCP_documentation.md` (English, describes start/stop/update commands).

### Deploy procedure (backend)
1. Commit and push to `main`; tag `backend-vX.Y.Z` and push the tag.
2. GitHub Action `backend-release` builds the jar and publishes it as a Release (about 3 min).
3. On the server:
   ```
   cd /opt/hitmacros && git pull -q origin main
   rm -f backend/target/*.jar
   curl -fsSL -o backend/target/hit-macros-backend-X.Y.Z.jar \
     https://github.com/albert-kozera/hit-macros/releases/download/backend-vX.Y.Z/hit-macros-backend.jar
   (nohup docker compose up -d --build api web > /root/deploy.log 2>&1 &)
   ```
   The build takes several minutes on the server. Poll with `pgrep -f 'docker compose up'`.
4. Flyway runs on start. Check with `docker logs hitmacros-api-1 | grep -E 'now at version|Started'`.

### Frontend-only deploy
`cd /opt/hitmacros && git pull -q origin main && docker compose up -d --build web`

## 3. Repo layout

- `backend/`: Spring Boot 3.5, Java 21, Flyway, PostgreSQL. Packages:
  - `account`: users, persons, households, invites, login throttle, settings (`AccountController`).
  - `measurement`: weekly measurements API, scoped to a household via persons.
  - `plan`: diet plan (days, meals, macros, shopping list), read-only API.
  - `web`: `ApiException` and the error handler (`{code, message}` responses).
- `backend/src/main/resources/db/migration/`: V1..V6. **Applied migrations are immutable** (Flyway
  checksums): never edit V1..V6, add V7+ instead. Their comments stay in Polish on purpose.
- `frontend/`: React 19, Vite 8, TypeScript, react-router 7. Pages: `PlanPage` (meals), `MeasurementsPage`,
  `CalculatorPage`, `CouplePage` (account, duo and settings), `LoginPage`, `RegisterPage`.
  - `i18n/messages.ts`: all UI text, Polish and English, keys by area (`plan.`, `meas.`, `calc.`,
    `settings.`, `couple.`, `error.<CODE>`). Add keys in both languages.
  - `palette.ts`: person colours. `order.ts`: column order (own column left or right).
  - `nginx.conf`: the web container's Nginx (no rate limit at IP level, see section 7).
- `e2e/`: Selenium tests (Python, pytest) that run in containers. See section 5.
- `docs/SESSION_HANDOFF.md`: this file.
- `CLAUDE.md`: project guide and rules (English for code and docs; UI text in both languages).
- `CHANGELOG.md`: versions and changes (English).

## 4. Rules that matter (from CLAUDE.md and this session)

- Code, comments, docs, DB and server files: English. UI text: Polish and English through i18n.
- Applied Flyway migrations are not edited.
- Person is not a name: everything is keyed by UUID; names are labels only.
- Data for a duo is shared; a single account has its own household until it is linked.
- Start data (Oliwia and Albert from the first import) is claimable by one account per person.
- No Node.js, Java build tools or databases installed on the host for the frontend: build in
  containers. Backend tests run on the host with Maven (JDK 21 installed in WSL), using embedded
  PostgreSQL 16 (no Docker needed).
- Git: commit and push only when asked. Push to `main` does not trigger a site deploy (the site runs
  from the server, not from GitHub Pages).

## 5. How to test

Backend (host, Maven):
```
cd backend && mvn -B -q test     # 23 tests: auth, pairing, settings, throttling, measurements, plan
```

Frontend build (container):
```
cd frontend && sg docker -c "docker run --rm -v '$PWD:/app' -w /app node:22-alpine sh -c 'npm run build'"
```

End-to-end, Selenium (containers, fresh database required because the start data can be claimed only twice):
```
cd <repo>
sg docker -c "docker compose --profile dev --profile e2e down -v"
sg docker -c "docker compose --profile dev up -d db api web-dev"
# wait until http://127.0.0.1:5173/login and http://127.0.0.1:8080/api/measurements answer
sg docker -c "docker compose --profile dev --profile e2e run --rm e2e sh -c 'pip install -q -r requirements.txt && pytest -q test_app.py test_features.py'"
```
Last run: 11/11 passed. `test_visual.py` only saves screenshots to `e2e/artifacts/` (gitignored).

Do not run E2E against production: it creates accounts and claims start data.

Note: the Vite dev server runs with polling, so edits on Windows are picked up.

## 6. Accounts

- Real: Albert (ADMIN) and Oliwia, one duo, household 1 (start data, plan and 30 measurements).
- Demo duo (household 4): accounts `alicja.demo@example.com` and `bartosz.demo@example.com`, password
  shared with the user (not stored here). The plan is copied from household 1. Measurements were copied
  with per-person offsets and noise, so they are not the real values. Both accounts can be deleted
  when the demo is over (ask the user first, it deletes data).

## 7. Decisions and known issues

- **Login protection** (backend 3.4.1): counted per account, not per IP. Five failed logins lock that
  e-mail for 15 minutes; a successful login clears the counter. Reason: on Mikrus every visitor reaches
  the app through the platform's front proxy, so the real client IP is not visible, and an IP-based
  limit blocked all users at once. Verified on production (6th attempt gives `429 TOO_MANY_ATTEMPTS`).
  An earlier Nginx `limit_req` was removed.
- **Start data** is claimed by one account per person. A duo that was formed by invite before the claim
  does not have the start data. This was fixed once by hand (SQL with backup and checks). A proper
  in-app fix for "pair that already exists" is still open.
- **Default colours**: a new person defaults to violet, so two new persons look the same until each
  user picks a colour. Proposal: the joining person gets a different default.
- **Charts** show only the selected person (mandatory filter). Option: show both persons stacked.
- **Plan editing** (admin) is not built. Plan data is read-only in the app; changes are made in the DB or
  via migrations.
- **Search** of meals and products from the old app is not ported.
- **Calculator** is ported (client-side only, not stored).
- **AI prompts and the burn-calories game** from the old app are not ported (user decision).
- **Password change** is not implemented.
- **No user-facing admin screen** (only `GET /api/admin/users`).
- Frontend is not checked at 390 px for the measurements tables; the meals screen was checked by screenshot only.
- Each login session is a JWT of 30 days, stored in `localStorage`.

## 8. Open tasks (next steps proposed, in priority order)

1. Ask the user which default colours to use for a second person, and whether the joining person
   should get a different default.
2. Decide the chart layout (selected person only, or both persons stacked).
3. Check the meals and measurements screens at 390 px in a browser (add a Selenium check).
4. Add password change and account deletion (with confirmation).
5. Move the calculator and the meal search to the backend only if they need to be shared.
6. Optionally port the old AI prompts (currently out of scope).

## 9. Where things were last changed

- Backend released: `backend-v3.4.1` (`84b167e`).
- Frontend last commit: `451ce5b` (meals screen, header navigation, person tint). Server rebuilt from it.
- Demo accounts and the production data fix were done directly in the database, not in code. The steps
  are described in section 6 and in `/root/MCP_documentation.md` (update that file if you change it).
