# Office Nightmares 2.0 — ilustrovaný hrateľný výrez

Od 28.12.2026 je záväzný ilustrovaný 2D vzhľad posledného referenčného boja Excel Hydra, nie model-first alebo 3D geometria. `index.html` aj `battle.html` používajú rovnaký existujúci engine a nový Canvas 2D renderer. Nejde o finálnu verziu. Historické 3D zdroje a testy sú neaktívne, záloha `backup/v2-before-illustrated-20261228`. Vite zostavuje iba aktívne entrypointy; 1.x je oddelená.

## Spustenie
Node >=22.12, npm ci, npm test, npm run dev; alebo npm run build a npm run preview. `npm run build:standalone` vytvorí `dist-standalone/Office_Nightmares_Illustrated.html` (offline, bez externých assetov). Pri blokovaní localStorage má iba standalone dočasný memory režim; nezapíše 1.x. Výhradne landscape; na výšku zobrazí výzvu, fullscreen lock podľa podpory prehliadača. Nový profil → Excel Hydra → vyber kartu → cieľ. Profil 2.0 izolovaný.

## Testy
`npm run test:browser` po inštalácii Chromium cez Playwright (alebo CHROMIUM_EXECUTABLE) kontroluje 1280×720 desktop, 844×390 touch, portrait gate 390×844 a zachovanie boja pri otočení, všetky obrázky v aréne načítané, kartové ciele + štít/útok/ďalší ťah, canvas fallback a legacy storage. Samostatný test `npm run test:card-hud` pokrýva 4 landscape viewporty (vrátane krátkeho landscape 760×313, 667×300), skutočný boj 5→4→3, stabilný art box, 32 rank variantov, 0–7 kariet a scroll/fullscreen. Na malých displejoch rail využíva bočné okraje; pri väčšom počte kariet swipe alebo šípky. Po standalone builde `node tests/illustrated-standalone.mjs` testuje offline súbor aj blokované localStorage. Test hero-poses-browser.mjs preveruje všetky štyri identity v idle/guard/hit/blocked a reset pri prerušení. Staré 3D/calibration smoke testy sú historické, nie aktívny testovací vstup.

## Rozsah
4 ilustrovaní hrdinovia (idle/cast/guard/hit), 16 jedinečných kariet, Hydra arena. Ďalšia aréna a ilustrácia Deadline Keeper, ďalšie kľúčové pózy a finálny vizuál menu ešte otvorené. Zachované všetky herné pravidlá 4-hero/2-boss MVP, kontrolér, session, targeting a progres. Pracovné hodnoty balansu nezmenené. [ROADMAP_2.0](../ROADMAP_2.0.md), [PROGRESS_2.0](../PROGRESS_2.0.md) a [manifest artu](VISUAL_REGISTER_2.0.json).
