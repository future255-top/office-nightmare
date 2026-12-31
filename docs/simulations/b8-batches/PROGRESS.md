# B8 · Dávky simulácií

## 31. 12. 2026 · D3 overený v simulátore

**D1 až D3 sú pripravené na kontrolu hlavným agentom.** [Odovzdanie s príkazmi, meraním a limitmi](ODOVZDANIE.md) · [Overenie](PROGRESS_2.0.md) · [Otvorené otázky](BACKLOG.md)

[Súhrn po častiach](summary.mjs) sa vo všetkých poliach zhodoval s pôvodným B8 pri novom výpočte aj po prerušení procesu. V dávke 1–100 ide o 600 bojov, 15 dvojíc a 1 500 porovnaní. Kontrolných 36 bojov ostalo oddelených. Pri samostatnom [meraní](measure.mjs) na 10 001–10 200 dalo všetkých 12 prechodov rovnaký výsledok ako priamy B8.

Prešlo 29/29 miestnych a 499/499 spoločných testov vrátane miestnych, audit Hydry aj kampaň. Ďalší krok je kontrola v aktuálnej vývojovej vetve hlavným agentom. B8.1 a B8.2 ostávajú otvorené. Bez úprav živého balansu a nasadenia.

## 31. 12. 2026 · D2 overený v simulátore

[Obnova](checkpoints.mjs) spracuje chýbajúce časti. Pri uložených častiach najprv skontroluje údaje a cez B7 prehrá každé rozhodnutie. Pri nesúlade sa zastaví a súbor ponechá na kontrolu.

Na 100 rozdaniach s dvoma súbežnými procesmi bolo potvrdených 15 jedinečných častí. Obnova znovu použila všetkých 15 a zhodovalo sa 600/600 bojov s priamym volaním B8. Prešlo 23/23 miestnych a 493/493 spoločných testov vrátane miestnych, audit Hydry aj kampaň.

[Postup a limity](PROGRESS_2.0.md) · [Testy prerušenia](checkpoints.test.mjs) · [Ďalší krok](BACKLOG.md)

Nasleduje **D3** so súhrnom po častiach, porovnaním proti B8, meraním času a pamäte a odovzdaním hlavnému agentovi. B8.1 a B8.2 ostávajú otvorené.

## 31. 12. 2026 · D1 overený v pamäti

[Plán, spracovanie a kontrola pokrytia](batches.mjs) používajú pôvodný simulátor B8 pre Hydru. Každé rozdanie zostáva v jednej časti so všetkými šiestimi stratégiami. Pri piatich veľkostiach dávky v oboch smeroch sa všetkých 6 000 behov zhodovalo so 600 referenčnými bojmi.

Prešlo 11/11 miestnych aj 481/481 spoločných testov vrátane D1. Audit Hydry a kampaň prešli. [Presné výsledky, hranice a reprodukcia](PROGRESS_2.0.md) · [Testy](batches.test.mjs) · [Ďalšie kroky](BACKLOG.md) · [História](CHANGELOG.md)

Nasleduje **D2** s bezpečným potvrdením a obnovou častí. D1 výsledky na disk neukladá. B8.1 a B8.2 ostávajú otvorené.

## Pracovný postup

- Overiť koniec `b8-batches`, rozpracované zmeny, povinné dokumenty a [zadanie](README.md) z toho istého SHA. Pred úpravou vytvoriť a overiť zálohu. Pracovať len v `docs/simulations/b8-batches/`.
- Načítavať potrebné podklady a neopakovať rozbor nezmeneného kódu. Postupovať po malých overiteľných krokoch. Počas vývoja použiť cielené testy, pred dokončením všetky predpísané regresie. Zachovať kvalitu aj pri úspore času a tokenov.
- Približne každú minútu stručne oznámiť priebeh a prípadné problémy. Na „Stav?“ odpovedať a pokračovať. Zhrnúť výsledky bez veľkých výpisov.
- Aktualizovať štyri miestne záznamy. Skontrolovať rozsah zmien a SHA, použiť jeden commit na krok s `expected_sha` a `force=false`. Na GitHube overiť commit, súbory a vetvu. Bez zlúčenia alebo nasadenia.
