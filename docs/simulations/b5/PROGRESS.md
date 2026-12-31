# B5 · Postup simulácie Medzičasu

## 31. 12. 2026 · B5.3c overený na vetve `b5-economy`

**B5 má všetkých 9 podblokov pripravených na prevzatie.** [Odovzdanie hlavnému agentovi](ODOVZDANIE.md) · [Merania](PROGRESS_2.0.md) · [Otvorené otázky](BACKLOG.md) · [Zmeny](CHANGELOG.md)

[Simulátor](retry.mjs) po prehre zachová pokus pri odchode do menu aj na výzvy. Výber obsahuje iba porazených bossov danej kampane. Návrat obnoví rozhodnutie po prehre. Až opakovanie alebo potvrdenie novej voľby otvorí ďalší pokus. [Testy](navigation.test.mjs) overili 7 trás Hydry, 391 vstupov ku Keeperovi a 360 výberov bossa v ôsmich umelých kampaniach.

**Ďalší krok pre hlavný chat.** Pred začlenením skontrolovať rozdiel od spoločného východiska a zopakovať testy so spoločnými zmenami. Samotné výzvy a fragmenty patria do B6. Na tejto vetve sa nezmenila hra ani nasadenie.


## 31. 12. 2026 · B5.3b overený na vetve `b5-economy`

Po prehre sa dá v [simulátore](retry.mjs) zmeniť zostava aj [posledné vylepšenie](revision.mjs). Náhľad ukáže cenu návratu, zdravie, karty a zostatok bodov. Po potvrdení sa nový pokus začne s rovnakým číslom rozdania. Ďalšia výhra predchádzajúce rozhodnutie uzavrie.

Pri Keeperovi sa všetkých 567 porovnaní zhodovalo so samostatnou voľbou po Hydre vo v21. Z toho 176 zahŕňalo zmenu zostavy. Pri opakovaných zmenách sa nepripísali ďalšie body ani nevznikli ďalšie zranenia. [Výsledky a predpoklady](PROGRESS_2.0.md) · [Testy](revision.test.mjs)

**Nasleduje B5.3c.** Overiť odchod na výzvy či do menu a návrat k pokusu po pôvodnej aj zmenenej voľbe. Pravidlá výziev patria do B6. [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)


## 31. 12. 2026 · B5.3a overený na vetve `b5-economy`

**Kuchynka má schválený základ.** Liečenie alebo vylepšenie kariet zostáva súčasťou modelu. Jej ďalší obsah a míňanie ušetrených bodov sú otvorené.

[Opakovanie súboja](retry.mjs) po prehre obnoví celý prvý ťah a zachová potvrdenú zostavu, odmeny aj náklady návratu. Pri Hydre prešlo všetkých sedem trás a pri Keeperovi 238 variantov na rozdaniach 1027 a 1028. Opakovaním sa nezmenila ani voľba z kuchynky. [Výsledky](PROGRESS_2.0.md) · [Testy](retry.test.mjs)

**Nasleduje B5.3b.** Overiť návrat do Medzičasu, zmenu zostavy a prehodnotenie posledného vylepšenia do ďalšieho víťazstva. [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)


## 31. 12. 2026 · B5.2c overený na vetve `b5-economy`

[Kuchynka](rewards.mjs) po 3., 6. a 9. výhre umožní oddych celej odomknutej družiny alebo vylepšenie jednej oprávnenej karty z I na II. Voľba je jednorazová a nezvyšuje počet bežných odmien. Pri oddychu sa ruší prestávka aj platba za nútený návrat.

Prešlo 16 modelových kampaní, všetkých 40 kariet a 2 520 prípadov výberu trojice. Pri porovnaní s K2.9 sa zhodlo všetkých 80 stavov kampane. [Výsledky a predpoklady](PROGRESS_2.0.md) · [Testy](kitchen.test.mjs)

**B5.2a až B5.2c sú overené v simulátore.** Nasleduje B5.3a. Overiť bezpečné uloženie vstupu do boja a opakovanie rovnakého pokusu po prehre. [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)


## 31. 12. 2026 · B5.2b overený na vetve `b5-economy`

[Simulátor](rewards.mjs) preverí náhrady a pri potvrdení uzamkne zostavu, odmeny aj [jednorazový prenos HP](returns.mjs). Každý nútený návrat vyžaduje 4 HP z cieľovej obnovy. Náhľad je bezplatný a opakovanie zachová už zaplatený stav.

Na rozdaní 1027 môže Elixir nahradiť Chronosa bez prenosu. Na rozdaní 1028 vstupuje Chronos po obnove zo 17 HP s 9 HP bez náhrady alebo s 15 HP s Elixir. Všetkých 238 variantov odmeny a zostavy súhlasilo s v21. [Výsledky](PROGRESS_2.0.md) · [Testy](returns.test.mjs)

**Nasleduje B5.2c.** Overiť oddych alebo jedno vylepšenie v kuchynke po 3., 6. a 9. výhre. [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)


## 31. 12. 2026 · B5.2a overený na vetve `b5-economy`

[Obnova zdravia](recovery.mjs) používa pravidlá K2.9 a pôvodné maximá B1. Pri prvej výhre [simulátor](rewards.mjs) spoločne zapíše odmenu a obnovu HP. Sleduje zranenie aj v rezerve. Zranenému, ktorý osobne prežije víťazstvo, vráti pôvodný strop.

Na rozdaní 47 sa po oboch bojoch zhodovali HP a zranenia so stavom v21. Na rozdaní 1028 má Chronos po obnove 17 HP pred odovzdaním zdravia. [Výsledky](PROGRESS_2.0.md) · [Testy](recovery.test.mjs)

**Nasleduje B5.2b.** Overiť povinné náhrady a jednorazový prenos 4 HP za nútený návrat vrátane rozdaní 1027 a 1028. [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1c overený na vetve `b5-economy`

[Okamžitú odmenu](rewards.mjs) môže získať iba účastník víťazného boja, ktorý zostáva v zostave. Na rozdaní 47 sa výsledné balíky zhodli s v21 pri 81 vylepšeniach a 72 výmenách po Hydre. Pri chýbajúcej oprávnenej karte model ponechá ušetrené body v kampani.

[Tri pravidlá šetrenia](eligibility.mjs) sa líšia najmä pri neskorej záchrane a návrate z rezervy. Na siedmich trasách mala posledná posila pred prvou výhrou prístup k 0 bodom, po výhre nad ôsmym bossom k 2 alebo 12 bodom podľa pravidla. [Podmienky merania](PROGRESS_2.0.md) · [Testy](eligibility.test.mjs)

**B5.1a až B5.1c sú overené v simulátore.** Konečný výber pravidla zostáva otvorený. [Ďalšie kroky](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1b overený na vetve `b5-economy`

[Model nákupov](purchases.mjs) používa body z [prvých výhier](rewards.mjs). Ceny v simulácii sú 1 bod za II, 2 za III a 2 za novú kartu na I. Pri šetrení možno prvú III použiť proti Inboxu, pri odomknutí pred štvrtým bojom proti Dashboardu a pri odomknutí až po jeho porazení proti Query Architectovi. Vplyv na úspešnosť bojov zatiaľ nepoznáme.

[Testy nákupov](purchases.test.mjs) pokryli 40 kariet a 1 080 výmen v 120 zostavách. Z nich 900 prešlo vrátane 12 varovaní pred stratou posledného štítu. Ďalších 180 by hrdinovi vzalo jediný útok.

[Merania](PROGRESS_2.0.md) · [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1a overený na vetve `b5-economy`

[Model](rewards.mjs) a [testy](rewards.test.mjs) evidujú prvú výhru nad každým bossom v jednej kampani. Pri desiatich prvých výhrach vzniklo šesť samostatných ponúk alebo 12 bodov pri úplnom šetrení. Na rozdaní 47 sa počet ponúk po Hydre aj Keeperovi zhodoval s pravidlami v21. Ďalších osem stretnutí je modelový predpoklad. Bodový variant je návrh.

[Podrobný záznam a skúšky](PROGRESS_2.0.md) · [Otvorené úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)
