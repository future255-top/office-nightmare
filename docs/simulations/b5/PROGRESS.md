# B5 · Postup simulácie Medzičasu

## 31. 12. 2026 · B5.1c overený na vetve `b5-economy`

[Okamžitú odmenu](rewards.mjs) môže získať iba účastník víťazného boja, ktorý zostáva v zostave. Na rozdaní 47 sa výsledné balíky zhodli s v21 pri 81 vylepšeniach a 72 výmenách po Hydre. Pri chýbajúcej oprávnenej karte model ponechá ušetrené body v kampani.

[Tri pravidlá šetrenia](eligibility.mjs) sa líšia najmä pri neskorej záchrane a návrate z rezervy. Na siedmich trasách mala posledná posila pred prvou výhrou prístup k 0 bodom, po výhre nad ôsmym bossom k 2 alebo 12 bodom podľa pravidla. [Podmienky merania](PROGRESS_2.0.md) · [Testy](eligibility.test.mjs)

**B5.1a až B5.1c sú overené v simulátore.** Konečný výber pravidla zostáva otvorený. **Nasleduje B5.2a** so skúškami obnovy HP a zranení. [Ďalšie kroky](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1b overený na vetve `b5-economy`

[Model nákupov](purchases.mjs) používa body z [prvých výhier](rewards.mjs). Ceny v simulácii sú 1 bod za II, 2 za III a 2 za novú kartu na I. Pri šetrení možno prvú III použiť proti Inboxu, pri odomknutí pred štvrtým bojom proti Dashboardu a pri odomknutí až po jeho porazení proti Query Architectovi. Vplyv na úspešnosť bojov zatiaľ nepoznáme.

[Testy nákupov](purchases.test.mjs) pokryli 40 kariet a 1 080 výmen v 120 zostavách. Z nich 900 prešlo vrátane 12 varovaní pred stratou posledného štítu. Ďalších 180 by hrdinovi vzalo jediný útok.

[Merania](PROGRESS_2.0.md) · [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1a overený na vetve `b5-economy`

[Model](rewards.mjs) a [testy](rewards.test.mjs) evidujú prvú výhru nad každým bossom v jednej kampani. Pri desiatich prvých výhrach vzniklo šesť samostatných ponúk alebo 12 bodov pri úplnom šetrení. Na rozdaní 47 sa počet ponúk po Hydre aj Keeperovi zhodoval s pravidlami v21. Ďalších osem stretnutí je modelový predpoklad. Bodový variant je návrh.

[Podrobný záznam a skúšky](PROGRESS_2.0.md) · [Otvorené úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)
