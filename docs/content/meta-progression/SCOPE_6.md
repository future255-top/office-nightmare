# MP67 · Rozsah a obnova

Záloha pred zmenou je [MP66](https://github.com/future255-top/office-nightmare/commit/29f16424ea208f09081177fea7ca3366a715d98f). Súbory boli prečítané do oddeleného stromu so zakázaným zápisom a porovnané s Git objektmi. Na obnovenie vytvoriť čistú kópiu pomocou git archive 29f16424ea208f09081177fea7ca3366a715d98f docs/content/meta-progression/. Neprepisovať živú pozíciu. Každú generáciu testovať v oddelenej databáze. Hlavná vetva pri štarte presne zodpovedala B11.12c.

- MP66 ledger5 má štyri boje po Keeperovi, posledný krok room2 a nároky 1, 2, 4, 5. Na B07 treba rozšíriť zoznam povolených príkazov, pohľad na výbavu a dôkaz piateho nároku. Zostáva jeden zápis celého koreňa ON/1.
- content5 spracúva BD42 a KS47 pri path4. Mail počas path5 je iba krátky oznam. Pre skutočný ďalší obsah treba samostatne viazať číslo revízie, hlas aj kurzor.
- transfer kontroluje doklady prehratím príkazov. recovery zakazuje všeobecný skok pri path5. Návrat patrí iba pôvodnému náhľadu Path. Starý export nemá byť nástroj na návrat do kuchynky.
- Závislosti sú oddelené podľa pins6.json. Staršie testy používajú pôvodné piny a očakávania. Súhrn regresie vrátane run5 patrí do TEST_REPORT_6.md.
- Pred úpravou bol pri 30 opakovaniach free6 na Home Office v Node 24.24.0 medián obnovy 65,59 ms a p95 273,38 ms. Náhľad s návratom mal 281,23 a 677,74 ms. Súbežne bežali iné testy. Párové porovnanie je samostatné.
- Spustenie browser5.py vytvorilo náhodný názov a skončilo s kódom 77 pred otvorením databázy. Chýba binárka Chromium, inštalátor dostal 403, MiniBrowser nemá displej. Náhradné testy patria do samostatnej kategórie.
