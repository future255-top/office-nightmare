# B5 · Postup simulácie Medzičasu

## 31. 12. 2026 · B5.1b overený na vetve `b5-economy`

[Model nákupov](purchases.mjs) používa body z [prvých výhier](rewards.mjs). Ceny v simulácii sú 1 bod za II, 2 za III a 2 za novú kartu na I. Pri šetrení možno prvú III použiť proti Inboxu, pri odomknutí pred štvrtým bojom proti Dashboardu a pri odomknutí až po jeho porazení proti Query Architectovi. Vplyv na úspešnosť bojov zatiaľ nepoznáme.

[Testy nákupov](purchases.test.mjs) pokryli 40 kariet a 1 080 výmen v 120 zostavách. Z nich 900 prešlo vrátane 12 varovaní pred stratou posledného štítu. Ďalších 180 by hrdinovi vzalo jediný útok.

**Nasleduje B5.1c.** Porovnať nárok na odmenu pri zmene zostavy a neskorej záchrane. B5.1 aj B5 zostávajú otvorené. [Merania](PROGRESS_2.0.md) · [Úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)

## 31. 12. 2026 · B5.1a overený na vetve `b5-economy`

[Model](rewards.mjs) a [testy](rewards.test.mjs) evidujú prvú výhru nad každým bossom v jednej kampani. Pri desiatich prvých výhrach vzniklo šesť samostatných ponúk alebo 12 bodov pri úplnom šetrení. Na rozdaní 47 sa počet ponúk po Hydre aj Keeperovi zhodoval s pravidlami v21. Ďalších osem stretnutí je modelový predpoklad. Bodový variant je návrh.

[Podrobný záznam a skúšky](PROGRESS_2.0.md) · [Otvorené úlohy](BACKLOG.md) · [Zmeny](CHANGELOG.md)
