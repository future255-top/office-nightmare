# B8 · Porovnanie hráčskych stratégií

## 31. 12. 2026 · B8.2a overený v simulátore

[Odovzdanie hlavnému agentovi](ODOVZDANIE.md) · [Rozdelenie dĺžky a 15 dvojíc](PROGRESS_2.0.md) · [Otvorené otázky](BACKLOG.md)

Každá zo šiestich stratégií vyhrala všetkých 100 súbojov Hydry s celou trojicou. Expert skončil v priemere najskôr (4,40 ťahu), obrancovi zostalo najviac zdravia (89,07 HP). V 371 z 1 185 párov s rôznou dĺžkou zostalo rýchlejšiemu tímu menej HP. Úspešnosť ľudí sa z tejto vzorky nedá určiť.

Prešlo 31/31 skúšok B8, 459/459 spoločných vrátane B8 a regresie kampane. Ďalší krok je kontrola hlavným agentom. Rozsah pre Hydru je pripravený na prevzatie. B8.1 a B8.2 ako celok zostávajú otvorené.

## 31. 12. 2026 · B8.1c overený v simulátore

[Skúsený hráč a expert](planning.mjs) plánujú celý aktuálny ťah. Expert navyše odhaduje prínos už viditeľných účinkov v dvoch ďalších ťahoch. Pri 14 zo 100 rozdaní sa líšila prvá akcia. Obaja vyhrali 100/100 súbojov. Na záťažovom rozdaní 104 obaja zachránili trojicu v ôsmom ťahu, ale v trinástom prehrali.

[Výsledky a cena výpočtu](PROGRESS_2.0.md) · [Testy plánovania](planning.test.mjs) · [Otvorené otázky](BACKLOG.md)

Nasleduje **B8.2a** s párovým porovnaním šiestich stratégií na Hydre a odovzdaním hlavnému chatu. Experimentátor s výmenami zostavy a ďalší bossovia čakajú na spoločnú kampaň. B8.1 a B8.2 zostávajú v celkovom pláne otvorené.


## 31. 12. 2026 · B8.1b overený v simulátore

Pri porovnaní štyroch stratégií na Hydre sa obranca a priemerný hráč líšili v prvej karte pri 93 zo 100 rozdaní. Všetky štyri stratégie vyhrali 100/100 súbojov. Záťažové prípady ukázali, kedy sa oplatí najprv oslabiť útok a až potom vybrať príjemcu štítu.

[Pravidlá a výsledky](PROGRESS_2.0.md) · [Testy ochrany](protection.test.mjs) · [Otvorené úlohy](BACKLOG.md)

Nasleduje **B8.1c** s plánovaním aktuálneho ťahu a ohraničeným odhadom ďalších ťahov bez znalosti balíka. Zmerať aj náklady výpočtu. B8.1 a B8.2 zostávajú otvorené.


## 31. 12. 2026 · B8.1a overený v simulátore

Pri rovnakej prvej ruke zvolili začiatočník a útočník odlišnú prvú kartu v 82 zo 100 rozdaní Hydry. Obe stratégie vyhrali všetkých 100 súbojov. Na rozdaní 47 útočník skončil o dva ťahy skôr, ale jeho tímu zostalo spolu o 21 HP menej. Vzorka preveruje postup merania. O obťažnosti pre ľudí zatiaľ nerozhoduje.

[Stratégie](strategies.mjs) · [Spustenie](run.mjs) · [Výsledky](PROGRESS_2.0.md) · [Ďalšie kroky](BACKLOG.md) · [História](CHANGELOG.md)

Nasleduje **B8.1b** s obrancom a priemerným hráčom. B8.1 aj B8.2 ako celok zostávajú otvorené.

## Dohodnutý postup práce

- Približne každých 60 sekúnd stručne oznámiť priebeh aj prípadný problém. Na „Stav?“ odpovedať hneď a ďalej pracovať na pôvodnej úlohe.
- Dodržať povinné projektové kontroly. Načítať potrebné súbory a relevantné časti dokumentácie z overeného SHA. Neopakovať rozbor nezmeneného kódu.
- Postupovať po malých overiteľných podblokoch. Počas práce používať cielené skúšky, pred dokončením všetky požadované regresie. Hlásiť súhrny a pri chybe potrebný príklad.
- Zachovať kvalitu, zálohovanie, bezpečné zápisy, miestne záznamy a overenie commitu na GitHube. Výsledky komunikovať stručne a prehľadne.
