# Baseline + technické pracovisko (2.01.1–2.01.2)

## Originál 1.x
- Sites v1.5 / commit `15238f0fa6207e3e17bf5ccb6a7f8b0a68f4b185`, 79 sledovaných súborov; 79/79 zhodných Git blob hashov v GitHube (audit pred 2.0), 39 WebP a 14 MP3.
- Trvalý GitHub checkpoint: vetva `backup/v1.5-before-v2` na `6f009be6161f7c4295f65207b7d883f0195fac30`. Lokálny ZIP archív prešiel unzip testom; SHA256 `bad6d9195ed73894aa09bbb33577077aa59e3b1a1dd413171552cfae6e89097e`.
- Engine: 10 hrdinov, 70 kariet, 5 kômb, 6 bossov; profil schema 6. 2.0 tieto čísla nekopíruje automaticky.
- Node 24.24.0: `node --test tests/*.test.cjs` z koreňa pôvodného zdroja, **12/12** testových súborov PASS.
- Browser smoke: originálny build cez lokálne HTTP, tri simulované viewporty (1280×720, 844×390, 390×844), start -> mapa -> tím -> boj Level 1 -> Time Bolt -> koniec ťahu. Stav: energia 5→4, ruka 5→4, HP bossa 91→89, turn 2. Všetky tri PASS, renderer 2d, bez page/HTTP chýb. Pôvodný WebGL renderer a fyzické zariadenia v tomto smoke teste neoverené.

## Nový technický prototyp
- Samostatný `v2/` a build; Three.js 0.180.0 / Vite 7.2.2, Playwright 1.62.1, presné verzie v lockfile. Žiadne CDN skripty v hre.
- 3D kalibrácia: scéna, perspektívna kamera, svetlá, geometrické značky, plynulý pohyb, resize a uvoľnenie zdrojov. Značky nie sú finálne modely.
- Samostatný vývojový storage kľúč, fallback pri chýbajúcej podpore WebGL a strate kontextu.
- 5/5 unit testov PASS; produkčný build úspešný; browser smoke 3/3 viewporty + 2/2 fallback scenáre PASS v Chromium 143 s softvérovým WebGL. Bez zásahu do v1.x save. Rozlíšenia canvas: 1248×616, 812×290, 358×201.
- Vizuálne skontrolovaná kalibračná scéna. Reálne zariadenia a výkon, finálny landscape UX, WebGL recovery, engine a gameplay ešte čakajú na ďalšie podbloky.
- Zatiaľ nepublikované; žiadne zmeny v pôvodnom `dist/` ani užívateľskom profile.

Na zopakovanie pôvodného browser smoke testu: z koreňa GitHub repozitára, s nainštalovaným Python Playwright a Chromium, `python v2/tests/legacy-smoke.py`. Voliteľné premenné `LEGACY_DIST` a `CHROMIUM_EXECUTABLE` určujú existujúci build a binárku. Každý viewport má izolovaný testovací kontext a nikdy neotvára skutočný používateľov profil.
