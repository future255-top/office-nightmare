# B5 · Záznamy o overení

## 31. 12. 2026 · B5.1b · Nákupy v bodovom variante

- Vstup na vetve `b5-economy` bol [7f13cf2d75e9fdaa09c3e98bc2eeca8d4a1b4106](https://github.com/future255-top/office-nightmare/commit/7f13cf2d75e9fdaa09c3e98bc2eeca8d4a1b4106). [Záloha `backup/b5-before-b5-1b-7f13cf2d`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-1b-7f13cf2d) ukazovala pred úpravami na rovnaký commit. Kontrolné súčty 68 súborov pracovnej kópie sa zhodovali s GitHubom.
- [Pravidlá Medzičasu](../../BALANS_2.0.md#medzičas) · [Historická kontrola K2.7](../../K2_7_ODMENY.md) · [Katalóg B2](../b2-cards.mjs) · [Trojice B3](../b3-parties.mjs) · [Testy](purchases.test.mjs)

### Pracovné ceny a výsledok porovnania

Po Hydre pribudnú 2 body. Jedna karta z I na II stojí 1 bod. Po Keeperovi má rovnaká trojica spolu 3 body. II → III stojí 2 body. Ďalšiu kúpu skúšame po každej výhre až do prvého úspechu. Výsledky predpokladajú prístup k ušetreným bodom aj pred štvrtým súbojom. Samotná kuchynka nepripíše žiadne bežné body a jej voľba nie je súčasťou pokusu.

| Pravidlo III | Prvý nákup III po porazení | Prvý možný súper s III | Body po nákupe |
|---|---|---|---:|
| `open` · podľa ceny | 2 · Keeper | 3 · Inbox Overlord | 1 |
| `dashboard` · pred štvrtým bojom | 3 · Inbox Overlord | 4 · Dashboard Colossus | 1 |
| `after-dashboard` · po štvrtom boji | 4 · Dashboard Colossus | 5 · Query Architect | 3 |

V režime `dashboard` treba mať v histórii prvé výhry 1 až 3, v `after-dashboard` aj 4. Opakované alebo iné výhry chýbajúcu výhru nenahradia. Časť súbojov je stále iba návrhom. Výsledok určuje dostupnosť nákupu, úspešnosť v bojoch treba zmerať spoločne s B4.

### Výmeny a ochrana balíka

- Nová karta stojí 2 body. Vstúpi na I na miesto základnej karty rovnakého hrdinu. Model pri výmene nevracia body investované do pôvodnej karty. Trojica si ponechá deväť rôznych kariet. Každú zo 40 kariet B2 možno dostať až na III.
- Pri 120 trojiciach B3 sme v každej vyskúšali všetkých deväť výmen v úvodnom balíku. Prešlo 900 z 1 080. Model odmietol 180 výmen jediného útoku u Aegis, Elixir, Oracle, Aurory a Nexus. Hrdinovi musí zostať útok aj vtedy, keď obaja spojenci vedia útočiť.
- Z povolených výmen 12 vyvolalo varovanie `last-shield`. Kontroluje sa zostava po výmene. Štítom sa ráta aj podmienený štít karty, napríklad prebytok liečenia alebo Krycí oheň. Pasívne schopnosti, ulti a oslabenie útoku sa do počtu kariet so štítom nezapočítavajú. Rozlišujeme aj nové zdroje štítov na III.
- Na štyroch zostavách K2.7 sa zhodovalo 30 povolených výmen vrátane jednej výstrahy aj 6 zákazov. Pri rozdaní 47 sa výsledné karty a úrovne zhodovali s kampaňou v21 pri voľbe Absolútnej hodnoty II aj pri výmene Požičaného času za Časovú ozvenu. V21 dáva jednu okamžitú voľbu a nepozná body ani III.
- Samostatný pokus minul všetkých 12 bodov na 12 vylepšení II v dvoch trojiciach. Po obnove z JSON, opakovaní 8. bossa, kuchynke a finále zostal zostatok 0. Model posudzuje nákupy pred finále. Bonusy po kampani sú otvorené.

### Použitie v simulátore

[Modul odmien](rewards.mjs) naďalej prijíma pôvodné stavy B5.1a. `openShop` pripojí k bodovej kampani jedno pravidlo III. Každá objednávka obsahuje cieľovú úroveň. Opakované potvrdenie II preto nekúpi III. Pre výmenu sa posiela cieľová úroveň `I` a ID nahrádzanej karty v `replace`. Príklad z priečinka B5 v režime ESM.

```js
import {createRewards, applyBattle, openShop, buyCard, deckFor} from './rewards.mjs'

const team = ['aegis', 'chronos', 'ember']
const first = applyBattle(createRewards(1, 'points'), {
  campaignNo: 1, participants: team, boss: 1, seed: 47, outcome: 'win', type: 'confirm'
})
const shop = openShop(first.state, 'dashboard')
const order = {campaignNo: 1, team, cardId: 'chrono-uzavierka', tier: 'I', replace: 'chrono-posun'}
const preview = buyCard(shop, order, 'preview')
const paid = buyCard(shop, order, 'confirm')
const deck = deckFor(paid.state, team)
// preview.state.points === 2, paid.state.points === 0, deck.length === 9
```

[Pravidlá nákupu](purchases.mjs) obnovia balík pri čítaní z histórie. Pri každej objednávke skontrolujú body a dostupnosť III podľa vtedy známych výhier. Neskorší príjem nemôže pokryť starší nedostatok. Neplatný nákup nemení stav. Pri poškodenom zázname nákupov vrátia `buyCard` a `applyBattle` dôvod `invalid-state`.

**Hranica B5.1b.** Vstupná trojica určuje vlastníka karty a zostavu na kontrolu štítu. Oprávnenosť podľa účasti, záchrany a pôvodu konkrétnych bodov patrí do B5.1c. Výmeny v 120 trojiciach sú samostatné skúšky pravidiel. Neoverujú dosiahnuteľnosť každej trojice na konkrétnej trase.

### Kontroly z koreňa repozitára

| Príkaz v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 25/25, z toho 12 skúšok nákupov a 13 pôvodných skúšok odmien |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS, oba boje, 7 trás, 108 variantov prvej odmeny a zostavy, uloženia, Q0.1 a Q0.2 |

Ďalej [B5.1c](BACKLOG.md). Bez zásahu do hry alebo živého balansu.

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
