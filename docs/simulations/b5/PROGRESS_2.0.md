# B5 · Záznamy o overení

## 31. 12. 2026 · B5.3c · Návrat z menu a výziev

Na vetve `b5-economy` bol vstup [47c95d806fe1daee72264b4abf62e0c1050fdebc](https://github.com/future255-top/office-nightmare/commit/47c95d806fe1daee72264b4abf62e0c1050fdebc). Pred úpravami ukazovala [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-3c-47c95d80) na rovnaký commit. Kontrolné súčty všetkých 82 lokálnych súborov súhlasili s GitHubom. Vstupné kontroly prešli pri 89 testoch B5, 91 testoch B1 až B4 a kampani v21.

[Voľby po prehre](../../BALANS_2.0.md#po-prehre) · [Model](retry.mjs) · [Testy](navigation.test.mjs) · [Kampaň v21](../../../v2/campaign/path.mjs) · [Odovzdanie](ODOVZDANIE.md)

### Priebeh

Po prehre sa v `stepAttempt` dá otvoriť `menu` alebo `challenges`. Výber `select` vyžaduje číslo skutočne porazeného bossa pred aktuálnym bojom. Ak v zázname chýba výhra, samotné číslo aktuálneho bossa ju nenahrádza. Pri prvej Hydre vráti výber dôvod `no-challenges` a pokus ostáva zachovaný.

Pracovné rozhodnutie pre simulátor je, že `resume` obnoví voľbu po prehre. Pokus sa spustí až po `retry` alebo potvrdení cez `reviseAttempt`. Počas návštevy sú výsledky bojov, nákupy aj zmeny zostavy hlavnej kampane zablokované. B6 dostane v `result.challenge` iba číslo kampane a bossa. B5 neprijíma pri návrate žiadne ďalšie údaje.

Príklad pre `lost` po prehre s Keeperom, keď už je Hydra porazená.

```js
import {stepAttempt, readPause} from './retry.mjs'

const list = stepAttempt(lost.state, {type: 'challenges', ticket: lost.result.ticket})
const visit = stepAttempt(list.state, {type: 'select', boss: 1, ticket: list.result.ticket})
const saved = JSON.parse(JSON.stringify(visit.state))
const view = readPause(saved)
const back = stepAttempt(saved, {type: 'resume', ticket: view.ticket})
const again = stepAttempt(back.state, {type: 'retry', ticket: back.result.ticket})
```

Každý prechod zmení číslo návštevy `visit` a kontrolný súčet. Opätovné otvorenie rovnakého výberu neprijme staré potvrdenie. Počet pokusov zostáva počas návštevy rovnaký. Kontrola vyžaduje vždy posledný vrátený stav. CRC32 odhalí náhodné poškodenie, ale sama nedokáže rozpoznať nahradenie celého stavu staršou platnou kópiou. Simulátor nepracuje s hráčskym úložiskom.

### Merania

| Skúška | Výsledok |
|---|---|
| Hydra na rozdaní 47 | Sedem trás. Návrat z menu a následné opakovanie obnovili rovnaký prvý ťah ako v21. Žiadny skorší boss nebol dostupný. |
| Keeper na rozdaniach 47, 1027, 1028 | 391/391 zhodných vstupov po návšteve menu, výbere Hydry a návrate. Z toho 207 vylepšení II a 184 výmen. Celý vstup aj ekonomika súhlasili s priamym opakovaním B5. Prvý ťah súhlasil s opakovaním v21 po obnove z pamäte. |
| Zmenená zostava na 1028 | Po desiatich cykloch cez výzvy, Hydru a menu zostal druhý pokus s 24 / 15 / 32 HP, cieľom a Podpisom v treťom slote. Návrat k pôvodnej zostave obnovil 32 / 15 / 14 HP aj pôvodné náklady. |
| Výmena na 1027 | Po prehre s `+g` a návrate z výberu Hydry bolo možné zmeniť odmenu na `*g` a vyhrať s rovnakou stratégiou `plan`. Zostal jediný nárok z Hydry a jediná výhra nad Keeperom. |
| Osem modelových kampaní | Okamžitá voľba a tri pravidlá šetrenia, každé s liečením alebo II na všetkých troch zastávkach. V každej kampani prešlo 45 výberov skoršieho bossa, spolu 360. Po desiatich dodaných výhrach zostalo 6 bežných volieb alebo pri šetrení 12 bodov. |
| Opakované rušenie | Pri všetkých troch pravidlách ostal po zrušení druhého nákupu jeden bod aj po troch ďalších prechodoch cez menu, výber výziev a úpravu. Prvý nákup zostal zaplatený. |
| Chybné vstupy | Model odmietol cudziu kampaň, oneskorené aj dvojité potvrdenia, neprístupného bossa, dodané HP, body a výsledok výzvy. Poškodená návšteva neotvorila nový pokus. |

V21 poskytuje referenčný priebeh cez `saveTurn`, `writeSave`, `readSave` a `retryRun` pri skutočnej prehre vyvolanej ukončovaním ťahov. Testy použili dočasnú mapu v pamäti. Samotný výber výziev je rozšírením B5. Pre ďalšie stretnutia boli dodané umelé prvé ťahy a výsledky. Úspešnosť hráčov, plnenie výziev a ich odmeny sa tu nemerali.

| Príkaz z koreňa v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/navigation.test.mjs` | 9/9 nových skúšok |
| `node --test docs/simulations/b5/*.test.mjs` | 98/98 vrátane nových skúšok |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 na tejto vetve |
| `node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b5/*.test.mjs` | 189/189 v spoločnom behu |
| `node v2/campaign/test.mjs` | PASS pre 10 profilov, 16 živých kariet, 7 trás, 108 variantov prvej voľby, oba boje, druhú odmenu, uloženia, Q0.1 a Q0.2 |

### Stav pri odovzdaní

Miestny plán B5 sa posunul z 8/9 na 9/9 podblokov. B5.1, B5.2 aj B5.3 sú na tejto vetve overené v simulátore. Koreňový plán na vstupnom SHA bez archívu uvádza Q0 3/3, B1 až B10 7/20 a Q1 až Q14 0/27. Je to snímka pri oddelenom vývoji B5. Novšie zmeny iných vetiev sem nevstupujú. Celkový stav hry a prevzatie B5 vyhodnotí hlavný chat nad spoločnou vetvou. Žiadne nasadenie.


## 31. 12. 2026 · B5.3b · Medzičas a zmena zostavy po prehre

Vetva `b5-economy` aj [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-3b-ca279c96) pred zásahom ukazovali na [ca279c96c625a38f0ff740e6e12c3f19a14fd3d4](https://github.com/future255-top/office-nightmare/commit/ca279c96c625a38f0ff740e6e12c3f19a14fd3d4). Všetkých 80 súborov pracovnej kópie sa podľa kontrolných súčtov zhodovalo so stromom GitHubu. B5.3a prešiel pred úpravou 76 skúškami.

[Zadanie](../../BALANS_2.0.md#po-prehre) · [Pokus](retry.mjs) · [Prepočet](revision.mjs) · [Testy](revision.test.mjs) · [Kampaň v21](../../../v2/campaign/path.mjs)

### Použitie v simulátore

Po `stepAttempt` s výsledkom `loss` prijíma `reviseAttempt(state, request, announce)` identifikátor `ticket` poslednej prehry. Pri Hydre ešte predchádzajúca odmena neexistuje. Remíza postupuje podľa B5.3a. Prvá výhra uzavrie možnosť meniť nákup z predchádzajúcej zastávky.

| Typ požiadavky | Výsledok |
|---|---|
| `options` | Pre zvolenú trojicu ukáže HP pred a po prenose, kto odpočíva, zostatok pred novou voľbou a oprávnené možnosti. |
| `preview` | Skontroluje celú voľbu. Ukáže aj nový balík, prvý ťah, platbu a zostatok po nákupe. Stav prehry zostáva použiteľný na ďalší náhľad alebo pôvodný pokus. |
| `confirm` | Potvrdí zostavu aj odmenu spolu a vráti nový aktívny pokus. Ďalšie kroky musia používať posledný vrátený stav a jeho nový identifikátor. |

Príklad pre `lost` po prehre s Keeperom na rozdaní 1028 s Elixir v prvom slote a s vylepšením Chronosa. Zmena zachová kartu.

```js
import {reviseAttempt} from './retry.mjs'

const team = ['aegis', 'chronos', 'elixir']
const request = {ticket: lost.result.ticket, team}
const view = reviseAttempt(lost.state, {...request, type: 'preview'})
// view.result.plan.rows obsahuje cenu návratu jednotlivých hrdinov.
const changed = reviseAttempt(lost.state, {...request, type: 'confirm'})
// changed.result.board.life je [24, 15, 32].
```

Po prvej zmene sa pri pokuse uchová jediná pôvodná snímka. Ďalšie úpravy vychádzajú z rovnakých HP pred prenosom a z pôvodných nákupov. Opätovným prehraním nákupov sa určia nevyčerpané body a ich pôvod. Prehratý boj nemôže dodať zdravie, odmenu ani novú záchranu. Po výhre sa snímka odstráni.

### Výsledky

| Skúška | Pozorovanie |
|---|---|
| Keeper, rozdania 47, 1027, 1028, sedem záchran | 567 zhodných vstupov vrátane 176 zmien zostavy. Z celkového počtu bolo 300 vylepšení II a 267 výmen. Pre každú prípustnú východiskovú trojicu sme zvolili jej prvú možnosť, potom preverili všetky prípustné cieľové trojice a ich odmeny. |
| 1028 s Elixir | Pri zmene z Elixir / Chronos / Ember na Aegis / Chronos / Elixir sa HP zmenili z 32 / 15 / 14 na 24 / 15 / 32. Chronos vždy odovzdal 2 zo 17 HP. Cieľ a Podpis prešli z prvého na tretí slot. Stav generátora ostal `384624027`. Desať cyklov so spätnou zmenou obnovilo presne pôvodný vstup. |
| 1027 s Oracle | S rovnakou stratégiou `plan` a rozdaním skončilo `+g` prehrou v 6. ťahu. Keeperovi ostalo 22 HP. Po výmene `*g` prišlo víťazstvo v 11. ťahu s 8 HP Aegis. Z Hydry ostala jediná uplatnená odmena. Ide o jednotlivý príklad. |
| Tri pravidlá šetrenia | Po štyroch získaných bodoch a staršom nákupe za jeden bod zostal pri III jeden bod, pri zmene na inú II dva, pri výmene jeden a po zrušení tri. Opätovná III čerpala po bode z prvej a druhej výhry. Ďalšie rušenie nevrátilo starší nákup. |
| Kuchynka a zostavy B3 | Po výhrach 3, 6 a 9 ostalo zvolené liečenie alebo jedna II. Pri zmene karty sa zostatok nezmenil. Pri samostatnom modelovom rozdaní zachovalo všetkých 120 trojíc poradie deviatich pozícií aj po návrate k pôvodnej zostave. |
| Neplatné vstupy | Starý identifikátor, dvojité potvrdenie, pokus doplniť HP alebo body, nepovolený hrdina aj poškodená pôvodná snímka boli odmietnuté. Trojica bez účastníka poslednej výhry nezíska okamžitú odmenu navyše. |

### Rozdiely oproti v21 a hranice skúšok

- Návrat do Medzičasu po prehre sa skúša v B5. V21 poskytuje samostatnú voľbu po Hydre pre rovnaké rozdanie. Porovnáva sa celý prvý ťah Keepera, maximá HP, vybavené karty a ich úrovne. Pri zmene zostavy sa menia príslušné karty, cieľ aj Podpis. Počet porovnaní nevyjadruje počet odohraných súbojov ani úspešnosť hráčov.
- Pracovné pravidlo dovoľuje prehodnotiť jednu poslednú voľbu z poslednej zastávky. Bez `order` sa zachová aktuálny nákup, `order: null` ho zruší, ak nevznikne povinná okamžitá voľba. Pri pôvodnom šetrení možno urobiť jeden nákup z dostupných bodov v otvorenom obchode. Pri pevnom staršom nákupe na tej istej zastávke musí jeho majiteľ pokračovať. Zmena majiteľa poslednej voľby vyžaduje novú oprávnenú objednávku.
- Pri kuchynke sa v tomto variante dá zmeniť cieľ II cez `kitchen`. Už získané liečenie sa nedá vymeniť za kartu ani dodatočne získať namiesto II. Ďalší obsah kuchynky, ceny a konečné pravidlá šetrenia zostávajú otvorené.
- Pre ostatných bossov sme použili umelé prvé ťahy. Pri zmene zostavy model prenesie poradie pôvodných pozícií podľa B2. Ak vstup obsahuje `target`, `intent`, `signer` alebo `prev`, simulátor musí pre novú trojicu cez `announce(board, team)` určiť presne tieto prítomné polia. Zmenu bez potrebného prepočtu odmietne. Skutočné ťahy ďalších bossov patria do B7.

| Príkaz z koreňa v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/revision.test.mjs` | 13/13 nových skúšok |
| `node --test docs/simulations/b5/*.test.mjs` | 89/89 vrátane nových skúšok |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej odmeny a zostavy, oba boje, uloženia, Q0.1 a Q0.2 |

Nasleduje B5.3c s odchodom na výzvy alebo do menu a návratom k pokusu. Hra, živý balans a nasadenie zostávajú bez zmeny.


## 31. 12. 2026 · B5.3a · Rovnaký pokus po prehre

Východiskom na vetve `b5-economy` bol [e6ee967dafd9ebadd690c18e89c21928abb34978](https://github.com/future255-top/office-nightmare/commit/e6ee967dafd9ebadd690c18e89c21928abb34978). Pred úpravami ukazovala [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-3a-e6ee967d) na rovnaký commit. Všetkých 78 súborov pracovnej kópie sa zhodovalo so stromom GitHubu.

**Spresnenie ku kuchynke.** Schváleným základom je liečenie alebo vylepšenie kariet. Konečný obsah kuchynky aj možnosť míňať v nej odložené body zostávajú otvorené. Testy pokrývajú dve doterajšie možnosti. Pri opakovaní sa zachová už potvrdený výsledok.

[Pravidlá po prehre](../../BALANS_2.0.md#po-prehre) · [Model](retry.mjs) · [Testy](retry.test.mjs) · [Odmeny a zostava](rewards.mjs) · [Boj v21](../../../v2/live/combat.mjs)

### Čo sa obnoví

Pred prvým ťahom simulátor uloží do pamäte potvrdenú ekonomiku kampane a kópiu vstupného stavu boja. Pre Hydru použije štartovaciu zostavu. Pri ďalších bojoch vyžaduje potvrdenie zostavy cez `prepareTeam`. Zahŕňa tak aj už zaplatený návrat a rozhodnutie z kuchynky. Každá hrateľná kópia má vlastné údaje.

- Po prehre sa čaká na `retry`. Pokus sa vráti do prvého ťahu s rovnakou rukou, poradím zvyšných kariet, stavom generátora náhody, cieľom útoku, HP a stropmi. Obnovia sa aj úrovne a výmeny kariet v pôvodných pozíciách.
- Remíza spustí rovnaký súboj okamžite podľa v21. Prvé víťazstvo odovzdá výsledok funkcii `applyBattle` a uzavrie pokus. Staré potvrdenie nemôže v tomto stave obnoviť pôvodné HP ani pripísať ďalšiu odmenu.
- Po každom kroku treba používať posledný vrátený stav. Identifikátor `ticket` viaže akciu na kampaň, bossa, rozdanie, poradové číslo pokusu a jeho kontrolný súčet. Cudzí alebo starý vstup sa odmietne. CRC32 kontroluje náhodné poškodenie pri prenose cez JSON. Poškodené údaje vrátia `invalid-state` bez vytvorenia novej kampane.

### Meranie

| Skúška | Výsledok |
|---|---|
| Hydra na rozdaní 47 | Na všetkých 7 trasách po prehre súhlasil kompletný prvý ťah. Pri inom postupe potom prišla prvá výhra a jediná ponuka. |
| Keeper na rozdaniach 1027 a 1028 | 126 vylepšení II a 112 výmen cez 7 trás. Všetkých 238 obnovených vstupov sa zhodovalo s v21. |
| Keeper na rozdaní 47 | Remíza 0/0 v 9. ťahu obnovila vstup. V samostatnom prípade s Elixir sa po prehre podarilo vyhrať a zachovať nárok z Hydry. |
| Kuchynka | Po bojoch 3, 6 a 9 prešli obe voľby a päť opakovaní každej z nich. Pri oddychu ostalo 48 / 32 / 28 HP. Pri II a dvoch nútených návratoch ostalo 24 / 9 / 14 HP. Body sa nezmenili. |
| Ďalšie zostavy | Prešlo všetkých 120 trojíc B3 po oddychu, vrátane kontroly rezerv. Pri všetkých troch pravidlách šetrenia sa zachovala kúpená III aj zostávajúci bod. |

Na rozdaní 1028 mala pôvodná trojica pri každom nástupe 24 / 9 / 14 HP. Chronos raz odovzdal 8 zo 17 HP. S Elixir mu ostalo 15 HP. Bez Elixir sa obnovila ruka `h p u v g`, zvyšok balíčka `d w r a` a stav generátora `384624027`. V porovnaní s v21 sme prehru vyvolali ukončovaním ťahov bez hrania kariet. Pri rovnakom postupe sme porovnali aj celý výsledný stav prehry. Počty merajú zhodu vstupov, úspešnosť hráčov sa z nich nedá určiť.

### Spustiteľný príklad z priečinka B5

```js
import {dealt, action, context, outcome} from '../../../v2/live/combat.mjs'
import {createRewards, withHealth} from './rewards.mjs'
import {beginAttempt, stepAttempt} from './retry.mjs'

const run = dealt(47, 'Elixir')
const economy = withHealth(createRewards(1, 'choice'))
const battle = {campaignNo: 1, boss: 1, seed: 47, team: ['aegis', 'chronos', 'ember']}
const first = beginAttempt(economy, battle, run.s)
let s = first.result.board
while (outcome(s) === 'active') s = action(context(run), s, 'end').after
const lost = stepAttempt(first.state, {type: outcome(s), ticket: first.result.ticket})
const again = stepAttempt(lost.state, {type: 'retry', ticket: lost.result.ticket})
// again.result.board.turn === 1
// again.result.ticket.attempt === 2
```

### Rozsah a testy

Vstupné pole dodáva simulátor. Pri Hydre a pri Keeperovi v režime `v21` sa celý prvý ťah overí aj proti [výpočtu K2.11](../k211-loan.mjs). Použité je pôvodné číslo rozdania kampane. Pri modelových vstupoch sa kontroluje prvý ťah, HP, energia, náboj a rozdelenie deviatich pozícií na 5 a 4 karty. Úmysel bossa a poradie dodaných kariet sa zachovajú. Pre ďalších bossov boli vstupy umelé. Generovanie ich bojov patrí do spoločnej simulácie B7.

| Príkaz z koreňa v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 76/76 vrátane 10 nových testov |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej odmeny, oba boje, uloženia, Q0.1 a Q0.2 |

Bez zápisu do hráčskych pozícií, zmien klienta, živého balansu alebo nasadenia. Zmenu zostavy a prehodnotenie posledného vylepšenia overí B5.3b.


## 31. 12. 2026 · B5.2c · Kuchynka po 3., 6. a 9. výhre

Východiskom na vetve `b5-economy` bol [93282fbaaa1b352c9a946df391c0a7b7a1e7d2dc](https://github.com/future255-top/office-nightmare/commit/93282fbaaa1b352c9a946df391c0a7b7a1e7d2dc). Pred úpravami ukazovala [záloha `backup/b5-before-b5-2c-93282fba`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-2c-93282fba) na rovnaký commit. Všetkých 77 súborov pracovnej kópie sa zhodovalo so stromom GitHubu.

[Pravidlá K2.9](../../K2_9_KUCHYNKA.md) · [Medzičas](../../BALANS_2.0.md#medzičas) · [Ponuka a potvrdenie](rewards.mjs) · [Výpočet HP](returns.mjs) · [Úrovne kariet](purchases.mjs) · [Skúšky](kitchen.test.mjs)

### Jedna voľba pred nasledujúcim bojom

Po prvej výhre nad bossom 3, 6 alebo 9 sa otvorí kuchynka. Nepočíta sa ako ďalší boss. Nepridá bežnú ponuku ani body. Pred ďalšou výhrou treba potvrdiť jednu voľbu a zostavu. Pri potvrdení sa uloží rozhodnutie k príslušnej výhre a uzamkne sa vstup do ďalšieho súboja.

- **Oddych** obnoví plné HP všetkým odomknutým hrdinom vrátane rezerv. Vymaže zranenia aj povinnú prestávku. Tím môže zostať v pôvodnom zložení bez odovzdania HP. Karty sa nemenia.
- **Vylepšenie** zvýši jednu zaradenú kartu z I na II bez zmeny ceny energie. Napríklad Validácia dát chráni za 1 energiu pred 10 bodmi poškodenia namiesto 8. Zostávajú zranenia, povinné náhrady a prenos 4 HP za nútený návrat.
- **Oprávnenosť** vychádza z pravidla B5 pre odmenu za víťazstvo. Karta musí patriť účastníkovi poslednej výhry, ktorý pokračuje. Samostatný [model mapy K2.9](../k29-map.mjs) kontroluje iba nasledujúcu trojicu. V B5 môže čerstvá posila okamžite nahradiť padlého, ale jeho boj jej ešte nezakladá nárok na kartu. Bez vhodnej karty možno zmeniť trojicu alebo oddychovať.
- **Ušetrené body** zostávajú v oboch prípadoch nedotknuté. V kampani so sledovaním HP zatiaľ nepridávame ku kuchynke platené objednávky. Ďalší nákup je možný po nasledujúcej bežnej výhre. Pri pravidle `dashboard` zostali pred štvrtým bojom po kúpe II a oddychu 3 body. Po výhre nad Dashboardom mal tím 5 bodov a po kúpe III opäť 3. Či povoliť nákup už pred Dashboardom, zostáva [otvorené](BACKLOG.md). Samostatné porovnania cien B5.1 bez sledovania HP naďalej skúšajú aj skoršie nákupy.

### Kontrolný príklad K2.9

Aegis, Chronos a Ember ukončili boj s 12 / 0 / 0 HP. Po obnove boli cieľové hodnoty 30 / 16 / 14 HP.

| Voľba | Nastupujúci hrdinovia | Vstupné HP podľa pozície | Odovzdané HP |
|---|---|---|---|
| Oddych | Aegis, Chronos, Ember | 48 / 32 / 28 | 0 |
| II bez náhrady | Aegis, Chronos, Ember | 22 / 16 / 14 | Aegis 8 |
| II s Elixir | Aegis, Chronos, Elixir | 28 / 16 / 32 | Aegis a Elixir po 2 |
| II s Elixir | Aegis, Elixir, Ember | 28 / 32 / 14 | Aegis a Elixir po 2 |

Pri vylepšení s Elixir vynecháva boj jeden z padlých. Pri oddychu sa uzdraví aj hrdina so starším zranením v rezerve. Opakované potvrdenie, ďalšia výhra nad už porazeným bossom, prehra a remíza nič nepridajú ani neodpočítajú.

### Meranie a hranice skúšok

- V oboch režimoch prešlo osem kombinácií troch rozhodnutí, spolu 16 modelových kampaní po desať bossov. Pri úplnom šetrení zostalo 12 bodov. V pôvodnom režime vzniklo šesť bežných ponúk. Obe pravidlá zachovali tri samostatné rozhodnutia v kuchynke.
- V dodatočnom porovnaní s mapou K2.9 sa na pôvodnej trojici zhodovali HP, zranenia a balíky po všetkých 80 výhrach v ôsmich trasách. Rozpis platieb sa zhodoval pri všetkých zastávkach vrátane 24 kuchyniek. Vstupy boli 12 / 0 / 0 po bojoch 3, 6, 9 a 16 / 8 / 7 po ostatných. Pri vylepšení sme vybrali prvú kartu I v poradí pozícií.
- Pre desať odomknutých hrdinov sme porovnali 3 zastávky × 120 trojíc × 7 kombinácií preživších pôvodnej trojice. Pri 1 635 z 2 520 prípadov bol pre danú trojicu možný len oddych. V ostatných 885 prípadoch bolo dokopy 3 051 možností vylepšenia. Zostavy s povinnou náhradou a zostavy bez účastníkov predošlej výhry sa môžu prekrývať. Tieto počty nevyjadrujú pravdepodobnosti pri hre.
- Na všetkých 40 kartách B2 prešlo I → II vrátane predtým vymenených kariet. Obnova z JSON uplatní vylepšenie v čase príslušnej výhry, takže neskorší nákup III môže naň nadviazať. Poškodená história, vynútená druhá odmena a nedoliečená rezerva po oddychu sa odmietnu.
- [Skúšky regenerácie](recovery.test.mjs) teraz pri postupe cez kuchynky potvrdzujú voľby. Pred finále pokračuje jeden oprávnený spojenec, aby sa dalo vybrať II a zachovať zranenie skúšaného hrdinu. Zostalo všetkých 590 prípadov regenerácie.
- Verzia v21 končí po druhej odmene. Ďalšie boje používajú zadané výsledky v pamäti. Overujeme ekonomiku a stav družiny. Vplyv na úspešnosť proti ďalším bossom bude predmetom spoločného merania.

### Spustiteľný príklad z priečinka B5

```js
import {createRewards, withHealth, applyBattle, kitchenOptions, prepareTeam} from './rewards.mjs'

const team = ['aegis', 'chronos', 'ember']
const event = {type: 'confirm', campaignNo: 1, seed: 47, boss: 3, outcome: 'win', participants: team}
const start = withHealth(createRewards(1, 'points'))
const {state} = applyBattle(start, event, {life: [12, 0, 0]})
const choices = kitchenOptions(state, team)
const request = {campaignNo: 1, boss: 3, team, kitchen: {kind: 'II', cardId: 'aegis-validacia'}}
const preview = prepareTeam(state, {...request, type: 'preview'})
const confirmed = prepareTeam(state, {...request, type: 'confirm'})
// preview.state.health.aegis.hp === 30
// confirmed.state.health.aegis.hp === 22
// Pre oddych použi v žiadosti kitchen: {kind: 'heal'}.
```

### Kontroly z koreňa repozitára

| Príkaz v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 66/66 vrátane 10 nových testov kuchynky |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej odmeny, oba boje, uloženia, Q0.1 a Q0.2 |

Bez zmien klienta, živého balansu a nasadenia.


## 31. 12. 2026 · B5.2b · Povinné náhrady a prenos HP

- Východisko vetvy `b5-economy` bolo [5d4536eee1bcd1c15d24c44693cc6d670dbdaea7](https://github.com/future255-top/office-nightmare/commit/5d4536eee1bcd1c15d24c44693cc6d670dbdaea7). Pred zmenami mala [záloha `backup/b5-before-b5-2b-5d4536ee`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-2b-5d4536ee) rovnaké SHA. Všetkých 75 súborov pracovnej kópie sa zhodovalo so stromom GitHubu.
- [Výber zostavy B3](../b3-parties.mjs) · [Pravidlá K2.9](../../K2_9_KUCHYNKA.md#následky-pádu) · [Výpočet](returns.mjs) · [Potvrdenie](rewards.mjs) · [Testy](returns.test.mjs)

### Vstup do boja s Keeperom vo v21

Na oboch [kontrolných rozdaniach](../../AUDIT_21.md#zrozumiteľnosť-návratu) sme zahrali Hydru postupom `firstTwo`. Poradie HP v stĺpci s výsledkom zodpovedá uvedeným bojovým pozíciám. Šesť trás bez hrateľnej posily má rovnaké hodnoty.

| Rozdanie | Zostava proti Keeperovi | Vstupné HP | Kto odovzdá HP | Kto vynechá boj |
|---|---|---|---|---|
| 1027 | Aegis, Chronos, Ember | 24 / 16 / 16 | Aegis a Ember po 2 pre Chronosa | Nikto |
| 1027 | Aegis, Elixir, Ember | 26 / 34 / 18 | Nikto | Chronos |
| 1028 | Aegis, Chronos, Ember | 24 / 9 / 14 | Chronos po 4 pre Aegis a Ember | Nikto |
| 1028 | Elixir, Chronos, Ember | 32 / 15 / 14 | Elixir a Chronos po 2 pre Ember | Aegis |
| 1028 | Aegis, Chronos, Elixir | 24 / 15 / 32 | Chronos a Elixir po 2 pre Aegis | Ember |

- Na rozdaní 1027 mala pôvodná trojica po Hydre 4 / 0 / 7 HP. Obnova nastavila ciele 26 / 16 / 18. Pri nútenom návrate tvorí Chronosových 16 HP jeho vlastných 12 a darované 4.
- Na rozdaní 1028 prežil jediný Chronos s 2 HP. Po obnove mal 17 HP. Pri dvoch návratoch dal 8 HP. S Elixir stačil jediný návrat a každý z oboch darcov dal 2 HP. Odpočívajúcemu zostáva cieľová obnova aj strop zranenia.
- Pri všetkých siedmich prvých záchranách sme porovnali povolené zostavy s [kampaňou v21](../../../v2/campaign/path.mjs). Získali sme celkovo 15 prípustných zostáv naprieč trasami a rozdaniami. Prešlo 126 vylepšení II a 112 konkrétnych výmen. Všetkých 238 náhľadov a potvrdení sa zhodlo. HP a stropy pri vstupe aj HP pri [opakovaní](../../../v2/live/combat.mjs) súhlasia s v21. Ide o varianty dvoch rozdaní. Výsledky nemerajú úspešnosť hráčov.

### Overenie pravidiel

Pre každú veľkosť družiny od 3 do 10 sme vyskúšali všetkých sedem neprázdnych kombinácií preživších pôvodnej trojice a všetky trojice z dostupných hrdinov. Nezávislé očakávanie vychádza z počtu padlých zníženého o počet náhradníkov, najmenej však nula.

| Výsledok | Počet kombinácií |
|---|---:|
| Bez núdzového návratu | 1 338 |
| Jeden návrat za 4 HP | 9 |
| Dva návraty spolu za 8 HP | 3 |
| Neprípustná zostava | 960 |
| Spolu | 2 310 |

Pri 12 prípadoch s platbou prešlo všetkých 6 poradí pozícií, spolu 72 kontrol. Syntetický príklad darcu so 4 HP overil minimum 1 HP a rozdelenie dostupných 3 HP medzi dvoch príjemcov v poradí pozícií. Pri ďalšom príklade darca s 1 HP neodovzdal nič. Príjemca dostal len príspevok druhého darcu. Bežná obnova účastníkov na týchto rozdaniach neviedla k nedostatku HP.

### Použitie v simulátore

Príklad z priečinka B5 v režime ESM pre bodový variant so šetrením oboch bodov.

```js
import {createRewards, withHealth, applyBattle, prepareTeam} from './rewards.mjs'

const start = withHealth(createRewards(1, 'points'))
const event = {type: 'confirm', campaignNo: 1, boss: 1, seed: 1028,
  participants: ['aegis', 'chronos', 'ember'], outcome: 'win'}
const {state} = applyBattle(start, event, {life: [0, 2, 0], rescued: 'elixir'})
const req = {campaignNo: 1, boss: 1, team: ['elixir', 'chronos', 'ember'], roster: 'v21'}
const view = prepareTeam(state, {...req, type: 'preview'})
const paid = prepareTeam(state, {...req, type: 'confirm'})
// view.state.health.chronos.hp === 17
// paid.state.health.chronos.hp === 15
// paid.state.points === 2
```

- `roster` vyberá dostupnosť postáv nezávisle od režimu odmien. Predvolený `model` počíta aj s odomknutými pracovnými profilmi. Vo `v21` smie pred Keeperom zastupovať len Elixir. Ak bola na rozdaní 1027 zachránená Oracle, v modeli nahradí Chronosa bez platby. Vo v21 sa Chronos musí vrátiť. Po Keeperovi v21 ďalší boj neponúka.
- `result.rows` ukazuje podľa ID a poradia pozícií cieľ obnovy, odovzdané a prijaté HP, výsledok a strop. `emergency` obsahuje nútené návraty a `rest` povinne odpočívajúcich. Pri náhľade sa stav nemení.
- Do `orders` možno vložiť objednávky z `rewardOptions` pre tú istú zostavu. Pri okamžitej voľbe vyžaduje potvrdenie jednu odmenu, ak je dostupná. Pri bodoch sa dá šetriť alebo nakupovať. Pre nákupy treba najprv otvoriť obchod cez `openShop`. Chyba v ľubovoľnej objednávke zruší celý krok vrátane prenosu HP. Vo výpočte K2.9 pre bežnú zastávku slúži `II` iba na výber vetvy bez liečenia. Skutočnú odmenu určuje evidencia B5.
- Potvrdenie uloží `entry` so zostavou a `transfer` s rozpisom HP. Pri obnove z JSON sa prenos prepočíta z pôvodných cieľov a skontroluje oproti zaplateným HP. Neplatný doklad sa odmietne. Dvojité potvrdenie, opakovanie, prehra a remíza zachovajú zaplatený stav. Ďalšia prvá výhra vyžaduje správneho bossa a rovnaké pozície. Potom sa zámok uvoľní. Pri povinnej platbe nemožno preskočiť potvrdenie priamo na ďalšiu výhru.
- Vstup do kuchynky ani finále tento krok nespoplatňuje. Voľbu v kuchynke overí B5.2c. Návrat do Medzičasu po prehre a zmenu už potvrdenej zostavy preverí B5.3.

### Kontroly z koreňa repozitára

| Príkaz v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 56/56 vrátane 10 nových testov |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej odmeny, oba boje, uloženia, Q0.1 a Q0.2 |

Bez zmien klienta, živého balansu a nasadenia.


## 31. 12. 2026 · B5.2a · Obnova HP a zranenia

- Vstup na vetve `b5-economy` bol [55b4e0df156f90082bb728a9a07eba704f9bb8ab](https://github.com/future255-top/office-nightmare/commit/55b4e0df156f90082bb728a9a07eba704f9bb8ab). Pred úpravami ukazovala [záloha `backup/b5-before-b5-2a-55b4e0df`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-2a-55b4e0df) na rovnaký commit. Kontrolné súčty 73 súborov pracovnej kópie sa zhodovali s GitHubom.
- [Pravidlá K2.9](../../K2_9_KUCHYNKA.md#následky-pádu) · [Výpočet K2.9](../k29-injury.mjs) · [Zapojenie do B5](recovery.mjs) · [Skúšky](recovery.test.mjs)

### Pravidlá a príklady

Pri prvej výhre nad bossom sa každému účastníkovi obnoví polovica chýbajúcich HP zaokrúhlená nahor z pôvodného maxima. Pri 0 HP platí po obnove strop 75 % pôvodného maxima zaokrúhlený nahor. Opätovný pád strop neznižuje. V rezerve sa HP a zranenie nemenia. Po ďalšom víťazstve tímu sa skončí povinná prestávka. Keď zranený osobne prežije víťazstvo, zranenie zmizne a obnovu opäť počítame z pôvodného maxima.

| Prípad | HP po boji | Obnova | Cieľové HP / strop |
|---|---:|---:|---:|
| Aegis s nepárnou stratou | 27 | +11 | 38 / 48 |
| Chronos po páde | 0 | +16 | 16 / 24 |
| Zranený Chronos prežil na svojom strope | 24 | +4 | 28 / 32 |
| Hex po páde | 0 | +15 | 15 / 22 |
| Nox po páde | 0 | +14 | 14 / 21 |

### Meranie

- **590 prípadov pre 10 hrdinov.** Pre každý povolený počet HP vrátane nuly sme porovnali výsledok so samostatným výpočtom cez zostávajúcu stratu zaokrúhlenú nadol. Prešlo 334 zdravých a 256 zranených vstupov.
- **5 040 zostáv a výsledkov.** Prešlo 120 trojíc × 6 poradí × 7 neprázdnych kombinácií preživších. Kontrola podľa ID zahŕňala aj rezervy. Na všetkých 7 trasách sa nové posily pridali s plným zdravím.
- **Liečenie v boji B3.** Po páde a jednom víťazstve v rezerve mal Chronos 16/24 HP. Po liečení o 7 a použití ulti Elixir zostal na 24/24 HP. Po vlastnom víťazstve dosiahol 28/32 HP.
- **Rozdanie 47 vo v21.** Po potvrdení odmeny za Hydru mala Aegis 31, Chronos 27, Ember 23 a nová Elixir 34 HP. Po Keeperovi sa Aegis v rezerve udržala na 31 HP. Chronos sa zo 6 dostal na 19 HP. Elixir a Ember padli a po obnove mali 17/26 a 14/21 HP. V oboch prípadoch sa zhodovali HP a zranenia všetkých štyroch hrateľných postáv. V21 zapíše tieto hodnoty pri voľbe odmeny. B5 eviduje cieľové HP už pri potvrdení výhry.
- **Rozdania 1027 a 1028.** Pri kontrolnom postupe `firstTwo` na Hydre prešla trojica Aegis, Chronos, Ember zo 4/0/7 na 26/16/18 a z 0/2/0 na 24/17/14 HP. Hodnoty sú pred platbou. [Vstupné HP po náhrade a platbe](../../AUDIT_21.md#keeper-po-vyradení-hrdinu) overí B5.2b.

### Rozhranie a hranice

Príklad z priečinka B5 v režime ESM.

```js
import {createRewards, withHealth, applyBattle} from './rewards.mjs'
import {combatVitals} from './recovery.mjs'

const start = withHealth(createRewards(1, 'points'))
const event = {type: 'confirm', campaignNo: 1, boss: 1, seed: 1028,
  participants: ['aegis', 'chronos', 'ember'], outcome: 'win'}
const step = applyBattle(start, event, {life: [0, 2, 0], rescued: 'elixir'})
const vitals = combatVitals(step.state.health)
// vitals.hp.chronos === 17, vitals.maxHp.aegis === 36, step.state.points === 2
```

- `withHealth` zapína sledovanie raz pred prvou výhrou. Pôvodné skúšky samotnej ekonomiky fungujú bez zmeny. `life` kopíruje poradie `participants`. Volajúci dodáva legálnu zostavu, výsledok boja a prípadné ID zachránenej postavy podľa trasy. `state.health` používa trvalé ID pre B3.2. `combatVitals` pripraví mapy HP a stropov pre B3.1.
- `wound` je trvajúce zranenie a `down` pád v poslednom vyhratom boji. `result.recovery` vracia vstup, prírastok, cieľové HP a strop. Chybný výsledok vrátane výhry s tromi nulami vráti `invalid-report` bez pripísania odmeny a zdravia. Poškodený stav vráti `invalid-state`.
- Náhľad, dvojité potvrdenie, opakovanie s iným rozdaním, načítanie z JSON, prehra, remíza ani nákup neobnovia zdravie druhýkrát. Výber náhrad, nútené presuny HP a liečenie v kuchynke zostávajú v [ďalších krokoch](BACKLOG.md).

### Kontroly z koreňa repozitára

| Príkaz v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 46/46 vrátane 10 nových skúšok obnovy |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej odmeny, oba boje, uloženia, Q0.1 a Q0.2 |

Bez zmien klienta, živého balansu a nasadenia.

## 31. 12. 2026 · B5.1c · Kto môže získať odmenu

- Vstup na vetve `b5-economy` bol [9d7a364dcb93d6b2f8045498ccbd36cd6b0db6bd](https://github.com/future255-top/office-nightmare/commit/9d7a364dcb93d6b2f8045498ccbd36cd6b0db6bd). Pred úpravami mala [záloha `backup/b5-before-b5-1c-9d7a364d`](https://github.com/future255-top/office-nightmare/tree/backup/b5-before-b5-1c-9d7a364d) rovnaké SHA. Pri kontrole všetkých 71 súborov pracovnej kópie sa zhodovali kontrolné súčty Git.
- [Zadanie](README.md) · [Pravidlá Medzičasu](../../BALANS_2.0.md#medzičas) · [Oprávnenosť](eligibility.mjs) · [Nákupy](purchases.mjs) · [Kontrolné prípady](eligibility.test.mjs)

### Okamžitá voľba a v21

Nárok má prienik účastníkov víťazstva a trojice pre ďalší súboj. Na rozdaní 47 bojovali proti Hydre Aegis, Chronos a Ember. Pri výmene Aegis za Elixir môžu odmenu za Hydru dostať Chronos a Ember. Po vlastnom víťazstve proti Keeperovi má nárok aj Elixir, ak pokračuje.

Na siedmich trasách prvej záchrany sme pre každú dostupnú trojicu porovnali ponuky s [kampaňou v21](../../../v2/campaign/path.mjs). Každú možnosť sme z osobitnej kópie toho istého východiska potvrdili v oboch modeloch. Všetkých 81 vylepšení II a 72 konkrétnych výmen viedlo k rovnakému poradiu a úrovniam deviatich kariet. Tu rátame každú voľbu nahrádzanej karty. Pôvodný test kampane pri novej karte skúša prvú možnosť výmeny, preto uvádza 108 variantov.

Zhodli sa aj ponuky po Keeperovi na rozdaní 47 a prípustní príjemcovia pri náhrade po Hydre na rozdaniach 1027 a 1028. Vynútený návrat môže zachovať nárok vyradeného účastníka. Výpočet obnovy a ceny návratu patrí do B5.2.

### Porovnanie ušetrených bodov

Vo všetkých troch variantoch musí byť vlastník karty v zadanej zostave. Body z poslednej výhry môže minúť iba jej účastník. Čerstvá posila bez vlastnej výhry má prístup k 0 bodom. Náhľad, prehra, remíza ani opakovaná výhra pravidlo nezmenia.

| Variant | Kto smie použiť staršie body | Posledná posila po prvej výhre | Zostavy bez ponuky |
|---|---|---:|---:|
| `origin` | Účastník výhry, z ktorej konkrétny bod pochádza | 2 z 12 | 4 zo 120 |
| `latest` | Účastník poslednej prvej výhry nad bossom | 12 z 12 | 35 zo 120 |
| `veteran` | Ktokoľvek s aspoň jednou zaznamenanou prvou výhrou | 12 z 12 | 4 zo 120 |

**Neskorá záchrana.** Na každej zo siedmich trás B1 pôvodná trojica vyhrala súboje 1 až 7 bez míňania. V kampani bolo 10 bodov. Siedma zachránená postava nastúpila po prvýkrát proti ôsmemu bossovi. Po výhre mala v režime `origin` dosť na II, potom jej na III chýbal jeden bod. V ďalších dvoch režimoch mohla kúpiť II aj III a tímu zostalo 9 bodov. Ide o dostupný podiel zo spoločného zostatku. Súčtom možností troch hrdinov nevznikajú ďalšie body.

**Zmena zostavy.** V samostatnom pokuse sa po siedmich výhrach pôvodnej trojice víťazmi ôsmeho boja stali Nox, Oracle a Hex. Zdravie neobmedzovalo výber. Preverili sme všetkých 120 nasledujúcich trojíc podľa [B3](../b3-parties.mjs) pri rovnakých 12 bodoch a základných kartách. Pri okamžitej voľbe a režime `latest` sa 35 trojíc neprekrývalo s poslednými víťazmi. Pri `origin` a `veteran` mali prístup aj traja pôvodní účastníci. Len 4 trojice nemali ani jedného oprávneného hrdinu. Počty platia pre túto históriu a nevyjadrujú pravdepodobnosť pri bežnom hraní.

**Návrat z rezervy.** Aegis vyhrala proti Hydre a vynechala Keepera. Pri okamžitom návrate má v režimoch `origin` a `veteran` prístup k dvom bodom z Hydry. V režime `latest` k žiadnemu. Dva nové body z Keepera jej nepatria v žiadnom variante.

**Bez vhodnej karty.** Pri troch kartách Chronosa na III, z ktorých jedna je dodatočná, a dvoch posilách bez nároku zostal 1 bod. Po obnove z JSON a kuchynke sa dal použiť pri návrate Aegis. Pri jednorazovej voľbe model umožní zmeniť trojicu alebo pokračovať. Nová prvá výhra nahradí nevyužitú ponuku.

### Rozhranie a predpoklady

[Modul odmien](rewards.mjs) používa rovnaké pravidlá pre ponuku, náhľad, potvrdenie a obnovu. Príklad z priečinka B5 v režime ESM.

```js
import {createRewards, applyBattle, openShop, rewardOptions, claimChoice} from './rewards.mjs'

const event = {type: 'confirm', campaignNo: 1, boss: 1, seed: 47,
  outcome: 'win', participants: ['aegis', 'chronos', 'ember']}
const team = ['elixir', 'chronos', 'ember']
const first = applyBattle(createRewards(1, 'choice'), event).state
const view = rewardOptions(first, team)
const chosen = claimChoice(first, view.boss, view.options[0].order, 'confirm')
const shop = openShop(createRewards(1, 'points'), 'dashboard', 'veteran')
const saved = rewardOptions(applyBattle(shop, event).state, team)
// chosen.reason === 'claimed', saved.available.elixir === 0
```

- Volajúci odovzdá aktuálnu legálnu trojicu vrátane náhrad aj v okamihu potvrdenia. Dostupnosť podľa trasy a zdravia overuje B3. Pri zmene zostavy treba znova zavolať `rewardOptions`. Pri `no-eligible-card` zostane stav bez zmeny.
- Pri `claimChoice` sa kontroluje číslo bossa a kampane. Oneskorené potvrdenie nemôže odobrať ďalšiu ponuku. Za kuchynku alebo finále nevzniká bežná voľba.
- Pri `buyCard` sa najprv čerpajú najstaršie použiteľné body. V `result.sources` je za každý bod číslo bossa. Výmena platená bodom z Hydry a bodom z Keepera vráti `[1, 2]`. Nedostatočný nárok neodoberie ani časť ceny. Obnova znovu prepočíta nároky v čase každej objednávky.
- Ako východisko pre testy bez zadaného pravidla používame `origin`. Aj staršie stavy B5.1b bez pravidla sa skontrolujú takto. Nákup bez nároku spôsobí `invalid-state`. Päť starších testov nákupov preto dostalo vstupy s účasťou kupujúcich v boji. Skúšky ochrany kariet zostali zachované.
- Rozhoduje posledná zaznamenaná prvá výhra vrátane kuchynky. Kuchynka nepridá bežné body. Režimy sú návrhy pre simuláciu. Ďalšie meranie má overiť prínos neskorej posily aj riziko príliš rýchleho prechodu na III.

### Kontroly z koreňa repozitára

| Príkaz v Node.js v24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b5/*.test.mjs` | 36/36, z toho 11 skúšok oprávnenosti, 12 nákupov a 13 odmien |
| `node --test docs/simulations/b[1234]-*.test.mjs` | 91/91 |
| `node v2/campaign/test.mjs` | PASS pre obe odmeny, 7 trás, 108 variantov prvej odmeny, uloženia, Q0.1 a Q0.2 |

Nasleduje [B5.2a](BACKLOG.md). Hra, jej uloženia a nasadenie zostali bez zmeny.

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
