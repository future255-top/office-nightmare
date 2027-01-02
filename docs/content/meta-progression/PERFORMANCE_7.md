# MP92 · Čas a objem dát

Linux, Node 24.24.0, pamäťové ON/1. Trasa 47 s Elixir na Home Office. Každý stĺpec má 20 samostatných vzoriek, čísla sú medián a p95 v ms. Medián je priemer 10. a 11. hodnoty, p95 je 19. zo zoradených dvadsiatich. Merania prebiehali popri iných testoch. Rozptyl je veľký. Výsledky nemožno preniesť na výkon zariadenia ani na IndexedDB.

| Úkon | MP79 B07 | MP92 B07 | MP92 B08 | MP92 B09 |
|---|---:|---:|---:|---:|
| Prvé čítanie pamäte | 1,388 / 8,330 | 1,943 / 26,006 | 1,817 / 12,417 | 1,732 / 6,758 |
| Prvý výpočet pohľadu | 153,744 / 475,483 | 125,212 / 359,104 | 78,868 / 232,565 | 137,064 / 535,994 |
| Ďalšie čítanie pamäte | 2,482 / 20,118 | 1,243 / 5,618 | 1,404 / 9,639 | 1,756 / 54,112 |
| Opakovaný pohľad pri zhodnej revízii | 0,550 / 4,176 | 0,491 / 51,376 | 0,456 / 4,974 | 0,746 / 16,560 |
| Obnova bez použitia revízie | 157,076 / 406,391 | 116,106 / 230,865 | 87,823 / 227,680 | 142,108 / 606,529 |
| Potvrdenie spolu | 323,579 / 841,528 | 308,030 / 636,773 | 240,664 / 551,884 | 394,141 / 1074,667 |
| Z toho výpočet a validácia | 318,908 / 838,222 | 298,020 / 634,151 | 237,287 / 547,873 | 389,911 / 1067,653 |
| Z toho čítanie a CAS | 5,606 / 12,780 | 6,402 / 14,864 | 2,883 / 13,730 | 4,308 / 10,049 |
| Opakovaný úplný import | — | 265,919 / 632,977 | 129,069 / 426,088 | 367,799 / 768,319 |
| Z toho model a overenie | — | 259,119 / 627,774 | 128,055 / 425,291 | 358,999 / 764,235 |
| Z toho pamäťové úložisko | — | 1,561 / 14,908 | 1,100 / 11,626 | 1,257 / 16,902 |

| Fáza | Koreň v B | Export v B | Prvé overenie cez unpack v ms, 1 vzorka |
|---|---:|---:|---:|
| meetingDone | 41599 | 41553 | 34892,5 |
| firewallDone | 46096 | 46052 | 30837,3 |
| auditorDone | 52818 | 52778 | 33793,3 |

## Výklad

Vzorky pre B07 striedajú poradie starého a nového adaptéra. Po potvrdení III-B na karte a sa porovnajú celé korene. MP79 nemá B08 a B09. B08 potvrdzuje prvú ponuku a B09 posledný bojový krok pred samostatným doručením profilu. Úložisko zahŕňa klonovanie a čakanie na čítanie a CAS. Zvyšok času zahŕňa aj plánovanie procesu. Kvantily jednotlivých častí sa nesčítavajú.

Opakovaný import používa čerstvú prázdnu databázu a zhodnú už overenú históriu. Samostatný párový beh pre rovnaké bajty full B07, po jednom zahrievacom importe v každej verzii, dosiahol v ms pri MP79 117,412 / 269,446 a pri MP92 88,265 / 123,639. Ide o ďalší beh pri inom zaťažení. Nemožno z neho vyvodiť garantované zrýchlenie.

Najväčšia pauza nastáva pri prvom prehratí celej histórie. Spúšťať ho mimo boja, ideálne v samostatnom pracovnom vlákne s odovzdaním overeného výsledku hostiteľovi a opätovnou kontrolou revízie pred CAS. Meranie nepotvrdzuje vhodnosť synchronného importu na hlavnom vlákne telefónu. Opakovaný pohľad je lacný iba pri rovnakom obsahu, behu a revízii. Test pokrýva aj rovnako dlhý zmenený príkaz s prepočítaným súčtom, odlišnú projekciu, iný slot, inú revíziu a chybu čítania.

[Meranie](bench7.mjs) · [Dáta](performance7.json) · [Párový import](pair7.mjs) · [Výsledok páru](pair7.json) · [Kontroly](cache7.test.mjs)
