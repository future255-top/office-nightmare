# ON/1 · audit MP13

Porovnané východiská MP12 2541c130, KS9 7ed615c3, BD9 65e2cb68 a v2-3d a4e38006. D4 určuje poradie, D5 je kandidát pre Pracovný deň. B10 a B10.1a porovnávajú trasy a dlhé pokusy, nemenia pravidlá ani neposkytujú formát uloženej kampane. Limit simulátora nie je výsledok boja.

| Zdroj | Rozdiel | Záväzné spracovanie ON/1 |
|---|---|---|
| Profil 2 | slots a runs držia historické maximum, chýba aktuálny priebeh, HP a checkpointy | Uchovaj samostatný snapshot kampane. Profil je spoločný a nevratný pri návrate v kampani |
| KS9 C2/1 | campaign je ID behu, visit 1–4, win alebo at 3/6/9/12, history má vlastnú revíziu | slot dodá hostiteľ. expected a revision patria iba kuchynke. Snapshot je reťazec. Po restore je events prázdne |
| difficulty | Starý adaptér filtroval zmeny a odporúčal odvodzovať ich z príkazu | Jediným zdrojom je potvrdená udalosť KS9. packetEvents doplní slot a run. Trvalé ID rozhodnutia má inú životnosť ako vratná revízia. Zhodná zmluva nič nevydá |
| recover, document | Obhliadka ešte nie je nález | Zachovaj pôvodný kľúč. Načítanie nie je ďalšia návšteva |
| reserve, story | Profil 2 nemá samostatné metriky pre rezervu, ilustráciu ani epilóg | Prenes výsledný stav C2 a poznámky. Neudeľ druhé II. Trvalé vlastníctvo a vybavenie odlíš od dočasného II v D5 |
| reply, inspect, departure | Obsahujú repliky alebo výber, nie bojový výsledok | Neodosielaj ako battle ani ako odmenu. Posledný odchod je bod návratu |
| BD9 bd-sk-2 | boss firewall, kpi, archivist, replica, admin, architect | Zdrojové ID Firewall, KPI, Archivist, Replicator, Admin, corporate. Ostatné zhodné. party je team, story je campaign a free zahŕňa celý Archív |
| BD9 rámce | battleId nie je attempt profilu. seq je poradové číslo rámca, turn sa môže opakovať | Uchovaj config, initial, log a state vrátane pamäte. Vlastný seed. Opakovaná replika ani defeated nie sú ďalšie víťazstvo |
| v21 | Číselné indexy, názvy postáv s veľkým písmenom, kľúče kariet, dve kapitoly, phase done | Čítať cez pôvodné path.mjs. done neznamená titulky kampane s 15 bossmi. Seed nestačí na obnovu, zachovať celé run.s a run.entry |
| Výsledok | v21 nemá úplný zoznam plays, ults, combos, penalties, breaks ani príznak posledného pasívneho zásahu | Neodvodzovať z HP. Nový hostiteľ musí zbierať skutočné pozorovania podľa INTEGRATION.md. Simulátor neslúži ako úložisko |

Poradie povinných postáv je Hex 9, Aurora 10, Nox 12, Nexus 13. Verzia klienta v21 nedodáva tri kampane, úplný stav desiatich hrdinov, zmluvu, celkový čas ani fulltext histórie. Tieto medzery sa pri migrácii nesmú nahradiť predpokladmi.
