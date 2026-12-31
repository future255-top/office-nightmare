# B6 · Rozhranie simulátora a overenie

## B6.1b · Jeden slot po Keeperovi · 31. 12. 2026

Na vetve `b6-fragments` bola pred úpravami overená [verzia 95b1cb7ddeb2660ba6ae1881d867edf9ba13d439](https://github.com/future255-top/office-nightmare/commit/95b1cb7ddeb2660ba6ae1881d867edf9ba13d439) a [samostatná záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1b-95b1cb7d). Všetkých šesť miestnych súborov súhlasilo s GitHubom. Pred úpravou prešlo 11/11 pôvodných testov B6.

### Výber a obnova v B7

[fragmentSlot](fragments.mjs) odvodzuje odomknutie z vlastníctva `keeper`. Počet porazených bossov ani aktuálny súper ho neurčujú. Pred odomknutím sú `options` prázdne, potom obsahujú vlastnené ID v poradí získania. Zoznam možností je samostatná kópia.

```js
import {fragmentSlot, equipFragment} from './fragments.mjs'

const state = {campaignId: 'run-1', owned: ['hydra', 'keeper']}
const choose = fragmentId => ({campaignId: 'run-1', fragmentId})
const hydra = equipFragment(state, choose('hydra'), 'before-battle')
const loaded = JSON.parse(JSON.stringify(hydra.after))
const blocked = equipFragment(loaded, choose('keeper'), 'active')
const next = equipFragment(blocked.after, choose('keeper'), 'before-battle')
// blocked.reason === 'not-before-battle'
// fragmentSlot(blocked.after).equipped === 'hydra'
// fragmentSlot(next.after).equipped === 'keeper'
```

- Stav B6.1a bez poľa `equipped` zostáva platný. Vtedy pohľad `fragmentSlot` ukazuje `equipped: null`. Do uloženého stavu sa až po výbere pridá jedno ID. Ďalšia výhra ho nemení. Pri obnove sa kontroluje odomknutie aj vlastníctvo.
- B7 dodá ako tretí argument aktuálnu fázu zo simulátora. Len `before-battle` povoľuje zmenu. Pri `active` aj `finished` vráti výpočet `not-before-battle`. Pri obnove rozbehnutého súboja treba zachovať jeho fázu aj voľbu. Rozhodnutie o návrate z výzvy do konkrétneho pokusu patrí B5 a B7.
- Výsledok obsahuje nezávislý stav `after` a dôvod `reason`. Voľba aj výmena vrátia `equipped`. Opakovanie vráti `already-equipped`. Cudzia kampaň, zamknutý slot a nevlastnený fragment vrátia postupne `foreign-campaign`, `locked` a `not-owned` bez zmeny výberu.
- Neznáma fáza, neplatné ID, pole viacerých ID alebo poškodený stav vyvolajú `RangeError`. Volajúci nesmie nahradiť históriu prázdnym stavom. Výber neprideľuje odmeny ani nespúšťa účinky.

### Skúšky B6.1b

Node.js v24.24.0, Bash, všetky tri príkazy podľa [zadania](README.md) v samostatnej pracovnej kópii so zdrojmi overenými podľa identifikátorov GitHubu.

| Kontrola | Výsledok |
|---|---|
| [B6](fragments.test.mjs) | 19/19, z toho 8 nových. Žiadny preskočený test. Remíza Keepera pri rozdaní 47 slot neodomkla. |
| 1 024 množín vlastníctva × 10 prvých volieb | Z 10 240 pokusov bolo 5 120 pri zamknutom slote, 2 304 bez vlastníctva a 2 816 úspešných. |
| Všetky platné dvojice výberov po obnove z JSON | 16 640 prípadov, z toho 2 816 opakovaní a 13 824 výmen. Vždy zostalo práve jedno ID v slote. |
| B1 až B4 s `B4_MODELS=docs/simulations/b4/v21` | 305/305, bez preskočených testov. |
| Pôvodná kampaň | Prešli tri kontroly vrátane Q0.1 a Q0.2. |

Množiny sú syntetické vstupy. Počty nevyjadrujú frekvenciu hráčskych volieb. Porovnanie viacerých slotov, účinky aj integrácia s B7 zostávajú otvorené.

## B6.1a · Prvé získanie fragmentu

### Východisko · 31. 12. 2026

Vetva `b6-fragments` vychádzala z [0bfa7186797966de87ef7e39ab93965ed4bc91e3](https://github.com/future255-top/office-nightmare/commit/0bfa7186797966de87ef7e39ab93965ed4bc91e3). Pred úpravami vznikla [záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1a-0bfa7186). V B6 bolo iba [zadanie](README.md) s identifikátorom súboru `21ac5a7736ce48a15873b15b4121c96b372407ee`. Zdroje skúšok aj pravidlá pochádzajú z tohto vstupného commitu. Identifikátory súborov boli overené proti GitHubu.

### Ako volá simulátor B6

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

Pri každom platnom vstupe vzniká nezávislá kópia stavu `after`. Iba prvá výhra vracia nenulové `granted`. Názov, rozdanie, tím ani HP neurčujú vlastníctvo. B6.1a používa polia `campaignId` a `owned`. Od B6.1b sa zachováva aj voliteľné `equipped`. Neznáme ID, chýbajúce povinné polia, poškodená história či duplicita v nej vyvolajú `RangeError` ešte pred výpočtom. Volajúci zachová pôvodný stav a oznámi chybu.

### Čo musí dodať B7

- Jedinečné `campaignId` ako neprázdny reťazec bez okrajových medzier. Pri obnove sa zachová, pri novej kampani sa zmení aj pri rovnakom rozdaní. Udalosť nesie ID pôvodnej kampane.
- Stabilné `bossId` podľa [auditu B4](../b4/audit.test.mjs), príznak potvrdenia typu boolean a konečný výsledok z vyhodnotenia boja. Napríklad pri remíze sa odovzdá `{campaignId: 'run-1', bossId: 'keeper', confirmed: true, outcome: 'draw'}`.
- Spracovanie v poradí nad posledným uloženým stavom. Stav `after` treba uložiť spolu s výsledkom boja. Dva výpočty z rovnakej starej snímky vrátia rovnaký výsledok. Súbežný zápis a obnovu pri zlyhaní úložiska musí riešiť integrácia. B6.1a do úložiska nezapisuje.

### Overenie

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

Kontrola množín overuje pravidlo vlastníctva aj pre syntetické stavy. Neurčuje dosiahnuteľnosť zostáv ani obťažnosť. Pôvodná kampaň zostáva bez zapojenia B6.
