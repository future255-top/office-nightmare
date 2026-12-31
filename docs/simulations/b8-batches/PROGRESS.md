# B8 · Dávky simulácií

## 31. 12. 2026 · D1 overený v pamäti

[Plán, spracovanie a kontrola pokrytia](batches.mjs) používajú pôvodný simulátor B8 pre Hydru. Každé rozdanie zostáva v jednej časti so všetkými šiestimi stratégiami. Pri piatich veľkostiach dávky v oboch smeroch sa všetkých 6 000 behov zhodovalo so 600 referenčnými bojmi.

Prešlo 11/11 miestnych aj 481/481 spoločných testov vrátane D1. Audit Hydry a kampaň prešli. [Presné výsledky, hranice a reprodukcia](PROGRESS_2.0.md) · [Testy](batches.test.mjs) · [Ďalšie kroky](BACKLOG.md) · [História](CHANGELOG.md)

Nasleduje **D2** s bezpečným potvrdením a obnovou častí. D1 výsledky na disk neukladá. B8.1 a B8.2 ostávajú otvorené.

## Pracovný postup

- Overiť koniec `b8-batches`, rozpracované zmeny, povinné dokumenty a [zadanie](README.md) z toho istého SHA. Pred úpravou vytvoriť a overiť zálohu. Pracovať len v `docs/simulations/b8-batches/`.
- Načítavať potrebné podklady a neopakovať rozbor nezmeneného kódu. Postupovať po malých overiteľných krokoch. Počas vývoja použiť cielené testy, pred dokončením všetky predpísané regresie. Zachovať kvalitu aj pri úspore času a tokenov.
- Približne každú minútu stručne oznámiť priebeh a prípadné problémy. Na „Stav?“ odpovedať a pokračovať. Zhrnúť výsledky bez veľkých výpisov.
- Aktualizovať štyri miestne záznamy. Skontrolovať rozsah zmien a SHA, použiť jeden commit na krok s `expected_sha` a `force=false`. Na GitHube overiť commit, súbory a vetvu. Bez zlúčenia alebo nasadenia.
