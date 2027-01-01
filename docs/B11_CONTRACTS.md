# B11.1 · Prvé dva súboje s voľbou zmluvy

[Schválené hodnoty](ROZHODNUTIA_2.0.md) sú dostupné cez druhý parameter [fresh](../v2/campaign/path.mjs). Staré volanie bez parametra aj staršie pozície ostávajú bez zmeny schémy. Voľba je zatiaľ iba v programovom rozhraní. Žiadne nasadenie ani zásah do menu.

| Zmluva | HP | Sila | Hydra HP | Keeper HP |
|---|---:|---:|---:|---:|
| Home Office | 90 % | 85 % | 72 | 122 |
| Pracovný deň | 100 % | 100 % | 80 | 136 |
| Nadčasy | 103 % | 105 % | 82 | 140 |

[Pravidlá](../v2/live/contracts.mjs) upravia HP iba pri vstupe. Sila na každý cieľ sa zaokrúhľuje po započítaní podmienok útoku a pred blokovaním. Avízo a výsledok používajú rovnaký výpočet. Druhá fáza Keepera zostáva pri 68 HP podľa merania B10.2. Obnova záznamu kontroluje správny strop HP aj zmluvu. Opakovanie súboja zachová zmluvu a nepoužije násobiteľ dvakrát.

Počiatočná voľba sa v aktuálnom úseku po druhú odmenu nesmie zmeniť. Pre neskoršie prepojenie s C2 je pripravená samostatná kontrola pre voľnú miestnosť, návštevy 1–4 a najnižšiu použitú obťažnosť. Pri pripojení skutočnej kuchynky neodosielať novú udalosť navyše. Zdrojom rozhodnutia má zostať potvrdená udalosť C2. Vtedy rozšíriť validáciu kampane aj za druhú odmenu.

## Overenie

Z koreňa repozitára spustiť nasledujúce príkazy. Prvý pokrýva aj 100 kontrolných rozdaní, ukladanie po každom kroku, prechod z Hydry na Keepera cez prvú odmenu, hranicu druhej fázy, blokovanie a obmedzenie zmeny zmluvy. Ďalšie dva overia pôvodné vetvy a obnovu v14/v21. Úložisko v testoch je pamäťové.

```sh
node --test v2/campaign/test-contracts.mjs
node v2/campaign/test.mjs
node v2/campaign/test-saves.mjs
```

Toto je prenos dvoch parametrov do existujúceho enginu. Modely útokov a pomoci po prehre, nové kombinácie, rozšírený výber hrdinov, 13 ďalších bossov a prepojenie so skutočnou kuchynkou zostávajú v ďalších blokoch. Čas a úspešnosť z B10.2 nie sú predikciou tohto čiastkového klienta.
