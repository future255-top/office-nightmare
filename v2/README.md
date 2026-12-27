# Office Nightmares 2.0 — izolované vývojové pracovisko

Tento adresár je **technický základ, nie hrateľná verzia**. 3D testovacia scéna používa provizórne geometrické značky; nejde o schválené modely hrdinov/bossov. Dizajn ostáva záväzný podľa `../ROADMAP_2.0.md` a nové pravidlá podľa `../GAMEPLAY_2.0.md`.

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

2.01.3b – postup kampane, odomknutie ďalších kariet, upgrade a nový samostatný save. Základný engine z 2.01.3a je implementovaný; rozhranie renderer/engine následne. Žiadne nasadenie na verejný playtest 1.x.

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
Vizualizácia zostáva technická kalibrácia. Ďalšie kroky: odomykateľné karty, odmeny, ranky, bezpečný izolovaný profil (2.01.3b) a napojenie pravidiel na ovládanie/renderer (2.01.3c).
