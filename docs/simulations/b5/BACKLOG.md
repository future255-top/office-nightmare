# B5 · Úlohy simulátora

## B5.1 · Odmeny a nákupy

- [x] **B5.1a** Prvé výhry, šetrenie, oddelenie kuchynky a finále, pôvod odmien a ochrana pred opakovaným pripísaním. [Výsledky](PROGRESS_2.0.md).
- [x] **B5.1b** Otestované pracovné ceny 1/2/2, tri termíny sprístupnenia III, ochrana útoku, upozornenie pri strate štítu a zachovanie balíka. [Porovnanie a hranice skúšok](PROGRESS_2.0.md).
- [x] **B5.1c** Overená okamžitá voľba a tri pravidlá šetrenia pri neskorej záchrane, zmene zostavy a chýbajúcej oprávnenej karte. [Porovnanie s v21 a výsledky](PROGRESS_2.0.md).

## B5.2 a B5.3 · Zdravie a možnosti po prehre

- [x] **B5.2a** Overená jednorazová obnova polovice chýbajúcich HP, strop zranenia 75 %, správanie v rezerve a odstránenie zranenia po prežití víťazstva. [Výsledky](PROGRESS_2.0.md).
- [x] **B5.2b** Overené povinné náhrady a jednorazový prenos 4 HP za nútený návrat. Rozdania 1027 a 1028 zodpovedajú v21. [Výsledky](PROGRESS_2.0.md) · [Audit](../../AUDIT_21.md#keeper-po-vyradení-hrdinu).
- [x] **B5.2c** Overený základ kuchynky zahŕňa oddych celej družiny alebo jedno vylepšenie I → II po 3., 6. a 9. výhre bez ďalšej bežnej odmeny. [Výsledky](PROGRESS_2.0.md).
- [x] **B5.3a** Overený rovnaký pokus po prehre. Zachováva rozdanie, karty, zdravie, zranenia, nároky, body aj voľbu v kuchynke. [Výsledky](PROGRESS_2.0.md).
- [x] **B5.3b** Overená zmena zostavy a prehodnotenie posledného vylepšenia po prehre až do ďalšej výhry. Pri Keeperovi prešlo 567 porovnaní s v21. [Výsledky](PROGRESS_2.0.md).
- [x] **B5.3c** Overený odchod do menu alebo na výber porazeného bossa a návrat bez straty či duplikácie stavu. [Výsledky](PROGRESS_2.0.md).

## Prevzatie

B5 je pripravený na [kontrolu hlavným chatom](ODOVZDANIE.md). Spoločné testy po spojení práce patria do integračnej kontroly. Plnenie výziev a fragmenty spravuje B6. Odovzdanie údajov medzi systémami treba overiť v B7.

## Otvorené otázky

- Po prehre model umožňuje zmeniť iba posledný nákup a pri pôvodnom šetrení urobiť jeden nákup. Má sa v kuchynke dať prehodnotiť aj druh voľby? B5.3b ponecháva liečenie a dovoľuje zmeniť cieľ vylepšenia II.
- **Kuchynka.** Liečenie alebo vylepšenie kariet je schválený základ. Konečný rozsah zatiaľ nie je určený. Ďalšie možnosti a ich cenu posúdiť po spresnení zadania.
- Ktoré odomknutie III ponechať po meraní náročnosti Inboxu a Dashboardu? Má byť možné použiť ušetrené body aj pred bojom po kuchynke? B5.2c ich zachová do ďalšej bežnej odmeny. V tomto variante sa tak platená III pri odomknutí po 3. výhre odkladá až za Dashboard.
- Ktoré pravidlo šetrenia zvoliť po porovnaní náročnosti bojov? Overiť najmä rozdiel medzi 2 a 12 dostupnými bodmi pri neskorej posile a správanie po návrate z rezervy.

Rozhodnutie o cenách a konečnom balanse čaká na spoločné meranie. [Zadanie a rozdelenie práce](README.md).
