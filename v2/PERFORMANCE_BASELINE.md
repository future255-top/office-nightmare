# 2.01.5 – výkon technického 3D prototypu (28.12.2026)

Pred zásahom 60/60 v2 blobov porovnaných s parentom `7caa3ea7c8746009cd3861ad5db870354b29f319`. Záloha `Office_Nightmares_v2_before_2.01.5.tar.gz`, SHA256 `7d1e17145f1389df05fda739e08c66a595728596ff2132f0bfd3d09118c8dccb`.

## Meranie pred/po

Skutočný headless Chromium so SwiftShader (softvérové vykresľovanie), rovnaké scény/dáta a emulované CSS viewporty. Samostatný beh bez súbežných regresií, približne 750 ms nečinný pred bojom, 1,8 s aktívneho boja. Meranie volaní WebGL clear (v tejto scéne jeden clear na draw), p50/p95 interval medzi clear. Nie je to benchmark fyzického GPU ani garantované FPS.

| Režim | Buffer pixely pred → po | Clear pred → po mimo boja (750 ms) | Clear pred → po v boji (1,8 s) | p50/p95 ms pred → po |
|---|---:|---:|---:|---:|
| Desktop 1280×720 DPR2 | 1 890 560 → 1 198 848 (−36,6 %) | 34 → 0 | 68 → 97 | 26,0/31,0 → 18,5/23,5 |
| Mobil 844×390 DPR3 | 630 679 → 599 040 (−5,0 %) | 45 → 0 | 109 → 108 | 16,7/17,0 → 16,7/17,9 |
| Mobil, reduced motion | 630 679 → 599 040 | 45 → 0 | 106 → 0 | 16,7/17,0 → statické |

CSS výrez arény zostáva 1280×482 a 844×244. Pri bežnej fáze boja aktuálne 6 draw calls, 82 trojuholníkov (proxy geometria), 6 nahratých geometrií a 0 textúr. Celý build vrátane offline workeru 559 943 B bez kompresie. Syntetické sústavné oneskorenie RAF v skutočnom prehliadači znížilo desktop buffer na 865 636 px (úroveň 1, scale .85); fyzická záťaž GPU nebola simulovaná týmto testom.

## Implementovaná politika

- Max. 1 200 000 drawing-buffer pixelov desktop, 600 000 pre coarse pointer/viewport do 900 px; max. DPR 1,75 a nikdy viac než natívne DPR. CSS, raycast aj karta/HUD sú nezávislé od mierky WebGL.
- Úrovne 100/85/72/60 % vypočítaného DPR. 24 snímkové okná, pri priemere nad 26 ms zníženie úrovne, zvýšenie až po troch oknách pod 18,5 ms. Pauza/obnovenie resetuje meracie okno, nie kvalitu; pri zmene kvality sa mení len buffer.
- Render-on-demand mimo súboja a s reduced motion, zastavenie pri skrytí tabu, opätovné vykreslenie pri obnovení/resize/zmenách stavu. Aktívna prezentácia sa pri skrytí bezpečne preskočí existujúcim mechanizmom. Zmeny preferencie reduced motion za behu. Kalibrácia používa rovnakú politiku.
- Telemetria `data-perf`: režim, počet vykreslení, level, ratio, pixels, pixel cap, interval snímok, calls, triangles, geometries, textures a overBudget. Bez nového viditeľného UI, bez prístupu na externé služby. Limit calls/triangles je diagnostický, nie orezávanie scény. Pri strate kontextu fallback bez stale telemetrie.

## Pracovné limity pre tvorbu 2.03–2.04 (provízorne, overiť na reálnych aktívach)

| Asset | Viditeľné trojuholníky | Draw calls | Cieľ veľkosti GLB vrátane animácií/textúr |
|---|---:|---:|---:|
| 1 hrdina | 18 000 | 10 | 2,5 MiB |
| 1 boss | 36 000 | 20 | 5 MiB |
| Aréna | 40 000 | 35 | 6 MiB |
| VFX spolu | 20 000 | 15 | zdieľané |
| 1 súboj (3 hrdinovia + boss + aréna + VFX) | 150 000 | 100 | 18,5 MiB pre GLB |

Pracovný limit prvého súboja vrátane shellu, kariet a zvuku ≤25 MiB. Začať pri atlasoch ≤1024×1024, 2048 len po meraní v asset QA; uprednostniť ploché materiály/farby, zdieľané materiály a kompaktné textúry. Pri nízkej kvalite neplánovať realtime tiene; VFX pool/streaming v 2.12.1. Limity nie sú tvrdením, že finálne modely už existujú alebo že boli otestované. Validácia GLB, licencie, rig, animácie, veľkosť a reálny mobil sú v 2.03.5, 2.04 a 2.12.

## Testy

- 92/92 unit (4 nové: DPR/pixel cap, hysterézia, reset timing, vyhnutie sa realokácii), Vite build PASS.
- `CHROMIUM_EXECUTABLE=... node tests/performance-browser.mjs`: desktop, emulovaný mobil, reduced motion, hidden/resume a syntetický slow-frame downscale, statická kalibrácia: 5/5 kontrol. Dvojkrokový skutočný raycast support (+8 štít Ember), zmena reduced motion a stav zachovaný. Na opakovanie baseline merania na starom parentovi použi `BASELINE_ONLY=1` s týmto testom.
- Regresia: výsledky v PROGRESS_2.0.md. Zámerne sa nemerajú absolútne FPS na mobilnom telefóne, spotreba batérie alebo kvalita finálneho artu v softvérovom rendereri.
