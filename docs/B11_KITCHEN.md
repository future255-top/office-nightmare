# B11.7 · Prvá kuchynka

Po [tretej záchrane](B11_INBOX.md) je v [jadre kampane](../v2/campaign/path.mjs) otvorený prechod do prvej kuchynky. Používa schválené pravidlá [C2](ROZHODNUTIA_2.0.md). Toto je vývojová cesta bez obrazoviek, dialógov a nasadenia.

| Potvrdená voľba cez `commitKitchen(storage, p, move)` | Dôsledok |
|---|---|
| `['enter']` vo fáze `free3` | Všetci šiesti vrátane rezerv a vyradených sa úplne vyliečia. Zranenia zaniknú. Za túto návštevu sa nemíňa žiadne vylepšenie. |
| `['contract', name]` v kuchynke | Zmení sa obťažnosť ďalších bojov. Pre úspechy zostáva najnižšia použitá. Záznam troch ukončených súbojov si zachová pôvodnú zmluvu. |
| `['team', team, changes]` v kuchynke | Uloží sa poradie ďalšej zostavy a nastavenie neaktívnej karty pre zmenených členov. Výbava zostane aj pri odložení hrdinu do rezervy. |

`kitchenState(p)` sprístupní zmluvu, víťazstvá, vlastnené karty, odomknutia, dostupné postavy a výbavu. `kitchenTeams(p)` ponúka 20 trojíc. `previewKitchen(p, team, changes)` nemení pozíciu a neodhaľuje budúce rozdanie. Opakovanie rovnakej voľby ani neúspešný zápis neposunie záznam. Po zmene zmluvy a výpadku primárneho uloženia sa spomedzi dostupných kópií použije neskoršie potvrdené rozhodnutie tej istej kampane.

[Testy prvej návštevy](../v2/campaign/test-first-kitchen.mjs) prešli 420 náhľadov zostáv na siedmich trasách pri troch zmluvách. Kontrolujú aj zmenu na ľahšiu a späť, stav zranení, odloženie a návrat vylepšenej karty, chybnú pozíciu a odmietnutý zápis. Samostatný návrat z neskoršej kapitoly do poslednej kuchynky, rozhovory, scéna vstupu aj vizuál zostávajú otvorené.
