# B8 · História dávok

## 31. 12. 2026 · D2

- [Uloženie a obnova](checkpoints.mjs) používajú samostatný dočasný priečinok pre každé meranie. Potvrdená časť sa neprepisuje. Zhodný opakovaný import nepridá ďalší výsledok.
- [Kontrola údajov](records.mjs) overuje verzie, rozsahy, kontrolný súčet, šesť stratégií a priebeh súbojov cez B7. Z D1 sa sprístupnili dve existujúce kontroly plánu a časti.
- [Dvanásť testov D2](checkpoints.test.mjs) zahŕňa skutočné prerušenie procesu pred potvrdením i po ňom, neúplný zápis a zmenené výsledky. Spolu 23/23 miestnych a 493/493 spoločných testov. [Podrobnosti](PROGRESS_2.0.md).
- Bez výsledkových súborov v repozitári. Pôvodný simulátor, klient a balans zostali bez zmeny.

## 31. 12. 2026 · D1

- [Plán](batches.mjs) vytvára uzavreté rozsahy postupne od začiatku aj od konca. Spracovanie jednej časti vracia pôvodné záznamy B8 so všetkými šiestimi stratégiami.
- Kontrola pokrytia zachytí chýbajúcu, duplicitnú, prekrývajúcu sa aj nesprávne ohraničenú časť.
- [Jedenásť testov](batches.test.mjs) doplnilo spoločnú sadu na 481 úspešných skúšok. Prešli aj audit B8 a kampaň. [Podrobnosti](PROGRESS_2.0.md).
- Založené miestne záznamy. Bez zmien pôvodného B8, ďalších modulov, balansu alebo hry.
