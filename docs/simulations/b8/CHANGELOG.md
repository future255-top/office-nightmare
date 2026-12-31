# B8 · História zmien

## 31. 12. 2026 · B8.2a

- [Porovnanie](compare.mjs) vyhodnocuje rozdelenie dĺžky, zdravie a prežitie pre šesť stratégií, všetkých 15 dvojíc aj cenu kratšieho boja v HP. Prepínač `--details` pridá rozdiely po rozdaniach.
- [Testy porovnania](compare.test.mjs) a [regresia dávky](run.test.mjs) kontrolujú aj zámenu vstupov, vylúčené prípady a oba smery rozdielu.
- [Odovzdanie](ODOVZDANIE.md) obsahuje postup kontroly, výsledky a limity. B8 31/31, spoločná sada 459/459 a kampaň prešli. Bez zmeny stratégií, bojových pravidiel alebo hry.

## 31. 12. 2026 · B8.1c

- [Plánovanie](planning.mjs) skúša poradie kariet, živých cieľov a ulti v aktuálnom ťahu. Pre experta pribudol dvojťahový odhad založený na viditeľných účinkoch.
- [Vykonanie](run.mjs) drží jeden plán iba v konkrétnom ťahu. Náhľad neukončuje ťah. Záznam obsahuje aj počty plánov, náhľadov a vyhodnotených postupov. [Meranie času](cost.mjs) beží samostatne.
- [Sedem nových testov](planning.test.mjs) pokrýva nedostupné skryté údaje, poradie kúziel, dobitie ulti, okamžité víťazstvo aj záťažové rozdanie 104. [Spoločná dávka](run.test.mjs) a [porovnanie na 47](protection.test.mjs) zahŕňajú šesť stratégií. [Výsledky](PROGRESS_2.0.md).


## 31. 12. 2026 · B8.1b

- [Obranca a priemerný hráč](strategies.mjs) sledujú okamžitú výhru, smrteľnú hrozbu a užitočnú ochranu podľa aktuálneho avíza.
- [Náhľad](run.mjs) využíva jednu akciu B7.1a a jej nové avízo. Neodhaľuje koniec ťahu ani ďalšiu ruku.
- [Sedem nových testov](protection.test.mjs) zahŕňa nízke HP, správanie pri plošnom zásahu, výber ulti a okamžité dorazenie. [Kontrola dávky](run.test.mjs) teraz overuje štyri stratégie vrátane prehratia všetkých 424 záznamov. [Výsledky](PROGRESS_2.0.md).


## 31. 12. 2026 · B8.1a

- [Dve stratégie](strategies.mjs) vyberajú podľa viditeľných údajov a poradia ruky. Dostupnosť kariet a ulti vychádza z B2 a B3.
- [Porovnanie na Hydre](run.mjs) používa B7.1a na priebeh aj prehratie. Oddeľuje kontrolné príklady, dávku a chybové prípady. Úplné záznamy sú dostupné cez `--records`.
- [Rozhodovanie](strategies.test.mjs) a [prehrávanie dávok](run.test.mjs) pokrýva 12 testov vrátane kontroly s v21. [Výsledky](PROGRESS_2.0.md).
- V [miestnom postupe](PROGRESS.md) sú zapísané pravidlá stručného priebežného hlásenia, cieleného čítania a testovania pri zachovaní úplných regresií a bezpečných zápisov.
