# Stav k 27.12.2026

## Checkpoint 01.2 – Foundation & Stability: spoločný boss Excel Hydra
- Stav: 01.1 a 01.2 dokončené; 0/8 celých aktualizačných blokov.
- Verzia hry v0.6, Sites verzia 6, zdrojový commit 62aa422cab299fcf3d33807f7980d43f00aa94f9; nasadenie úspešné na existujúcom playtest URL, nezmenené nastavenia prístupu.
- Hydra: jeden HP pool a štít, odstránené samostatné roly hláv/HP/ciele. Spoločný cyklus bite, sweep, Duplicate (štít a sila), multi, silný bite, sweep. Trojhlavá grafika nezmenená, pôvodné max HP a obtiažnosti zachované.
- Odstránený panel hláv a staré inštrukcie. Aktualizované cache verzie, štítok v0.6. Bez zmeny formátu uloženého profilu.
- Zmenené: dist/engine.js, dist/game.js, dist/index.html, dist/v5.css, tests/controller.test.cjs, tests/difficulty.test.cjs, tests/engine.test.cjs, tests/mechanics.test.cjs.
- Test: `node --test tests/*.test.cjs` – 6/6 PASS; kontrolér úspešne dohral všetkých 6 levelov a odmeny/progres. `node tests/difficulty.test.cjs --verify` – PASS (100/100 easy, 99/100 normal, 79/100 hard kompletných simulovaných kampaní; 600/626/790 pokusov).
- Desktop browser smoke: z mapy na Level 1, výber tímu, aktualizovaný tutoriál, zobrazené tri hlavy/jeden HP ukazovateľ, Time Bolt znížil 91 → 89 HP pri 5 štíte, bez chýb viditeľných v UI. Samostatný mobilný viewport neoverený.
- Ďalší podblok 01.3: bojové UI, stabilná plocha pri výbere/hraní kariet a celý text pasív. Potom +4 HP, prehra/retry a regresný audit assetov.

## Checkpoint 01.1 – pôvodný zdroj a záloha
- GitHub baseline commit f237fd6302f32c14b8d657f987dd0862659982eb, originálny Sites commit c224903db07cfd14e4254adf5fde3178b68e63ef (overený ako Sites verzia 5).
- 61 identických súborov vrátane 44 samostatných assetov; ZIP Office_Nightmares_baseline_c224903.zip, SHA-256 e407f71e25d98732915d333efd54844d18a64d3d729ef5e87141cde40185ad65 (Library). Baseline 6/6 testov.
