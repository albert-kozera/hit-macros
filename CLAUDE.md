# CLAUDE.md

Project guide for Claude Code.

## What it is

A web app that generates meal plans matched to the macronutrients of two people:
**Oliwia** (target 1800 kcal) and **Albert** (target 2800 kcal).

Live online: https://albert-kozera.github.io/hit-macros/ — GitHub Pages serves files directly
from the `main` branch (no `.github/` directory, no deploy workflow).

The frontend is static (no build, no dependencies) and works straight from disk (`file://`) —
this is intentional and **must be kept that way**: no ES module imports, no requirement for a
server. The only exception is the **Cele** tab, which reads and writes measurements via GitHub
(see "Measurements in the repo" at the end) — and which must also not break when there is no
internet. Apart from that, the app does not touch the network.

The repo **no longer contains any code with a build or dependencies** — the removed Java backend
was replaced by the `measurements.json` file.

## Files

| File | Role |
|------|------|
| `index.html` | Page structure (the `.layout` shell: sidebar + content, `.tabs` tabs), containers filled by JS, `onclick`/`oninput` handlers pointing to global functions |
| `style.css` | All CSS (theme palette in CSS variables + layout); breakpoints `@media (max-width: 900px)` (sidebar → overlay) and `600px` |
| `data.js` | **Source of truth for the data** — three string templates: `productsCSV`, `categoriesCSV`, `mealsCSV` |
| `script.js` | All the logic — CSV parsing, rendering, shopping list, navigation, AI prompts |
| `products.csv`, `categories.csv`, `meals.csv` | Faithful copies of the data from `data.js`, for reference / for AI only; **the app does not read them** |
| `measurements.json` | **Source of truth for weekly measurements** — `{"rows": [...]}`, rows as in the Cele tab table. It lives in the repo, so Pages serves it, and saves go through the GitHub Contents API |
| `measurements.xlsx` | Historical weekly measurements (weight, circumferences) of both people. **The app does not read it** — it is only an archive of what went into `measurements.json` |
| `5groszy.html`, `mightguy.jpg` | A standalone game (Flappy-Bird with a 5 gr coin) embedded as an `iframe` in the **Spalanie kalorii** tab, plus its local background; the app does not process them, only displays them |
| `README.md` | Short description and file structure table (in English) |

## Architecture of `script.js`

All of it is flat global functions (called from `onclick` attributes in HTML), no modules.

1. **Parsing** — `parseProducts()`, `parseCategories()`, `parseMeals()` do a naive
   `line.split(',')` on the strings from `data.js`. The result goes into the globals `productsDB`,
   `categoriesDB`, `mealsDB` (called once, at file start).
2. **Diet render** — `renderDiet()` builds the whole `<table>` as an HTML string and injects it
   via `innerHTML`. For each meal it computes macros separately for Oliwia and Albert, then the
   daily total + percentage split (B×4, T×9, W×4) and protein per kg of body weight.
3. **Shopping list** — `renderShoppingList()` sums the product amounts for the given day and groups
   them into 4 categories. The multiplier (`updateMultiplier`) scales quantities ×1/×2/×3/×4/×7.
   Checked items survive a page refresh (see "UI state in `localStorage`"), and the
   `↺ Wyczyść odhaczenia` button (`resetShopChecks()`) clears them.
4. **Navigation** — `renderDayList()` fills `#day-list` in the sidebar with buttons showing the full
   dish names (`titles`), highlighting `currentDay`. `switchDay(dayNum, direction = null)` sets the
   day and the title, saves it as the last visited one, calls `renderDiet`/`renderShoppingList` and
   closes the mobile sidebar. When `direction` is `null`, it is computed by comparing with the
   previous day (`next`/`prev`), which drives the `.day-section[data-dir]` animations; an explicit
   `'none'` (passed at page start) turns that animation off. That is why the sentinel is `null` and
   not `'none'` — otherwise there would be no way to tell "compute the direction" apart from "no
   animation".
   Pagination (`PAGE_SIZE`/`navOffset`) no longer exists.
   `switchTab(name)` switches the panels `#tab-meals` (default) / `#tab-cele` / `#tab-ai` / `#tab-burn`
   and the `#tab-btn-*` buttons. `toggleSidebar()`/`closeSidebar()` handle the mobile overlay.
5. **Search** — `searchMeals()` filters `mealsDB` by meal name or product;
   `selectSearchResult()` switches the day and the tab to `meals`, so the highlight is visible.
6. **AI Toolkit** — `copyPrompt('audit'|'balance')` copies a long prompt to the clipboard
   (`AUDIT_PROMPT` / `BALANCE_PROMPT`) with instructions for an external AI model.
   It has a fallback to `document.execCommand('copy')`, because `navigator.clipboard` requires HTTPS.
7. **Theme** — `toggleTheme()`/`applyTheme(theme)` switch the `data-theme` attribute on `<html>`
   (`light`/`dark`) and swap the button icon. The choice is saved in `localStorage`
   (`hit-macros-theme`, inside `try/catch`, because `file://` can block it). The starting theme is
   set by a small inline script in the `<head>` of `index.html` — **before** the `<link>` to CSS, so
   the light background does not flash; if nothing is saved, it follows `prefers-color-scheme`.
8. **Start** — `window.onload` → `applyTheme(...)`, `applyMeasView(...)`,
   `applyMeasReadOnly()`, `switchDay(readSavedDay(), 'none')`, `switchTab(readSavedTab())`.
   So it starts where the user was (see "UI state in `localStorage`"), not on day 1 —
   `'none'` is passed explicitly, because this is not navigation, so the day should not slide in
   with an animation.
9. **Measurements** — the "Weekly measurements (Cele tab)" block at the end of `script.js`, the only
   code in the app that talks to the network. `loadMeasurements()` either reads `measurements.json`
   from GitHub (details below), fills `measurementsDB` and calls `renderMeasurements()`; loading is
   **lazy** — it fires from `switchTab('cele')` on the first visit, so whoever never opens this tab
   does not pay for a failed request at startup. Editing is inline: `startEditCell()` replaces the
   cell with fields, and `commitEditCell()` calls `saveMeasurement()`.
   Biceps is **two fields in one cell** (`['bicepsL','bicepsP']`), displayed as `32 L, 31 P` — that
   is why `startEditCell` takes an array of field names rather than a single field. The commit hangs
   on `focusout` (not `blur`), because `blur` does not bubble and moving L → P would save in the
   middle of an edit. After saving we redraw **only that one cell** (`renderMeasCell`), not the whole
   table — `focusout` fires during a click, and swapping the DOM would swallow the click on the
   button the user was aiming at.
   Next to the table, the same block renders **charts** (`renderCharts()`), which are the default
   view of the tab. The view is switched by `applyMeasView()`/`toggleMeasView()`, which set
   `data-view` on `#meas-views` — CSS then hides one of the two blocks, so the markup is not
   duplicated. The choice is saved in `localStorage` under `hit-macros-meas-view` (read in
   `readMeasView()`, inside `try/catch`, like the theme).

   **Saving via GitHub, not via a server.** Without a token, `loadMeasurements()` reads with a plain
   `fetch` from Pages (`MEAS_READ_URL`, `cache: 'no-cache'` — the CDN keeps the file for up to
   ~10 min anyway). With a token it reads from the API, because it needs the `sha`. Writes
   (`saveMeasurement`, `addMeasurementRow`, `deleteMeasurementRow`) do a **read-modify-write of the
   whole file**: `readMeasFile()` → replace/append/delete the row in `rows` → `writeMeasFile(sha, …)`,
   one `PUT` = one commit. The `sha` from the read is sent in the `PUT` as an optimistic lock —
   `409` means someone saved earlier, and then **we overwrite nothing**, we only show a message
   (without this, a second save would silently swallow the first).

   **The token is the only thing that separates editing from preview.** `measCanEdit()` =
   "`localStorage` holds a non-empty `hit-macros-gh-token`". `renderMeasurements()` checks it and
   **without a token does not emit** either `onclick`/`title` on cells or the ✕ button;
   `startEditCell`, `addMeasurementRow` and `deleteMeasurementRow` have an extra
   `if (!measCanEdit()) return;` (a safety net — a click without `onclick` would not arrive anyway).
   `applyMeasReadOnly()` sets the `.readonly` class on `#meas-views` and shows `#meas-hint`; it is
   called by `window.onload` **and** by `onMeasConnectClick()`/`saveMeasToken()`, because the state
   changes without a page reload. The token lives only in `localStorage` — **never** in the repo,
   in code, or in the URL.

   The file content from the API is base64, so `b64encode`/`b64decode` go through
   `TextEncoder`/`TextDecoder` — plain `btoa`/`atob` breaks on non-ASCII characters.

## Data model (`data.js`)

### `productsCSV` — `Name,Kcal,B,T,W`
Values are **per 100 g** of product. Product names **must not contain commas** (the parser splits on
commas). The exception in the calculation: `Jajko` (egg) in the unit `szt` (pieces) is counted as
`amount * 0.5` (i.e. 1 egg ≈ 50 g); every other unit is `amount / 100`.

### `categoriesCSV` — `Product,Category`
Product → category mapping. There are five allowed categories (they must match the keys of the
`categories` object in `renderShoppingList()` in `script.js:150`, together with the emoji):
`🥦 Warzywa i Owoce`, `🥚 Nabiał i Jajka`, `🥩 Mięso`, `🌾 Spiżarnia / Suche`, `🍱 Gotowe posiłki`
(ready-made dishes, e.g. `Kurczak w sosie meksykańskim z ryżem [LIDL]`).
A product outside the map goes into `"Inne"`, which is not in the categories object → **it will be
skipped on the shopping list**. So always add a new product to `categoriesCSV` too.

### `mealsCSV` — `Day,Meal,Person,Product,Amount,Unit`
One row = one ingredient of one meal of one person. `Person` is exactly `Oliwia` or `Albert`.
`Unit` is usually `g`/`ml`, for eggs `szt`. Rows do not need to be sorted.
Days 1–12 have full content (4 meals per person each); no day in `titles` is empty anymore, so
`EMPTY_DAYS` is empty. If such a day were added, an entry in `titles` is enough — `mealsCSV` with no
rows for that number will show a placeholder ("Treść dnia N w przygotowaniu...").

## Conventions and pitfalls

- **Edit data in `data.js`**, not in the `.csv` files. After changing data, sync the corresponding
  `.csv` file so the copy does not start lying.
- `titles` in `script.js:1` is the **list of days** — `getDays()` builds the sidebar from its keys,
  and `switchDay()` checks the day number against it. A day with no rows in `mealsCSV` (not yet
  designed) still shows up in the list, and its content is a placeholder
  ("Treść dnia N w przygotowaniu..."). Adding a day = an entry in `titles`, nothing more.
- The status mark next to a day in the sidebar is computed by `dayStatus()` in `script.js` from three
  constants: `COMPLETE_DAYS` → ✅, `EMPTY_DAYS` → ❌ (day without meals), `QUESTION_DAYS` → ❓ (content
  exists but needs verification), everything else → ⚠️. `QUESTION_DAYS` is checked **first**, so a day
  may be in both arrays at once — ❓ wins.
  Changing the markings = editing only these three arrays.
- **UI state in `localStorage`** — the app remembers across reloads: the theme
  (`hit-macros-theme`), the measurements view (`hit-macros-meas-view`), the last day
  (`hit-macros-day`), the last tab (`hit-macros-tab`) and the checked shopping-list items
  (`hit-macros-shopping-checked`). Everything goes through `storeGet`/`storeSet`, i.e. inside
  `try/catch` — `file://` can block storage, and a failed save must not break navigation or the
  list. The day and tab are **validated on read** (`readSavedDay` only accepts a number from
  `getDays()`, `readSavedTab` only a value from `UI_TABS`), so an entry orphaned by deleting a day
  cannot trap the app on a nonexistent view; likewise `readCheckedMap()` returns `{}` when the entry
  is not JSON.
  Checks are keyed by the **pair (day, product name)** — not by amount or multiplier: switching
  "Zakupy na: 7 dni" recalculates quantities, but the item stays the same thing to buy, so the
  check has to survive that. The product name goes into `data-name` via `escapeAttr()`, because a
  quote in the name would break the attribute and silently lose the check. Clicks are caught by
  **one delegated `onchange` on `#shopping-grid`** (assignment, not `addEventListener` — repeated
  re-renders do not multiply handlers), not by an `onclick` on each item, because product names
  have spaces, brackets and Polish characters. `pruneChecked()` removes checks for products that are
  no longer on that day — without it they would come back after a recipe change. The multiplier
  (`currentMultiplier`) is **not** remembered and returns to 1 day after a refresh.
  `resetShopChecks()` (the `↺ Wyczyść odhaczenia` button in `.shop-reset-row`) clears the checks
  **only for the day being viewed** — wiping progress from other days as a side effect would be an
  unpleasant surprise in the middle of the store. It asks via `confirm()`, just like deleting a
  measurement row, and on an empty day it exits immediately without asking.
  The button sits on a **separate line under the multiplier**, not as a sixth element of its row:
  `.multiplier-controls` is `display: flex` **without `flex-wrap`**, and the multiplier buttons alone
  need ~410 px — on a 360-px phone that row is already at the limit, so adding anything to it moves
  the problem to the whole page (horizontal scroll).
- The calorie targets and weights (`weights`) are hard-coded in `script.js:4` and in the target cards
  in `index.html` — changing a target requires editing both places. `weights` now serves only to
  compute "protein per kg of body weight" — weight is **not** in the diet table headers (removed),
  because it moved to the measurements table.
- The Cele tab has a fixed section order: first **Summary** (`#meas-summary`, drawn by
  `renderSummary()` from `renderCharts()`, weight goals in `WEIGHT_GOALS`), then **Weekly
  measurements**, and below them **Current macros** (calorie targets for Oliwia and Albert). Each
  section is an `<h3 class="section-heading">` + `.targets-container` with two `.target-card` cards;
  the card header is the person's name.
  Measurements are **no longer static HTML** — `index.html` contains only the `<th>` headers, empty
  `<tbody id="measurements-oliwia">` / `-albert`, the chart containers and buttons, and the rows are
  rendered by `renderMeasurements()` from `measurementsDB`. A new week is added with the
  `＋ Dodaj tydzień` button, not by appending a `<tr>`. A missing measurement is `null` in the file and
  `—` with the `.no-data` class in the UI. By default the section shows **charts** (`renderCharts()`),
  and the editable table is revealed by a button in `.meas-toolbar`; both views live in `#meas-views`,
  which is controlled by the `data-view` attribute.
  `.meas-toolbar` has three buttons: `↻ Odśwież`, `📋 Tabelka` and `🔑 Podaj token` /
  `🔓 Rozłącz` (the label is switched by `applyMeasReadOnly()`). The token field
  (`#meas-token-row`, `input type="password"`) is **in the markup from the start**, only with the
  `hidden` attribute — building it from JS would lose the typed value on redraw.
  **The read-only state** is the `.readonly` class on `#meas-views` plus the visible `#meas-hint`.
  Specificity pitfall: `.readonly` cannot use a plain `.meas-cell:hover` (0,3,0, the same as the
  editable rule) — that is why turning off the highlight is `#meas-views.readonly .meas-cell:hover`,
  with an `id` in the selector.
  The tables have their own `.measurements-*` rules, which reset the global `table` styles
  (`min-width`, `box-shadow`) and the `nth-child(2)/(3)` column colors. **Pitfall when adding cell
  styles:** `.measurements-table tr:hover td` has specificity (0,2,2) and resets the background,
  overriding `.meas-cell:hover` (0,2,0) — that is why the highlight of an editable cell is written as
  `.measurements-table .meas-cell:hover` (0,3,0).
  The historical source of the numbers in `measurements.json` was `measurements.xlsx`, but that is a
  loose file in the repo — **it is not read anywhere** and is not the source of truth.
- **Measurement charts are inline SVG built as a string** in `buildChart()` — no library, because the
  app must work from `file://` without dependencies. The tiles are defined by the constant
  `MEAS_METRICS` (metric → list of series); biceps has two series, the rest one each. Three pitfalls:
  (1) **SVG does not accept `var()` in presentation attributes** — `stroke="var(--accent)"` is
  ignored, so colors come from CSS rules targeting the `.meas-line`/`.meas-dot` classes (the second
  series is told apart by the `.alt` class, not by a separate attribute);
  (2) **a missing measurement must not mean zero** — `measPoints()` filters out the `null`s, and the
  line runs through the measured points, including across skipped weeks (a waist measured only in
  weeks 1 and 4 would otherwise give two lonely dots and no trend);
  (3) the scale has a margin, but **grid lines and axis labels are drawn at the real extreme values**,
  otherwise the axes would lie with rounded numbers.
  The tile title and the legend are plain HTML over the SVG, not `<text>` elements.
- The **Spalanie kalorii** tab (`#tab-burn`, last, after AI) is a humorous add-on: the game
  `5groszy.html` in an `iframe` (`.game-frame`). It is in an iframe because the game has its own
  full-screen styles (`html,body{position:fixed;overflow:hidden}` + a bitmap background) — pasted
  straight in, it would break the app layout. `switchTab()` needed no changes (it works by `id`s);
  only `#tab-btn-burn` and `#tab-burn` were needed. `loading="lazy"` on the iframe means the game
  (and its mp3) does not load until you click the tab.
  On desktop the frame is `min(62vh, 660px)`; on a phone (≤900px) the game takes **almost the whole
  screen** — `.main` becomes a flex column with height `calc(100vh - var(--topbar-h))` (with
  `box-sizing: border-box`, otherwise the padding added 24px and the page scrolled),
  `#tab-burn.active` stretches via `flex: 1 1 auto; min-height: 0`, and the frame gets
  `height: auto; min-height: 0`. The heading and caption are hidden on mobile, and `.tab-btn` is
  shrunk (≤600px) so the four tabs fit in **one** row — every wrapped row is ~44px taken away from
  the game. Height matters, because after the game **you cannot scroll** (the game blocks
  `touchmove`) — a cut-off canvas would be unreachable. For the same reason `.game-wrapper` in
  `5groszy.html` has `min-height: 250px` instead of 400px. Note: since `.main` is a flex container on
  mobile, every new tab panel is a flex item (it does not stretch automatically — it needs
  `flex: 1 1 auto` + `min-height: 0`, as in `#tab-burn`).
  The game is the **only place in the app that requires internet** — the music comes from foldr.space
  (the audio has `preload="none"`, so it is not downloaded at startup). The background is local
  (`mightguy.jpg`, previously a hotlink from imgur).
- `.sidebar` **has no `overflow` and must not get one** — it would clip the search dropdown
  (`.search-results` is `position: absolute`). The inner day list has its own scroll:
  `.sidebar` is `flex-direction: column` with `max-height: calc(100vh - var(--topbar-h))`, and
  `#day-list` gets `flex: 1 1 auto; min-height: 0; overflow-y: auto`. This way scrolling the day list
  does not drag the page content along (and `overscroll-behavior: contain` stops the gesture from
  propagating once the list reaches its end). A new scrollable element in the sidebar should be added
  **as another child of this flex, not via `overflow` on `.sidebar`**.
- On mobile the drawer has `position: fixed` + `inset: 0 auto 0 0`, so it **must have
  `align-self: auto`** — otherwise `align-self: start` from the desktop view wins and the panel
  stretches to the content height (not the screen), so the lower days land off-screen and cannot be
  scrolled to. When the overlay is open, `body` gets the `.sidebar-open` class (`overflow: hidden`),
  so the page underneath stays put.
- `.main` must have `min-width: 0` — otherwise a table with `min-width: 600px` blows out the grid
  column instead of scrolling inside `.table-container`.
- The mobile variant (≤900 px) is an overlay: the hamburger is in `.topbar` **outside** the sidebar,
  because the sidebar slides off-screen (`translateX(-100%)`) and a button inside it would be
  unreachable.
- **Colors may only be given as CSS variables** from the `:root` / `[data-theme="dark"]` block.
  No hex values in rules or — worse — in inline styles generated from JS
  (`style="background-color: #fff"`) — such colors stay light after switching to dark mode.
  Use classes for this (`.total-label`, `.meal-header`, `.search-empty`, `.tag-green`/`.tag-blue`).
- `.topbar` is sticky at every width and has a fixed `height: var(--topbar-h)`; `.sidebar` on desktop
  is sticky at `top: var(--topbar-h)`, so **changing the bar's height requires changing this
  variable**, otherwise the bar will cover the start of the day list.
- `:root` and `[data-theme="dark"]` have **identical specificity** — the theme works only because the
  dark block is further down the file. Do not move it up.
- Extra items on the shopping list (ones that do not count toward macros) are added in the constant
  `SHOPPING_EXTRAS` in `script.js:121`, keyed by day number.
- Code style: 4-space indentation; `data.js` and `script.js` start with 8-space indentation (left over
  from pasting out of the `<script>` block in HTML) — keep it so the diffs stay readable.
- **Language of code and infrastructure: English.** Code, identifiers, comments, the database schema
  and migrations, configuration, scripts, files on the server, documentation and agent instructions
  are written in English. Exception: UI texts stay in Polish until we decide otherwise.
  Dish and product names in the data (`data.js`, the database) stay in Polish, because they are
  content, not code.
- **Applied Flyway migrations are immutable.** Flyway checksums every applied file, so even a comment
  change breaks startup on the server (`FlywayValidateException`). Never edit V1..Vn once deployed;
  add a new `Vn+1__...sql` instead. The migrations keep their original text, including Polish comments.
- **A person is not a name.** Every person and every account has a UUID. Measurements belong to a
  person (`person_id`), not to a text with a name. The name is only a display label.

## Measurements in the repo (`measurements.json`)

Weekly measurements (Cele tab) **no longer have any backend**. There used to be a server here, in
Java 17 + H2 on `localhost:8080`, but on the published site it was useless: GitHub Pages is static
hosting — it serves files and **does not run any processes**, so the JVM, H2 or an HTTP server would
never start there, regardless of packaging.

Instead, the data lives in `measurements.json` on the `main` branch:

- **Reading** — without a token, a plain `fetch` from Pages (`MEAS_READ_URL`); with a token, from
  `api.github.com` (fresh, and the `sha` is needed anyway).
- **Writing** — `PUT` to the Contents API with the whole file and the `sha` from the read. The `sha`
  is an optimistic lock: `409` = someone saved earlier and **we overwrite nothing**.
- **Token** — a fine-grained PAT limited to this repo, permission `Contents: Read and write`, short
  expiry. Stored **only** in `localStorage` (`hit-macros-gh-token`), never in the repo, the code, or
  the URL. Without a token the tab is a preview (no `onclick`, no ✕ and no "＋ Dodaj tydzień").

File structure: `{"rows": [{"id","person","week","weight","waist","belly","thigh","chest",
"bicepsL","bicepsP"}]}`, a missing measurement is `null`. The `id` field stays, although the natural
key is the pair `(person, week)` — this way the `onclick` on cells and the edit functions need no
rework. A new row gets `max(id) + 1`, and a week gets `max(week) + 1` for the given person.

Watch out for **formatting on save**: `writeMeasFile` serializes via
`JSON.stringify(..., null, 2) + '\n'`, so a manual edit of the file with different indentation turns
every save into a huge diff. Stick to two spaces and the trailing newline.

A conflict in the requirements that was resolved deliberately: "GitHub as the database" + "anyone with
the link can edit" **cannot coexist** — without a server there is nowhere to keep permissions on
someone's behalf. The outcome: public read for everyone, write for whoever pastes a token.
A side benefit is that a random person with the link cannot delete measurements.

## How to test

There are no tests and no linter. You check changes by opening `index.html` in a browser — change the
data in `data.js`, refresh, and check the day table, the shopping list and the daily total.
For a quick check of the math you can compute `(Kcal * amount) / 100` by hand or with a script.

Measurements in the Cele tab **need no server**. A quick test of what the browser sees (from WSL,
`localhost` does not respond — test from Windows or at the published address):

```
curl -s https://albert-kozera.github.io/hit-macros/measurements.json
curl -s -i -X OPTIONS https://api.github.com/repos/albert-kozera/hit-macros/contents/measurements.json \
     -H "Origin: null" -H "Access-Control-Request-Method: PUT" \
     -H "Access-Control-Request-Headers: authorization, content-type"
```

For headless Chrome tests there is a `.gitignore` for `.p*.html`, `.chrome-p*/`, `.shot-*.png`
and `.chart-*.png` — add a script calling `switchTab('cele')` to a copy of `index.html`, because the
tab loads lazily and `--dump-dom` alone will not open it. You can check the save path **without a
real token** by substituting `window.fetch` and inspecting the shape of the sent `PUT` (method,
`Authorization: Bearer`, `branch`, `sha`, the base64 array). Simulate `409` the same way.

**What cannot be checked in headless:** that the save actually reaches GitHub. Nobody but you should
see the token, so the last step — pasting the token in the browser, editing a cell, refreshing and
checking the commit in the repo history — belongs to you.

**Two headless Chrome pitfalls with screenshots:** `--virtual-time-budget` **freezes the `fadeIn`
animation** of `.tab-panel.active` halfway, so the whole tab comes out washed out in the screenshot
(it looks like broken CSS, but it is an artifact) — in the harness, remove it via
`document.getElementById('tab-cele').style.animation = 'none'`. Second, headless without a saved
theme follows `prefers-color-scheme` and **reports dark**, so set the explicit theme in the harness
via `applyTheme()`.

## Git

Main branch: `main`. A push to `main` = deploy to GitHub Pages.

**Commit with plain git, push with the Windows one.** From WSL, `git push origin main` **will not
work**, and that is not a repo permissions problem but a lack of credentials in WSL itself:

```
fatal: could not read Username for 'https://github.com': No such device or address
```

To check that this is still the case (and not, e.g., missing repo access): WSL has no `gh`, no
`~/.git-credentials`, and `git config --get credential.helper` is empty. The remote goes over HTTPS,
so git tries to ask for a login and has no way to — there is no TTY, so not even a prompt appears.
**Do not paste the PAT token** from the Cele tab here: it would end up in the shell history and in
`ps`. The credentials stay where they are — in the Windows Credential Manager.

What works instead is **`git.exe` with Git Credential Manager**, which has the login stored:

```
timeout 90 "/mnt/c/Program Files/Git/cmd/git.exe" -C "C:/Users/albert/Desktop/hit-macros" push origin main
```

Three details without which it falls apart:

- **the path must be the Windows one** (`C:/Users/albert/...`) — this is `git.exe`, not WSL's git,
  so it will not understand `/mnt/c/...`; that is why `-C` with this path is used instead of `cd`
  into the repo;
- `timeout`, because when GCM has no saved credentials, instead of an error it opens a login window
  and the command would hang forever;
- after a push, **Pages has a ~10 min delay** (CDN, `cache-control: max-age=600`) — check the
  freshness of the commit at `raw.githubusercontent.com/.../main/<file>`, not at
  `albert-kozera.github.io`, because the old version will still be served there.
