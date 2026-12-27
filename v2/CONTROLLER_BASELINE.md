# 2.01.3c1 — riadenie súboja a rozhranie prezentácie (27.12.2026)

Podblok izolovaného riadenia súboja. Nemení katalóg, balans, mechaniky 2.01.3a/b, HTML/CSS, kalibračnú 3D scénu ani pôvodnú 1.x hru. Žiadny nový finálny vizuál.

## Rozhranie
`src/game/battle-controller.js`:
- `createBattleController({team,bossId,seed,ranks}, {publish,present,onPresentationError,eventTimeoutMs})` vytvorí jediný autoritatívny stav súboja.
- `snapshot()` poskytuje nemennú kópiu engine stavu a spoločný dátový model HUD/renderer: HP, štíty, stavové efekty, ruka s názvom/farbou/rankom/efektom a energiou, povolené ciele a dôvody nedostupnosti, kopy kariet, boss intent, revízia, fáza a povolenie ukončiť ťah. Žiadny kód grafického rozloženia.
- `dispatch({type:'playCard',cardId,targetId}, revision)` alebo `dispatch({type:'endTurn'}, revision)`: prijme iba aktuálnu revíziu; busy sa nastaví pred asynchrónnou prezentáciou. Neplatný, zastaraný, duplicitný alebo reentrantný príkaz nemení stav ani replay. Potvrdený príkaz je aplikovaný presne raz; po odomknutí musí ďalší príkaz niesť novú revíziu.
- `publish(snapshot)` je synchrónna notifikácia. Event front volá asynchrónne `present(event, context)` postupne, v poradí enginu. Kontext má revision/index/total, immutable before/after, akciu a AbortSignal. Počas prezentácie je autoritatívny stav už nový; budúci renderer nesmie animáciou vykonávať herné pravidlá. Pri prehratí udalostí vizuálny prechod dávky vychádza z before; na konci sa HUD/renderer synchronizuje so snapshotom after.
- `skipPresentation()` alebo chyba/timeout (predvolene 2500 ms na udalosť) zruší zvyšnú prezentáciu, zachová platný výsledok a uvoľní ovládanie; `dispose()` signál preruší, zakáže budúce akcie a notifikácie. Adaptér musí rešpektovať AbortSignal a nezanechávať neskoré vizuálne vedľajšie efekty; controller nezaručuje prerušenie cudzieho blokujúceho synchrónneho kódu. Chybný renderer nesmie meniť stav.
- `exportReplay()`, `replayBattle(record)`: verziovaný záznam počiatočného tímu/bossa/seed/rankov a prijatých príkazov; reprodukuje výsledok aj poradie udalostí. Nezaznamenáva časy ani chyby animácií. Neplatná verzia alebo nemožná akcia sa odmietne. Pri zmene nekompatibilných pravidiel zvýšiť RULES.schema; nejde o anticheat, uloženie kampane ani kompatibilitu so starými verziami.

## Rozsah
Je pripravený kontrakt pre skutočný renderer a HUD, ale controller ešte NIE JE pripojený na produkčné `main.js`, ani na campaign/profile-storage. Tento podblok používa testovacie adaptéry a existujúcu kalibračnú stránku (bez nového grafického ovládania). Nasleduje 2.01.3c2: session controller, načítanie/vytvorenie 2.0 profilu, pokus, výsledok, odmena/retry/reset s kontrolovaným zápisom a prechodmi. Konkrétny vizuál menu, HUD, kariet a animácií najprv ukázať používateľovi v chate; až po jeho schválení 2.01.3c3 – pripojenie UI a renderer portu.

## Reprodukcia
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/controller-browser.mjs
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/browser-smoke.mjs
```
- 50/50 unit PASS (37 predchádzajúcich + 13 controller testov; vrátane ôsmich kompletných bojových replayov a samostatného replay prehry).
- Produkčný build PASS (controller zatiaľ nie je vstupom produkčného UI).
- Controller browser runtime PASS 3/3 simulovaných viewportov (1280×720, 844×390, 390×844): skutočný WebGL existujúcej scény, dynamický import controllera, blokovanie druhého príkazu, zhodný replay, eventy a nezmenený legacy storage marker. Nie test klikateľného HUD, ktorý ešte neexistuje.
- Existujúci browser smoke PASS 3/3 viewporty + 2/2 WebGL fallback (nedostupný kontext a strata kontextu). Prvý pokus zlyhal kvôli chýbajúcej binárke systémového Chromium; náhradné Chromium 143 spustené z dočasnej inštalácie mimo repozitára. Fyzický mobil stále netestovaný.
- Regresný prebeh 512 základných a 544 vetvených kampaňových simulácií: výsledky identické s 2.01.3b (508/512 základ, 32/32 Hydra + 506/512 Keeper, 0 timeoutov).
