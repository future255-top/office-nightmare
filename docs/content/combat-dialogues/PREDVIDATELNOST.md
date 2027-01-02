# BD20 · Poradie vyhodnotených akcií

[Údaje po fázach a frekvencie každej akcie](patterns.json) nad 336 cestami D5 v rozdelení B10. V každom riadku sú tri najčastejšie trojice, počet rôznych sekvencií vrátane dĺžky a podiely rovnakých úvodov dĺžky 3, 4, 5. Rátame aj obranu, vynechávame holú prípravu protokolu a neukončené avíza. Výsledkom je poradie akcií bez cieľov. Menovateľ obsahuje iba páry, kde sa vyhodnotil celý prefix na oboch stranách.

| Boss | Rôzne celé | Rovnakí susedia | Dominantný úvod 3 | Rovnaké 3 v odvete | Rovnakých 5 pri novom rozdaní | Voľné hody / akcie |
|---|---:|---:|---:|---:|---:|---:|
| hydra | 8 | 0/1302 | 336/336 | 0/0 | 0/14 | 336/1638 |
| keeper | 25 | 0/3740 | 461/461 | 125/125 | 28/28 | 638/4201 |
| inbox | 121 | 0/4456 | 216/430 | 59/94 | 14/28 | 1402/4886 |
| dashboard | 40 | 0/2778 | 308/368 | 18/32 | 28/28 | 734/3146 |
| query | 39 | 0/2459 | 337/362 | 15/26 | 0/28 | 1066/2821 |
| sas | 25 | 0/2256 | 354/354 | 18/18 | 9/28 | 325/2610 |
| meeting | 34 | 0/1850 | 189/348 | 4/12 | 14/28 | 1009/2198 |
| firewall | 207 | 0/3588 | 179/386 | 11/50 | 0/28 | 2528/3974 |
| auditor | 95 | 0/2945 | 257/404 | 40/68 | 10/28 | 1578/3349 |
| kpi | 246 | 0/3968 | 162/366 | 14/30 | 0/28 | 1756/4334 |
| archivist | 132 | 0/1945 | 97/336 | 0/0 | 0/27 | 1641/2281 |
| replica | 138 | 0/2328 | 235/358 | 9/22 | 0/28 | 453/2686 |
| admin | 230 | 0/3952 | 188/378 | 13/42 | 0/28 | 3020/4330 |
| hallucination | 51 | 0/2663 | 335/411 | 51/75 | 14/28 | 1003/3074 |
| architect | 318 | 144/4439 | 250/519 | 88/183 | 2/28 | 1570/4958 |

Odveta je nasledujúci prirodzený pokus v tej istej kampani. 0/0 znamená chýbajúcu dvojicu. Navyše je pre každého bossa 28 kontrol s novým seedom (XOR 0x53a9) pri zachovaní zostavy, stavu a stratégie. Ide o štyri skupiny po siedmich trasách, nie o nezávislé vstupy. Zmena seedu ovplyvňuje rozdanie aj výber akcií. Vstupy Hydry sa medzi trasami opakujú.

`cycle` je základ bez použiteľnej voľby, `fixed` povinná ponuka, `forced` vynútenie odlišnosti od poslednej akcie a `roll` voliteľný hod. Pri niektorých prototypoch môže pravidlo proti opakovaniu ešte zameniť typ základu. Entropia v bitoch opisuje rozdelenie názvov v danej fáze. Aj pevný cyklus má viac názvov, preto entropia sama nedokazuje nepredvídateľnosť.

Najpevnejší úvod majú Hydra, Keeper a SAS. Hydru ponechať čitateľnú pre učenie. Pri Keeperovi merať rozpoznanie fázy, pri SAS kontrolu záznamov. Query a Hallucination majú tiež silný dominantný úvod, hoci neskoršie mechaniky sa menia. Pri Archivárovi nemožno z nulového počtu porážok vyvodzovať kvalitu odvety.
