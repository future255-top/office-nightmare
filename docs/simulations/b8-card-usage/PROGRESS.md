# B8.2b · Využitie kariet a ulti na Hydre

## 31. 12. 2026 · U1 overený v simulátore

[Analýza jedného boja](usage.mjs) zachytáva ruku a platné možnosti pred každým skutočným rozhodnutím vrátane ukončenia ťahu. Pre deväť kariet rozlišuje prítomnosť v ruke, príležitosť a zahranie. Zaznamenáva aj použitia, ciele Validácie dát, možnosti troch ulti a zostávajúcu energiu pri ukončeniach.

Na rozdaní 47 urobil expert 22 rozhodnutí. Zahral 16 kariet, raz použil ulti Ember a päťkrát ukončil ťah. Vyhral v šiestom ťahu. Prešlo 11/11 miestnych aj 534/534 spoločných testov vrátane U1, oba audity B8 a kampaň.

[Presné počty a reprodukcia](PROGRESS_2.0.md) · [Testy](usage.test.mjs) · [Úlohy](BACKLOG.md) · [História](CHANGELOG.md)

Nasleduje **U2** s porovnaním šiestich stratégií po overených častiach. Z jedného boja nemožno určiť silu karty ani náročnosť pre hráčov.

## Dohodnutý postup

- Pracovať iba na vetve `b8-card-usage` v `docs/simulations/b8-card-usage/`. Overiť koniec vetvy a rozpracované zmeny. Z rovnakého SHA načítať povinné dokumenty a [zadanie](README.md). Pred úpravou vytvoriť a overiť zálohu.
- Jeden malý podblok na beh. Použiť potrebné časti dokumentácie, neopakovať rozbor nezmeneného kódu. Počas vývoja cielene testovať, pred dokončením spustiť úplné predpísané regresie. Zachovať všetky požiadavky na kvalitu.
- Približne každú minútu stručne oznámiť priebeh aj prípadný problém. Na „Stav?“ odpovedať a pokračovať. Výsledky zhrnúť bez veľkých výpisov.
- Aktualizovať štyri miestne záznamy. Overiť súbory aj SHA, použiť jeden commit s `expected_sha` a `force=false`. Na GitHube overiť súbory, commit a vetvu. Bez zlúčenia a nasadenia.
