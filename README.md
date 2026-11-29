# hit-macros

An app that generates ready-to-follow meal plans that fit your macros.

## Online

https://albert-kozera.github.io/hit-macros/

## File structure

| File | Role |
|------|------|
| `index.html` | Page structure + links to the rest (the Measurements section is containers filled by JS) |
| `style.css` | Styles (extracted from `<style>`) |
| `data.js` | Data: `productsCSV`, `categoriesCSV`, `mealsCSV` (the data source for the app) |
| `script.js` | Logic: data parsing, table rendering, shopping list, AI prompts |
| `products.csv` / `categories.csv` / `meals.csv` | Faithful copies of the data from `data.js` in plain CSV format (for reference / for AI) |
| `measurements.json` | Weekly measurements — the data file for the Cele tab, kept in the repo and served by Pages |
| `measurements.xlsx` | Historical weekly measurements — an archive of what went into `measurements.json` (the app does not read it) |
| `5groszy.html` | Game „Olek 5 Groszy" embedded in the „Spalanie kalorii" tab (iframe) |
| `mightguy.jpg` | Background of this game |

**Note:** diet data is edited in `data.js` (the app works after opening the file from disk, without
a server). Measurements in the Cele tab also need no server — they live in a file in the repo.

## Weekly measurements (saving via GitHub)

The **Cele** tab shows measurements as **charts** by default (weight, circumferences, biceps — one
tile per metric, split by person). The **📋 Tabelka** button switches to an editable table, and the
same button returns to the charts. The chosen view is remembered in the browser.

The data lives in **`measurements.json` in this repo**. There is no server: the page reads the file
from GitHub Pages, and saves go straight to the repo via the **GitHub Contents API** — from your
browser. This way the measurements are visible on the published page even when your computer is
switched off.

| Who | What they can do |
|-----|------------------|
| Anyone with the link | **Read** measurements (the page and the JSON are public) |
| Whoever pasted their token | Read **and write** |

So the published page is **read-only** by default. To edit, click **🔑 Podaj token** above the table
and paste a GitHub token — once per browser.

### Token

You need a **fine-grained personal access token**:

1. GitHub → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token*.
2. **Repository access:** only `hit-macros`.
3. **Permissions** → *Repository permissions* → **Contents: Read and write** (nothing more).
4. A short expiry — when it expires, paste a new one.

The token goes only into your browser's `localStorage`. It **never** ends up in the repo, the code,
or the URL. The **🔓 Rozłącz** button removes it.

A token with broader permissions is not needed here — nothing else requires it.

### How it works

```
odczyt bez tokenu   GET  https://albert-kozera.github.io/hit-macros/measurements.json
odczyt z tokenem    GET  https://api.github.com/repos/albert-kozera/hit-macros/contents/measurements.json
zapis               PUT  https://api.github.com/repos/albert-kozera/hit-macros/contents/measurements.json
```

| Operation | What it sends |
|-----------|---------------|
| Cell edit | the whole file with the row replaced, commit `Update measurements: <osoba> week <n>` |
| ＋ Dodaj tydzień | the whole file with the row appended, commit `Add measurements: …` |
| ✕ | the whole file without the row, commit `Delete measurements: …` |

We save the whole file, because it is a few kilobytes — and each change stays separately in the repo
history. The `sha` that is passed acts as a lock: if someone saved in the meantime, GitHub refuses
(409) and **we overwrite nothing**; you just get a message to refresh.

Pages caches files for ~10 minutes, so reading without a token may be slightly stale — for a preview
that does not matter, and **↻ Odśwież** with a token always reads straight from the API.

When there is no internet, the Cele tab shows a message instead of breaking. The rest of the app —
Posiłki, AI, the game — works normally then.
