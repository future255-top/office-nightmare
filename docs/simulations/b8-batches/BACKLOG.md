# B8 · Úlohy pre dávky simulácií

Podľa [zadania](README.md) zostáva rozsah obmedzený na syntetické súboje Hydry so záchranou `elixir`.

- [x] **D1** Postupný plán, spracovanie jednej časti a presné pokrytie rozdaní. [Výsledky](PROGRESS_2.0.md).
- [ ] **D2** Samostatné potvrdenie každej časti v explicitne zvolenom dočasnom priečinku mimo zdrojov. Overiť formát, pravidlá, stratégie, záchranu, identitu merania, rozsah, kontrolný súčet, skutočné rozdania a prehratie cez B7. Otestovať prerušenia pred i po potvrdení, skrátený JSON, zmenené HP, opakovaný import a rozdielne verzie. Chybnú časť ohlásiť, cudzie dáta neprepísať.
- [ ] **D3** Postupný súhrn overených častí aj po obnove. Porovnať celú dávku 1–100 s pôvodným B8 vrátane 15 dvojíc, kontrolné rozdania držať oddelene. Otestovať umelé prehry, remízy a nedokončené boje. Zmerať čas a pamäť na 10 001–10 200. Pripraviť `ODOVZDANIE.md`, overené SHA a správu pre hlavného agenta.

## Otvorené otázky

- Akú veľkosť časti zvoliť pre väčšie merania vzhľadom na pamäť a cenu opakovania pri prerušení? Zhodu výsledkov overuje D1, náklady zmeria D3.
- Experimentátor, Keeper, ďalší bossovia, odmeny, zranenia a celý priechod čakajú na zapojenie B6 a B7. Centrálne úlohy B8.1 a B8.2 zostávajú otvorené.
