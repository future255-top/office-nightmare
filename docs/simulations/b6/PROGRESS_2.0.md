# B6.1a · Prvé získanie fragmentu

## Východisko · 31. 12. 2026

Vetva `b6-fragments` vychádzala z [0bfa7186797966de87ef7e39ab93965ed4bc91e3](https://github.com/future255-top/office-nightmare/commit/0bfa7186797966de87ef7e39ab93965ed4bc91e3). Pred úpravami vznikla [záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1a-0bfa7186). V B6 bolo iba [zadanie](README.md) s identifikátorom súboru `21ac5a7736ce48a15873b15b4121c96b372407ee`. Zdroje skúšok aj pravidlá pochádzajú z tohto vstupného commitu. Identifikátory súborov boli overené proti GitHubu.

## Ako volá simulátor B6

[createFragments](fragments.mjs) vytvorí samostatnú časť stavu pre novú kampaň. Pole `owned` obsahuje ID bossov v poradí prvých výhier. Jedno ID zároveň označuje jeden získaný fragment. Poradie stretnutí riadi kampaň. B6 nekontroluje, či hráč smel boj začať.

```js
import {createFragments, awardFragment} from './fragments.mjs'

const start = createFragments('run-1')
const event = {campaignId: 'run-1', bossId: 'hydra', confirmed: true, outcome: 'win'}
const first = awardFragment(start, event)
// first.granted === 'hydra', first.after.owned obsahuje iba 'hydra'
const loaded = JSON.parse(JSON.stringify(first.after))
const again = awardFragment(loaded, event)
// again.granted === null, again.reason === 'already-owned'
const late = awardFragment(createFragments('run-2'), event)
// late.reason === 'foreign-campaign', late.after.owned zostáva prázdne
```

| Vstup do `awardFragment(state, event)` | Výsledok |
|---|---|
| Iná kampaň | `foreign-campaign` |
| Náhľad s `confirmed: false` | `preview` |
| Potvrdené `active`, `loss` alebo `draw` | Dôvod zodpovedá výsledku boja |
| Potvrdené `win` nad už evidovaným bossom | `already-owned` |
| Prvé potvrdené `win` | `first-win`, v `granted` je ID bossa a v `after.owned` pribudne na koniec |

Pri každom platnom vstupe vzniká nezávislá kópia stavu `after`. Iba prvá výhra vracia nenulové `granted`. Názov, rozdanie, tím ani HP neurčujú vlastníctvo. Stav má presne polia `campaignId` a `owned`. Neznáme ID, chýbajúce polia, poškodená história či duplicita v nej vyvolajú `RangeError` ešte pred výpočtom. Volajúci zachová pôvodný stav a oznámi chybu.

## Čo musí dodať B7

- Jedinečné `campaignId` ako neprázdny reťazec bez okrajových medzier. Pri obnove sa zachová, pri novej kampani sa zmení aj pri rovnakom rozdaní. Udalosť nesie ID pôvodnej kampane.
- Stabilné `bossId` podľa [auditu B4](../b4/audit.test.mjs), príznak potvrdenia typu boolean a konečný výsledok z vyhodnotenia boja. Napríklad pri remíze sa odovzdá `{campaignId: 'run-1', bossId: 'keeper', confirmed: true, outcome: 'draw'}`.
- Spracovanie v poradí nad posledným uloženým stavom. Stav `after` treba uložiť spolu s výsledkom boja. Dva výpočty z rovnakej starej snímky vrátia rovnaký výsledok. Súbežný zápis a obnovu pri zlyhaní úložiska musí riešiť integrácia. B6.1a do úložiska nezapisuje.

## Overenie

Node.js v24.24.0, Bash, samostatná pracovná kópia potrebných súborov. Príkazy z jej koreňa podľa [zadania](README.md).

```sh
node --test docs/simulations/b6/*.test.mjs
B4_MODELS=docs/simulations/b4/v21 node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b4/*.test.mjs
node v2/campaign/test.mjs
```

| Skúška | Pozorovanie |
|---|---|
| [B6.1a](fragments.test.mjs) | 11/11, bez preskočených testov. Vrátane nemennosti vstupov, poškodených dát a oneskorenej udalosti. |
| 1 024 množín vlastníctva × 10 potvrdených výhier | Z 10 240 prípadov bolo 5 120 nových fragmentov a 5 120 už vlastnených. Po obnove z JSON a opätovnom potvrdení všetkých 10 240 prípadov pribudlo 0 fragmentov. |
| [Rozdanie 47](../../../v2/live/replay.mjs) | Hydra padla, tím mal 14/21/17 HP. Pri Keeperovej remíze mal boss aj všetci traja hrdinovia 0 HP. Zostal fragment Hydry. Vo víťaznom variante mal tím 0/6/0 HP a získal aj Keeperov fragment. |
| B1 až B4 s názvami v21 | 305/305, bez preskočených testov. |
| [Kampaň](../../../v2/campaign/test.mjs) | Prešli všetky tri kontroly vrátane 108 variantov prvej odmeny a tímu, Q0.1 a Q0.2. |

Kontrola množín overuje pravidlo vlastníctva aj pre syntetické stavy. Neurčuje dosiahnuteľnosť zostáv ani obťažnosť. Pôvodná kampaň zostáva bez zapojenia B6. Ďalší podblok je [B6.1b](BACKLOG.md).
