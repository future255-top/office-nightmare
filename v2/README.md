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

2.01.3 – izolovaný kartový engine: štyria hrdinovia, presne tri štartovné karty, dvaja bossovia, energia, balík, HP, efekty, postup, upgrade a deterministické testy; implementovať bez čakania na 3D assety, rozhranie renderer/engine následne. Žiadne nasadenie na verejný playtest 1.x.

## Test prehliadača

```sh
npx playwright install chromium
npm run test:browser
```

Ak je k dispozícii vlastná Chromium binárka, nastav `CHROMIUM_EXECUTABLE=/absolutna/cesta/k/chromium`. Smoke test kontroluje 1280×720, 844×390 a 390×844, skutočný WebGL renderer, nezmenené pôvodné úložisko a fallback pri nedostupnom WebGL i strate kontextu. Ide o simulované viewporty v prehliadači; výkon na fyzickom mobile ešte nebol overený.
