# B11.7 · Prvá kuchynka

Po [tretej záchrane](B11_INBOX.md) je v [jadre kampane](../v2/campaign/path.mjs) otvorený prechod do prvej kuchynky. Používa schválené pravidlá [C2](ROZHODNUTIA_2.0.md). Toto je vývojová cesta bez obrazoviek, dialógov a nasadenia.

| Potvrdená voľba cez `commitKitchen(storage, p, move)` | Dôsledok |
|---|---|
| `['enter']` vo fáze `free3` | Všetci šiesti vrátane rezerv a vyradených sa úplne vyliečia. Zranenia zaniknú. Za túto návštevu sa nemíňa žiadne vylepšenie. |
| `['contract', name]` v kuchynke | Zmení sa obťažnosť ďalších bojov. Pre úspechy zostáva najnižšia použitá. Záznam troch ukončených súbojov si zachová pôvodnú zmluvu. |
| `['team', team, changes]` v kuchynke | Uloží sa poradie ďalšej zostavy a nastavenie neaktívnej karty pre zmenených členov. Výbava zostane aj pri odložení hrdinu do rezervy. |

`kitchenState(p)` sprístupní zmluvu, víťazstvá, vlastnené karty, odomknutia, dostupné postavy a výbavu. `kitchenTeams(p)` ponúka 20 trojíc. `previewKitchen(p, team, changes)` nemení pozíciu a neodhaľuje budúce rozdanie. Opakovanie rovnakej voľby ani neúspešný zápis neposunie záznam. Po zmene zmluvy a výpadku primárneho uloženia sa spomedzi dostupných kópií použije neskoršie potvrdené rozhodnutie tej istej kampane.

[Testy prvej návštevy](../v2/campaign/test-first-kitchen.mjs) prešli 420 náhľadov zostáv na siedmich trasách pri troch zmluvách. Kontrolujú aj zmenu na ľahšiu a späť, stav zranení, odloženie a návrat vylepšenej karty, chybnú pozíciu a odmietnutý zápis. Rozhovory, scéna vstupu aj vizuál zostávajú otvorené.

## B11.8f · Návrat po potvrdení

`previewKitchenReturn(storage)` načíta uloženú kampaň. Po odchode z prvej kuchynky ukáže postup od odchodu, rozbehnutý pokus, záchranu, odomknutia, vylepšenie, pôvodný a obnovený tím aj zdravie. Ponuka sama nič nezapisuje. `confirmKitchenReturn(storage, preview, true)` prijíma len pôvodný náhľad nad rovnakou verziou pozície v tom istom úložisku. Pri zrušení, zmene pozície alebo chybe zápisu treba pred ďalším pokusom načítať nový náhľad.

- Obnoví sa posledná potvrdená zostava a výbava pri odchode, šesť zdravých hrdinov, dve skoršie odmeny a tri záchrany. Zostanú objavy, história zmlúv a najnižšia použitá obťažnosť. Potom možno upraviť zostavu aj zmluvu. Pri rovnakom nastavení dostane hráč rovnakú prvú ruku.
- Záznam návratu má pri výbere záložnej kópie prednosť pred starším postupom v rovnakej kampani. Bežný zápis nesmie pridať ani vymazať návrat. Staré potvrdenia po novom odchode strácajú platnosť.
- Po ďalšom víťazstve sa už vybrané vylepšenie automaticky obnoví, ak je oprávnené. Ak sa po výmene hrdinu karta nedá použiť, pridelí sa tá istá pozícia vylepšenia inej oprávnenej karte. Pôvodná sa súčasne nepripočíta. Pri návrate pred výberom odmeny zostane po ďalšej výhre normálny výber.
- `dashboardClaim(p)` odlišuje skoršiu a aktuálnu voľbu. Pre úložisko je nárok jeden na kampaň a štvrtú výhru, nezávisle od kľúča karty. Referencia [MP52](https://github.com/future255-top/office-nightmare/blob/732db929518bd40efd15467368b7af3fc13357f6/docs/content/meta-progression/SAVE_FORMATS.md) má oddelené profilové nároky a aktívny čas. Tu je implementované jadro jednej kampane. Pripojenie k trom slotom, frontu udalostí, času a IndexedDB ešte čaká na spoločnú integráciu.

[Skúšky návratu](../v2/campaign/test-kitchen-return.mjs) zahŕňajú tri zmluvy, prehru, prebiehajúci boj, opakovanie, výhru pred aj po odmene, zmenu zostavy, neaktuálne potvrdenie a výpadky zápisu. Vizuál a dialóg potvrdenia nie sú súčasťou tohto kroku.

## Rozšírenie po piatom súboji

Od B11.9c možno potvrdený návrat použiť aj pri [Query Architectovi](B11_QUERY.md). Náhľad obsahuje všetky dotknuté záchrany, odomknutia a voľby oboch bossov. Výber po štvrtej aj piatej výhre sa eviduje podľa poradia bossa. Staršie záznamy iba so štvrtou voľbou zostávajú čitateľné. Vlastníctvo vylepšení v aktuálnej vetve príbehu sa znovu odvodí až po príslušnej výhre.
