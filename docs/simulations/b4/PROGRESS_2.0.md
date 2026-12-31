# B4.1a · Excel Hydra · 31. 12. 2026

## Východisko a záloha

Vetva `b4-bosses` vychádzala z [91f8ebcf00ca43c865e09c9a90f6bd6455235013](https://github.com/future255-top/office-nightmare/commit/91f8ebcf00ca43c865e09c9a90f6bd6455235013). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1a-91f8ebcf) s overeným rovnakým SHA. V adresári B4 bol iba [README](README.md). Pracovná kópia obsahovala 38 modulov potrebných na kontrolu a zadanie. Obsah súborov sa overil podľa identifikátorov Git blob z tohto commitu.

## Vstup a výstup

[Model](hydra.mjs) nepoužíva engine ani B3. Pri volaní `intent(state, effects)` a `resolve(state, effects)` sa vstupy nemenia. Príklad možno spustiť z koreňa repozitára cez `node --input-type=module`.

```js
import {intent, resolve} from './docs/simulations/b4/hydra.mjs'

const state = {turn: 3, before: 39, boss: 26, ward: 0, life: [27, 24, 20]}
const effects = {tick: 5}
const plan = intent(state, effects)     // Ochrana dát
const result = resolve(state, effects) // 39 − (26 − 5) = 18
// result.interrupted === true, result.after.boss === 21, result.after.ward === 0
```

| Vstup | Význam |
|---|---|
| `turn`, `boss`, `life` | Ťahy od 1, aktuálne HP Hydry 0–80 a HP troch hrdinov v poradí zostavy. Pri páde ostane na mieste nula. |
| `before`, `ward` | HP Hydry pri avíze sú potrebné na vyhodnotenie ochrany. Štít je aktuálny zostatok po kartách, predvolene 0. |
| `openingLife`, `sh`, `weak` | Pri zmene HP po avíze pridať pôvodné HP na zachovanie cieľa. Inak postačí `life`. Ak štíty hrdinov chýbajú, model použije tri nuly. Oslabenie znižuje útok o 3 a pretrvá cez ochranu. |
| `effects.redirect`, `effects.tick` | Voliteľný index živého ochrancu 0–2 pre jediný cieľ a sila jednej aktuálnej dávky ohňa vrátane už určeného bonusu. Horenie obchádza štít. |
| `effects.perBlock`, `effects.reflectCap` | Poškodenie za úplný blok a strop odrazu polovice súčtu pohltených bodov zaokrúhlenej nadol. Napríklad `{perBlock: 4, reflectCap: 8}` pri oboch účinkoch. Bez zadania sú číselné účinky nulové. |

`intent` vracia fázu, názov, ciele, silu, rozpis podľa miest a príznak ochrany. Po konci boja vracia `null`. V `resolve` odlišuj `strike` od avíza, pretože horenie môže akciu zrušiť. `interrupted` je pravdivé pri prerušení, nepravdivé pri obnove a `null` mimo vyhodnotenej ochrany. `blocked` a `loss` odlišujú pohltenie a skutočnú stratu HP. Výsledok `outcome` je `active`, `win`, `loss` alebo `draw`.

Pri `active` slúži `after` ako základ ďalšieho ťahu. Volajúci doplní liečenie, nové štíty a účinky hrdinov. Napríklad `fullBlocks` môže použiť na vyhodnotenie Pamäti kryštálu. Správa kariet, dávok ohňa, pasívok a ulti ostáva mimo modelu.

## Overenie

Príkazy prebehli z koreňa pracovnej kópie v Node.js 24.24.0.

| Príkaz | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 19 z 19 prešlo, nič nevynechané |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 prešlo, nič nevynechané |
| `node v2/campaign/test.mjs` | Prešli kampaň aj Q0.1 a Q0.2 vrátane 7 trás, 108 variantov prvej odmeny a tímu, oboch súbojov, remíz, obnovenia a ukladania. |

[Testy](hydra.test.mjs) používajú [kampaň](../../../v2/live/combat.mjs) cez `context`, `a.intent` a `action(ctx, s, 'end')`. Skutočný štít sa číta z `after.ward`. Na kópii stavu sa cez `a.resolve` overuje aj prerušenie, ktoré ďalšie avízo vynuluje.

- Dva cykly a siedmy ťah bez kariet overili aj zmenu cieľa. Pri 43 008 kladných trojiciach HP (48 × 32 × 28) sa porovnávali avíza. Pád, zhoda HP a posledný preživší sa skúšali aj v nadväzujúcich ťahoch.
- Pri ochrane sa porovnalo 12 960 pripravených stavov. Všetky dvojice 1 ≤ aktuálne HP ≤ počiatočné HP ≤ 80 sa kombinovali so štítom 0 alebo 4 a dávkou 0 alebo 5. Niektoré kombinácie sú čisto hraničné vstupy.
- V rozdaniach 5 a 2 bez horenia a 1 a 16 s horením sa po dvoch prázdnych ťahoch stratilo 17 alebo 18 HP. Pri 17 vznikol štít 11, pri 18 ostal na nule. V rozdaní 9 tím zablokoval všetky tri zásahy po 5 a vrátil Hydre 12 bodov.
- Rozdanie 120 potvrdilo pokles 39 → 21. V rozdaní 13 po pôžičke pridal Chronos poslednou energiou ďalší bod, teda 39 → 20. V oboch prípadoch ostalo avízo ochrany aktívne a výsledný štít nulový.

**Záver.** V porovnaných výpočtoch sa odchýlka od kampane neobjavila. [Zobrazenie](../../../v2/live/display.mjs) pri avíze ochrany vypisuje pevné „Štít 11“ aj pri splnení prahu. Ide o zistenie z kódu a číselného testu podľa [auditu](../../AUDIT_21.md). V tomto podbloku sa neskúšalo vykreslenie, telefón, integrácia B3 ani úspešnosť hráčov. Pásmo 95–100 % zostáva cieľom.
