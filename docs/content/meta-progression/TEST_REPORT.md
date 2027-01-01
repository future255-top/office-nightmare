# Výsledky kontroly MP1 až MP12

Node v24.24.0, izolovaná vetva, syntetické udalosti bez zásahov do uložených hier. Reprodukcia v [README](README.md). Všetkých 17 testov súboru meta.test.mjs prešlo.

| Kontrola | Výsledok |
|---|---|
| MP1 | 60 rôznych názvov a ID, skupiny 15/10/8/7/5/5/10, vzácnosti 25/20/10/5. Pre každý cieľ pod hranicou, na hranici a po udelení |
| MP2 | Všetky hodnoty 0 až 60, duplicitné ID, výber a deaktivácia vzhľadu |
| MP3 | 15 textov po 92 až 102 slov, spätné poradie, uzamknutý obsah a doplnenie po titulkoch |
| MP4 | 30 sekvencií na šiestich obrazovkách, žiadna v kuchynke, obmedzenie opakovania |
| MP5 | 120 trojíc × 15 bossov × 3 zmluvy, spolu 5 400 základných konfigurácií. Neplatné ID, duplicity, vlastník a vetva III |
| MP6 | 40 kladných syntetických vyhodnotení a 40 negatívnych pri prehre. Navyše nesprávny boss, hrdina, výbava, nastavenie energie, polovica HP a trest |
| MP7 | Trasy 3/5/15 do výhry, remíza ako neúspech, vyradenie, návrat, zmenené HP, duplicitné kolo, obnovenie denníka aj skúšobného snapshotu |
| MP8 | 1 096 dní od 2027-01-01 po 2029-12-31, dve zmeny roka a 2028-02-29. Bez opakovania kombinácie boss/tím/pravidlo, každý boss 73 alebo 74 dní |
| MP9 | Zoznam povolených hodnôt, neprenesenie mena, najvzácnejší úspech a odmietnutie duplicitných ID |
| MP10 | Tri sloty, návrat, konflikty, migrácia prototypu v1, poškodená obálka, bezpečná záloha, opakované výsledky a bonus po titulkoch |
| MP11 | Adaptér 12 väzieb C2, 7 680 výbav, všetkých 85 receptov s cenou do 5, hranica 59 → 60 s jediným udelením scény, poškodené údaje, starší profil a stály denný vzor |

## Ďalšie spustené kontroly

- verify-source.mjs --stdin s originálnymi dátami GitHubu. B1, B2, B8, D4 a predmety C2 sa zhodujú. Pri D4 ide o kontrolu identifikátorov a zmeny poradia. Pri C2 ide o poradie zdrojov a mapovanie návštevy. Samostatný test používa rovnakú štruktúru udalostí.
- canvas-check.mjs cez @napi-rs/canvas. PNG dekódované na 1080 × 1350 a 1080 × 1920, signatúry, veľkosť a vizuálna kontrola oboch náhľadov. Grafika je dočasná.

## Otvorené

Lokálny spúšťač Chromium nemal cieľový binárny súbor. test_png.py sa zastavil pri otvorení prehliadača. Mobilné tlačidlo, sťahovanie, fonty a bezpečné okraje príbehu treba skontrolovať v reálnom prehliadači.

Syntetické vstupy potvrdzujú dosiahnuteľnosť stavov v modeli. Nemerajú skutočnú obtiažnosť, ťahy AI, pravdepodobnosť konkrétnej ruky, prežitie pri 1 HP ani čas hry. Plná kampaň, výkon na telefóne, atómový zápis a obnovenie reálneho enginu uprostred ťahu čakajú na hlavného agenta. Bez integrácie a bez nasadenia.
