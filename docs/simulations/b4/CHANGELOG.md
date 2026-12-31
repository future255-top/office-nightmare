# B4.1 · Zmeny

## 31. 12. 2026 · B4.1b

- [Deadline Keeper](keeper.mjs) počíta obe fázy, presmerovanie Tlaku, účinok zostatku energie a držiteľa Podpisu.
- Oba modely používajú [spoločný výpočet](turn.mjs) horenia, blokov, straty HP, odrazu a výsledku boja. Pravidlá ochrany ostávajú v [Hydre](hydra.mjs).
- Pribudlo [19 testov Keepera](keeper.test.mjs). Pôvodných 19 testov Hydry prešlo bez úprav. [Checkpoint](PROGRESS_2.0.md) uvádza hranice merania a kontrolované rozdania.

## 31. 12. 2026 · B4.1a

- Pribudol [nezávislý model Excel Hydry](hydra.mjs). Oddeľuje avízo, skutočný zásah, zablokované poškodenie a výsledný štít bossa.
- [19 testov](hydra.test.mjs) porovnáva výpočty s kampaňou a pevnými očakávaniami. Pokrývajú aj prerušenie ochrany, smrteľné horenie, odraz a remízu.
- [Checkpoint](PROGRESS_2.0.md) obsahuje zálohu, príklad vstupu a výsledky. Zápis sa týka iba `docs/simulations/b4/`. Hra, balans, uloženia aj nasadenie ostali bez zmien.
