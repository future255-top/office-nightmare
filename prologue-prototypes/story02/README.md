# Prológ č. 2

## 2026-12-29 – P12.3 · Prológ č. 2 v súkromnej verzii 12
Samostatný prototyp zostáva referenciou. V adresári `v2` spustiť `node scripts/story02.mjs /cesta/Prva_zachrana_R2.html` pred `npm run build`. Vstup podlieha kontrole SHA-256. Vygenerované súbory public/story02 sú len pre súkromný playtest.

**Schválené 29. 12. 2026 · P12.2 R2**

Používateľ schválil celú verziu R2 vrátane scény po voľbe Nová hra, siedmich portrétov, výberu prvej záchrany a záveru pred Excel Hydrou. Pôvodný názov Prvá záchrana. Následne povolené v P12.3.

Zdrojový checkpoint 273ce7f49fc4d90eb81cb716ba3e790eb2da1737. Súkromný súbor Prva_zachrana_R2.html má SHA-256 0ac8164693eb00b1db5bb8c515ecb0807c813a5b2f4589db9ff3d1f961f28652.

## Obnova schválenej verzie
 Médiá vrátane hudby a súbor Prva_zachrana_R2.html ponechať súkromné. Skopíruj tento adresár mimo repozitára ako rescue. Z jeho nadradeného adresára na Linuxe s Python 3, Node, Playwright a Chromium spusti v čistom pracovnom priestore s výstupným adresárom /mnt/data nasledujúce príkazy.

    python rescue/unpack.py /cesta/Prva_zachrana_R2.html
    python rescue/build.py
    CHROMIUM=/cesta/chrome node rescue/test.cjs

Test používa samostatný profil. Po potvrdení nasleduje iba avízo Excel Hydry. Produkčný save a súboje ostávajú nedotknuté.
