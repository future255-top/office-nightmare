# B5 · História zmien

## 31. 12. 2026 · B5.3c

- [Simulátor pokusu](retry.mjs) po prehre podporuje menu, výber porazeného bossa a návrat. Po obnove z JSON sa dá získať čerstvý pohľad na uložený stav cez `readPause`.
- Výber pre B6 obsahuje iba číslo kampane a bossa. Návrat neprijíma výsledok boja, odmeny ani liečenie. Staré potvrdenia po otvorení tej istej obrazovky znova neplatia.
- [Deväť nových testov](navigation.test.mjs) porovnáva návraty s v21, preveruje opakované návštevy aj poškodené údaje. [Výsledky](PROGRESS_2.0.md) · [Odovzdanie B5](ODOVZDANIE.md).


## 31. 12. 2026 · B5.3b

- [Medzičas po prehre](retry.mjs) umožní zobraziť možnosti, vyskúšať novú voľbu bez zápisu a potvrdiť zostavu aj odmenu spolu. Pri zmene zostavy sa pre Keepera prepočíta prvý cieľ aj držiteľ Podpisu.
- [Prepočet odmeny](revision.mjs) vychádza z pôvodného vstupu do boja. Zohľadní pôvod bodov, oprávnených hrdinov, zranenia, povinné náhrady a cenu návratu. Staršie nákupy zostanú zaplatené aj po zrušení posledného.
- [Trinásť nových testov](revision.test.mjs) zahŕňa opakovanie zmien, návrat ku skoršej zostave, kontrolu poškodených údajov aj víťazstvo po výmene karty. [Merania](PROGRESS_2.0.md).


## 31. 12. 2026 · B5.3a

- Zaznamenané spresnenie rozsahu kuchynky. Schválený základ tvorí liečenie alebo vylepšenie kariet. Ďalšie možnosti zostávajú otvorené.
- [Model](retry.mjs) uchováva v pamäti vstup do súboja a oddeľuje ho od rozohraného ťahu. Po prehre umožní opakovanie. Pri remíze sa súboj obnoví ihneď.
- [Desať nových testov](retry.test.mjs) overilo zhodu s v21, zachovanie rozhodnutia z kuchynky, ochranu pred opakovaním platieb aj odmietnutie poškodených údajov. [Merania](PROGRESS_2.0.md).


## 31. 12. 2026 · B5.2c

- [Simulátor](rewards.mjs) sprístupní po 3., 6. a 9. výhre jednu voľbu v kuchynke. Náhľad je bezplatný a rozhodnutie sa potvrdzuje spolu so zostavou.
- [Oddych](returns.mjs) obnoví aj rezervy a zruší zranenia aj povinnú prestávku. [Vylepšenie karty](purchases.mjs) zachová pravidlá návratu a uplatní II v pôvodnom poradí nákupov bez míňania bodov.
- [Desať nových testov](kitchen.test.mjs) a [upravené príklady regenerácie](recovery.test.mjs) preverili 16 kampaní, oprávnenosť, návraty a ochranu pred opakovaním odmeny. [Merania](PROGRESS_2.0.md).


## 31. 12. 2026 · B5.2b

- [Výpočet návratov](returns.mjs) používa zostavy B3 a prenos K2.9. Uvádza darcov, príjemcov, odpočívajúcich, HP a stropy podľa pozície.
- [Potvrdenie zostavy](rewards.mjs) zapíše naraz odmeny a jednorazovú platbu. Kontroluje rozpis po načítaní z JSON a odmietne ďalší odpočet.
- [Desať nových testov](returns.test.mjs) pokrýva 2 310 kombinácií zostáv a výsledkov, hranicu 1 HP, chybné objednávky a [porovnanie s v21](PROGRESS_2.0.md) na rozdaniach 1027 a 1028.


## 31. 12. 2026 · B5.2a

- [Simulátor](rewards.mjs) umožňuje pri novej kampani zapnúť sledovanie HP. Prvá výhra potvrdí obnovu a odmenu v jednom kroku.
- [Obnova](recovery.mjs) využíva K2.9 pre všetkých desať hrdinov podľa ID. Odlišuje pretrvávajúce zranenie od pádu v poslednom víťaznom boji a poskytuje stropy pre B3.
- [Desať nových testov](recovery.test.mjs) preverilo zaokrúhľovanie, opakovaný pád, rezervu, náhľady, obnovu z JSON aj zhodu s v21. [Merania](PROGRESS_2.0.md) sú pred núteným prenosom HP, ktorý patrí do B5.2b.

## 31. 12. 2026 · B5.1c

- [Okamžitú voľbu](rewards.mjs) možno použiť raz na kartu účastníka výhry, ktorý pokračuje. Náhľad aj potvrdenie preverujú vlastníka, kampaň a bossa.
- [Pravidlá šetrenia](eligibility.mjs) rozlišujú pôvod bodov, účasť v poslednom víťazstve a účasť v ktoromkoľvek víťazstve. [Obnova nákupov](purchases.mjs) preverí každý výdavok podľa vtedajších práv.
- [Nové skúšky](eligibility.test.mjs) porovnali oba boje v21, sedem trás neskorej záchrany, 120 zmien zostavy a stav bez oprávnenej karty. [Testy nákupov](purchases.test.mjs) používajú víťazstvá s príslušnými kupujúcimi.
- [Výsledky](PROGRESS_2.0.md) zatiaľ neurčujú živý balans. Klient, nasadenie a ostatné vetvy ostali bez zmeny.

## 31. 12. 2026 · B5.1b

- [Bodové odmeny](rewards.mjs) podporujú náhľad, potvrdenie nákupu a obnovu balíka po načítaní histórie. Pôvodný režim jednej voľby zostal zachovaný.
- [Nákupy](purchases.mjs) porovnávajú tri termíny odomknutia III, strážia cenu a strop úrovne a pri výmene kontrolujú vlastníka, útok hrdinu a štíty v trojici.
- Pribudlo [12 testov](purchases.test.mjs) a [porovnanie s K2.7 a v21](PROGRESS_2.0.md). Čísla sú pracovné. Klient a nasadenie zostali bez zmeny.

## 31. 12. 2026 · B5.1a

- Pridaný [samostatný model](rewards.mjs) prvých víťazstiev pre jednu kampaň. Porovnáva jednorazovú ponuku s pripísaním dvoch odložiteľných bodov.
- História uchováva pôvod výhry a účastníkov pred záchranou. Kuchynka a finále nepridávajú bežné odmeny. Neplatný stav nemôže automaticky otvoriť už získanú odmenu.
- Pridané [testy](rewards.test.mjs) vrátane porovnania s oboma bojmi v21 na rozdaní 47 a [záznam výsledkov](PROGRESS_2.0.md).
- Rozsah je obmedzený na simulátor B5. Nákupy, výber príjemcu, liečenie a návraty zostávajú v [otvorených úlohách](BACKLOG.md).
