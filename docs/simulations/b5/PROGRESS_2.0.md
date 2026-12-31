# B5 · Záznamy o overení

## 31. 12. 2026 · B5.1a · Prvé výhry a šetrenie

- Vetva `b5-economy` vychádzala z [d365c747c221d41ff3040b954d80713728a5298f](https://github.com/future255-top/office-nightmare/commit/d365c747c221d41ff3040b954d80713728a5298f). V priečinku bol iba [opis úlohy](README.md).
- Pred úpravami vznikla [záloha `backup/b5-before-b5-1a-d365c747`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-1a-d365c747). Jej SHA sa zhodovalo so vstupom. Pri načítaní sa kontrolné súčty Git zhodovali pri všetkých 62 vstupných súboroch vrátane závislostí testov.
- [Pravidlá Medzičasu](../../BALANS_2.0.md#medzičas) · [K2.9](../../K2_9_KUCHYNKA.md) · [Zostavy B3](../b3-parties.mjs) · [Kampaň](../../../v2/campaign/path.mjs) · [Výsledok boja](../../../v2/live/combat.mjs)

### Rozhranie simulátora

`createRewards(campaignNo, mode)` vytvorí prázdny stav. Každý variant má vlastný stav a dostáva tie isté udalosti. Príklad spustenia z priečinka B5 v Node.js s modulmi ESM.

```js
import {createRewards, applyBattle} from './rewards.mjs'

const hydra = {
  campaignNo: 1, boss: 1, seed: 47, type: 'confirm', outcome: 'win',
  participants: ['aegis', 'chronos', 'ember']
}
const first = applyBattle(createRewards(1, 'points'), hydra)
const restored = JSON.parse(JSON.stringify(first.state))
const replay = applyBattle(restored, {...hydra, seed: 48})
// replay.reason === 'repeat-win', replay.result === null, replay.state.points === 2
```

- `campaignNo` je kladné bezpečné celé číslo ako pri novej kampani. `boss` je poradové číslo 1 až 10. `seed` je pôvodné rozdanie kampane v rozsahu 1 až 4 294 967 295 podľa kontrol B4. Pri Keeperovi ostáva v príklade 47.
- `participants` sú tri rôzne ID podľa B1 a B3 v poradí boja pred záchranou. Zostávajú tu aj vyradení účastníci. Platnosť trasy, dostupnosť zostavy a výsledok boja dodáva volajúci. Tento krok nekontroluje poradie odomknutia bossov ani nárok konkrétnej karty.
- Iba `confirm` s výsledkom `win` pri prvej výhre danej kampane nad bossom pridá záznam do `state.wins`. Každý obsahuje kampaň, bossa, rozdanie, účastníkov, druh, pôvod pravidla a priznané množstvá. `result` opisuje iba novú udalosť. Ponuky v histórii sa neprenášajú. `state.points` je zostatok bez výdavkov.
- `preview`, `active`, `loss`, `draw`, opakovanie, cudzia kampaň a chybná udalosť vrátia kópiu nezmeneného stavu, `result: null` a dôvod. Ak je stav poškodený, funkcia vráti `{state: null, result: null, reason: "invalid-state"}`. Vtedy treba zachovať posledný platný stav. Chybné parametre pri založení kampane vyvolajú `TypeError`.

### Namerané výsledky

Nezávislá tabuľka v [testoch](rewards.test.mjs) určuje očakávania pre každú prvú výhru. Na rovnakom slede udalostí vyšli tieto hodnoty.

| Udalosť | Nové ponuky v režime `choice` | Prírastok v režime `points` | Ušetrené body |
|---|---:|---:|---:|
| 1 · Hydra | 1 | 2 | 2 |
| Opakovaná Hydra s iným rozdaním | 0 | 0 | 2 |
| 2 · Keeper | 1 | 2 | 4 |
| 3 · Kuchynka | 0 | 0 | 4 |
| 4 · Dashboard | 1 | 2 | 6 |
| 5 · Query Architect | 1 | 2 | 8 |
| 6 · Kuchynka | 0 | 0 | 8 |
| 7 · Meeting Puppeteer | 1 | 2 | 10 |
| 8 · Grand Auditor | 1 | 2 | 12 |
| 9 · Kuchynka | 0 | 0 | 12 |
| 10 · Finále | 0 | 0 | 12 |

**Kontrola v21.** Na rozdaní 47 sa cez skutočné bojové akcie, `saveTurn` a `commitReward` potvrdila po každom z prvých dvoch bojov práve jedna voľba. Pri Hydre bojovali Aegis, Chronos a Ember. Proti Keeperovi nastúpila namiesto Aegis hrdinka Elixir. Model uchoval obe trojice samostatne. Pri potvrdení kariet používa test ID z B2.

**Hranice merania.** Iba prvé dve ponuky majú pôvod `v21`. Pokračovanie pôvodného pravidla pri bossoch 3 až 10 je `assumption`. Bodový režim je v celom rozsahu `proposal`. Šesť ponúk a 12 bodov vychádza z dodaných výhier. Úspešnosť v bojoch ani výhodnosť variantov sa tu nemeria. Kuchynka a finále sú samostatné udalosti bez bežnej odmeny.

### Testy z koreňa repozitára

Node.js v24.24.0, umelé vstupy v pamäti. Pôvodné regresie prešli aj pred úpravami.

| Príkaz | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 13/13, vrátane obnovy z JSON, 120 trojíc B3 a 55 opakovaní už porazených bossov v každom režime |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91, bez preskočených testov |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 kombinácií prvej odmeny a zostavy, oba boje, uloženia, Q0.1 a Q0.2 |

Ďalší krok je [B5.1b](BACKLOG.md). Bez zmien hráčskych pozícií, klienta alebo nasadenia.
