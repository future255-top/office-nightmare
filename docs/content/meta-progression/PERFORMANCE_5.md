# MP65 · Meranie v izolovanom procese

Node 24.24.0, Linux, pamäťová implementácia ON/1. Výsledky [performance5.json](performance5.json) vznikli pri súbežne bežiacich testoch. V každom z 21 nových procesov Node prebehla jedna vzorka každej operácie. Tri zmluvy sa striedali po siedmich vzorkách. Medián a p95 sú hodnoty na poradí 11 a 20 vzostupne. Načítanie modulov a čítanie súboru zo skúšobnej zostavy sa do času nezarátali.

| Vzorka | Medián | p95 |
|---|---:|---:|
| Prvé potvrdené rozhodnutie Inboxu, vrátane prechodu z MP52 | 26,501 ms | 99,208 ms |
| Studená obnova JSON a Path vo free6 | 784,731 ms | 1 356,233 ms |
| Úplný export vo free6 | 7,793 ms | 23,507 ms |
| Náhľad aj potvrdený návrat do prvej kuchynky | 1 573,437 ms | 2 731,074 ms |
| Jeden obsadený slot a celý koreň vo free6 | 42 066 B | 43 321 B |
| Zodpovedajúca prenosná obálka full | 42 009 B | 43 258 B |

Hodnoty sa vzťahujú na zvolenú trasu a konkrétny stroj. Prehratie pravidiel pri obnove a návrate je nákladné. Pred zapnutím v klientovi zmerať aj neskoršie bojové kroky na cieľovom zariadení. Na kontrolu importu použiť samostatné pracovné vlákno, pred zápisom stále vyžadovať rovnakú revíziu. Meranie studenej obnovy nepokrýva spätné prehratie úplnej prenosnej histórie pri importe.

## Poruchy

[faults5.json](faults5.json) rozlišuje štyri rozhodujúce údery, obe návštevy kuchynky, dve odmeny a návrat z Query aj free6. Pre každú operáciu nastala porucha pri čítaní, pred zápisom, po kontrole revízie, po príprave kópie a po zápise pred odpoveďou. Každá dvojica operácie a bodu má 200 opakovaní.

Prvých 50 prípadov prechádza celou cestou príkazu vrátane Path, reštartu cez JSON, doplnenia nedokončeného kroku a odmietnutia starého zápisu. Zvyšných 9 950 opakuje rovnaký pripravený obsah zápisu v čerstvom pamäťovom úložisku. Pri všetkých 10 000 sa kontrolovala zhoda celého koreňa so stavom pred potvrdením alebo po ňom. V ďalších 100 pároch zápisov rovnakej revízie uspel presne jeden. Reálne zápisy prehliadača v tejto matici sú nula.
