# B8.2c · História zmien

## 31. 12. 2026 · T2

- [Meranie](timing.mjs) po skutočnom použití ulti eviduje cenu nasledujúcich bežných kariet až do limitu. Výstup `second` odlišuje nabitie od najbližšej použiteľnej príležitosti. Pôvodný boj a jeho energia zostávajú bez zmeny.
- Pridaných [9 testov T2](recharge.test.mjs) vrátane kontroly ceny Požičaného času, dlhu, dorazenia, výpadku hrdinu a nezávislého prehratia cez v21. [Výsledky](PROGRESS_2.0.md) a [ďalší krok T3](BACKLOG.md).

## 31. 12. 2026 · T1

- Pridaná čistá funkcia [analyzeTiming](timing.mjs) pre jeden ukončený záznam Hydry. Meria prvé nabitie, dostupnosť ulti a bežnej karty, tímové príležitosti, vlastníka ulti, odklad a zostávajúce ťahy.
- Pridaných [11 testov](timing.test.mjs) pre päť kategórií, kontrolné rozdanie 47, platné prehry, chybné vstupy, nemennosť záznamu a zhodu s v21.
- Založené [miestne záznamy](PROGRESS.md) a [postup overenia](PROGRESS_2.0.md). T2 a T3 zostávajú v [backlogu](BACKLOG.md). Bez zmien pravidiel alebo nasadenia.
