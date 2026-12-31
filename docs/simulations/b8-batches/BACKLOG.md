# B8 · Úlohy pre dávky simulácií

Podľa [zadania](README.md) zostáva rozsah obmedzený na syntetické súboje Hydry so záchranou `elixir`.

- [x] **D1** Postupný plán, spracovanie jednej časti a presné pokrytie rozdaní. [Výsledky](PROGRESS_2.0.md).
- [x] **D2** Potvrdenie častí a obnova s overením identity, obsahu a prehratia B7. Otestované prerušenia, poškodený obsah, verzie a opakovaný import. [Výsledky](PROGRESS_2.0.md).
- [x] **D3** Súhrn po častiach, kontrola zhody s B8 po prerušení aj obnove, meranie a [odovzdanie](ODOVZDANIE.md).

## Ďalší krok

- [ ] Hlavný agent preverí odovzdané SHA, rozsah, reprodukciu a kompatibilitu vo svojej aktuálnej vetve. Prevzatie D1 až D3 zatiaľ nie je potvrdené.

## Otvorené otázky

- Na Hydre mali časti po 7 a 37 porovnateľný čas výpočtu. Na kontrolu používame 7, aby sa pri prerušení opakovalo menej rozdaní. Aká veľkosť bude vhodná pre celú kampaň po prepojení B6 a B7?
- Experimentátor, Keeper, ďalší bossovia, odmeny, zranenia a celý priechod čakajú na zapojenie B6 a B7. Centrálne úlohy B8.1 a B8.2 zostávajú otvorené.
