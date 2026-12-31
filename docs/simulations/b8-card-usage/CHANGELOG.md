# B8.2b · História zmien

## 31. 12. 2026 · U2

- [Vyhodnotenie dávok](batch-usage.mjs) oddeľuje kontrolné rozdania od hlavnej vzorky. Spracúva vždy jednu časť D2 a podiely počíta až z úplných súčtov. U1 sprístupňuje pôvodnú inicializáciu počítadiel.
- [Štyri nové testy](batch-usage.test.mjs) pokrývajú oba smery, rôzne veľkosti častí, obnovu, opakovanie, nulový menovateľ a odmietnutie chybných vstupov.
- [Výsledky](PROGRESS_2.0.md) súhlasia s nezávislým sčítaním kľúčov. Prešlo 15/15 miestnych a 538/538 spoločných testov, oba audity aj kampaň. Bez zmeny stratégií, balansu alebo klienta.

## 31. 12. 2026 · U1

- [analyzeUsage](usage.mjs) vyhodnocuje jeden záznam Hydry cez pôvodné B7 a B8. Príležitosti počíta najviac raz za ťah, použitia samostatne. Voliteľný detail umožňuje skontrolovať ponuku pred konkrétnou akciou.
- [Testy](usage.test.mjs) overujú experta na rozdaní 47, zmenu dostupnosti v rámci ťahu, nedostatok energie, voľbu cieľa, spoločné nabitie, vyradenie, chybný záznam a nemennosť vstupov.
- Založené miestne záznamy. [Kontroly](PROGRESS_2.0.md) prešli v rozsahu 11/11 miestnych a 534/534 spoločných testov, oboch auditov B8 a kampane. Bez zásahu do hry alebo balansu.
