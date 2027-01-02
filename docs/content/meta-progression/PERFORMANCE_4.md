# MP48 · Dlhodobý profil

Linux, Node 24.24.0, izolovaná pamäť. Pripravené výsledky 40 kampaní a 200 ďalších súbojov v Archíve. Jeden potvrdený zápis na udalosť. Každé meranie je jedna vzorka bežiaceho procesu. Časy sú v ms. Opakovanie cez node bench4.mjs. Záznam v performance4.json vznikol s --record.

| Kampane | Zápisy | Úplný export B | Serializácia | Obnova | Import | Gzip B |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 22 | 17132 | 0.355 | 26.287 | 9.898 | 1027 |
| 10 | 220 | 168865 | 4.229 | 25.882 | 22.148 | 3710 |
| 20 | 440 | 338088 | 8.39 | 46.008 | 65.739 | 6533 |
| 40 | 880 | 676345 | 26.944 | 240.672 | 238.992 | 12135 |

## Porovnanie poslednej vzorky

| Spôsob | Veľkosť B | Vytvorenie | Obnova | Určenie |
|---|---:|---:|---:|---|
| Úplný pack ON/1 | 676 345 | 26,944 | 240,672 | Prenos a obnova všetkých údajov |
| Samostatný kanonický profil | 559 236 | 11,735 | 107,369 | Prenos iba udalostí profilu |
| Prírastky po kampaniach | 559 224 spolu | 0,112 posledný blok | 152,506 | Experiment so 40 blokmi, pred obnovou zloženie a prehratie |
| Gzip úplnej zálohy v pracovnom vlákne | 12 135 | 374,839 | 281,397 | Overená studená kópia iba profilového koreňa |

Priebežné prepisovanie exportu po každom rozhodnutí by predstavovalo 297 736 691 B. Je to súčet veľkostí, nie namerané zápisy na disk. Samotných 880 pamäťových CAS trvalo spolu 8 060,27 ms. Heap poslednej vzorky 64 143 504 B. Surový JSON koreňa mal 563 704 B a chýba mu validačná obálka prenosu. Prírastky v teste nemajú vlastný index ani kontrolný súčet. Pred použitím v databáze by potrebovali atomicky potvrdenú hranicu. Opakované vstupy zvýhodňujú kompresiu.

Počas boja zachovať aktuálne transakcie bez kompresie. Odložené spracovanie spúšťať až po potvrdení, ideálne v pokoji. Worker nesmie zapisovať do živého koreňa. cold-worker4.mjs prijíma samostatný profil bez živých slotov alebo Archívu. Hostiteľ odovzdá coldCopy v cold4.mjs samostatný worker pre jeden čakajúci požiadavok. Pred uložením výsledku porovná zdrojovú revíziu a oddelenou transakciou zabráni prepisu novšej kópie. V Node sa meral worker_threads vrátane prenosu a spätného overenia. V prehliadači to zostáva na overenie. Obnova z každej možnosti zachovala profil aj identitu prvej a poslednej udalosti.
