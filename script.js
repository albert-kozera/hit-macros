        const titles = { 1: 'Zapiekanka z batata', 2: 'Pizza pełnoziarnista (domowa)', 3: 'Pita z kurczakiem', 4: 'Makaron azjatycki', 5: 'Spaghetti bolognese', 6: 'Burger wołowy', 7: 'Gnocchi z kurczakiem', 8: 'Quesadilla z kurczakiem', 9: 'Kurczak w sosie meksykańskim z ryżem [LIDL]', 10: 'Sałatka z chrupiącym ryżem i kurczakiem', 11: 'Kurczak w słodkiej glazurze', 12: 'Kotlet schabowy z ziemniakami', 13: 'Blacha butter chicken' };
        let currentDay = 1;
        let currentMultiplier = 1;
        const weights = { Oliwia: 67, Albert: 108 };
        // Status mark next to a day in the sidebar: ✅ ready, ❌ empty (no meals),
        // ❓ needs checking (content exists but must be verified), ⚠️ everything else.
        const COMPLETE_DAYS = [1, 2, 3, 5, 6, 7, 9, 10, 11, 12];
        const EMPTY_DAYS = [];
        const QUESTION_DAYS = [];

        function dayStatus(day) {
            if (QUESTION_DAYS.includes(day)) return '❓';
            if (COMPLETE_DAYS.includes(day)) return '✅';
            if (EMPTY_DAYS.includes(day)) return '❌';
            return '⚠️';
        }

        // localStorage reads and writes are always wrapped in try/catch: file:// may block
        // it, and a failed write must not break navigation or the shopping list.
        function storeGet(key) {
            try { return localStorage.getItem(key); } catch (e) { return null; }
        }

        function storeSet(key, value) {
            try { localStorage.setItem(key, value); } catch (e) {}
        }

        // UI state keys. Theme (hit-macros-theme) and measurements view
        // (hit-macros-meas-view) have their own keys, saved where they change.
        const UI_DAY_KEY = 'hit-macros-day';
        const UI_TAB_KEY = 'hit-macros-tab';
        const UI_TABS = ['meals', 'cele', 'ai', 'calc', 'burn'];

        function parseProducts() {
            const lines = productsCSV.trim().split('\n').slice(1);
            const products = {};
            lines.forEach(line => {
                const [name, kcal, b, t, w] = line.split(',');
                if (name) products[name] = { kcal: parseFloat(kcal), b: parseFloat(b), t: parseFloat(t), w: parseFloat(w) };
            });
            return products;
        }

        function parseCategories() {
            const lines = categoriesCSV.trim().split('\n').slice(1);
            const categories = {};
            lines.forEach(line => {
                const [product, category] = line.split(',');
                if (product) categories[product] = category;
            });
            return categories;
        }

        function parseMeals() {
            const lines = mealsCSV.trim().split('\n').slice(1);
            const meals = [];
            lines.forEach(line => {
                const [day, meal, person, product, amount, unit] = line.split(',');
                if (day) meals.push({ day: parseInt(day), meal, person, product, amount: parseFloat(amount), unit });
            });
            return meals;
        }

        const productsDB = parseProducts();
        const categoriesDB = parseCategories();
        const mealsDB = parseMeals();

        function renderDiet(direction = 'none') {
            const container = document.getElementById('meals-container');
            container.innerHTML = '';
            const dayMeals = mealsDB.filter(m => m.day === currentDay);
            if (dayMeals.length === 0) {
                container.innerHTML = '<div class="placeholder-text">Treść dnia ' + currentDay + ' w przygotowaniu...</div>';
                return;
            }

            const uniqueMeals = [...new Set(dayMeals.map(m => m.meal))];
            let html = `<div id="day-${currentDay}" class="day-section active" data-dir="${direction}"><table><thead><tr><th class="meal-header">Posiłek</th><th>Oliwia</th><th>Albert</th></tr></thead><tbody>`;

            let dailySumOliwia = { kcal: 0, b: 0, t: 0, w: 0 };
            let dailySumAlbert = { kcal: 0, b: 0, t: 0, w: 0 };

            uniqueMeals.forEach(mealName => {
                const ingO = mealsDB.filter(m => m.day === currentDay && m.meal === mealName && m.person === 'Oliwia');
                const ingA_filtered = mealsDB.filter(m => m.day === currentDay && m.meal === mealName && m.person === 'Albert');

                let rowO = "", rowA = "";
                let mO = { kcal: 0, b: 0, t: 0, w: 0 }, mA = { kcal: 0, b: 0, t: 0, w: 0 };

                ingO.forEach(i => {
                    rowO += `${i.product} ${i.amount} ${i.unit}, `;
                    const p = productsDB[i.product];
                    const f = (i.product === 'Jajko' && i.unit === 'szt') ? (i.amount * 0.5) : (i.amount / 100);
                    if(p) { mO.kcal += p.kcal * f; mO.b += p.b * f; mO.t += p.t * f; mO.w += p.w * f; }
                });
                rowO = rowO.slice(0, -2);

                ingA_filtered.forEach(i => {
                    rowA += `${i.product} ${i.amount} ${i.unit}, `;
                    const p = productsDB[i.product];
                    const f = (i.product === 'Jajko' && i.unit === 'szt') ? (i.amount * 0.5) : (i.amount / 100);
                    if(p) { mA.kcal += p.kcal * f; mA.b += p.b * f; mA.t += p.t * f; mA.w += p.w * f; }
                });
                rowA = rowA.slice(0, -2);

                dailySumOliwia.kcal += mO.kcal; dailySumOliwia.b += mO.b; dailySumOliwia.t += mO.t; dailySumOliwia.w += mO.w;
                dailySumAlbert.kcal += mA.kcal; dailySumAlbert.b += mA.b; dailySumAlbert.t += mA.t; dailySumAlbert.w += mA.w;

                html += `<tr><td class="meal-name">${mealName}</td><td>${rowO} <span class="macros">${Math.round(mO.kcal)} kcal | B: ${Math.round(mO.b)}g, T: ${Math.round(mO.t)}g, W: ${Math.round(mO.w)}g</span></td><td>${rowA} <span class="macros">${Math.round(mA.kcal)} kcal | B: ${Math.round(mA.b)}g, T: ${Math.round(mA.t)}g, W: ${Math.round(mA.w)}g</span></td></tr>`;
            });

            const pO = (dailySumOliwia.b / weights.Oliwia).toFixed(2);
            const pA = (dailySumAlbert.b / weights.Albert).toFixed(2);

            const oBperc = Math.round((dailySumOliwia.b * 4 / dailySumOliwia.kcal) * 100);
            const oTperc = Math.round((dailySumOliwia.t * 9 / dailySumOliwia.kcal) * 100);
            const oWperc = Math.round((dailySumOliwia.w * 4 / dailySumOliwia.kcal) * 100);

            const aBperc = Math.round((dailySumAlbert.b * 4 / dailySumAlbert.kcal) * 100);
            const aTperc = Math.round((dailySumAlbert.t * 9 / dailySumAlbert.kcal) * 100);
            const aWperc = Math.round((dailySumAlbert.w * 4 / dailySumAlbert.kcal) * 100);

            html += `</tbody><tfoot><tr class="total-row"><td class="total-label">SUMA DZIENNA</td><td>${Math.round(dailySumOliwia.kcal)} kcal <span class="macros">B: ${Math.round(dailySumOliwia.b)}g (${oBperc}%), T: ${Math.round(dailySumOliwia.t)}g (${oTperc}%), W: ${Math.round(dailySumOliwia.w)}g (${oWperc}%)</span><span class="macros">Białko: ${pO} g/kg</span></td><td>${Math.round(dailySumAlbert.kcal)} kcal <span class="macros">B: ${Math.round(dailySumAlbert.b)}g (${aBperc}%), T: ${Math.round(dailySumAlbert.t)}g (${aTperc}%), W: ${Math.round(dailySumAlbert.w)}g (${aWperc}%)</span><span class="macros">Białko: ${pA} g/kg</span></td></tr></tfoot></table></div>`;
            container.innerHTML = html;
        }

        // Checked shopping list items are kept per day and per product name.
        // Not per amount and not per multiplier: switching „Zakupy na: 7 dni"
        // recalculates quantities, but the item stays the same thing to buy.
        const SHOP_CHECKED_KEY = 'hit-macros-shopping-checked';

        function readCheckedMap() {
            try { return JSON.parse(storeGet(SHOP_CHECKED_KEY)) || {}; } catch (e) { return {}; }
        }

        function readChecked(day) {
            const saved = readCheckedMap()[day];
            return Array.isArray(saved) ? saved : [];
        }

        function writeChecked(day, names) {
            const all = readCheckedMap();
            if (names.length) all[day] = names; else delete all[day];
            storeSet(SHOP_CHECKED_KEY, JSON.stringify(all));
        }

        function toggleShopItem(name, checked) {
            const names = readChecked(currentDay);
            const next = checked
                ? (names.includes(name) ? names : names.concat(name))
                : names.filter(n => n !== name);
            writeChecked(currentDay, next);
        }

        // Clearing checks applies only to the day being viewed — that is the list the
        // user sees, so wiping progress from other days as a side effect would be
        // an unpleasant surprise in the middle of the store. We ask, because a click can happen by accident.
        function resetShopChecks() {
            if (!readChecked(currentDay).length) return;
            if (!confirm('Wyczyścić odhaczenia na liście zakupów dla dnia ' + currentDay + '?')) return;
            writeChecked(currentDay, []);
            renderShoppingList();
        }

        // A product dropped out of the day (e.g. after a recipe change) — its check must
        // be dropped with it, otherwise it would come back on the next plan edit.
        function pruneChecked(day, names) {
            const saved = readChecked(day);
            const kept = saved.filter(n => names.includes(n));
            if (kept.length !== saved.length) writeChecked(day, kept);
        }

        // The product name goes into the data-name attribute, so it must not break
        // the quotes. The name set doesn't contain them, but it's cheaper to handle it here than
        // later hunt down why one product loses its check.
        function escapeAttr(text) {
            return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        }

        function renderShoppingList() {
            const grid = document.getElementById('shopping-grid');
            const title = document.getElementById('shopping-title');
            title.innerText = `Lista Zakupów`;
            grid.innerHTML = '';

            const dayMeals = mealsDB.filter(m => m.day === currentDay);
            if (dayMeals.length === 0) {
                grid.innerHTML = '<div class="placeholder-text">Lista zakupów dla tego dnia zostanie dodana wkrótce...</div>';
                return;
            }

            const totals = {};
            dayMeals.forEach(m => {
                if (!totals[m.product]) totals[m.product] = { amount: 0, unit: m.unit, category: getCategory(m.product) };
                totals[m.product].amount += m.amount;
            });

            // Extras for the shopping list by day (they do not affect the diet macros).
            // Day 2: ingredients for homemade pizza dough. Original recipe (woda 380 g,
            // drożdże świeże 40 g, cukier 2 łyżeczki, mąka typ 450 700 g, olej rzepakowy 40 g,
            // sól 1 łyżeczka) yields 1160 g of dough. The plan eats 498 g (177 g Oliwia + 321 g Albert),
            // so each ingredient is scaled by x0,43. The prefix [ciasto na pizzę] tells
            // them apart on the list (prefix, not suffix — this keeps them all aligned in a column).
            // Water, sugar and salt are listed too (usually at home anyway, but the user wants the full list
            // of dough ingredients on the list). Order as in the recipe.
            // We hide the ready-made dough — the user bakes their own (ingredients are above).
            const SHOPPING_EXTRAS = {
                2: {
                    add: [
                        { name: '[ciasto na pizzę] Mąka pszenna',   amount: 300,  unit: 'g',  category: '🌾 Spiżarnia / Suche' },
                        { name: '[ciasto na pizzę] Woda',           amount: 163,  unit: 'ml', category: '🌾 Spiżarnia / Suche' },
                        { name: '[ciasto na pizzę] Drożdże świeże', amount: 17,   unit: 'g',  category: '🌾 Spiżarnia / Suche' },
                        { name: '[ciasto na pizzę] Olej rzepakowy', amount: 17,   unit: 'g',  category: '🌾 Spiżarnia / Suche' },
                        { name: '[ciasto na pizzę] Cukier',         amount: 4,    unit: 'g',  category: '🌾 Spiżarnia / Suche' },
                        { name: '[ciasto na pizzę] Sól',            amount: 2.5,  unit: 'g',  category: '🌾 Spiżarnia / Suche' },
                    ],
                    hide: ['Ciasto pełnoziarniste (domowe)'],
                }
            };
            const extras = SHOPPING_EXTRAS[currentDay];
            if (extras) {
                (extras.hide || []).forEach(p => delete totals[p]);
                (extras.add || []).forEach(e => {
                    if (!totals[e.name]) totals[e.name] = { amount: 0, unit: e.unit, category: e.category };
                    totals[e.name].amount += e.amount;
                });
            }

            const categories = { "🥦 Warzywa i Owoce": [], "🥚 Nabiał i Jajka": [], "🥩 Mięso": [], "🌾 Spiżarnia / Suche": [], "🍱 Gotowe posiłki": [] };
            for (const [prod, data] of Object.entries(totals)) {
                categories[data.category].push({ name: prod, base: data.amount, unit: data.unit });
            }

            const checked = readChecked(currentDay);
            const shown = [];

            for (const [catName, items] of Object.entries(categories)) {
                if (items.length === 0) continue;
                const box = document.createElement('div');
                box.className = 'category-box';
                let itemsHtml = `<span class="category-name">${catName}</span><ul class="category-items">`;
                items.forEach(item => {
                    const total = item.base * currentMultiplier;
                    shown.push(item.name);
                    const on = checked.includes(item.name) ? ' checked' : '';
                    itemsHtml += `<li class="shop-item"><label class="shop-item-label"><input type="checkbox" class="shop-check"${on} data-name="${escapeAttr(item.name)}"><span class="item-text">${item.name} ${total.toLocaleString('pl-PL')} ${item.unit}</span></label></li>`;
                });
                itemsHtml += '</ul>';
                box.innerHTML = itemsHtml;
                grid.appendChild(box);
            }

            // One delegated listener on the grid instead of onclick on each item:
            // product names contain spaces, brackets and Polish characters, so putting
            // them in an onclick attribute asks for trouble. Assignment, not
            // addEventListener — repeated re-renders do not multiply handlers.
            grid.onchange = (e) => {
                const item = e.target.closest('.shop-check');
                if (item) toggleShopItem(item.dataset.name, item.checked);
            };
            pruneChecked(currentDay, shown);
        }

        function getCategory(prod) {
            return categoriesDB[prod] || "Inne";
        }

        // Days come from titles, not from mealsDB — a day without rows in mealsCSV
        // (e.g. not yet designed) should still show in the list and have empty content.
        function getDays() {
            return Object.keys(titles).map(Number).sort((a, b) => a - b);
        }

        // The day and tab survive a refresh. Without this every reload — including
        // "refresh because I'm adding to the shopping list" on a phone — would drop back to day 1.
        function readSavedDay() {
            const saved = Number(storeGet(UI_DAY_KEY));
            return getDays().includes(saved) ? saved : 1;
        }

        function readSavedTab() {
            const saved = storeGet(UI_TAB_KEY);
            return UI_TABS.includes(saved) ? saved : 'meals';
        }

        // The default value of direction is null, not 'none' — this way 'none'
        // can be passed explicitly (page start) to disable the day entry animation,
        // which has nothing to fake, since nobody navigated anywhere.
        function switchDay(dayNum, direction = null) {
            if (!getDays().includes(dayNum)) return;

            const prevDay = currentDay;
            const dir = direction
                ? direction
                : (dayNum > prevDay ? 'next' : dayNum < prevDay ? 'prev' : 'none');

            currentDay = dayNum;
            storeSet(UI_DAY_KEY, String(dayNum));
            document.querySelectorAll('.day-section').forEach(section => section.classList.remove('active'));
            renderDiet(dir);
            document.getElementById('page-title').innerText = titles[dayNum] || 'Dzień ' + dayNum;

            renderDayList();
            renderShoppingList();
            closeSidebar();
        }

        function switchTab(name) {
            storeSet(UI_TAB_KEY, name);
            document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === 'tab-' + name));
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.id === 'tab-btn-' + name));
            // Measurements are fetched only on the first visit to the tab.
            // Whoever never opens it does not pay for a failed request at startup —
            // the app outside the Cele tab works without a server anyway.
            if (name === 'cele' && !measurementsRequested) {
                measurementsRequested = true;
                loadMeasurements();
            }
        }

        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const open = sidebar.classList.toggle('open');
            document.getElementById('sidebar-backdrop').classList.toggle('open', open);
            document.getElementById('sidebar-toggle').setAttribute('aria-expanded', open);
            // While the overlay is open the page does not scroll under the finger.
            document.body.classList.toggle('sidebar-open', open);
        }

        function closeSidebar() {
            document.getElementById('sidebar').classList.remove('open');
            document.getElementById('sidebar-backdrop').classList.remove('open');
            document.getElementById('sidebar-toggle').setAttribute('aria-expanded', 'false');
            document.body.classList.remove('sidebar-open');
        }

        function updateMultiplier(multiplier) {
            currentMultiplier = multiplier;
            document.querySelectorAll('.multiplier-btn').forEach(btn => btn.classList.remove('active'));
            document.getElementById('mul-' + multiplier).classList.add('active');
            renderShoppingList();
        }

        function searchMeals() {
            const query = document.getElementById('meal-search').value.toLowerCase();
            const resultsDiv = document.getElementById('search-results');

            if (!query) {
                resultsDiv.style.display = 'none';
                return;
            }

            const matches = mealsDB.filter(m =>
                m.meal.toLowerCase().includes(query) ||
                m.product.toLowerCase().includes(query)
            );

            if (matches.length === 0) {
                resultsDiv.innerHTML = '<div class="search-item search-empty">Brak wyników...</div>';
                resultsDiv.style.display = 'block';
                return;
            }

            const uniqueResults = [];
            const seen = new Set();
            matches.forEach(m => {
                const key = `${m.day}-${m.meal}`;
                if (!seen.has(key)) {
                    uniqueResults.push({ day: m.day, meal: m.meal });
                    seen.add(key);
                }
            });

            resultsDiv.innerHTML = uniqueResults.map(res => `
                <div class="search-item" onclick="selectSearchResult(${res.day}, '${res.meal}')">
                    <span>${res.meal}</span>
                    <span class="day-tag">Dzień ${res.day}</span>
                </div>
            `).join('');
            resultsDiv.style.display = 'block';
        }

        function selectSearchResult(day, mealName) {
            switchDay(day);
            switchTab('meals');
            document.getElementById('meal-search').value = '';
            document.getElementById('search-results').style.display = 'none';

            setTimeout(() => {
                const rows = document.querySelectorAll('.meal-name');
                rows.forEach(row => {
                    if (row.innerText === mealName) {
                        row.classList.add('flash');
                        setTimeout(() => row.classList.remove('flash'), 2000);
                    }
                });
            }, 100);
        }

        function applyTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            const btn = document.getElementById('theme-toggle');
            if (btn) {
                const toDark = theme !== 'dark';
                btn.innerText = toDark ? '🌙' : '☀️';
                btn.setAttribute('aria-label', toDark ? 'Włącz ciemny motyw' : 'Włącz jasny motyw');
                btn.title = toDark ? 'Włącz ciemny motyw' : 'Włącz jasny motyw';
            }
        }

        function toggleTheme() {
            const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            // file:// may block localStorage — a failed write must not break the toggle.
            try { localStorage.setItem('hit-macros-theme', next); } catch (e) {}
        }

        const AUDIT_PROMPT = `Działaj jako Główny Audytor i Analityk Danych Żywieniowych. Twoim zadaniem jest przeprowadzenie pełnego audytu matematycznego i spójności planu diety na podstawie załączonego pliku HTML oraz danych z serwisu: https://kalkulatorkalorii.net/tabela-kalorii.

KRYTYCZNY WYMÓG: Musisz opierać się na danych wyekstrahowanych bezpośrednio z załączonego pliku .html (sekcje productsCSV i mealsCSV).

TWOJE ZADANIA (WYKONAJ PO KOLEJNOŚCI):

1. ANALIZA I EKSTRAKCJA DANYCH:
- Z załączonego pliku wyodrębnij aktualną bazę produktów (productsCSV) oraz plan posiłków dla dnia, o który poproszę.
- Pobierz z serwisu kalkulatorkalorii.net aktualne wartości dla wszystkich składników występujących w tym dniu.

2. AUDYT MATEMATYKI POSIŁKÓW:
- Dla każdego posiłku w danym dniu przelicz: (Wartość z tabeli * Gramatura) / 100.
- Porównaj otrzymany wynik z sumami wyświetlanymi w tabeli w pliku HTML.
- Wskaż każdą różnicę powyżej 5 kcal lub 1g makro.

3. AUDYT SUMY DZIENNEj:
- Zsumuj obliczone wartości wszystkich posiłków.
- Porównaj wynik z sumą dzienną widoczną w pliku HTML.
- Zweryfikuj, czy procentowy rozkład makro jest poprawny.

4. TEST SPÓJNOŚCI I OPTYMALIZACJA:
- TEST PRODUKTÓW WIDM: Sprawdź, czy każdy produkt użyty w posiłkach istnieje w bazie productsCSV. Wypisz brakujące pozycje.
- WERYFIKACJA WARTOŚCI: Jeśli wartości w bazie productsCSV różnią się od tych w serwisie, przygotuj poprawiony wpis CSV.

---
INSTRUKCJA DLA UŻYTKOWNIKA:
Przy wysyłaniu tego promptu, koniecznie załącz plik dieta.html i napisz, który dzień (np. "Dzień 1") ma zostać poddany audytowi.

OCZEKIWANY FORMAT ODPOWIEDZI:
1. [POPRAWKI CSV] - tylko jeśli znaleziono błędy w wartościach produktów lub brakuje pozycji.
2. [RAPORT AUDYTU]:
   - Posiłki: [Zgodne / Błędy w posiłku X...]
   - Suma Dnia: [Zgodna / Błąd w sumie...]
   - Spójność: [Brak produktów widm / Znaleziono produkty widma: ...]
   - Werdykt: [ZATWIERDZONO / WYMAGA POPRAWKI]`;

        const BALANCE_PROMPT = `Działaj jako Ekspert ds. Dietetyki i Optymalizacji Makroskładników. Twoim zadaniem jest zwalidować, czy plan posiłków w załączonym pliku HTML zgadza się z celami kalorycznymi i zaproponować precyzyjne poprawki gramatur.

CELE KALORYCZNE (TARGETS):
- Oliwia: 1800 kcal (Margines błędu: +/- 150 kcal)
- Albert: 2800 kcal (Margines błędu: +/- 200 kcal)

TWOJE ZADANIA (WYKONAJ PO KOLEJNOŚCI):

1. ANALIZA OBECNEGO STANU:
- Wyekstrahuj z pliku HTML bazę produktów (productsCSV) i plan posiłków (mealsCSV) dla wskazanego dnia.
- Oblicz aktualną sumę kalorii i makroskładników dla Oliwii i Alberta.

2. WALIDACJA CELÓW:
- Sprawdź, czy obecne sumy mieszczą się w marginesie błędu.
- Jeśli suma jest poza marginesem, określ, czy jest to niedobór czy nadwyżka.

3. PROPOZYCJA POPRAWEK (Jeśli suma nie jest zgodna):
- Zaproponuj zmiany w gramaturach konkretnych składników, aby osiągnąć cel kcal.
- WAŻNE: Zachowaj proporcje makroskładników (Białko/Tłuszcz/Węglowodany) tak, aby dieta pozostała zbilansowana.
- Podaj dokładnie: "Produkt X: zmiana z 100g na 120g (+20g)".

4. GENEROWANIE POPRAWIONEGO KODU:
- Przygotuj zaktualizowany fragment mealsCSV dla tego dnia z nowymi gramaturami.

---
INSTRUKCJA DLA UŻYTKOWNIKA:
Załącz plik dieta.html i napisz, który dzień ma zostać zoptymalizowany (np. "Zbalansuj Dzień 1").

OCZEKIWANY FORMAT ODPOWIEDZI:
1. [ANALIZA]: Aktualne kcal vs Target (Oliwia i Albert).
2. [PROPOZYCJE ZMIAN]: Lista konkretnych zmian w gramaturach.
3. [ZAKTUALIZOWANY mealsCSV]: Gotowy fragment kodu do wklejenia.
4. [WERDYKT]: Czy po zmianach cele zostały osiągnięte?`;

        function copyPrompt(type) {
            const prompt = type === 'audit' ? AUDIT_PROMPT : BALANCE_PROMPT;
            const btnId = type === 'audit' ? 'copy-audit-btn' : 'copy-balance-btn';

            async function performCopy() {
                if (navigator.clipboard && window.isSecureContext) {
                    try {
                        await navigator.clipboard.writeText(prompt);
                        return true;
                    } catch (err) {
                        console.error('Clipboard API failed', err);
                    }
                }

                const textArea = document.createElement("textarea");
                textArea.value = prompt;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                textArea.style.top = "0";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    const successful = document.execCommand('copy');
                    document.body.removeChild(textArea);
                    return successful;
                } catch (err) {
                    document.body.removeChild(textArea);
                    console.error('Fallback copy failed', err);
                    return false;
                }
            }

            performCopy().then(success => {
                if (success) {
                    const btn = document.getElementById(btnId);
                    const oldText = btn.innerText;
                    btn.innerText = '✅ Skopiowano!';
                    setTimeout(() => btn.innerText = oldText, 2000);
                } else {
                    alert('Nie udało się skopiować prompta.');
                }
            });
        }

        function renderDayList() {
            const days = getDays();
            document.getElementById('day-list').innerHTML = days.map(day =>
                `<button class="day-btn ${day === currentDay ? 'active' : ''}" onclick="switchDay(${day})">
                    <span class="day-status">${dayStatus(day)}</span>
                    <span class="day-num">Dzień ${day}</span>
                    <span class="day-name">${titles[day] || 'Dzień ' + day}</span>
                </button>`
            ).join('');
        }

        /* ============================================================
           Weekly measurements (Cele tab)

           Only place in the app that talks to the network. Everything else — including
           with opening the file from disk (file://) — works without it.

           Data lives in measurements.json in the repo on GitHub, not on your
           disk: Pages serves this file, so the page shows the last save
           even with the computer switched off. Saving goes through the GitHub
           Contents API and requires a token that lives only in localStorage
           of the browser — never in the repo, code, or URL. Without a token
           the Cele tab is read-only.
           ============================================================ */

        const MEAS_REPO = 'albert-kozera/hit-macros';
        const MEAS_BRANCH = 'main';
        const MEAS_FILE = 'measurements.json';
        const MEAS_API_URL = 'https://api.github.com/repos/' + MEAS_REPO + '/contents/' + MEAS_FILE;
        // Reading without a token: Pages CDN, no API rate limit and no one else's credentials.
        // Pages caches via Fastly (max-age=600), so the file can be up to ~10 min old —
        // that is why with a token we read from the API instead.
        const MEAS_READ_URL = 'https://albert-kozera.github.io/hit-macros/' + MEAS_FILE;
        const MEAS_TOKEN_KEY = 'hit-macros-gh-token';

        // Table column order. Biceps is kept in the database as two fields (left/right),
        // but shown in one cell as "32 L, 31 P" — as it always was.
        const MEAS_FIELDS = [
            ['weight'], ['waist'], ['belly'], ['thigh'], ['chest'],
            ['bicepsL', 'bicepsP']
        ];

        // What goes into the charts — one tile per metric. Biceps has two series (L/P),
        // the rest one each. This order determines the order of the tiles.
        const MEAS_METRICS = [
            { title: 'Waga', unit: 'kg', series: [['weight', 'Waga']] },
            { title: 'Talia', unit: 'cm', series: [['waist', 'Talia']] },
            { title: 'Brzuch', unit: 'cm', series: [['belly', 'Brzuch']] },
            { title: 'Udo', unit: 'cm', series: [['thigh', 'Udo']] },
            { title: 'Klatka', unit: 'cm', series: [['chest', 'Klatka']] },
            { title: 'Biceps', unit: 'cm', series: [['bicepsL', 'Lewy'], ['bicepsP', 'Prawy']] }
        ];

        const MEAS_VIEW_KEY = 'hit-macros-meas-view';

        let measurementsDB = [];
        let measurementsRequested = false;
        let measurementsStatusTimer = null;

        /* --- GitHub token (kept only in this browser) --- */

        function readMeasToken() {
            try {
                return localStorage.getItem(MEAS_TOKEN_KEY) || '';
            } catch (e) {
                return '';   // file:// may block localStorage
            }
        }

        function storeMeasToken(token) {
            try {
                if (token) {
                    localStorage.setItem(MEAS_TOKEN_KEY, token);
                } else {
                    localStorage.removeItem(MEAS_TOKEN_KEY);
                }
            } catch (e) {}
        }

        function measCanEdit() {
            return readMeasToken() !== '';
        }

        /* GitHub returns file content as base64. We encode via TextEncoder/TextDecoder,
           because plain btoa/atob breaks on non-ASCII characters. */
        function b64encode(text) {
            let binary = '';
            new TextEncoder().encode(text).forEach(byte => { binary += String.fromCharCode(byte); });
            return btoa(binary);
        }

        function b64decode(base64) {
            const binary = atob(base64.replace(/\s/g, ''));
            return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
        }

        /** One request to the Contents API. Translates GitHub error codes into human-readable messages. */
        async function ghRequest(method, body) {
            const options = {
                method: method,
                headers: {
                    'Authorization': 'Bearer ' + readMeasToken(),
                    'Accept': 'application/vnd.github+json'
                },
                cache: 'no-store'
            };
            if (body !== undefined) {
                options.headers['Content-Type'] = 'application/json';
                options.body = JSON.stringify(body);
            }

            const response = await fetch(MEAS_API_URL, options);
            if (response.status === 401 || response.status === 403) {
                throw new Error('GitHub odrzucił token — potrzebne uprawnienie Contents: Read and write');
            }
            if (response.status === 409) {
                throw new Error('ktoś zapisał pomiary wcześniej — kliknij ↻ Odśwież i spróbuj ponownie');
            }
            let payload = null;
            try {
                payload = await response.json();
            } catch (e) {}
            if (!response.ok) {
                throw new Error(payload && payload.message ? payload.message : 'HTTP ' + response.status);
            }
            return payload;
        }

        /** Reads the whole file. Returns { sha, rows } — sha is needed for saving. */
        async function readMeasFile() {
            const payload = await ghRequest('GET');
            let parsed;
            try {
                parsed = JSON.parse(b64decode(payload.content));
            } catch (e) {
                throw new Error(MEAS_FILE + ' nie jest poprawnym JSON-em');
            }
            return { sha: payload.sha, rows: Array.isArray(parsed.rows) ? parsed.rows : [] };
        }

        /**
         Saves the whole array in one commit. The file is a few kilobytes, so there is no
         point in partial saves, and every change stays in the repo history.
         The passed sha acts as a lock: if someone saved in the meantime, GitHub
         refuses and we overwrite nothing.
         */
        async function writeMeasFile(sha, rows, message) {
            await ghRequest('PUT', {
                message: message,
                content: b64encode(JSON.stringify({ rows: rows }, null, 2) + '\n'),
                sha: sha,
                branch: MEAS_BRANCH
            });
        }

        /* --- Charts / table toggle (Cele tab) --- */

        /** Charts by default; a saved choice overrides the default. */
        function readMeasView() {
            try {
                return localStorage.getItem(MEAS_VIEW_KEY) === 'table' ? 'table' : 'charts';
            } catch (e) {
                return 'charts';   // file:// may block localStorage
            }
        }

        function applyMeasView(view) {
            const container = document.getElementById('meas-views');
            if (!container) return;
            const charts = view !== 'table';
            container.dataset.view = charts ? 'charts' : 'table';
            const button = document.getElementById('meas-view-btn');
            // The label says what happens on click — not which view we are in.
            if (button) button.textContent = charts ? '📋 Tabelka' : '📈 Wykresy';
            try { localStorage.setItem(MEAS_VIEW_KEY, charts ? 'charts' : 'table'); } catch (e) {}
        }

        function toggleMeasView() {
            const container = document.getElementById('meas-views');
            const current = container && container.dataset.view;
            applyMeasView(current === 'table' ? 'charts' : 'table');
        }

        /* --- Charts: inline SVG built as a string, no library --- */

        // Coordinates in the viewBox; SVG scales via CSS, so these numbers are nominal.
        const MEAS_CHART = { w: 220, h: 96, padL: 36, padR: 12, padT: 10, padB: 20 };

        /**
         Collects the measured points of a series in week order. A missing measurement simply
         is skipped — it never counts as zero. The line runs through all points,
         including when weeks are skipped between them: a waist measured only in week 1
         and week 4 would otherwise give two lonely dots and no trend.
         */
        function measPoints(rows, field) {
            return rows
                .filter(row => !isEmptyValue(row[field]))
                .map(row => ({ week: row.week, value: row[field] }));
        }

        function buildChart(rows, metric, person) {
            const { w, h, padL, padR, padT, padB } = MEAS_CHART;
            const plotW = w - padL - padR;
            const plotH = h - padT - padB;

            const values = [];
            metric.series.forEach(([field]) => {
                rows.forEach(row => { if (!isEmptyValue(row[field])) values.push(row[field]); });
            });
            if (!values.length) return '<div class="meas-chart-empty">brak danych</div>';

            const weeks = rows.map(row => row.week);
            const minWeek = Math.min.apply(null, weeks);
            const maxWeek = Math.max.apply(null, weeks);

            // Scale: lo/hi is the range with a margin (so the line does not stick to the edges),
            // but grid lines and labels are drawn at the real extreme values — otherwise
            // the axes would show rounded numbers that are not in the data.
            const dataMin = Math.min.apply(null, values);
            const dataMax = Math.max.apply(null, values);
            let lo = dataMin;
            let hi = dataMax;
            if (hi - lo < 0.5) {
                lo = dataMin - 1;                 // one measurement or a flat line
                hi = dataMax + 1;
            } else {
                const margin = (hi - lo) * 0.15;
                lo -= margin;
                hi += margin;
            }

            const x = week => maxWeek === minWeek
                ? padL + plotW / 2
                : padL + ((week - minWeek) / (maxWeek - minWeek)) * plotW;
            const y = value => padT + ((hi - value) / (hi - lo)) * plotH;
            const round = number => number.toFixed(1);

            const parts = [];
            [dataMax, dataMin].forEach(value => {
                parts.push(`<line class="meas-grid" x1="${padL}" y1="${round(y(value))}"` +
                    ` x2="${padL + plotW}" y2="${round(y(value))}"/>`);
                parts.push(`<text class="meas-axis" x="${padL - 5}" y="${round(y(value) + 3.5)}"` +
                    ` text-anchor="end">${formatMeasNumber(value)}</text>`);
            });

            const labelY = padT + plotH + 14;
            if (maxWeek === minWeek) {
                parts.push(`<text class="meas-axis" x="${round(padL + plotW / 2)}" y="${labelY}"` +
                    ` text-anchor="middle">tydz. ${minWeek}</text>`);
            } else {
                parts.push(`<text class="meas-axis" x="${padL}" y="${labelY}"` +
                    ` text-anchor="start">tydz. ${minWeek}</text>`);
                parts.push(`<text class="meas-axis" x="${padL + plotW}" y="${labelY}"` +
                    ` text-anchor="end">tydz. ${maxWeek}</text>`);
            }

            metric.series.forEach(([field, seriesLabel], index) => {
                const alt = index > 0 ? ' alt' : '';
                const points = measPoints(rows, field);
                if (points.length > 1) {
                    const coords = points
                        .map(p => round(x(p.week)) + ',' + round(y(p.value)))
                        .join(' ');
                    parts.push(`<polyline class="meas-line${alt}" points="${coords}"/>`);
                }
                points.forEach(p => {
                    parts.push(`<circle class="meas-dot${alt}" cx="${round(x(p.week))}"` +
                        ` cy="${round(y(p.value))}" r="3"><title>Tydzień ${p.week}: ` +
                        `${formatMeasNumber(p.value)} ${metric.unit} — ${seriesLabel}</title></circle>`);
                });
            });

            return `<svg class="meas-chart-svg" viewBox="0 0 ${w} ${h}" role="img"` +
                ` aria-label="Wykres: ${metric.title}, ${person}">${parts.join('')}</svg>`;
        }

        function buildChartCard(rows, metric, person) {
            const legend = metric.series.length > 1
                ? '<div class="meas-legend">' + metric.series.map(([, label], index) =>
                    `<span><i class="meas-swatch${index > 0 ? ' alt' : ''}"></i>${label}</span>`
                ).join('') + '</div>'
                : '';
            return '<div class="meas-chart">' +
                `<div class="meas-chart-title">${metric.title} (${metric.unit})</div>` +
                buildChart(rows, metric, person) + legend + '</div>';
        }

        function renderCharts() {
            ['Oliwia', 'Albert'].forEach(person => {
                const box = document.getElementById('meas-charts-' + person.toLowerCase());
                if (!box) return;
                const rows = measurementsDB
                    .filter(m => m.person === person)
                    .sort((a, b) => a.week - b.week);
                box.innerHTML = rows.length === 0
                    ? '<div class="meas-chart-empty">Brak pomiarów — dodaj pierwszy tydzień.</div>'
                    : MEAS_METRICS.map(metric => buildChartCard(rows, metric, person)).join('');
            });
            renderSummary();   // summary always matches the table and charts
        }

        // Weight goals in kg — kept here because this is the only place where progress is computed.
        const WEIGHT_GOALS = { Oliwia: 60, Albert: 100 };

        // Computes progress from weight measurements: from the first to the last week with a weight.
        // Pace and estimate use the same range, so they are consistent with what the table shows.
        function summarizeWeight(person) {
            const rows = measurementsDB
                .filter(m => m.person === person && !isEmptyValue(m.weight))
                .sort((a, b) => a.week - b.week);
            if (rows.length === 0) return null;

            const first = rows[0];
            const last = rows[rows.length - 1];
            const goal = WEIGHT_GOALS[person];
            const lostKg = first.weight - last.weight;
            const weeks = last.week - first.week;
            const perWeek = weeks > 0 ? lostKg / weeks : null;
            const toGoal = last.weight - goal;
            const totalToLose = first.weight - goal;

            const waists = rows.filter(m => !isEmptyValue(m.waist));
            const waistChange = waists.length >= 2
                ? waists[waists.length - 1].waist - waists[0].waist
                : null;

            return {
                startWeek: first.week,
                startKg: first.weight,
                lastWeek: last.week,
                lastKg: last.weight,
                lostKg,
                lostPct: lostKg / first.weight * 100,
                perWeek,
                toGoal,
                progressPct: totalToLose > 0 ? lostKg / totalToLose * 100 : null,
                etaWeeks: perWeek > 0 && toGoal > 0 ? Math.ceil(toGoal / perWeek) : null,
                waistChange
            };
        }

        function renderSummary() {
            const box = document.getElementById('meas-summary');
            if (!box) return;
            box.innerHTML = ['Oliwia', 'Albert'].map(person => {
                const cls = person.toLowerCase();
                const s = summarizeWeight(person);
                if (!s) {
                    return `<div class="target-card ${cls}"><h3>${person}</h3>` +
                        '<div class="meas-chart-empty">Brak pomiarów wagi.</div></div>';
                }
                const goal = WEIGHT_GOALS[person];
                const reached = s.toGoal <= 0;
                const items = [
                    ['Start (tydz. ' + s.startWeek + ')', formatNum(s.startKg) + ' kg'],
                    ['Obecnie (tydz. ' + s.lastWeek + ')', formatNum(s.lastKg) + ' kg'],
                    [s.lostKg >= 0 ? 'Zrzucono' : 'Przybyło',
                        formatNum(Math.abs(s.lostKg)) + ' kg (' + formatNum(Math.abs(s.lostPct)) + ' %)'],
                    ['Do celu (' + goal + ' kg)',
                        reached ? 'cel osiągnięty ✅' : formatNum(s.toGoal) + ' kg'],
                    ['Postęp do celu', s.progressPct === null ? '—' : formatNum(s.progressPct) + ' %'],
                    ['Tempo / tydz.', s.perWeek === null ? '—' : formatNum(s.perWeek) + ' kg'],
                    ['Szacunek', s.etaWeeks === null ? '—' : '~' + s.etaWeeks + ' tyg.'],
                    ['Talia', s.waistChange === null ? '—' :
                        (s.waistChange > 0 ? '+' : '') + formatNum(s.waistChange) + ' cm']
                ];
                return `<div class="target-card ${cls}"><h3>${person}</h3><div class="target-grid">` +
                    items.map(([label, value]) =>
                        `<div class="target-item"><span class="target-label">${label}</span>` +
                        `<span class="target-value">${value}</span></div>`
                    ).join('') +
                    '</div></div>';
            }).join('');
        }

        async function loadMeasurements() {
            showMeasurementsStatus('Wczytywanie…', 'info');
            try {
                if (measCanEdit()) {
                    // With a token we read from the API: data is always fresh and we need the sha anyway.
                    measurementsDB = (await readMeasFile()).rows;
                } else {
                    const response = await fetch(MEAS_READ_URL, { cache: 'no-cache' });
                    if (!response.ok) {
                        throw new Error('HTTP ' + response.status);
                    }
                    const parsed = await response.json();
                    measurementsDB = Array.isArray(parsed.rows) ? parsed.rows : [];
                }
                renderMeasurements();
                showMeasurementsStatus('Załadowano ' + measurementsDB.length + ' wierszy.', 'ok');
            } catch (e) {
                measurementsDB = [];
                renderMeasurementsError();
                showMeasurementsStatus('Nie udało się wczytać pomiarów (' + e.message + ').', 'error');
            }
        }

        function renderMeasurements() {
            // Without a token there is nothing to write with, so cells get neither onclick,
            // nor a cursor, and ✕ disappears. The rest of the table looks the same.
            const editable = measCanEdit();

            ['Oliwia', 'Albert'].forEach(person => {
                const tbody = document.getElementById('measurements-' + person.toLowerCase());
                const rows = measurementsDB
                    .filter(m => m.person === person)
                    .sort((a, b) => a.week - b.week);

                if (rows.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="8" class="meas-empty">Brak pomiarów — dodaj pierwszy tydzień.</td></tr>';
                    return;
                }
                tbody.innerHTML = rows.map(row => {
                    const cells = MEAS_FIELDS.map(fields => {
                        const empty = fields.every(field => isEmptyValue(row[field]));
                        // A cell with two fields (biceps) must not break inside "32 L, 31 P".
                        const wide = fields.length > 1 ? ' meas-cell-wide' : '';
                        const edit = editable
                            ? ` title="Kliknij, żeby edytować"` +
                              ` onclick="startEditCell(this, ${row.id}, ${fieldsLiteral(fields)})"`
                            : '';
                        return `<td class="meas-cell${wide}${empty ? ' no-data' : ''}"${edit}>` +
                            cellText(row, fields) + '</td>';
                    }).join('');
                    const remove = editable
                        ? `<td class="meas-actions">` +
                          `<button class="meas-del" title="Usuń tydzień ${row.week}"` +
                          ` onclick="deleteMeasurementRow(${row.id}, '${person}', ${row.week})">✕</button>` +
                          `</td>`
                        : '<td class="meas-actions"></td>';
                    return `<tr><td class="meas-week">${row.week}</td>${cells}${remove}</tr>`;
                }).join('');
            });
            renderCharts();   // tables and charts always show the same state
        }

        function renderMeasurementsError() {
            ['oliwia', 'albert'].forEach(person => {
                document.getElementById('measurements-' + person).innerHTML =
                    '<tr><td colspan="8" class="meas-empty">Nie udało się wczytać pomiarów.</td></tr>';
                document.getElementById('meas-charts-' + person).innerHTML =
                    '<div class="meas-chart-empty">Nie udało się wczytać pomiarów.</div>';
            });
        }

        /** Replaces the cell with edit fields. fields is e.g. ['weight'] or ['bicepsL','bicepsP']. */
        function startEditCell(td, id, fields) {
            if (!measCanEdit()) return;   // without a token the cell does not even have onclick
            if (td.querySelector('input')) return;
            const row = measurementsDB.find(m => m.id === id);
            if (!row) return;

            td.dataset.fields = JSON.stringify(fields);
            // focusout instead of blur: blur does not bubble, and we want to catch focus leaving
            // the whole cell — otherwise moving L → P would save mid-edit.
            td.setAttribute('onfocusout', `handleMeasFocusOut(event, this, ${id})`);
            td.classList.remove('no-data');
            // With two fields (biceps) we mark them with a placeholder, not a separate <span>:
            // the placeholder sits inside the field and does not stretch the cell, which is narrow.
            const multi = fields.length > 1;
            td.innerHTML = fields.map((field, index) => {
                const placeholder = multi ? ` placeholder="${index === 0 ? 'L' : 'P'}"` : '';
                return `<input class="meas-input${multi ? ' tight' : ''}" type="text" inputmode="decimal"` +
                    placeholder +
                    ` value="${isEmptyValue(row[field]) ? '' : formatMeasNumber(row[field])}"` +
                    ` onkeydown="handleMeasKey(event)">`;
            }).join('');

            const first = td.querySelector('input');
            first.focus();
            first.select();
        }

        function handleMeasKey(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                event.target.blur();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                event.target.closest('td').dataset.cancel = '1';
                event.target.blur();
            }
        }

        function handleMeasFocusOut(event, td, id) {
            if (td.contains(event.relatedTarget)) return;   // focus stayed in the same cell
            commitEditCell(td, id);
        }

        function commitEditCell(td, id) {
            if (td.dataset.committed) return;   // two fields = two focusouts, we save once
            td.dataset.committed = '1';

            const row = measurementsDB.find(m => m.id === id);
            const fields = JSON.parse(td.dataset.fields);
            if (!row) return;

            if (td.dataset.cancel) {
                renderMeasCell(td, row, fields);
                return;
            }

            const inputs = td.querySelectorAll('input');
            const updated = Object.assign({}, row);
            for (let i = 0; i < fields.length; i++) {
                const parsed = parseMeasValue(inputs[i].value);
                if (parsed === undefined) {
                    showMeasurementsStatus('„' + inputs[i].value + '” to nie liczba — wpisz np. 69,5.', 'error');
                    renderMeasCell(td, row, fields);
                    return;
                }
                updated[fields[i]] = parsed;
            }

            if (!fields.some(field => updated[field] !== row[field])) {
                renderMeasCell(td, row, fields);   // nothing changed, no need to ask the server
                return;
            }
            saveMeasurement(updated, td, fields);
        }

        async function saveMeasurement(updated, td, fields) {
            try {
                const file = await readMeasFile();
                const index = file.rows.findIndex(m => m.id === updated.id);
                if (index === -1) {
                    throw new Error('ten wiersz zniknął z pliku — kliknij ↻ Odśwież');
                }
                file.rows[index] = updated;
                await writeMeasFile(file.sha, file.rows,
                    'Update measurements: ' + updated.person + ' week ' + updated.week);

                const local = measurementsDB.findIndex(m => m.id === updated.id);
                if (local !== -1) measurementsDB[local] = updated;
                renderMeasCell(td, updated, fields);
                // Charts live in a separate DOM subtree, so redrawing them does not eat the
                // click the focusout is aiming at — unlike the table.
                renderCharts();
                showMeasurementsStatus('Zapisano tydzień ' + updated.week + '.', 'ok');
            } catch (e) {
                showMeasurementsStatus('Nie udało się zapisać: ' + e.message, 'error');
                const row = measurementsDB.find(m => m.id === updated.id);
                if (row) renderMeasCell(td, row, fields);   // revert to the state from the file
            }
        }

        /**
         Redraws a single cell after editing. Deliberately we do not re-render the whole table:
         focusout fires during a click, and replacing the DOM at that moment would swallow
         the click on the button the user was aiming at.
         */
        function renderMeasCell(td, row, fields) {
            delete td.dataset.fields;
            delete td.dataset.committed;
            delete td.dataset.cancel;
            td.removeAttribute('onfocusout');
            td.classList.toggle('no-data', fields.every(field => isEmptyValue(row[field])));
            td.classList.toggle('meas-cell-wide', fields.length > 1);
            td.innerHTML = cellText(row, fields);
        }

        async function addMeasurementRow(person) {
            if (!measCanEdit()) return;
            try {
                const file = await readMeasFile();
                const weeks = file.rows.filter(m => m.person === person).map(m => m.week);
                const week = weeks.length ? Math.max.apply(null, weeks) + 1 : 1;
                const ids = file.rows.map(m => m.id || 0);
                const row = { id: (ids.length ? Math.max.apply(null, ids) : 0) + 1, person: person, week: week };
                // All metrics explicitly null, so the row in the file has a complete set of fields.
                MEAS_FIELDS.forEach(group => group.forEach(field => { row[field] = null; }));

                file.rows.push(row);
                await writeMeasFile(file.sha, file.rows,
                    'Add measurements: ' + person + ' week ' + week);

                measurementsDB.push(row);
                renderMeasurements();
                showMeasurementsStatus('Dodano tydzień ' + week + ' (' + person + ').', 'ok');
            } catch (e) {
                showMeasurementsStatus('Nie udało się dodać tygodnia: ' + e.message, 'error');
            }
        }

        async function deleteMeasurementRow(id, person, week) {
            if (!measCanEdit()) return;
            if (!confirm('Usunąć tydzień ' + week + ' u osoby ' + person + '?')) return;
            try {
                const file = await readMeasFile();
                const rows = file.rows.filter(m => m.id !== id);
                if (rows.length === file.rows.length) {
                    throw new Error('ten wiersz już nie istnieje — kliknij ↻ Odśwież');
                }
                await writeMeasFile(file.sha, rows, 'Delete measurements: ' + person + ' week ' + week);

                measurementsDB = measurementsDB.filter(m => m.id !== id);
                renderMeasurements();
                showMeasurementsStatus('Usunięto tydzień ' + week + ' (' + person + ').', 'ok');
            } catch (e) {
                showMeasurementsStatus('Nie udało się usunąć: ' + e.message, 'error');
            }
        }

        /** Empty field = no measurement (null). undefined = typed nonsense, we don't save it. */
        function parseMeasValue(text) {
            const trimmed = (text || '').trim();
            if (trimmed === '') return null;
            const normalized = trimmed.replace(',', '.');
            if (!/^\d+(\.\d+)?$/.test(normalized)) return undefined;
            const value = parseFloat(normalized);
            return isNaN(value) ? undefined : value;
        }

        function isEmptyValue(value) {
            return value === null || value === undefined;
        }

        /** 69.5 → "69,5"; 78 → "78". */
        function formatMeasNumber(value) {
            return value.toLocaleString('pl-PL', { maximumFractionDigits: 1 });
        }

        /** Biceps is joined from two fields into one cell to keep the old format. */
        function cellText(row, fields) {
            const values = fields.map(field => row[field]);
            if (values.every(isEmptyValue)) return '—';
            return values
                .map((value, index) => (isEmptyValue(value) ? '—' : formatMeasNumber(value)) +
                    (fields.length > 1 ? (index === 0 ? ' L' : ' P') : ''))
                .join(', ');
        }

        function fieldsLiteral(fields) {
            return '[' + fields.map(field => "'" + field + "'").join(', ') + ']';
        }

        /* --- Token: connecting, disconnecting and the read-only state --- */

        /**
         Without a token the Cele tab is a preview: we hide everything that writes,
         and show a sentence on how to unlock editing.
         */
        function applyMeasReadOnly() {
            const editable = measCanEdit();
            const container = document.getElementById('meas-views');
            if (container) container.classList.toggle('readonly', !editable);
            const hint = document.getElementById('meas-hint');
            if (hint) hint.hidden = editable;
            const button = document.getElementById('meas-connect-btn');
            if (button) button.textContent = editable ? '🔓 Rozłącz' : '🔑 Podaj token';
        }

        function onMeasConnectClick() {
            if (measCanEdit()) {
                if (!confirm('Rozłączyć? Token zniknie z tej przeglądarki, a pomiary staną się tylko do odczytu.')) return;
                storeMeasToken('');
                applyMeasReadOnly();
                loadMeasurements();
                return;
            }
            const row = document.getElementById('meas-token-row');
            if (!row) return;
            row.hidden = !row.hidden;
            if (!row.hidden) {
                const input = document.getElementById('meas-token-input');
                if (input) { input.value = ''; input.focus(); }
            }
        }

        function saveMeasToken() {
            const input = document.getElementById('meas-token-input');
            const token = input ? input.value.trim() : '';
            if (!token) return;
            storeMeasToken(token);
            if (input) input.value = '';
            const row = document.getElementById('meas-token-row');
            if (row) row.hidden = true;
            applyMeasReadOnly();
            loadMeasurements();   // with a token we read from the API, not the CDN
        }

        function onMeasTokenKey(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                saveMeasToken();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                const row = document.getElementById('meas-token-row');
                if (row) row.hidden = true;
            }
        }

        function showMeasurementsStatus(text, kind) {
            const element = document.getElementById('measurements-status');
            if (!element) return;
            element.textContent = text || '';
            element.className = 'meas-status' + (kind ? ' ' + kind : '');
            if (measurementsStatusTimer) clearTimeout(measurementsStatusTimer);
            if (kind === 'ok') {
                measurementsStatusTimer = setTimeout(() => {
                    element.textContent = '';
                    element.className = 'meas-status';
                }, 3500);
            }
        }

        // Yield calculator: mass before processing (cooking, baking, etc.) and after.
        // Computes live; saves nothing. Splitting portions between people is a separate function.
        function formatNum(value) {
            return value.toLocaleString('pl-PL', { maximumFractionDigits: 1 });
        }

        // Splits the post-processing mass in proportion to how much each person had before processing.
        function updateYield() {
            const rawAlbert = parseFloat(document.getElementById('calc-raw-albert').value);
            const rawOliwia = parseFloat(document.getElementById('calc-raw-oliwia').value);
            const cooked = parseFloat(document.getElementById('calc-cooked').value);
            const box = document.getElementById('calc-result');

            const valid = [rawAlbert, rawOliwia, cooked].every(v => !isNaN(v) && v >= 0);
            const raw = rawAlbert + rawOliwia;
            if (!valid || raw <= 0) {
                box.innerHTML = '<p class="calc-empty">Wpisz masy obu osób i masę po obróbce, żeby zobaczyć wynik.</p>';
                return;
            }

            const yieldPct = cooked / raw * 100;
            const diff = raw - cooked;
            const diffPct = Math.abs(diff) / raw * 100;
            // Pasta or rice absorb water after cooking, so the result can be larger than the input mass.
            const changeRow = diff >= 0
                ? `<div class="calc-row"><span>Strata wagi</span><b>${formatNum(diff)} g (${formatNum(diffPct)} %)</b></div>`
                : `<div class="calc-row"><span>Przyrost wagi</span><b>${formatNum(-diff)} g (${formatNum(diffPct)} %)</b></div>`;

            const shareRow = (name, rawPerson) => {
                const share = rawPerson / raw * 100;
                const portion = cooked * rawPerson / raw;
                return `<div class="calc-row"><span>${name}</span><b>${formatNum(portion)} g (${formatNum(share)} %)</b></div>`;
            };

            box.innerHTML =
                `<div class="calc-row"><span>Wydajność</span><b>${formatNum(yieldPct)} %</b></div>` +
                changeRow +
                shareRow('Albert', rawAlbert) +
                shareRow('Oliwia', rawOliwia);
        }

        window.onload = () => {
            // The theme is already set by the script in <head>; here we only sync the button icon.
            applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
            applyMeasView(readMeasView());
            applyMeasReadOnly();   // with or without a token — decides the editing controls
            // Return to where the user was — the saved day and tab.
            // 'none' explicitly, because this is page start, not navigation: otherwise the day
            // would slide in with the „next" animation as if someone had just clicked it.
            switchDay(readSavedDay(), 'none');
            switchTab(readSavedTab());
        };
