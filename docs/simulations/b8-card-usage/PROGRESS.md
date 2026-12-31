# B8.2b · Využitie kariet a ulti na Hydre

## 31. 12. 2026 · U3 overený v simulátore

**U1 až U3 sú pripravené na kontrolu hlavným agentom.** [Odovzdanie s tabuľkami, príkazmi a návrhmi pre B9](ODOVZDANIE.md) · [Výsledky](PROGRESS_2.0.md) · [Ďalší krok](BACKLOG.md)

[Porovnanie](compare-samples.mjs) potvrdilo zhodu s D3 v počtoch aj výsledkoch jednotlivých stratégií na 600 a samostatne 1 200 bojoch. Najväčšie rozdiely zo vzorky 1–100 sa zachovali aj na 10 001–10 200. Medzi pôvodne vybranými stratégiami bol rozdiel pri Záložnej kópii 54,3 a pri Požičanom čase 49,4 percentuálneho bodu v druhej vzorke.

Prešlo 19/19 miestnych a 542/542 spoločných testov vrátane miestnych, oba audity B8 a kampaň. Prevzatie hlavným agentom zatiaľ nie je potvrdené. B8.1 a B8.2 ostávajú otvorené.

## 31. 12. 2026 · U2 overený v simulátore

[Porovnanie šiestich stratégií](batch-usage.mjs) na rozdaniach 1–100 zaznamenalo 600 bojov, 9 858 zahraní kariet, 500 ulti a 2 943 ukončení ťahu. Spolu 13 301 rozhodnutí. Ďalších 889 rozhodnutí v 36 kontrolných bojoch sa eviduje oddelene.

Začiatočník mal v každom boji príležitosť použiť ulti, vždy však mohol zahrať aj bežnú kartu a uprednostnil ju. Zvyšných päť stratégií použilo jednu ulti v každom boji. Namerané rozdiely platia pre pravidlá týchto stratégií.

[Tabuľky, limity a príkazy](PROGRESS_2.0.md) · [Testy](batch-usage.test.mjs) · [Ďalší krok](BACKLOG.md)

Prešlo 15/15 miestnych a 538/538 spoločných testov vrátane miestnych, oba audity B8 a kampaň. Nasleduje U3 so samostatnou vzorkou, kontrolou voči D3 a odovzdaním hlavnému agentovi.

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
