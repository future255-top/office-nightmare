# Office Nightmares 2.0 — izolované vývojové pracovisko

Tento adresár je **hrateľný technický prototyp, nie produkčná verzia**. 3D testovacia scéna používa provizórne geometrické značky; nejde o schválené modely hrdinov/bossov. Dizajn ostáva záväzný podľa `../ROADMAP_2.0.md` a nové pravidlá podľa `../GAMEPLAY_2.0.md`.

## Lokálny vývoj (Node >= 22.12)

```sh
cd v2
npm ci
npm test
npm run dev
npm run build
npm run preview
```

Otvoriť výhradne lokálnu adresu vypísanú Vite. Príkazy nemenia `../dist` ani pôvodnú hru. Lockfile pripína závislosti; Vite vytvára build do `v2/dist`, ktorý sa zatiaľ nepublikuje. Samostatný vývojový kľúč `office-nightmares:v2:dev:settings:v1` nesiaha na uloženia 1.x. Ak WebGL nie je podporovaný, pracovisko zobrazí explicitný fallback.

## Ďalší podblok

2.03.2b – prvý skutočný Chronos 3D WIP podľa schválenej súkromnej referencie na vizuálne schválenie. Spoločná 26-kostrová technická kostra, dve QA proporcie a retarget sú overené v [HUMANOID_RIG_BASELINE.md](HUMANOID_RIG_BASELINE.md). 2.03.1b WebGL test zostáva otvorený pred integráciou. Žiadne finálne assety ani nasadenie na verejný playtest 1.x.

## Test prehliadača

```sh
npx playwright install chromium
npm run test:browser
```

Ak je k dispozícii vlastná Chromium binárka, nastav `CHROMIUM_EXECUTABLE=/absolutna/cesta/k/chromium`. Smoke test kontroluje 1280×720, 844×390 a 390×844, skutočný WebGL renderer, nezmenené pôvodné úložisko a fallback pri nedostupnom WebGL i strate kontextu. Ide o simulované viewporty v prehliadači; výkon na fyzickom mobile ešte nebol overený.

## Základ nového boja (2.01.3a)
`src/game/catalog.js` – presne 4 hrdinovia, 12 štartovných kariet (vlastné ID a návrh artu), 2 bossovia; číselné hodnoty provizórne. `src/game/battle.js` – čisté deterministické herné pravidlá bez grafiky a uloženia. API: `createBattle({team,bossId,seed})`, `canPlay(state,cardId,targetId)`, `playCard(...)`, `endTurn(state)`, `previewIntent(state)`, `cardView(state,cardId)`. Akcia vracia nový serializovateľný stav a udalosti; neúspešná akcia pôvodný stav nemení. Pri spojeneckej karte vybrať platný živý cieľ, pri útočnej je cieľ implicitne boss.
```sh
npm test
node tests/simulate.mjs
```
Vizualizácia zostáva technická kalibrácia. Ďalší krok: napojenie pravidiel na ovládanie/renderer (2.01.3c).

## Progres kampane (2.01.3b)

`src/game/campaign.js`: založenie kampane, odomknutie Keepera, prvé odmeny, odomknutie štyroch ďalších kariet a rank II, retry a ochrana pred duplicitou výsledku. `src/game/profile-storage.js`: samostatný profil `office-nightmares:v2:campaign:v1`, potvrdený reset bez zásahu do 1.x, validácia a kontrola revízie. Živý súboj zatiaľ nie je ukladaný akciu po akcii. Pravidlá a výsledky testovania: [PROGRESSION_BASELINE.md](PROGRESSION_BASELINE.md).

```sh
npm test
node tests/simulate-campaign.mjs
```

## Controller (2.01.3c1)

`src/game/battle-controller.js`: read model HUD, akcie s revíziou, blokovanie počas sekvenčnej prezentácie udalostí, skip/timeout/dispose a deterministický replay. Existujúca kalibračná stránka ostáva nezmenená; aktuálne ide o programový kontrakt a testy, nie o hotové ovládanie hry. Podrobnosti [CONTROLLER_BASELINE.md](CONTROLLER_BASELINE.md). Všetky nové vizuály vyžadujú predchádzajúce schválenie používateľom.

## Session (2.01.3c2)

`src/game/game-session.js`: programový kontrakt menu a kampane, uloženie pokusu/výsledku ešte pred animáciou, odmeny, retry, potvrdený reset, recovery pri chybe zápisu alebo poškodenom profile. Uloženie výhradne do kľúča 2.0. Po reloade aktívneho boja retry od 1. ťahu. Pokiaľ zápis terminálneho výsledku zlyhá, drží sa v pamäti a vyžaduje retrySave; pri zavretí stránky pred úspešným uložením sa môže stratiť. Testy a kontrakt [SESSION_BASELINE.md](SESSION_BASELINE.md). Žiadne nové UI ani grafické assety; schválenie nového vizuálu vždy pred implementáciou.

## Dvojkrokový výber cieľa (2.01.3c3b)

`src/game/card-targeting.js`: vyber kartu, potom klikni na platnú entitu. Útok → boss, jednoúčelový support → živý spojenec, tímový efekt → ľubovoľný živý spojenec, utility/self → vlastník karty. Žiadny zásah do enginu pri prvom alebo nesprávnom kliku. Revízie blokujú dvojklik/stale. [TARGETING_BASELINE.md](TARGETING_BASELINE.md). DOM/Three.js raycast sa pripojí až po schválení vizuálov.

## Technický bojový prototyp A2 (2.01.3c3c1)

Po schválení obrazového návrhu A2 má Vite samostatný vstup `battle.html`: otvor `/battle.html` na lokálnej adrese vypísanej `npm run dev` alebo `npm run preview`. Hrateľný boj cez raycast/HP tlačidlá, skutočné karty a session profil, pevný HUD; viditeľne označené testovacie modely a art proxy. Kalibračná `index.html` ostáva dostupná. Žiadna publikácia. Podrobnosti [BATTLE_UI_BASELINE.md](BATTLE_UI_BASELINE.md).

## Integrácia dvojlevelovej kampane (2.01.3c3c2)

`battle.html` obsahuje technický výber presne 3 zo 4 hrdinov, odomknutie druhého bossa, claim odmeny/rank II a potvrdený reset 2.0 aj pri prerušení či čakajúcej odmene. Celá kampaň prešla skutočným UI na desktope a emulovanom dotykovom landscape; seed 99 je dočasné QA nastavenie. `node tests/campaign-ui-browser.mjs` po builde. [CAMPAIGN_UI_BASELINE.md](CAMPAIGN_UI_BASELINE.md). Žiadne finálne menu ani nové grafické assety; ďalší krok je schválenie návrhu animácií.

## Presentation adaptér (2.01.3c3c3b)

Schválené storyboardy B1/B1.1-R1 sú napojené na udalosti cez technický 3D proxy pohyb, štít a animáciu tray. Karty a HP sa prezentujú po jednotlivých udalostiach; engine už medzitým bezpečne commitol výsledok. Na preskočenie počas akcie slúži tlačidlo Preskočiť animáciu alebo Escape; systémové reduced motion je rešpektované. [PRESENTATION_BASELINE.md](PRESENTATION_BASELINE.md). Nie sú to finálne anatomické rigy/GLB ani finálne art assety.

## Stabilita prezentácie (2.01.3c3c3c)

Rozšírené testy in-flight context loss, controller timeout pri neukončenom WAAPI, prepnutie reduced motion, lifecycle, skip/reload pri už uloženej terminálnej výhre. [PRESENTATION_LIFECYCLE_QA.md](PRESENTATION_LIFECYCLE_QA.md). Technický proxy pipeline otestovaný, ďalší krok 2.01.4.

## Landscape a ovládanie (2.01.4a)

Pevná aréna s posúvateľným pásom kariet (min. 84 CSS px), safe-area a klávesnicový fokus pre dvojkrokové hranie. Štyri testované landscape viewporty, až 7 kariet, emulovaný dotykový swipe a otočenie. [LANDSCAPE_BASELINE.md](LANDSCAPE_BASELINE.md). Po builde spusti `node tests/landscape-browser.mjs`.

## Bezpečné načítanie a offline (2.01.4b)

Produkčný Vite build generuje versioned service worker. Prvý online štart pripraví cache; offline funguje až po úspešnej príprave. Retry chyby nevymazáva profil. Po builde spusti `node tests/startup-offline-browser.mjs`. [OFFLINE_BASELINE.md](OFFLINE_BASELINE.md). Dev server worker neregistruje.

## Výkon (2.01.5)

Zdieľaný render budget pre kalibráciu aj boj: pixel cap 1,2 M desktop / 0,6 M mobil, adaptívna mierka, render-on-demand pri nečinnosti/reduced motion, telemetria `data-perf`. [PERFORMANCE_BASELINE.md](PERFORMANCE_BASELINE.md) obsahuje pracovné asset limity, skutočné merania pred/po a obmedzenia. Po builde spusti `node tests/performance-browser.mjs`.
