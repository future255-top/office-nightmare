# B4.1 · Záznamy o overení

## B4.1b · Deadline Keeper · 31. 12. 2026

Vetva `b4-bosses` začínala na [3148fcb40d68dfe9d84a1827ecf1f52d6ceed0fb](https://github.com/future255-top/office-nightmare/commit/3148fcb40d68dfe9d84a1827ecf1f52d6ceed0fb). Pred zásahom vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1b-3148fcb4) s overeným rovnakým SHA. Identifikátory všetkých 45 súborov pracovnej kópie zodpovedali tomuto commitu.

### Ako odovzdať ťah

[Keeper](keeper.mjs) používa rovnaké volania ako [Hydra](#hydra). Oba modely zdieľajú [výpočet zásahu](turn.mjs) mimo kampane. Nečítajú balík, uloženia ani výsledky enginu.

| Údaj | Kedy ho dodať |
|---|---|
| `turn`, `life`, `boss`, `before` | V každom aktívnom ťahu. `before` sú HP Keepera pri avíze, `boss` po kartách pred dávkou ohňa. Fázu určuje výlučne `before`. |
| `openingLife` | Ak sa HP hrdinov po avíze zmenili, zachovať hodnoty zo začiatku ťahu. Pri zhode rozhodne poradie miest 0–2. |
| `e`, `prev` | Pri Nadčase dodať zostatok energie po všetkých platbách a vráteniach. Pre jeden cieľ z viacerých živých treba aj `prev` z `after` po Tlaku. Pamätá si skutočného príjemcu vrátane presmerovania. |
| `effects.lastActor` | Pri Podpise po každej karte alebo ulti aktualizovať index používateľa. Bez akcie vynechať alebo použiť `null`. V novom ťahu začať odznova. |
| `effects.weakPower` | Pri `weak: true` sa odpočíta 3, pri vylepšenej karte dodať 4. Štíty, dávku ohňa, presmerovanie a reakcie odovzdať ako pri Hydre. |

`strike.signer` označuje držiteľa, `strike.forces` silu na jednotlivé miesta už s bonusom. `strike.spread` označuje Nadčas pri nulovej energii aj pri jedinom preživšom. Smrteľné horenie vráti `strike: null`. Ďalšie avízo vzniká iba pri `outcome: 'active'`. Následné liečenie, nové štíty, energiu a účinky hrdinov doplní volajúci.

### Rozdanie 5 · Vplyv poradia kariet

Kontrolovaný vstup do súboja s Keeperom má HP 38, 25 a 16 v poradí Aegis, Chronos, Ember. Po dvoch ťahoch bez kariet má tím 23, 16 a 16 HP. V treťom ťahu dostane Chronos Validáciu dát a použije Absolútnu hodnotu II. Po posledných dvoch kartách má Keeper 119 HP. Chronos úplne blokuje zásah, Tepelná poistka vráti 4 body.

| Posledné dve karty | Podpis | HP tímu po zásahu | HP Keepera |
|---|---|---|---|
| Úder štítom → Tepelná poistka | Ember | 15, 16, 0 | 115 |
| Tepelná poistka → Úder štítom | Aegis | 7, 16, 8 | 115 |

Príklad možno spustiť z koreňa repozitára cez `node --input-type=module`.

```js
import {resolve} from './docs/simulations/b4/keeper.mjs'
const state = {turn: 3, before: 136, boss: 119, life: [23, 16, 16], sh: [0, 8, 0]}
for (const lastActor of [2, 0]) {
  const {after} = resolve(state, {lastActor, perBlock: 4})
  console.log(after.life, after.boss)
}
```

### Skúšky Keepera

[Testy](keeper.test.mjs) porovnávajú výsledok s [kampaňou](../../../v2/live/combat.mjs) cez `context`, `a.intent`, `action(ctx, s, 'end')` a oddelené `a.resolve` pred liečením. Referenciou je [profil K1.6.1](../k161-keeper.mjs). Príkazy prebehli v Node.js 24.24.0 z koreňa pracovnej kópie.

| Príkaz | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 38 z 38, z toho Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane remíz, obnovy a ukladania. |

- Pri každom počte HP od 1 do 136 prebehlo porovnanie Tlaku, oboch variantov Nadčasu a Podpisu. Spolu 544 prípadov. Pri 69 HP ešte platí fáza I. Nové avízo pri 68 HP pridá 3 každému zásahu. Zmena HP počas ťahu neprepíše už ohlásenú fázu.
- Skúšky pokrývajú aj dva cykly, zhodu HP, pád spojenca, jediného preživšieho, presmerovanie, pôžičku, minutie poslednej energie cez ulti, presun Podpisu, úplný blok a smrteľné horenie. Rozdanie 47 prešlo cez výhru aj remízu s odlišnými zostavami.
- V kontrolovaných stavoch sa nenašiel rozdiel voči kampani. 544 prípadov overuje výpočty útokov. Úspešnosť hráčov sa nemerala a cieľ 70–80 % zostáva otvorený. Integrácia B3, obrazovky, telefón a nasadenie neboli súčasťou skúšok.

<a id="hydra"></a>

## B4.1a · Excel Hydra · 31. 12. 2026

### Východisko a záloha

Vetva `b4-bosses` vychádzala z [91f8ebcf00ca43c865e09c9a90f6bd6455235013](https://github.com/future255-top/office-nightmare/commit/91f8ebcf00ca43c865e09c9a90f6bd6455235013). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1a-91f8ebcf) s overeným rovnakým SHA. V adresári B4 bol iba [README](README.md). Pracovná kópia obsahovala 38 modulov potrebných na kontrolu a zadanie. Obsah súborov sa overil podľa identifikátorov Git blob z tohto commitu.

### Vstup a výstup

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

### Overenie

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
