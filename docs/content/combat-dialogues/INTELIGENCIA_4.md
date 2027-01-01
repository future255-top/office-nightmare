# BD39 · Čo smie ovplyvniť rozhodnutie

| Úroveň | Poradie D5 | Správanie pri výbere |
|---|---|---|
| 1 | 1 | Hydra obmieňa útok. Necieli nanovo podľa slabosti tímu. |
| 2 | 2–4 | Náhodná príležitosť na presmerovanie jedného cieľa na zdravšieho hrdinu. Blok zvyšuje šancu, po presmerovaní nasleduje prestávka. |
| 3 | 5–13 | Môže ešte raz sledovať cieľ, ak má stále viac než polovicu HP aj viac než sila útoku. |
| 4 | 14–15 | Rovnaký výber ako na úrovni 3. Odlišuje sa osobnou mechanikou a pozdravom. |

Všeobecná funkcia `aim` môže zasiahnuť iba pri zhodnom type a sile presmerovateľného útoku. Vlastné pravidlá bossa vrátane Ľudskej chyby môžu samostatne meniť cieľ. Architekt vie zopakovať chybný odhad v tom istom boji. Nezapisovať jeho omyl do taktiky ďalšieho pokusu. V `campaign15` je rozhodujúca fáza kampane, dvojica posledných bossov má staré B4 ID 9/10. Výber expertných krokov v `play.mjs` patrí hráčskemu modelu.

## Čo sa overilo

- Pracovný deň, štyri modelové cesty. Vstupy 625 rozhodnutí o variante aj cieli, 22 823 prepočtov a 15 556 volaní sledovania krokov vrátane skúšobných ťahov. Zoznam prečítaných polí je v `decision-4.json`. Zahŕňa aj kopírovanie položiek plánu. Žiadny zachytený prístup k budúcim kartám, hodom alebo nezverejnenej stratégii. Pole `upcoming` je pevná agenda porady, `nextKpi` je následok vyhodnoteného protokolu.
- Prvá prísna sonda zachytila `cost.hand`. V Inboxe ide o obálku vyhodnotenia aktuálneho spamu a odhodenia. V 2 012 prepočtoch preverujeme prenos rovnakej nepriehľadnej hodnoty s chybou pri čítaní obsahu. Samotné pravidlá B4 na vyhodnotenie odhodenia pracujú s kartami. Príprava pomoci a dobratie kariet sú oddelené od výberu útoku.
- V klientovi Hydra a Keeper, 96 seedov × 3 pokusy × 2 bossovia × 6 ťahov × 2 stavy bloku × 3 zmluvy. Pri 20 736 dvojiciach sa vstup s nástrahami na skryté čítanie a čistý vstup zhodli. Taktika používa vlastný deterministický výber zo seedu, poradia a pokusu. Neodoberá hodnoty z RNG balíka.
- 24 opakovaní Hallucination Engine a 24 Architekta. Zakaždým tri varianty pozdravu vrátane ticha nad rovnakým vstupom. Všetkých 144 stôp sa zhoduje po skupinách. V jednej sade je 3 283 kontrolných bodov vrátane 453 vo finále. Porovnané kroky, stavy, výsledky, počty, záznamy aj záverečné štatistiky s vynechaním samotného príznaku pozdravu. Kontrolné súčty v `integrity-4.json`.

Sondy chránia konkrétne hranice na pripnutej verzii. Nepokrývajú každú budúcu vetvu kódu. Pri integrácii ponechať históriu dialógov mimo `run`, neposielať ju do výberu ťahu. Posledné stretnutie platí len pre bezprostredný ďalší pokus v tej istej kampani.
