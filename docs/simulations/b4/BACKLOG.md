# B4.1 · Úlohy na vetve b4-bosses

- [x] **B4.1a · Excel Hydra** — samostatný [model](hydra.mjs), [testy](hydra.test.mjs) a porovnanie s kampaňou. [Výsledky](PROGRESS_2.0.md#hydra).
- [x] **B4.1b · Deadline Keeper** — [model](keeper.mjs) a [testy](keeper.test.mjs) pre obe fázy, energiu, presmerovanie, podpis a pád spojenca. [Výsledky](PROGRESS_2.0.md#keeper).
- [x] **B4.1c · Inbox Overlord** — [pracovný model](inbox.mjs), [testy](inbox.test.mjs) a [vstupy pre simulátor ruky](PROGRESS_2.0.md#inbox). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1d · Dashboard Colossus** — [pracovný model](dashboard.mjs), [testy](dashboard.test.mjs) a [odovzdanie voľby cieľa](PROGRESS_2.0.md#dashboard). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1e · Query Architect** — [pracovný model](query.mjs), [testy](query.test.mjs) a [odovzdanie ruky a poradia akcií](PROGRESS_2.0.md#query). Čísla čakajú na overenie obťažnosti.
- [ ] **B4.1f · SAS Necromancer** — šiesty boss podľa [8A](../../8A_SCENAR_KAMPANE.md#6-the-sas-necromancer). Pripraviť pracovný návrh pre dlhodobé plánovanie a negatívne efekty. Zachovať rozhranie `intent(state, effects)` a `resolve(state, effects)`. Overiť cyklus, avíza, ciele, hranicu fáz, obranu a trvanie účinkov.
- [ ] **Bossovia 7 až 10** — po jednom v [poradí 8A](../../BALANS_2.0.md#bossovia). Číselné hodnoty označiť ako pracovné návrhy. Pre každého overiť cyklus, ciele, protiopatrenia a hranice fáz.
- [ ] **Odovzdanie B4.1** — po kontrole desiatich modelov odovzdať výsledky hlavnému chatu. Prevzatie zmien a B4.2 po dokončení B3 patria hlavnému chatu.

Poznámka pre Q6 a Q7 v [audite](../../AUDIT_21.md) zostáva otvorená. Pri poklese 39 → 21 HP sa ochrana preruší, ale text avíza stále uvádza štít 11. Zobrazenie sa v B4 nemení.

Pre spoločný simulátor zostáva zapojiť voľbu odhodenia pred hraním, overiť limit pri doberaní a odstránenie spamu pred miešaním. Pri meraní porovnať cenu stratenej karty s ušetrenými HP aj s menším počtom živých hrdinov.

Pri Dashboarde zostáva v spoločnom simulátore zapojiť cielenie kariet, zníženie energie a blok bonusu kombinácie. Preveriť súbeh s Požičaným časom, viacnásobné zásahy a karty III. Porovnať priame útoky na bossa s rozbíjaním jedného alebo oboch kryštálov pri rovnakých rozdaniach.

Pri Query treba pripojiť odloženie karty do konca ťahu a záznam straty HP po každej akcii. Pri rovnakých rozdaniach zmerať, ako často po DELETE chýba druhý útok na prerušenie ROLLBACK. Osobitne sledovať zostavy s jediným preživším a bez dostupnej ulti.
