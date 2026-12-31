# B6 · História zmien

## 31. 12. 2026 · B6.1b

- [Jeden slot](fragments.mjs) sa odomkne získaním fragmentu Keepera. Pred bojom možno vybrať alebo vymeniť jeden vlastnený fragment. Opakovaná voľba ani návrat k porazenému bossovi nevytvoria druhý slot.
- Zachovaná kompatibilita so stavmi B6.1a. [Osem nových testov](fragments.test.mjs) overilo aj zmenu počas boja, chybnú obnovu a výber z inej kampane. [Výsledky](PROGRESS_2.0.md) zahŕňajú všetky dvojice platných výberov.
- Bez bojových účinkov, zmien klienta, živého balansu či nasadenia.

## 31. 12. 2026 · B6.1a

- [Evidencia fragmentov](fragments.mjs) prideľuje jeden fragment na bossa a kampaň po prvom potvrdenom víťazstve. Uchováva poradie prvých výhier a vysvetľuje výsledok každej platnej udalosti.
- [Skúšky](fragments.test.mjs) pokrývajú všetkých desať bossov, remízu pri rozdaní 47, opakovanie, obnovu, novú kampaň aj poškodenú históriu. [Výsledky](PROGRESS_2.0.md) zahŕňajú aj spoločné regresie a pôvodnú kampaň.
- Bez bojových účinkov, slotov, výziev či ďalších odmien. Klient, živý balans a nasadenie ostali bez zmeny.
