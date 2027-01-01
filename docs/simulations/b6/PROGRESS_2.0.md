# B6 · Rozhranie simulátora a overenie

## 1. 1. 2027 · B6.QA6 · Integrácia a odovzdanie

[Vstup e2ede52d](https://github.com/future255-top/office-nightmare/commit/e2ede52d723d4525a55acb4caa14e23e57650bc2) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa6-e2ede52d)

Referenčná hlavná vetva ec952d6b32a41f26d25e410e14583a09a824435c. Prevod záznamov bez výbavy prešiel na 10 výhrach, 10 prehrách a 9 remízach, spolu s návštevou Hydry pri prerušení Inboxu. Aj pri závislostiach hlavnej vetvy prešlo všetkých 429 testov B6. Spoločný zápis, prehrávanie vybavených fragmentov v B7, meranie B8 a zlúčenie ostávajú hlavnému agentovi. [Odovzdanie a zoznam 70 súborov](ODOVZDANIE.md).

Prešlo 4/4 cielených skúšok, 429/429 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Balík uzavretý. Ďalšiu prácu prideľuje hlavný agent.

## 1. 1. 2027 · B6.QA5 · Príprava merania

[Vstup 10fff096](https://github.com/future255-top/office-nightmare/commit/10fff0969e46f28bc1b27c208fc145d4d6bb3223) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa5-10fff096)

Rozhranie measureBattle číta všetky potvrdené kroky vrátane akcií. pairImpact kontroluje identitu páru a zmenu práve jedného fragmentu. Overené aj záporné rozdiely, presun oproti novému štítu a zamietnutie duplicitného hlásenia. Bez spustenia spoločného B8, voľby kapacity alebo úpravy hodnôt. [Metodika](MERANIE.md).

Prešlo 12/12 cielených skúšok, 425/425 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA6 · Integrácia a odovzdanie.

## 1. 1. 2027 · B6.QA4 · Dávkové skúšky

[Vstup 3adaef28](https://github.com/future255-top/office-nightmare/commit/3adaef28c7d9833e091e04d73dee7db6c2509580) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa4-3adaef28)

Z priečinka B6 spusti `node batch.mjs 10000 1` a `node batch.mjs 20 10001 1000`. Spolu 205 010 rozhodnutí pred kontrolným prehratím. Z toho 57 249 príbehových výhier, 22 595 návratov, 19 096 obnov, 41 849 príprav zostavy, 19 323 opakovaní, 5 913 nových hier, 19 342 žiadostí o odmenu (10 522 vydaných), 19 643 nevíťazných výsledkov. Trojité splnenie 66 877-krát. Nezávislá evidencia množín kontroluje každý prechod. Pri chybe výpis obsahuje seed a najkratší zlyhávajúci začiatok. Dávka používa 20 opakovane využitých referenčných priebehov bez výbavy, prípravu slotov skúša samostatne. Počet nových náhodných súbojov je nula. Nevyvodzovať úspešnosť v kampani.

Prešlo 3/3 cielených skúšok, 413/413 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA5 · Príprava merania.

## 1. 1. 2027 · B6.QA3 · Odolnosť ukladania

[Vstup cfd960fa](https://github.com/future255-top/office-nightmare/commit/cfd960fa9ba6733b55486e77c23fcfcca556f55d) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa3-cfd960fa)

openJournal vytvorí prázdny stav so samostatným ID. commitJournal vyžaduje presnú revíziu pri začatí, zrušení, potvrdení a prevzatí. restoreJournal preverí celý známy začiatok histórie a prehrá udalosti bez vydávania odmien. Pri poškodení vráti pôvodný stav. Prešiel aj návrat s finálnym fragmentom po desiatich víťazstvách a oddelená nová hra. Denník je skúšobný model, vyžaduje dôveryhodné kroky a uloženú aktuálnu revíziu. Bez nej sa stará, vnútorne platná kópia nedá odhaliť. Spoločný zápis zostáva hlavnému agentovi.

Prešlo 7/7 cielených skúšok, 410/410 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA4 · Dávkové skúšky.

## 1. 1. 2027 · B6.QA2 · Kombinácie fragmentov

[Vstup ab9e78db](https://github.com/future255-top/office-nightmare/commit/ab9e78db440f44afed9638186848ea9c66b8c2c4) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa2-ab9e78db)

Všetky priebežné stavy vlastníctva pri kapacitách 1 až 3. Pre každú zostavu tri nastavenia prevzatých odmien v oboch poradiach, spolu 1 056 krátkych priebehov. Pri minulej aktivácii Dashboardu prešiel nepresný súčet nad Number.MAX_SAFE_INTEGER. Výsledok akcie, nový ťah aj obnova v B6 teraz odmietajú neplatné súčty. Rovnakú kontrolu odporúčam pri priamom použití B3. Ďalšie skúšky rozlišujú preliečenie, smrť pred prenosom, zľavu po dobratí, prenos, odloženú energiu, horenie a odraz. Žiadny zásah do B3 ani do balansu.

Prešlo 7/7 cielených skúšok, 403/403 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA3 · Odolnosť ukladania.

## 1. 1. 2027 · B6.QA1 · Audit všetkých 30 výziev

[Vstup dc00c59e](https://github.com/future255-top/office-nightmare/commit/dc00c59ee72f16d5b0be4475b96b4dd4af42c4e1) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-qa1-dc00c59e)

Spoločný audit používa rovnaké pevné rozdania ako testy bossov. Pre každé ID prešla prvá výhra, výhra bez splnenia, predposledný krok, opakované potvrdenie, návrat, JSON, oddelené prevzatie a odmietnutie neoprávnenej žiadosti. Všetkých desať trojíc bolo dosiahnuteľných. Hraničné sondy vrátane syntetického ukončenia nie sú meraním obtiažnosti. [Prehľad](VYZVY.md).

Prešlo 11/11 cielených skúšok, 396/396 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA2 · Kombinácie fragmentov.

## 1. 1. 2027 · B6.2j · Corporate Nightmare

[Vstup f301a4d1](https://github.com/future255-top/office-nightmare/commit/f301a4d13a2a85a3dd2df90de74e72c1251cda68) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2j-f301a4d1)

Pri pevnom rozdaní bez fragmentov trval boj 12 ťahov, zvyšné HP sú 25, 19 a 9. Skúšky odlišujú zapamätaného aktéra od presmerovaného cieľa, hranicu 17/18 vrátane horenia, smrteľný tik, odraz cez hranicu fázy a obe voľby pri dverách. Po desiatom fragmente ostáva len režim návratov. Pri návrate možno raz presunúť 1 až 4 body štítu. Voliteľné pracovné pravidlo po prevzatí odmeny povoľuje 5 pri zdroji s 8 bodmi, cieli bez štítu alebo cieli s najviac polovicou HP. Súčet štítov ostáva rovnaký. Spoločný prechod kampane je mimo B6.

Prešlo 6/6 cielených skúšok, 385/385 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA1 · Audit všetkých 30 výziev.

## 1. 1. 2027 · B6.2i · Hallucination Engine

[Vstup 8d0faa3f](https://github.com/future255-top/office-nightmare/commit/8d0faa3fce510219755581b86d094739b16b3699) · [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2i-8d0faa3f)

[Výzvy](hallucination-challenges.mjs) použijú záznam `effects.actions` s vlastníkmi, kľúčmi a `extra` každej bežnej karty. Pri zrkadle treba aj `effects.puzzle` s pôvodnými kľúčmi a pozíciami vlastníkov, rozložením, sekundou a označením. B4 znovu vypočíta len rozpoznanie a avízo. SAS môže príplatok zrušiť, vtedy sa platba neráta. Pracovné alternatívy `hallucinationRule` sú druhá, najlacnejšia alebo posledná karta navrch pred opakovaním dobratia. Počet sa nemení.

V [pevnom rozdaní](late-fixtures.mjs) ostali po 15 ťahoch bez fragmentov 2, 8 a 1 HP. Kontrola používa B3 a B4 s priamo určeným poradím kariet a účinkov, nie generátor kampane. Kontroly hraníc so zadanými HP sú samostatné.

Prešlo 6/6 cielených skúšok, 379/379 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.2j · Corporate Nightmare.

## B6.2h · Grand Auditor · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [f936da531644a38551dcad04f54c09fc02978bb0](https://github.com/future255-top/office-nightmare/commit/f936da531644a38551dcad04f54c09fc02978bb0). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2h-f936da53). S GitHubom súhlasilo všetkých 46 miestnych súborov. Vstupných 362 testov prešlo.

### Podmienky pri potvrdenom víťazstve

[Pravidlá Auditora](auditor-challenges.mjs) kontrolujú poradie po každom použití schopnosti. Ak si boss pamätá `v, d`, pokračovanie `v, d` zapíše dve pochybenia. Pri `d, v` prvá akcia vytlačí staré `v` a vznikne iba jedno pochybenie. Pochybenia sa po správe vynulujú, dvojica kľúčov zostáva.

- **Zmena postupu** vyžaduje, aby si Auditor pri kontrole po správe pamätal dve schopnosti. Tím v kole kontroly použije aspoň dve rôzne schopnosti bez jediného opakovania a cieľ úderu prežije.
- **Úplný spis** vyžaduje pri Nedostatku dôkazov aspoň tri rôzne schopnosti a úplné bloky všetkých troch hrdinov. Môže ich zahrať aj jeden hrdina. Odobratá ochrana sa do blokov neráta.
- **Bez výhrad** vyžaduje aspoň jednu akciu v každom z troch kôl jedného cyklu, nula pochybení vrátane poslednej akcie a prežitie cieľa Záverečnej správy.

Predčasné ukončenie ohňom vynechá odpoveď bossa. Pri víťaznom odraze sa počíta skutočný zásah vrátane prežitia jeho cieľa. Prehra a remíza zrušia nárok aj po čistej správe. Pri návrate možno doplniť chýbajúce výzvy a každú odmenu prevziať najviac raz.

Pri prvom priechode bez fragmentov zostalo po prvej správe bossovi 130 HP. Pamätal si `d, p`, preto Aegis otvorila ďalšiu kontrolu Zastupovaním a až po druhej odlišnej schopnosti mohla bezpečne zopakovať predchádzajúce karty. Pri pevnom rozdaní mal tím po dvanástich kolách ešte 39 HP zo 108.

### Rozhranie pre B7

Pri boji s Auditorom bez jeho fragmentu odovzdať do `effects.actions` postupnosť potvrdených dvojíc `{owner, key}` za dané kolo. Políčko `owner` je index od nuly. Pri nasadenom fragmente sa rovnaký zoznam skladá automaticky. Pri archivovaní krokov zachovať `step.audit` aj po obnove. Slúži na kontrolu počtov kariet, vlastníkov, ulti, štítov a predpovede podľa B4 bez ďalšieho zásahu. Staršie záznamy bez týchto údajov nedokladajú splnenie nových výziev.

Pred bojom možno po prevzatí odmeny zvoliť `auditorRule`. Pri tretej rôznej schopnosti v kole raz za boj dostane prednosť prvý aktér (`lead`), živý nezapojený hrdina s najmenej HP (`reserve`, pri zhode skoršia pozícia) alebo aktér, ktorý doplnil tretiu rôznu schopnosť (`sign`). Každý ďalší živý odovzdá jeden bod zo svojho bonusu vybranému. Výsledok je 4/1/1, 3/1 alebo 2. Bez voľby či vhodnej rezervy ostávajú každému dva body.

```js
import * as auditor from '../b4/auditor.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutTurn} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra','keeper','inbox','dashboard','query','sas','meeting','auditor']}
const challenges = {campaignId: 'A', completed: ['auditor-clean'], claimed: ['auditor-clean']}
const encounter = {campaignId: 'A', bossId: 'auditor', mode: 'challenge', battleId: 'return-auditor'}
const plan = {ledger, challenges, capacity: 1, encounter, battleId: encounter.battleId}
const choice = {campaignId: 'A', battleId: encounter.battleId, selected: ['auditor']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout, auditorRule: 'sign'}
let b = beginLoadoutBattle(setup, ['aegis','chronos','ember'],
  {boss: 168, maxBoss: 168, hand: ['a','u','d']})
const opening = auditor.start(b.heroes.team.map(h => h.hp))
for (const [key, amount] of [['a',8],['u',10],['d',4]]) {
  b = resolveLoadoutCard(setup, b, key, [{type: 'hit', amount}])
}
const step = resolveLoadoutTurn(setup, b, auditor, opening)
```

[Skúšky](auditor-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 11/11 nových skúšok, 373/373 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2g · Meeting Puppeteer · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [1a6ca32b5746f2a15ed21d3a89613d3125dd2643](https://github.com/future255-top/office-nightmare/commit/1a6ca32b5746f2a15ed21d3a89613d3125dd2643). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2g-1a6ca32b). S GitHubom súhlasilo všetkých 44 miestnych súborov. Vstupných 352 testov prešlo.

### Výsledok hlasovania mení poradie

[Pravidlá porady](meeting-challenges.mjs) vyhodnocujú iba uskutočnené odpovede bossa. Pri náhľade, prehre a remíze sa nič nezapíše. Pri potvrdenej výhre sa každý cieľ uloží raz. Skoré ukončenie ohňom zruší plánovaný zásah. Odraz či Hydra po skutočnom bloku ho ponechajú v hodnotení.

- **Hlas proti** vyžaduje úplné zablokovanie Tichého súhlasu a aspoň dvoch rôznych rečníkov. Jediný preživší môže splniť kvórum bossa, výzvu sám nesplní.
- **Plná prezenčka** vyžaduje pri Povinnej účasti všetkých troch živých rečníkov. Každý musí mať úľavu 5 a zachytiť celý zvyšok štítom. Samotné veľké štíty nestačia.
- **Mimo poradia** vyžaduje úplný blok Zamietnutej námietky presunutej na druhý bod programu pre nedostatok hlasov. Pri zlyhaní obrany rastie sila ďalšej námietky po 3 najviac o 6. Nové hlasovanie tento bonus nevynuluje.

Pri pevnom rozdaní Aegis, Chronos a Ember v druhom kole zahrali Chybnú formulu, spoločný štít a útok Chronosa. Základ 11 klesol po oslabení a účasti na 3 na osobu. Vo štvrtom kole hrala len Aegis a tím zastavil presunutú námietku so silou 16 už v piatom kole. Po prvých šiestich kolách ostalo bossovi 88 HP a tím bol bez strát. Víťazstvo prišlo v jedenástom kole.

### Rozhranie pre B7

Pred každou potvrdenou akciou aktualizovať cez `meeting.speak` zoznam rečníkov podľa aktuálne dostupných kariet a ulti. Pri Povinnej účasti majú prednosť dosiaľ nezapojení hrdinovia. [Skúšobné rozdania](challenge-fixtures.mjs) používajú ceny B3 a hodnoty kariet I.

Pri nasadenom fragmente a prevzatej odmene možno zvoliť jedno `meetingRule`. Pri úspešnom prenose dostane vlastník karty v novom kole štít 2, ak v starom kole zahrali karty obaja ostatní a on žiadnu (`voice`), všetci traja (`team`) alebo tím úplne zablokoval aspoň jeden zásah (`block`). Ulti má hlas pri porade, do počtu hraných kariet nevstupuje. Bez voľby zostáva bežný prenos. Vyradenie vlastníka prenos zruší. Pri súbehu sa najprv započíta oprava Corporate, potom zásah, prenos a posilnenie prvého nového štítu Dashboardom.

```js
import * as meeting from '../b4/meeting.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutMeetingTurn, resolveLoadoutCard} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra','keeper','inbox','dashboard','query','sas','meeting']}
const challenges = {campaignId: 'A', completed: ['meeting-vote'], claimed: ['meeting-vote']}
const encounter = {campaignId: 'A', bossId: 'meeting', mode: 'challenge', battleId: 'return-meeting'}
const plan = {ledger, challenges, capacity: 1, encounter, battleId: encounter.battleId}
const choice = {campaignId: 'A', battleId: encounter.battleId, selected: ['meeting']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout, meetingRule: 'voice'}
const ready = beginLoadoutBattle(setup, ['aegis','chronos','ember'],
  {boss: 152, maxBoss: 152, hand: ['a','v','p']})
const start = meeting.start(ready.heroes.team.map(h => h.hp))
const first = meeting.speak(start, 1, [0,1,2])
const hit = resolveLoadoutCard(setup, ready, 'a', [{type: 'hit', amount: 8}])
const opening = meeting.speak(first, 0, [0,2])
const guard = resolveLoadoutCard(setup, hit, 'v', [{type: 'shield', target: 'aegis', amount: 8}])
const request = {campaignId: 'A', battleId: encounter.battleId, turn: 1, key: 'p', confirmed: true}
const {step} = resolveLoadoutMeetingTurn(setup, guard, meeting, opening, request, {}, {hand: ['v','a']})
```

[Skúšky](meeting-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 10/10 nových skúšok, 362/362 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2f · SAS Necromancer · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [71387ebd3f186da4d6af6f61f182aa7528ac225d](https://github.com/future255-top/office-nightmare/commit/71387ebd3f186da4d6af6f61f182aa7528ac225d). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2f-71387ebd). S GitHubom súhlasilo všetkých 42 miestnych súborov. Vstupných 344 testov prešlo.

### Kedy výzvy platia

[Pravidlá SAS](sas-challenges.mjs) vyžadujú potvrdené víťazstvo. Dohratie jedného cyklu môže stačiť na dve výzvy. Ochrana pred označením a záchrana už označeného hrdinu sa v tom istom cykle vylučujú.

- **Bez opakovania** vyžaduje, aby pôvodný cieľ prežil a štít zachytil celý priamy zásah Opakovaného výpočtu. Odstránenie značky až po údere sa neráta.
- **Doplnená hodnota** vyžaduje aktívne opakovanie na preživšom nositeľovi pri Chýbajúcej hodnote. Štít musí pokryť priamy zásah. Pri sile 6 a štíte 8 ubudne z opakovania 1 HP, karty ostanú za pôvodnú cenu.
- **Čistý súčet** vyžaduje odstrániť jeden alebo oba obnovené záznamy pred skutočným Celkovým súčtom. Jeho cieľ musí prežiť útok bez bonusu. Predčasné ukončenie ohňom túto podmienku nesplní.

Pri prvom víťazstve tím Aegis, Chronos a Ember znížil silu súčtu z ohlásených 22 na 16. V šiestom kole zastavil opakovanie na Chronosovi. Bossovi postupne zostalo 138, 120, 102, 87, 70, 70, 47, 29, 7 a 0 HP.

### Voľba pre B7

Po prevzatí príslušnej odmeny možno s nasadeným fragmentom SAS pred bojom nastaviť `sasRule`. Voľba `repeat` zruší obe zostávajúce straty HP z prvého označenia. Voľba `cost` počká na zdraženie karty alebo stratu energie a `link` na spojenie záznamov alebo blokovanie prvej kombinácie. Bez voľby ostáva pôvodné skrátenie prvého postihu o jedno kolo. Limit je jedno použitie za boj aj po obnove. Príklad ukazuje návrat po prevzatí prvej odmeny.

```js
import * as sas from '../b4/sas.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra','keeper','inbox','dashboard','query','sas']}
const challenges = {campaignId: 'A', completed: ['sas-once'], claimed: ['sas-once']}
const encounter = {campaignId: 'A', bossId: 'sas', mode: 'challenge', battleId: 'return-sas'}
const plan = {ledger, challenges, capacity: 1, encounter, battleId: encounter.battleId, bossId: 'sas'}
const choice = {campaignId: 'A', battleId: encounter.battleId, selected: ['sas']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout, sasRule: 'repeat'}
const ready = beginLoadoutBattle(setup, ['aegis','chronos','ember'], {boss: 160, maxBoss: 160})
const opening = sas.start(ready.heroes.team.map(h => h.hp))
const step = resolveLoadoutTurn(setup, ready, sas, opening)
```

[Skúšky](sas-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 8/8 nových skúšok, 352/352 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2e · Query Architect · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [dad5557b034b2da03070e7699b4270ea15a14d53](https://github.com/future255-top/office-nightmare/commit/dad5557b034b2da03070e7699b4270ea15a14d53). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2e-dad5557b). S GitHubom súhlasilo všetkých 40 miestnych súborov. Vstupných 332 testov prešlo.

### Zachránený záznam

[Pravidlá Query Architecta](query-challenges.mjs) spájajú ochranu dvojice, udržanie kariet v ruke a správne poradie akcií. Všetky tri výzvy vyžadujú potvrdenú výhru. Pri remíze, prehre a náhľade sa nič nepridelí.

| Výzva | Podmienka počas boja | Alternatívna aktivácia fragmentu |
|---|---|---|
| Zhodné kľúče | Úplne zablokovať obe časti jedného INNER JOIN. Osamelý hrdina nestačí. | `join` pri útočnej karte, ak už v rovnakom ťahu zahral kartu iný hrdina. |
| Ani riadok nazmar | Zažiť aspoň jeden DELETE a pri každom vykonanom DELETE pokryť minimálne 8 bodov. | `delete` pri útočnej karte, ktorá minie poslednú energiu. |
| COMMIT | Zablokovať vymazanie a hneď v ďalšom ťahu prerušiť ROLLBACK dvoma po sebe idúcimi akciami, pri ktorých boss stratí HP. | `commit` pri ulti, ktorá priamo uberie HP bossa. |

Pri nepárnom poškodení z INNER JOIN dostane prvý cieľ väčšiu časť. Pri DELETE môže hrdina utrpieť zranenie a stále zachrániť ďalšiu ruku. Hranica 8 platí aj pri krátkej ruke, kde by sa posledná karta zachovala automaticky. Smrteľné horenie pred útokom nevytvorí žiadnu príležitosť. Pri smrteľnej odpovedi tímu platia skutočné bloky JOIN a DELETE. Pri ROLLBACK treba potvrdené prerušenie v B4. Ak odraz ukončil boj skôr, samotná absencia liečenia nestačí.

### Prvý priechod a rozhranie pre B7

Aegis, Chronos a Ember použili základné karty I a ulti Aegis. V druhom, piatom a ôsmom ťahu Validácia dát zachránila všetky tri nasledujúce ruky. V treťom a šiestom prerušili Absolútna hodnota a Súčet hodnôt liečenie. V štvrtom pokryli Záložná kópia a ulti Aegis obe časti INNER JOIN. HP bossa po jednotlivých krokoch boli 134, 115, 93, 85, 67, 45, 23, 4 a 0.

Pre `bossId: 'query'` odovzdať B4 v `effects.actionLoss` jednu hodnotu za každú akciu vrátane núl. Zahrnúť okamžité účinky a prípadný bonus fragmentu v tej istej položke. Nepripájať koncové horenie, ozvenu alebo odraz. Dve straty 8 a 4 prerušia liečenie. Pri poradí 8, 0, 4 sa boss v prvej fáze vylieči o 10. Útok za 8, pasívka Chronosa za 1 a bonus Query za 3 takisto znamenajú jedinú položku 12.

Keďže pri meraní B6.1v nemal Query v úvodných dvoch ťahoch postupu príležitosť aktivovať sa, prevzaté odmeny ponúkajú aj využitie proti bossom bez štítu. Pred bojom vybrať najviac jednu možnosť cez `setup.queryRule`. Nahrádza pôvodnú podmienku zásahu do štítu. Všetky tri možnosti vyžadujú skutočnú stratu HP a živého bossa po akcii. Pridajú najviac 3 poškodenia raz za boj. Bez voľby zostáva pôvodné pravidlo. Pri obnove nemožno voľbu vymeniť.

Príklad prvého ťahu proti SAS po prevzatí Zhodných kľúčov.

```js
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra','keeper','inbox','dashboard','query']}
const challenges = {campaignId: 'A', completed: ['query-join'], claimed: ['query-join']}
const plan = {ledger, challenges, capacity: 1, battleId: 'next', bossId: 'sas'}
const choice = {campaignId: 'A', selected: ['query']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout, queryRule: 'join'}
const ready = beginLoadoutBattle(setup, ['aegis','chronos','ember'],
  {boss: 160, maxBoss: 160, hand: ['v','a']})
const guard = resolveLoadoutCard(setup, ready, 'v', [{type: 'shield', target: 'aegis', amount: 8}])
const attack = resolveLoadoutCard(setup, guard, 'a', [{type: 'hit', amount: 8}])
```

[Skúšky](query-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 12/12 nových skúšok, 344/344 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2d · Dashboard Colossus · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [659e68a3156978cf81acf04fa566bb645617c5f6](https://github.com/future255-top/office-nightmare/commit/659e68a3156978cf81acf04fa566bb645617c5f6). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2d-659e68a3). S GitHubom súhlasilo všetkých 38 miestnych súborov. Vstupných 324 testov prešlo.

### Kedy ponechať kryštál aktívny

[Pravidlá Dashboardu](dashboard-challenges.mjs) vyžadujú potvrdenú výhru. Rozhodujú ciele dostupné v okamihu skutočného zásahu. Po porážke bossa oba kryštály automaticky zmiznú. Takéto vyčistenie boja sa za rozbitie neráta.

| Výzva | Podmienka počas boja | Voľba pre prvý tímový štít |
|---|---|---|
| Falošný poplach | V ťahu Filtra ohrozených znič jeho kryštál medzi avízom a útokom. Musí byť na začiatku ťahu aktívny. | Všetky 3 body príjemcovi s najvyšším HP, `highest` |
| Nulové riziko | Nechaj DAX aktívny pri Miere rizika a úplne pokry všetky tri zosilnené zásahy. Oslabenie je dovolené. | Rozdeľ 3 body medzi príjemcov, `split` |
| Odpojený zdroj | Oba kryštály vyraď včas, aby B4 potvrdil prerušenie Obnovy dát v prvej fáze. | Všetky 3 body príjemcovi s najnižším HP, `lowest` |

Prerušený vzťah v druhej fáze nie je Obnova dát. Smrteľné horenie pred útokom nevytvorí blok ani prerušenie. Ozvena a odraz môžu ukončiť boj po vykonaných blokoch. Ak boss zomrie pred vyhodnotením obnovy, prerušenie sa nepripíše. Pri prehre a remíze sa priebežné úspechy nezapíšu.

### Prvý priechod a rozhranie pre B7

Aegis, Chronos a Ember použili základné karty I a ulti Aegis bez fragmentov. Chronos hneď rozbil filter Absolútnou hodnotou za 8. V druhom ťahu DAX ešte fungoval. Chybná formula znížila silu z 10 na 7, ulti Aegis pokryla všetky tri zásahy a Tepelná poistka s odrazom pridali 20 poškodenia po blokoch. V treťom ťahu Chronos rozbil DAX a prerušil obnovu. HP bossa po jednotlivých krokoch boli 138, 117, 100, 78, 56, 34, 12 a 0.

Pre `bossId: 'dashboard'` zachovať stav kryštálov a štítu z B4. Pri útoku na kryštál zúčtovať cenu v B3 a poškodenie cez `dashboard.applyHit` presne raz. Nadbytočné poškodenie neprechádza na bossa. Pred bojom možno nastaviť `setup.dashboardRule` podľa prevzatej odmeny. Zvolený režim platí iba s vybaveným fragmentom Dashboardu. Všetky voľby ovplyvňujú prvý bonus. Po jeho spotrebovaní sa už neuplatnia.

Bez voľby ostáva pôvodné poradie. Pri zhode HP rozhodne poradie tímu. Rozdelenie dá trom príjemcom po bode, dvom 2 a 1. Pri jedinom príjemcovi dostane všetky 3 body on. Udalosť pri rozdelení obsahuje zoznam `shares`. Pri obnove nemožno zmeniť zvolenú voľbu.

Príklad rozdelenia bonusu pri Záložnej kópii v ďalšom boji.

```js
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra','keeper','inbox','dashboard']}
const challenges = {campaignId: 'A', completed: ['dashboard-risk'], claimed: ['dashboard-risk']}
const plan = {ledger, challenges, capacity: 1, battleId: 'next', bossId: 'query'}
const choice = {campaignId: 'A', selected: ['dashboard']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout, dashboardRule: 'split'}
const party = ['aegis','chronos','ember']
const ready = beginLoadoutBattle(setup, party, {boss: 156, maxBoss: 156, hand: ['g']})
const step = resolveLoadoutCard(setup, ready, 'g',
  party.map(target => ({type: 'shield', target, amount: 5})))
```

[Skúšky](dashboard-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 8/8 nových skúšok, 332/332 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2c · Inbox Overlord · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [08976b5a7778f52cc21ed02ee2b50261e2c42d1d](https://github.com/future255-top/office-nightmare/commit/08976b5a7778f52cc21ed02ee2b50261e2c42d1d). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2c-08976b5a). S GitHubom súhlasilo všetkých 34 miestnych súborov. Vstupných 316 testov prešlo.

### Tri rozhodnutia pri preposielaní záznamu

[Pravidlá](inbox-challenges.mjs) vyžadujú potvrdenú výhru. Spoločný postup zápisu ostáva rovnaký ako pri Hydre. V každej vlne rozhoduje počet správ skutočne odoslaných pri Duplicitných správach, aj keď medzičasom začne druhá fáza.

| Výzva | Podmienka počas boja | Voľba pri výmene |
|---|---|---|
| Čisté vlákno | Pri Odpovedať všetkým odhodiť po jednej vlastnej karte za každú správu spamu. | Lacnejšia karta, `cheaper` |
| Všetky prílohy | Pri inej odpovedi si ponechať všetky karty a zablokovať všetky zásahy so spamom. Aspoň dvaja adresáti a neprázdna ruka. | Drahšia karta, `dearer` |
| Incident uzavretý | Odhodiť kartu pôvodne označeného hrdinu a na ňom úplne pokryť zoslabené Hlásenie o incidente. Presmerovanie na kolegu nestačí. | Rovnaká cena, `equal` |

Prvý priechod so základnými kartami I bez vybavených fragmentov trval osem ťahov. V druhom tím odhodil Požičaný čas. V treťom Aegis odhodila Úder štítom a po oslabenej formule ju chránili Záložná kópia a Validácia dát. V piatom si tím ponechal všetky prílohy. Chybná formula znížila silu z 10 na 7 a ulti Aegis poskytla každému 8 bodov štítu. Tepelná poistka a odraz pridali spolu 20 poškodenia po blokoch. HP bossa po jednotlivých krokoch boli 122, 107, 107, 82, 59, 41, 19 a 0.

### Rozhranie pre B7

Pri `bossId: 'inbox'` zachovať pre B4 pôvodné rozdanie vrátane vlastníkov a zoznam odhodených kariet. Do hrateľnej ruky zaradiť iba ponechané karty. Smrteľné horenie pred odpoveďou zruší jej vyhodnotenie. Bloky pred smrteľnou ozvenou alebo odrazom platia. Remíza a prehra nedajú splnenia.

Po samostatnom prevzatí odmeny možno s vybaveným Inboxom v prvom ťahu požiadať o prvú kartu v balíku s vybraným vzťahom k základnej cene vymieňanej karty. Zľava cenu pre filter nemení. Pri vynechaní filtra ostáva výmena za vrchnú kartu. Náhľad neukáže obsah balíka. Pri `no-match` ostáva voľba k dispozícii. Preskočené karty si držia poradie, odoslaná karta ide naspodok. Počet výmen je stále jedna.

Príklad obnovenej kampane po prevzatí Čistého vlákna.

```js
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, exchangeLoadoutCard} from './effects.mjs'
const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox']}
const challenges = {campaignId: 'A', completed: ['inbox-clean'], claimed: ['inbox-clean']}
const plan = {ledger, challenges, capacity: 1, battleId: 'next', bossId: 'dashboard'}
const choice = {campaignId: 'A', selected: ['inbox']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, loadout}
const ready = beginLoadoutBattle(setup, ['aegis','chronos','ember'],
  {boss: 150, maxBoss: 150, hand: ['u','d'], pile: ['g','a','w']})
const swap = exchangeLoadoutCard(setup, ready,
  {campaignId: 'A', battleId: 'next', key: 'u', route: 'cheaper', confirmed: true})
```

[Skúšky](inbox-challenges.test.mjs) overili aj odmietnutie cudzích a rozporných záznamov. Prešlo 8/8 nových skúšok, 324/324 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Hodnoty odmien sú pracovné. Pevné rozdania dokladajú splniteľnosť, frekvenciu úspechu musí zmerať B7.

## B6.2b · Deadline Keeper · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [208693d3be2e938b7ce13520654031745554e7a8](https://github.com/future255-top/office-nightmare/commit/208693d3be2e938b7ce13520654031745554e7a8). Pred zmenami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2b-208693d3). Všetkých 32 miestnych súborov súhlasilo s GitHubom. Vstupných 299 testov prešlo.

### Výzvy a odmeny

[Výzvy Keepera](keeper-challenges.mjs) sa zapíšu iba pri potvrdenej výhre. Prevzatím každej odmeny sa v simulátore odomkne ďalšia možnosť načasovania Keeperovho fragmentu.

| Výzva | Podmienka | Voliteľný ťah pre bod energie |
|---|---|---:|
| Pred termínom | Poraz Keepera najneskôr v siedmom ťahu. Počíta sa aj posledná karta bez odpovede bossa. | 7 |
| Bez nadčasov | Vyhraj bez jediného vykonaného plošného Nadčasu. | 2 |
| Zodpovedná osoba | Pri aspoň jednej Časovej pečiatke úplne pokry štítom zosilnený zásah označeného hrdinu a vyhraj. | 3 |

Pri Nadčase rozhoduje príznak `strike.spread` z vykonaného útoku. Ak tím minul všetku energiu, plošný Nadčas sa počíta aj pri jedinom preživšom alebo úplnom zablokovaní. Smrteľné horenie pred útokom ho zruší. Pri výhre ešte pred prvým Nadčasom platí podmienka tiež.

Časová pečiatka sa vo v21 volá Posledný podpis. Držiteľom je posledný aktívny hrdina vrátane používateľa ulti. Ak nikto nekonal, rozhoduje cieľ z B4. Základ aj dodatočných 8 bodov tvoria jediný zásah. Štít najprv pokrýva základ, preto treba bez oslabenia pokryť 16 bodov v prvej fáze alebo 19 v druhej. Pokles HP bossa na 68 počas ťahu mení fázu až pri ďalšom avíze. Rozhoduje skutočný zásah po oslabení. Blok ostatných hrdinov podmienku nenahradí. Smrteľná ozvena alebo odraz po bloku zachovajú jeho výsledok.

### Overený prvý priechod

Pri [pevných rozdaniach](keeper-challenges.test.mjs) vyhrali Aegis, Chronos a Ember bez fragmentov a vylepšení. V druhom a piatom ťahu im po útokoch zostal bod energie. V treťom ťahu dala Aegis Validáciu dát sebe a po Ember zahrala ulti ako posledná. Získala tak Časovú pečiatku aj 16 bodov štítu.

| Ťah | Zahrané schopnosti | HP Keepera po kroku |
|---|---|---:|
| 1 | Absolútna hodnota, Súčet hodnôt, Úder štítom | 114 |
| 2 | Absolútna hodnota, Súčet hodnôt | 96 |
| 3 | Validácia dát, Tepelná poistka, ulti Aegis. Tri úplné bloky pridali 12 poškodenia a odraz ďalších 8. | 73 |
| 4 | Rovnaké tri útoky ako v prvom ťahu, tentoraz s bonusom za štít | 48 |
| 5 | Absolútna hodnota, Súčet hodnôt | 30 |
| 6 | Rovnaké tri útoky ako v prvom ťahu | 8 |
| 7 | Absolútna hodnota pred odpoveďou Keepera | 0 |

### Rozhranie pre B7

Použiť rovnakú postupnosť ako pri Hydre s `bossId: 'keeper'`. Do [evidencie](challenges.mjs) vstupuje za každý ťah práve jedna dokončená odpoveď alebo posledná smrteľná akcia hrdinu. Náhľad, rozpracovaný boj, prehra a remíza nič nepridelia. Pri návrate cez `encounter` sa doplnia iba chýbajúce výzvy. Prevzatie zostáva samostatné a jednorazové v kampani.

Pri vybavenom Keeperovi si hráč pred bojom vyberie jeden termín z `keeperTurns(ledger, challenges)`. Bez voľby dostane bod v prvom ťahu. Pri odklade začne s bežnou energiou a bod dostane na začiatku zvoleného ťahu po výpočte energie nového rozdania. Ak sa boj skončí skôr, odložený bod prepadne. Obnova kontroluje rovnakú voľbu a stav aktivácie. Odmeny sa nesčítavajú.

Príklad návratu po prevzatí Bez nadčasov z priečinka B6.

```js
import * as keeper from '../b4/keeper.mjs'
import {claimChallenge, keeperTurns} from './challenges.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'
const campaignId = 'A', battleId = 'return-keeper', id = 'keeper-overtime'
const ledger = {campaignId, owned: ['hydra', 'keeper']}
const saved = {campaignId, completed: [id], claimed: []}
const challenges = claimChallenge(ledger, saved, {campaignId, id, confirmed: true}).after
const options = keeperTurns(ledger, challenges)
const encounter = {campaignId, battleId, mode: 'challenge', bossId: 'keeper'}
const plan = {ledger, capacity: 1, encounter}
const choice = {campaignId, battleId, selected: ['keeper']}
const loadout = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle').after
const setup = {...plan, battleId, challenges, loadout, keeperTurn: 2}
const ready = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {boss: 136, maxBoss: 136})
const opening = {turn: 1, before: 136, life: ready.heroes.team.map(h => h.hp)}
const step = resolveLoadoutTurn(setup, ready, keeper, opening)
```

Pri samostatnom porovnaní v druhom ťahu stáli Súčet hodnôt a Záložná kópia spolu 4 energie. Pri bežných 4 bodoch zasiahol Nadčas všetkých troch za 5. Pri odloženom bode zostala 1 energia a Keeper zasiahol iba Chronosa za 9. Záložná kópia v prvom prípade pokryla celý plošný útok, v druhom Chronos stratil 4 HP. Vyhnutie sa plošnému Nadčasu tak môže stáť zdravie.

### Overenie a hranice

Prešlo 17/17 nových skúšok vrátane 54 kontrol štítu pri rôznych držiteľoch, fázach a oslabeniach, ôsmich množín prevzatých odmien, obnovy cez JSON a súbehu s Hydrou a Meetingom. Po doplnení chýbajúcich závislostí testu B4 z rovnakého SHA do dočasnej kópie prešlo 8/8 skúšok fázy a úplná regresia 316/316 B6, 305/305 B1 až B4 s profilmi v21 aj tri kontroly kampane. Otvorená zostáva početnosť úspechov pri náhodnom doberaní a využitie neskorého bonusu. Načasovanie je pracovný návrh mimo klienta a živého balansu.

## B6.2a · Excel Hydra · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [fdf38c3baf5e957371dd07e3469c2ae17b30d82d](https://github.com/future255-top/office-nightmare/commit/fdf38c3baf5e957371dd07e3469c2ae17b30d82d). Pred úpravami vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-2a-fdf38c3b). Všetkých 29 miestnych súborov súhlasilo s GitHubom. Vstupných 283 testov prešlo.

### Tri výzvy v jednom boji

Hydra pri Trojitom hodnotení útočí na celý tím. Hráč sa môže rozhodnúť, či energiu venuje spoločnej obrane, alebo si pripraví útok na prerušenie Ochrany dát. [Pravidlá výziev](hydra-challenges.mjs) používajú cyklus a výsledok zásahu. Vo v21 sa spoločný útok volá Trojitý výdych.

| Výzva | Podmienka v potvrdenej výhre | Kedy prevzatá odmena posilní prvý protiútok Hydry |
|---|---|---|
| Bez straty kolegu | Na konci boja sú všetci traja nažive. | Zásah smeroval na jediný cieľ a všetci traja žijú. |
| Chyba odstránená | B4 potvrdí aspoň jedno prerušenie Ochrany dát. | Bossovi po ozvene a odraze ostáva štít. |
| Dokonalá obrana | Pri jednom Trojitom hodnotení štít každého z troch hrdinov úplne pokryje kladný zásah. | Plošný útok zasiahne aspoň dvoch hrdinov a všetky zásahy sú úplne kryté. |

Pri Ochrane dát musí Hydra od avíza stratiť aspoň 18 HP a dožiť sa svojej akcie. Dávka ohňa môže hranicu doplniť. Ak ju zabije, ochrana sa nespustí. Rovnako sa pri smrti pred spoločným útokom nezapočítajú bloky. Keď ju dorazí ozvena, odraz alebo protiútok fragmentu až po zásahu, vykonané bloky platia. Po prvej neúspešnej obrane možno uspieť v ďalšom cykle. Pád spojenca po splnení druhej alebo tretej podmienky ich pri výhre neruší.

V [skúške prvého priechodu](hydra-challenges.test.mjs) majú Aegis, Chronos a Ember základné karty I, 4 energie, nulové počiatočné nabitie a žiadne fragmenty. Rozdania sú pevné.

| Ťah | Rozhodnutie | HP Hydry po kroku |
|---|---|---:|
| 1 | Absolútna hodnota, Súčet hodnôt, Úder štítom | 58 |
| 2 | Chybná formula zníži tri zásahy z 8 na 5. Záložná kópia pokryje všetky tri. Tepelná poistka pridá 3 priamo a 12 za bloky. | 43 |
| 3 | Absolútna hodnota a Súčet hodnôt zoberú presne 18 HP. Validácia dát minie poslednú energiu. Ochrana dát je prerušená. | 25 |
| 4 | Rovnaké tri útoky ako v prvom ťahu | 3 |
| 5 | Absolútna hodnota ukončí boj pred odpoveďou Hydry. Všetci traja prežijú. | 0 |

Tento príklad dokladá splniteľnosť pri jednom rozdaní. Frekvenciu pri náhodnom doberaní a primeranosť bonusu treba ešte zmerať.

### Zápis pre B7

1. Na začiatku kampane vytvoriť samostatnú evidenciu cez `createChallenges(ledger)`. Pri obnove použiť `restoreChallenges(ledger, saved)`. Neplatné dáta neprepisovať prázdnymi. B7 pridelí každému pokusu jedinečné `battleId`.
2. Pripraviť [zostavu](slots.mjs) vrátane prázdnej a do `setup` pridať `bossId: 'hydra'`, `battleId` a stav `challenges` pred bojom. Pri návrate dodať aj `encounter` s režimom `challenge`, rovnakou kampaňou, bossom a pokusom. Návrat vyžaduje už získaný fragment.
3. Do `steps` ukladať po poradí jednu dokončenú odpoveď z [rozhrania pre 1 až 3 sloty](effects.mjs) za ťah. Pri usmrtení bossa priamo kartou či ulti pridať ako posledný krok výsledok tejto akcie bez odpovede bossa. Vynechať náhľady aj ostatné medzikroky. Pri obnove pokračovať s rovnakou históriou. Zdrojom je dôveryhodný simulátor B7.
4. [settleChallenges(setup, saved, steps, confirmed)](challenges.mjs) spracuje aj prvý fragment cez B6.1a. Volajúci ho už neprideľuje samostatne. Uložiť spoločne výsledné `ledger` a `challenges`. Výstup `completed` uvádza len nové splnenia. Pri náhľade, nedokončenom boji, prehre a remíze sa nič nepripíše. Návrat môže doplniť chýbajúce úlohy. B6 nemení XP, zdravie, kľúče, body ani rozpracovaný pokus. Odchod a návrat k pokusu ostávajú v B5.
5. Hráč prevzatie každej odmeny potvrdí osobitne. Pred ďalšou požiadavkou uložiť `after`. V nasledujúcom súboji odovzdať aktuálne `setup.challenges`. Uložený boj sa obnovuje s pôvodnými odmenami. Staršie rozhranie jedného fragmentu ostáva referenciou so základnou silou.

Príklad obnovy po uvedenom víťazstve a opakovaného potvrdenia tej istej odmeny z priečinka B6.

```js
import {restoreChallenges, claimChallenge} from './challenges.mjs'
const ledger = {campaignId: 'A', owned: ['hydra']}
const saved = {campaignId: 'A', completed: ['hydra-team', 'hydra-error', 'hydra-defense'], claimed: []}
const request = {campaignId: 'A', id: 'hydra-defense', confirmed: true}
const first = claimChallenge(ledger, restoreChallenges(ledger, saved), request)
const resumed = restoreChallenges(ledger, JSON.parse(JSON.stringify(first.after)))
const repeat = claimChallenge(ledger, resumed, request)
```

### Sila odmien a overenie

Prevzatie neodomkne slot pred Keeperom. Pri vybavenej Hydre a prvom úplnom bloku v pokračujúcom boji stačí jedna z prevzatých podmienok na zvýšenie sily z 3 na 4. Bonusy sa nesčítavajú. Ak prvý blok nespĺňa žiadnu podmienku, odohrá sa bežný protiútok za 3 a ďalší už nepríde. Zvyšný štít bossa pohltí aj posilnený zásah. Ide o pracovné hodnoty iba v simulátore.

Prešlo 16/16 nových testov vrátane 120 kombinácií ôsmich množín odmien, piatich hodnôt štítu a troch spôsobov obrany. Kontroly pokryli aj prevzatie v šiestich poradiach, návrat po dve chýbajúce výzvy, obnovenie z JSON, odmietnutie cudzích a rozporných záznamov, hranicu 17/18/19 HP, odraz, ozvenu a smrteľný protiútok. Prešlo 299/299 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Spojenie s B5 a pravdepodobnosti úspechu v celej kampani zostávajú otvorené.

## B6.1v · Audit súbehu a porovnanie slotov · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [0cd60cf2223584747a28fd8fced1e0c61f5c074c](https://github.com/future255-top/office-nightmare/commit/0cd60cf2223584747a28fd8fced1e0c61f5c074c). Pred zmenami vznikla [overená záloha toho istého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1v-0cd60cf2). Všetkých 27 miestnych súborov súhlasilo s GitHubom. Vstupných 276 testov B6 prešlo.

### Odporúčanie pre ďalšie meranie

Po Keeperovi ponechať jeden slot. Druhý skúsiť po Dashboarde, keď má hráč štyri fragmenty a pred Query už musí voliť medzi šiestimi dvojicami. Tretí zatiaľ skúšať samostatne pri návratoch po finále. Pri obrane tam poklesla priemerná strata tímu z 3,96 na 2,08 HP za prvé dva ťahy. Prínos sa ukázal s oboma tímami a môže príliš uľahčiť výzvy. Žiadny slot neviazať na opakované získavanie odmien.

Presný okamih odomknutia treba porovnať v celých bojoch. Nasledujúce meranie skúša jednotlivé kapacity od prvého dostupného výberu. Nezavádza postupné odomykanie do hry.

### Rovnaké vstupy pre každú kapacitu

[Meranie](slot-audit.mjs) sa dá spustiť z koreňa repozitára príkazom `node docs/simulations/b6/slot-audit.mjs`. Jedna skupina znamená jedného bossa, jednu trojicu a jeden stupeň Validácie dát. Každú prípustnú výbavu v skupine skúša šesťkrát so všetkými poradiami troch vrchných kariet. Štvrtá karta je pevná. Výber vychádza zo súčtu za všetkých šesť poradí. Hráč si nemôže vybrať inú výbavu pre každé skryté poradie.

- Pri postupe sú dostupné len fragmenty predchádzajúcich bossov. Od Inboxu po Corporate vzniklo 32 skupín a 9 168 skúšok. Pri návratoch po finále má hráč všetkých desať fragmentov vrátane Corporate. Desať bossov dalo 40 skupín a 42 240 skúšok. Hydra a Keeper používajú rozhranie v21.
- Aegis a Chronos bojujú s Ember alebo Oracle. Všetci začínajú s plným HP, tím má 4 energie, nulové nabitie a 5 kariet na ruke. Karty sú na stupni I, iba Validácia dát sa skúša aj na II. Druhé rozdanie je pevný vstup pre každú trojicu pred prenosom cez Meeting.
- Prvý ťah otvára Záložná kópia alebo Súhvezdie. Druhý využíva ulti Aegis. Ak Meeting prenesie Tepelnú poistku, Ember jej dá prednosť pred Chybnou formulou. Oracle môže preniesť Záložnú kópiu, ak tomu nebráni Povinná účasť. Corporate prenáša len prebytok štítu podľa avizovaného útoku. Útoky smerujú na bossa, odraz v hádanke je rozpoznaný správne.
- Limit zahŕňa aj menšie zostavy a prázdnu výbavu. Rovnakú výbavu simulujeme iba raz na vstup. Pri obrane má prednosť najnižšia strata HP tímu, potom najvyššie poškodenie bossa. Pri útoku platí opačné poradie. Zhodu rozhodne menej obsadených slotov, potom poradie bossov. Obe priority vyberajú medzi rovnakými odohranými možnosťami.

### Priemery za prvé dva ťahy

Pri postupe má každý riadok 192 vstupov, pri návratoch 240. Každá dvojica stĺpcov patrí jednej priorite. Strata tímu aj poškodenie bossa sú v HP. Menšia strata a vyššie poškodenie sú priaznivé. Všetkých 1 528 spoločných kombinácií skupiny a výbavy sa v oboch režimoch zhodovalo v súčtoch za šesť poradí vrátane blokov a aktivácií.

| Režim | Limit | Obrana · strata | Obrana · poškodenie | Útok · strata | Útok · poškodenie |
|---|---:|---:|---:|---:|---:|
| Postup | 0 | 11,94 | 29,35 | 11,94 | 29,35 |
| Postup | 1 | 9,35 | 29,08 | 11,94 | 35,42 |
| Postup | 2 | 8,02 | 29,42 | 11,56 | 37,73 |
| Postup | 3 | 7,80 | 33,50 | 9,56 | 37,79 |
| Návraty | 0 | 11,16 | 29,53 | 11,16 | 29,53 |
| Návraty | 1 | 7,08 | 27,65 | 11,21 | 37,87 |
| Návraty | 2 | 3,96 | 26,95 | 10,83 | 40,47 |
| Návraty | 3 | 2,08 | 27,18 | 7,42 | 40,92 |

Pri postupe druhý slot znížil najmenšiu stratu v 22 z 32 skupín a zvýšil najvyšší útok v 26 z 32. Tretí vylepšil tieto ukazovatele v 7 a 2 skupinách. Pri návratoch to bolo pri treťom slote 35 a 8 zo 40. Ani pri troch slotoch sa pri návratoch v žiadnej skupine nepodarilo jednou výbavou dosiahnuť súčasne obe optimá. Pri postupe sa to podarilo v 6 skupinách.

### Príklad pre B7

Proti Grand Auditorovi s Ember na stupni I pribudol k Inboxu a Dashboardu Meeting. V šiestich poradiach ostala celková strata tímu na 32 HP. Vďaka prenesenej Tepelnej poistke stúplo poškodenie zo 168 na 264 HP, teda o 16 HP na jeden vstup. Takýto prínos tretieho slotu by samotné porovnanie straty tímu nezachytilo.

```js
import {measureSlots, summarizeSlots} from './slot-audit.mjs'
const story = measureSlots(false)
const report = summarizeSlots(story)
const example = story.rows.find(r => r.id === 'auditor' && r.ally === 'ember' && r.tier === 'I')
const [pair, trio] = example.defense.slice(2)
const extraDamage = (trio.damage - pair.damage) / story.orders
```

`results` obsahuje všetky výbavy v skupine. `loss`, `damage` a `blocks` sú súčty straty tímu, čistého úbytku HP bossa a úplných blokov. V súhrne `primary` počíta skupiny s lepším hlavným ukazovateľom oproti predošlému limitu. `improved` zahŕňa aj zlepšenie druhého ukazovateľa pri zhode prvého. `both` počíta súčasné optimá. `usage` porovnáva vybavenie a spustenie fragmentu naprieč všetkými skúšanými výbavami.

### Audit a hranice výsledku

[Sedem skúšok](slot-audit.test.mjs) zahŕňa aj samostatný boj proti SAS s vloženým štítom bossa za 4 body pre Query. Táto úprava platí iba v skúške poradia. Pri 176 výbavách vrátane prázdnej sa každý zvolený fragment aktivoval raz. Všetkých 933 možností poradia a kapacity (11, 101, 821) po obnove cez JSON súhlasilo s neprerušeným priebehom po každom kroku, po odhliadnutí od počtu voľných slotov. Skúška nezávisle počíta štíty, dobratia, presun pred úderom, skrátenie postihu, prenos karty a jeden úplný blok s protiútokom Hydry.

V meraní so štandardnými štítmi bossov sa Query pri postupe aktivoval v 0 z 2 760 vybavení, pri návratoch v 1 104 z 11 040. Účinok skrátenia makra SAS na ďalší útok presahuje dva ťahy. Pevná taktika, dve trojice a riadené rozdania nestačia na odhad úspešnosti kampane, dlhších bojov ani výziev. V B7 preveriť neskoršie fázy, zranené tímy, iné poradia a skutočný priebeh doberania.

Prešlo 7/7 cielených testov, 283/283 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. Bez zásahu do B4, klienta alebo živého balansu.

## B6.1u · Corporate Nightmare vo viacerých slotoch · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [40d1382f1a62b7a57d29552dcd2f77e7f3b53041](https://github.com/future255-top/office-nightmare/commit/40d1382f1a62b7a57d29552dcd2f77e7f3b53041). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1u-40d1382f). Všetkých 26 miestnych súborov súhlasilo s GitHubom. Vstupných 258 testov B6 prešlo.

### Kedy ponechať štíty na mieste

V oboch skúškach má tím v poradí Aegis, Chronos, Ember pripravenú ozvenu za 4 body na úplný blok a fragment Hydry. Oprava odhadu presunie 4 body štítu z Aegis na Chronosa. Rozhoduje sila zásahu.

| Útok a voľba | Štíty pred zásahom | Strata HP tímu | Úplné bloky | Ozvena | Protiútok Hydry | Zostávajúce HP bossa |
|---|---|---:|---:|---:|---:|---:|
| Chyba modelu za 10 bez presunu | 14, 6, 10 | 4 | 2 | 8 | 3 | 78 |
| Chyba modelu za 10 s presunom | 10, 10, 10 | 0 | 3 | 12 | 3 | 74 |
| Trojitý výdych v21 za 8 bez presunu | 8, 3, 4 | 9 | 1 | 4 | 3 | 73 |
| Trojitý výdych v21 za 8 s presunom | 4, 7, 4 | 9 | 0 | 0 | 0 | 80 |

Pri [Druhých dverách](../b4/corporate.mjs) hráč zvolil tímové krytie. Architekt mal pred zásahom 89 HP. Presun zachránil 4 HP Chronosa a vyššia ozvena ubrala bossovi ďalšie 4 HP. V druhej skúške mala Excel Hydra pred útokom 80 HP. Chronosovi po presune chýbal jeden bod do úplného bloku a Aegis o svoj úplný blok prišla. Tím stratil rovnako veľa HP, ale v tomto ťahu už nevrátil žiadne poškodenie.

### Jedno potvrdenie pre B7

[Výber slotov](slots.mjs) povolí Corporate pri návrate k už porazenému bossovi po získaní finálneho fragmentu. Každý nový pokus potrebuje nové `battleId`. Presun zaberá jeden slot a ostáva dobrovoľný. Pracovné pravidlá povoľujú presun 1 až 4 bodov raz za súboj.

| Voľba | Jediné volanie na konci ťahu |
|---|---|
| Bez presunu a prenosu | `resolveLoadoutTurn` |
| Iba prenos karty | `resolveLoadoutMeetingTurn` |
| Iba presun štítu | `resolveLoadoutCorrectionTurn` bez poľa `key` |
| Obe voľby | `resolveLoadoutCorrectionTurn` s kľúčom nezahranej karty v poli `key` |

V nasledujúcej skúške bola posledným aktérom Ember. Architekt si ju zapamätá aj po presune štítu. Ember zablokuje celých 18 bodov, Hydra vráti 3 body a Meeting prenesie Validáciu dát.

```js
import * as corporate from '../b4/corporate.mjs'
import {bossIds} from './fragments.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCorrectionTurn, restoreLoadoutBattle} from './effects.mjs'

const ledger = {campaignId: 'A', owned: [...bossIds]}
const attempt = {campaignId: 'A', battleId: 'return-10'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'corporate'}}
const choice = {...attempt, selected: ['meeting', 'corporate', 'hydra']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const deal = {hand: ['a', 'w', 'v'], pile: ['g', 'p', 'r']}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {boss: 192, maxBoss: 192, ...deal})
const opening = corporate.start(start.heroes.team.map(h => h.hp))
// Kontrolovaný stav tesne pred odpoveďou Architekta.
start.heroes.team[0].shield = 5
start.heroes.team[2].shield = 14
const request = {...attempt, turn: 1, from: 'aegis', to: 'ember', amount: 4, key: 'v', confirmed: false}
const preview = resolveLoadoutCorrectionTurn(setup, start, corporate, opening, request)
const result = resolveLoadoutCorrectionTurn(setup, start, corporate, opening,
  {...request, confirmed: true}, {lastActor: 2}, deal)
const saved = result.step && restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(result.step)))
```

Pri `step: null` zachovaj pôvodný stav. Náhľad ukáže iba nové štíty. Neplatný presun alebo karta zastaví obe voľby. Pri potvrdení sa znova overí kampaň, pokus, ťah, dostupný štít, živí hrdinovia a prípadná karta. Presun je účinný pred jedinou odpoveďou B4. Nezmení aktéra, nepridá akciu pre Auditora ani neaktivuje Dashboard. Až nový štít na začiatku ďalšieho ťahu môže získať jeho bonus.

Pri `reason: 'corrected'` ulož celý krok vrátane výsledku aj po skončení boja. Pole `carry` má hodnotu `null` bez výberu karty, inak `carried`, `owner-fell` alebo `finished`. V posledných dvoch prípadoch sa použil presun, Meeting ostal nevyužitý. B7 dodá bežné rozdanie pre preživších. Pri Druhých dverách zostáva povinná voľba krytia podľa B4.

### Skúšky B6.1u

| Skúška | Overený výsledok |
|---|---|
| [Výber a obnova](corporate-loadout.test.mjs) | Pri vlastníctve všetkých fragmentov a kapacite 1, 2 a 3 bolo pri návrate dostupných 11, 56 a 176 zostáv vrátane prázdnej. S Corporate ich bolo 1, 10 a 46. Mimo návratu ich bolo spolu 10, 46 a 130 bez Corporate. |
| Presuny | 46 zostáv × 10 bossov × 6 smerov × 4 množstvá = 11 040 zhôd s ťahom, v ktorom už boli štíty prerozdelené. Z toho 2 160 spoločných volieb s Meetingom a 240 priamych porovnaní s B3 a B4 pri samostatnom Corporate. |
| Súbeh a hranice | Overené štíty Dashboardu a Auditora, postih SAS, ukončenie cez Query, Hydru aj horenie, výmena cez Inbox a dobratie s Oracle. Pri návrate ku Keeperovi vo v21 sa po výhre, prehre ani remíze nezmenila evidencia fragmentov. |
| Testy | 154/154 cielených vrátane 18 nových, 276/276 B6 a 305/305 B1 až B4 s profilmi v21 bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

Výsledky platia pre simulátor. O počte slotov ani konečnom limite presunu dosiaľ nerozhodujú. Evidencia splnenia výziev a ich odmien patrí do B6.2.

## B6.1t · Hallucination Engine vo viacerých slotoch · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [c2edbd9b199063761b349611ae4727d8d94a12f0](https://github.com/future255-top/office-nightmare/commit/c2edbd9b199063761b349611ae4727d8d94a12f0). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1t-c2edbd9b). Všetkých 25 miestnych súborov súhlasilo s GitHubom. Vstupných 240 testov B6 prešlo.

### Kedy sa oplatí počkať

V skúške so štyrmi kartami na začiatku pridala Druhá budúcnosť od Oracle dve karty. Hráč má na ruke šesť kariet a v balíku zostali tri. Rozhoduje načasovanie.

| Rozhodnutie | Karty získané z fragmentu | Ďalšie použitie |
|---|---|---|
| Potvrdiť pri šiestich kartách | Úder štítom | Spotrebované aj pri čiastočnom úspechu |
| Najprv zahrať Absolútnu hodnotu a potom potvrdiť | Úder štítom a Zlé znamenie | Spotrebované po dobratí oboch |

Ak sa pri pôvodnom dobratí zmestila iba jedna karta, ani uvoľnenie dvoch miest nezvýši opakovanie nad jednu. Pri úplne plnej ruke alebo prázdnom balíku sa fragment nespotrebuje.

### Výmena medzi náhľadom a potvrdením v B7

V tomto príklade má tím na začiatku tri karty. Oracle doberie Záložnú kópiu a Požičaný čas. Predtucha spolu s Dashboardom dá Oracle štít 5. Náhľad oznámi dve voľné miesta. Inbox následne vymení Validáciu dát za Súčet hodnôt. [Potvrdenie](effects.mjs) preto vezme ďalšie dve karty v novom poradí. Štít zostane 5 a zľavu si ponechá iba Záložná kópia.

```js
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutUltimate, exchangeLoadoutCard,
  repeatLoadoutDraw, restoreLoadoutBattle} from './effects.mjs'

const ledger = {campaignId: 'A', owned: [
  'hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor', 'hallucination'
]}
const attempt = {campaignId: 'A', battleId: 'return-9'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'hydra'}}
const choice = {...attempt, selected: ['hallucination', 'inbox', 'dashboard']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const start = beginLoadoutBattle(setup, ['oracle', 'aegis', 'chronos'], {
  charge: 6, hand: ['Oracle-0', 'a', 'v'], pile: ['g', 'r', 'u', 'd', 'Oracle-1', 'Oracle-2']
})
const first = resolveLoadoutUltimate(setup, start, 'oracle')
const {turn, sequence} = first.state.fragments.find(f => f.id === 'hallucination').lastDraw
const request = {...attempt, turn, sequence, confirmed: false}
const preview = repeatLoadoutDraw(setup, first, request)
const swap = exchangeLoadoutCard(setup, first, {...attempt, key: 'v', confirmed: true})
const saved = restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(swap.step)))
const result = repeatLoadoutDraw(setup, saved, {...request, confirmed: true})
```

Pri `step: null` zachovaj pôvodný stav. Pri úspechu ulož celý krok vrátane ruky, balíka a `triggeredAt`. V príklade sa pridajú `d` a `Oracle-1`. Auditorovi nepribudne akcia. Ak je vybavený Meeting, možno vybrať aj práve dobratú kartu.

Záznam `lastDraw` obsahuje ťah, poradové číslo úspešnej akcie s dobratím a veľkosť jej poslednej neprázdnej dávky. Nové úspešné dobratie zneplatní staré potvrdenie. Pri výmene cez Inbox sa zmení poradie balíka, poradové číslo ostáva rovnaké. Záznam zanikne pri použití, skončení ťahu aj skončení boja.

B7 naďalej zabezpečuje poradie po výbere a vrátení kariet, miešanie a obmedzenie pôvodného dobratia pri spame. Pri opakovaní s odhodením pošli vo štvrtom argumente `{discard}` zhodné s voľbou pre B4. [Inbox](../b4/inbox.mjs) ho overí voči pôvodnej `opening.openingHand`. Bez odhodenia sa rezervujú všetky miesta spamu.

### Skúšky B6.1t

| Skúška | Overený výsledok |
|---|---|
| [Výber a obnova](hallucination-loadout.test.mjs) | Pri kapacite 1, 2 a 3 bolo dostupných 10, 46 a 130 zostáv vrátane prázdnej. S fragmentom Hallucination Engine ich bolo 1, 9 a 37. Samostatný fragment sa zhodoval s B6.1j. |
| Dobratia cez karty | 37 zostáv × 42 kombinácií veľkosti ruky a balíka × 9 požadovaných počtov = 13 986 prípadov. Z 2 849 úspešných opakovaní bolo 1 147 čiastočných. |
| Ulti Oracle | 37 zostáv × 52 kombinácií ruky a balíka = 1 924 prípadov. Z 925 úspešných opakovaní bolo 259 čiastočných. |
| Hranice súboja | Overené vyradenie tímu, remíza, smrteľný bonus Query a protiútok Hydry. Skúška so starým záznamom pri rovnakom počte zahraných kariet najskôr odhalila chybu. Po pridaní čísla ťahu obnova takýto stav odmietla. |
| Testy | 125/125 cielených vrátane 18 nových, 258/258 B6 a 305/305 B1 až B4 s profilmi v21 bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

Počty úspechov opisujú kontrolované vstupy vrátane prázdneho balíka a nulového dobratia. Využiteľnosť fragmentu počas kampane a optimálny počet slotov ostávajú otvorené.

## B6.1s · Grand Auditor vo viacerých slotoch · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [cbc1171de1feeeea782687bc1ae4064fc9e9ef99](https://github.com/future255-top/office-nightmare/commit/cbc1171de1feeeea782687bc1ae4064fc9e9ef99). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1s-cbc1171d). Všetkých 24 miestnych súborov súhlasilo s GitHubom. Vstupných 224 testov B6 prešlo.

### Kedy rozhodnú dva body štítu

[Grand Auditor](../b4/auditor.mjs) má na začiatku druhého ťahu 84 HP. Chronos zahrá Absolútnu hodnotu za 8, Ember Tepelnú poistku za 3 a Aegis použije ulti. Bossovi zostane 73 HP. Tím preukázal tri rôzne schopnosti, takže Nedostatok dôkazov neodoberie štíty. Každý hrdina čelí zásahu za 10.

| Fragmenty | Štíty Aegis, Chronos, Ember | Strata HP tímu | Úplné bloky | Ozvena poistky | Zostávajúce HP bossa |
|---|---|---:|---:|---:|---:|
| Hydra | 8, 8, 8 | 6 | 0 | 0 | 65 |
| Hydra a Dashboard | 11, 8, 8 | 4 | 1 | 4 | 58 |
| Hydra a Auditor | 10, 10, 10 | 0 | 3 | 12 | 50 |
| Hydra, Auditor a Dashboard | 13, 10, 10 | 0 | 3 | 12 | 50 |

Odraz ulti bol vždy 8. Pri aspoň jednom úplnom bloku Hydra vrátila ešte 3 body. S Auditorom preto ostalo 73 − 12 − 8 − 3 = 50 HP. Tretí slot posilnil štít Aegis nad silu zásahu. Počet blokov ani stratu HP už nezmenil. Pracovný bonus +2 aj počet slotov treba posúdiť na väčšej vzorke bojov.

### Rozhranie pre B7

Pri vybavenom Auditorovi ulož celý [stav zostavy](effects.mjs) vrátane jeho `actions`, `triggeredAt` a `ultimateAt`. Každá úspešná karta či ulti pridá jeden záznam v poradí zahrania. Výmena cez Inbox, prenos cez Meeting, pasívky ani jednotlivé zásahy ho nepridajú. Keď je bossom tiež Auditor, dostane rovnaký zoznam automaticky. Vlastný zoznam v `effects.actions` sa musí zhodovať v poradí, vlastníkoch aj kľúčoch. Bez fragmentu ho dodáva B7.

```js
import * as auditor from '../b4/auditor.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate,
  restoreLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor']}
const attempt = {campaignId: 'A', battleId: 'return-8'}
const plan = {ledger, capacity: 2, encounter: {...attempt, mode: 'challenge', bossId: 'auditor'}}
const choice = {...attempt, selected: ['auditor', 'hydra']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {boss: 84, maxBoss: 168, charge: 6})
const opening = {...auditor.start(start.heroes.team.map(h => h.hp)), boss: 84, before: 84}
const second = resolveLoadoutTurn(setup, start, auditor, opening, {}, {hand: ['a', 'p']})
const first = resolveLoadoutCard(setup, second, 'a', [{type: 'hit', amount: 8}])
const fuse = resolveLoadoutCard(setup, first, 'p', [{type: 'hit', amount: 3}])
const saved = restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(fuse)))
const guard = resolveLoadoutUltimate(setup, saved, 'aegis')
const step = resolveLoadoutTurn(setup, guard, auditor, guard.opening, {perBlock: 4})
```

Pri prvej ochrane má Dashboard prednosť na štíte zo samotnej akcie vrátane pasívok. Ak prvý štít vytvorí až Auditor, Dashboard pridá 3 body prvému živému v poradí tímu. Ak priamy zásah alebo bonus Query ukončí boj, Auditor zaznamená schopnosť bez pridelenia štítov.

Pri ďalšom ťahu sa vyčistí iba zoznam akcií fragmentu. B4 si ponechá posledné dva kľúče podľa pravidiel bossa. Pri poslednom zásahu zostane zoznam zachovaný aj pre hrdinu, ktorý pri ňom padol. Na obnovu tohto prípadu treba uchovať aj `result.loss`.

### Skúšky B6.1s

| Skúška | Overený výsledok |
|---|---|
| [Výber a obnova](auditor-loadout.test.mjs) | Pri kapacite 1, 2 a 3 bolo dostupných 9, 37 a 93 zostáv vrátane prázdnej. S Auditorom ich bolo 1, 8 a 29. Samostatný Auditor sa zhodoval s B6.1i. |
| Nezávislý výpočet pri Nedostatku dôkazov | 93 zostáv × 6 poradí trojice × 2 fázy pri 85 a 84 HP × 2 možnosti rôznorodosti kariet × 3 pozície ulti = 6 696 zhôd. Primárne účinky kariet boli vypnuté, aby sa oddelil vplyv opakovania, štítov a protiútokov. |
| Ďalšie súbehy | Pri SAS štít 11 prepustil 2 body a SAS skrátil postih. Štít 13 po tretej schopnosti útok zastavil a SAS ostal pripravený. Pri Volt a Oracle nepribudla akcia za pasívku ani ďalší úder. |
| Testy | 108/108 cielených vrátane 16 nových, 240/240 B6 a 305/305 B1 až B4 s profilmi v21 bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

## B6.1r · Meeting vo viacerých slotoch · 31. 12. 2026

Vetva `b6-fragments` začínala na [fd08b1d541779e3769ab8cea02598b99e0f1b94a](https://github.com/future255-top/office-nightmare/commit/fd08b1d541779e3769ab8cea02598b99e0f1b94a). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1r-fd08b1d5). Všetkých 23 miestnych súborov súhlasilo s GitHubom. Vstupných 210 testov B6 prešlo.

### Ako prenos zmení rozhodnutie hráča

Pri návrate ku [Query Architectovi](../b4/query.mjs) hrozí po druhom útoku DELETE. V overenom rozdaní by z ruky `v d w a p` odstránil kartu `p`. Ak hráč ešte pred útokom zvolí prenos nezahranej karty `p`, dostane poradie `p v d w a`. DELETE odstráni `a`. Hráč si tak môže ochrániť jednu kartu, stále však o jednu príde. Prínos tejto voľby pre obťažnosť treba zmerať.

### Výmena a prenos v B7

Bez výberu ukonči ťah cez `resolveLoadoutTurn`. Pri výbere volaj iba [resolveLoadoutMeetingTurn](effects.mjs). Náhľad s `confirmed: false` nečíta nové rozdanie ani nespustí útok. Pri potvrdení musí sedieť kampaň, pokus, ťah aj karta v aktuálnej ruke. Po výmene cez Inbox možno preniesť práve získanú kartu.

```js
import * as hydra from '../b4/v21/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, exchangeLoadoutCard, resolveLoadoutMeetingTurn, restoreLoadoutBattle} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting']}
const attempt = {campaignId: 'A', battleId: 'return-6'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'hydra'}}
const choice = {...attempt, selected: ['meeting', 'inbox', 'keeper']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {
  hand: ['a', 'w', 'h', 'v', 'p'], pile: ['g', 'd', 'r', 'u']
})
const opening = {turn: 1, before: start.heroes.boss, life: start.heroes.team.map(h => h.hp)}
const swap = exchangeLoadoutCard(setup, start, {...attempt, key: 'w', confirmed: true})
const request = {...attempt, turn: 1, key: 'g', confirmed: true}
const next = {hand: ['v', 'd', 'w', 'a', 'p'], pile: ['r', 'h', 'g', 'u']}
const {reason, step} = resolveLoadoutMeetingTurn(setup, swap.step, hydra, opening, request, {}, next)
const saved = step && restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(step)))
```

Pri `carried` je nová ruka `g v d w a` a balík `p r h u`. B7 dodá bežné rozdanie pre preživších. Prenášanú kartu môže ponechať v ruke či balíku alebo ju držať bokom. Pri plnej ruke ide vytlačená karta navrch balíka. Zľava Oracle z pôvodného ťahu zanikne.

Ak je `step` prázdny (`null`), boj sa neposunul. Každý vrátený krok ulož aj pri `owner-fell` alebo `finished`. Vtedy už útok prebehol a Meeting zostal nepoužitý. Pri obnove vychádzaj z uloženého poradia a `state.fragments`, výmenu ani prenos neopakuj.

### Skúšky B6.1r

| Skúška | Overený výsledok |
|---|---|
| [Výber a obnova](meeting-loadout.test.mjs) | Pri kapacite 1, 2 a 3 bolo dostupných 8, 29 a 64 zostáv vrátane prázdnej. Meeting obsahovala 1, 7 a 22 z nich. Samostatný Meeting zodpovedal B6.1h pri prenose, smrti vlastníka aj ukončení boja. |
| Poradie kariet | 22 zostáv × 9 kariet × 10 polôh vrátane odloženia bokom × 6 veľkostí novej ruky = 11 880 prípadov bez duplicít či straty karty. |
| Jedna odpoveď bossa | Pri pripravenom štíte 13 na Aegis Hydra vrátila 3 body. Meeting preniesol kartu v ťahu 1 a Dashboard zvýšil nový štít na 4 v ťahu 2. Pri 3 HP bossa sa aktivovala iba Hydra. |
| Vyradenie vlastníka | Ak Ember pri plošnom zásahu SAS padla, jej kartu nebolo možné preniesť. Protiútok Hydry aj skrátenie postihu zostali platné. V samostatnej skúške po páde Aegis sa podaril prenos v ďalšom ťahu. |
| Testy | 79/79 cielených vrátane 14 nových, 224/224 B6 a 305/305 B1 až B4 s profilmi v21 bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

Pracovné pravidlo jedného úspešného prenosu za boj a konečný počet slotov ostávajú otvorené do meraní obťažnosti.

## B6.1q · SAS vo viacerých slotoch · 31. 12. 2026

Vetva `b6-fragments` začínala na [abf88e09223ed5cad20d7ba44a940eb72c012415](https://github.com/future255-top/office-nightmare/commit/abf88e09223ed5cad20d7ba44a940eb72c012415). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1q-abf88e09). Všetkých 22 miestnych súborov súhlasilo s GitHubom. Vstupných 197 testov B6 prešlo.

### Kedy sa oplatí úplný blok

Pri návrate k [SAS Necromancerovi](../b4/sas.mjs) zahrá Aegis na seba Validáciu dát II. V druhom ťahu tím nepridáva ďalšiu ochranu. Cena v tabuľke patrí bežnej karte Aegis so základnou cenou 1 na začiatku tretieho ťahu.

| Fragmenty | Prvý štít | Prvý skrátený postih | HP Aegis po dvoch útokoch | HP bossa | Cena karty |
|---|---:|---|---:|---:|---:|
| Hydra a SAS | 10 | Opakovaný výpočet | 36 | 160 | 2 |
| Hydra a Dashboard | 13 | Žiadny | 43 | 157 | 2 |
| Hydra, Dashboard a SAS | 13 | Chýbajúca hodnota | 43 | 157 | 1 |

Pri štíte 10 stratí Aegis najskôr 3 HP. SAS skráti Opakovaný výpočet z dvoch dávok na jednu. Druhý útok spôsobí 6 + 3 poškodenia a príplatok za kartu už ostane. Pri štíte 13 Aegis prvý útok úplne zablokuje. Hydra vráti 3 body a Aegis začne ďalší ťah so štítom 1. Druhý útok jej uberie 5 HP. Ak je SAS stále pripravený, zruší príplatok.

### Rozhranie pre B7

[Výber](slots.mjs) aj [boj](effects.mjs) zachovávajú rozhranie B6.1m. Pri návrate odovzdaj ID pokusu aj v potvrdení výberu. Pre obnovu ulož celý potvrdený výstup. Skrátený Opakovaný výpočet potrebuje pôvodného nositeľa v `opening.macro` aj čas použitia v `state.fragments`.

```js
import * as sas from '../b4/sas.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, restoreLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas']}
const attempt = {campaignId: 'A', battleId: 'return-5'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'sas'}}
const choice = {...attempt, selected: ['sas', 'hydra', 'dashboard']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {boss: 160, maxBoss: 160, hand: ['v']})
const opening = sas.start(start.heroes.team.map(h => h.hp))
const guard = resolveLoadoutCard(setup, start, 'v', [{type: 'shield', amount: 10, target: 'aegis'}])
const first = resolveLoadoutTurn(setup, guard, sas, opening)
const saved = restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(first)))
const second = resolveLoadoutTurn(setup, saved, sas, saved.opening)
const price = sas.cost(second.opening, {owner: 0, cost: 1})
```

Pri jednom volaní `resolveLoadoutTurn` vyhodnotí B4 útok iba raz. Nasleduje protiútok Hydry. Ak boj pokračuje, SAS skráti prvý nový postih pred obnovou energie v B3. Dashboard môže potom posilniť nový štít Aegis. V syntetickom druhom ťahu s existujúcim štítom 6 na Chronosovi nastali všetky tri aktivácie. Hydra a SAS zaznamenali ťah 2, Dashboard ťah 3. Pri smrteľnom protiútoku nevznikne ďalší ťah.

### Skúšky B6.1q

| Skúška | Overený výsledok |
|---|---|
| [SAS v zostavách](sas-loadout.test.mjs) a súvisiace testy B6 | 117/117 vrátane 13 nových testov. Pri kapacitách 1, 2 a 3 bolo dostupných 7, 22 a 42 zostáv vrátane prázdnej. Počty zostáv s fragmentom SAS boli postupne 1, 6 a 16. |
| Hranica bloku Chýbajúcej hodnoty | 42 zostáv × 2 fázy × 3 pozície nositeľa × 3 úrovne ochrany nositeľa × 4 štíty bossa = 3 024 porovnaní. Aspoň jeden ďalší hrdina vždy zablokoval celý zásah. |
| Ďalšie postihy | Pri 61 a 60 HP Dashboard Colossa sa overila strata energie a blok prvej kombinácie. Pri Hallucination Engine sa preverilo odpustenie príplatku, zmena fázy a ukončenie boja. |
| Povinné regresie | 210/210 B6 a 305/305 B1 až B4 s profilmi v21, bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

Zaradenie postihov zostáva podľa B6.1g pracovné. Z bossov 7 až 10 reaguje SAS zatiaľ iba na Cenu ilúzie. Prínos pre zvyšok kampane treba zmerať pred rozhodnutím o balanse.

## B6.1p · Query vo viacerých slotoch · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [4220e2842549584124efa2ca445f7a7673c19abf](https://github.com/future255-top/office-nightmare/commit/4220e2842549584124efa2ca445f7a7673c19abf). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1p-4220e284). Všetkých 21 miestnych súborov súhlasilo s GitHubom. Vstupných 182 testov B6 prešlo.

### Ako sa líši Query od Hydry

Pracovný bonus Query sa uplatní raz po celej karte alebo ulti, ktorá priamym zásahom spotrebovala aspoň 1 bod štítu bossa. Živý boss stratí najviac 3 HP, aj keď štít pohltil celý útok. Pri obídení štítu, nulovom zásahu alebo samotnej pasívke sa bonus neminie. Protiútok Hydry po úplnom bloku naopak najskôr zasiahne zvyšný štít bossa.

Keď Hydra v treťom ťahu získa štít 11, Absolútna hodnota za 8 ho v ďalšom ťahu zníži na 3. Query zníži HP z 80 na 77. Dashboard následne posilní Validáciu dát II z 10 na 13. Aegis úplne zablokuje útok. Protiútok Hydry spotrebuje posledné 3 body štítu bossa. Zostane mu 77 HP.

### Príklad pre B7

[Zostavu](slots.mjs) a ID pokusu zachovaj počas celého boja. Pre nový pokus použi nové ID. Príklad s kompatibilnou Hydrou v21 obnoví uložený stav pred útokom aj po ňom.

```js
import * as hydra from '../b4/v21/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, restoreLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query']}
const attempt = {campaignId: 'A', battleId: 'return-4'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'hydra'}}
const choice = {...attempt, selected: ['query', 'dashboard', 'hydra']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const resume = b => restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(b)))
const start = beginLoadoutBattle(setup, ['aegis', 'volt', 'chronos'])
const opening = {turn: 1, before: 80, life: start.heroes.team.map(h => h.hp)}
const first = resolveLoadoutTurn(setup, start, hydra, opening)
const second = resolveLoadoutTurn(setup, first, hydra, first.opening)
const third = resolveLoadoutTurn(setup, second, hydra, second.opening, {}, {hand: ['v', 'a']})
const attack = resolveLoadoutCard(setup, resume(third), 'a', [{type: 'hit', amount: 8}])
const guard = resolveLoadoutCard(setup, resume(attack), 'v', [{type: 'shield', target: 'aegis', amount: 10}])
const step = resolveLoadoutTurn(setup, guard, hydra, guard.opening)
```

Ukladaj celý potvrdený výstup vrátane `state.fragments`, hrdinov a avíza. Pole `activations` opisuje už započítané účinky. Po smrteľnom bonuse už nevolaj odpoveď bossa. Pre [ROLLBACK](../b4/query.mjs) zaznamenaj do `effects.actionLoss` jeden rozdiel HP za každú potvrdenú kartu alebo ulti vrátane núl. Rozdiel už zahŕňa všetky zásahy aj bonus Query.

### Vplyv poradia na ROLLBACK

V syntetickom treťom ťahu začínal Query Architect so 156 HP a štítom 4. Výboj za 7 spolu s bonusom Query ubral 6 HP. Validácia dát II s Dashboardom umožnila protiútok Hydry za 3 po zásahu bossa. Dve po sebe idúce straty HP prerušili liečenie.

| Poradie kariet | Záznam strát HP | Liečenie | Konečné HP bossa |
|---|---|---:|---:|
| Validácia dát, Výboj | 0, 6 | 6 | 153 |
| Validácia dát, Výboj, Absolútna hodnota | 0, 6, 8 | 0 | 139 |
| Výboj, Validácia dát, Absolútna hodnota | 6, 0, 8 | 10 | 149 |

### Skúšky B6.1p

| Skúška | Overený výsledok |
|---|---|
| [Query v zostavách](query-loadout.test.mjs), pôvodné Query, sloty, dvojica, trojica, Inbox a Dashboard | 87/87 vrátane 15 nových testov. |
| Priamy, nulový a prenikavý zásah | 26 zostáv vrátane prázdnej × 6 hodnôt HP × 13 štítov × 3 typy zásahu = 6 084 porovnaní. |
| Ulti Volt | 11 zostáv s Query × 8 hodnôt HP × 25 štítov = 2 200 skúšok. Prvý zásah rozbil štít pri sile 1 až 6. Bonus Query prišiel až po celej ulti. |
| Povinné regresie | 197/197 B6 a 305/305 B1 až B4 s profilmi v21, bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

Zásah a ochrana v jednej karte boli syntetickou skúškou dvoch spúšťačov. Pracovná sila bonusu ani počet slotov pre živú hru sa tým neurčili.

## B6.1o · Inbox vo viacerých slotoch · 31. 12. 2026

Vetva `b6-fragments` začínala na [61428d2738c2cf967f16a8410db99522b96fd5f6](https://github.com/future255-top/office-nightmare/commit/61428d2738c2cf967f16a8410db99522b96fd5f6). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1o-61428d27). Všetkých 20 miestnych súborov súhlasilo s GitHubom. Vstupných 171 testov B6 prešlo.

### Vplyv výmeny

Zo štyroch fragmentov možno do troch slotov vybrať jednu zo 15 zostáv vrátane prázdnej. Inbox obsahuje sedem z nich. Pri skúške proti Hydre vymenil tím v prvom ťahu Chybnú formulu za vrchnú kartu balíka, Validáciu dát II. Až po zahraní tejto karty pridal Dashboard 3 k štítu za 10. Aegis tak pokryla celý zásah za 13 a s fragmentom Hydry vrátila 3 body. Náhrada v skúške bola vopred určená poradím balíka. Hráč sa ju v náhľade nedozvie.

| Kapacita | Zostavy vrátane prázdnej | S Inboxom | Bez Inboxu |
|---|---:|---:|---:|
| 1 | 5 | 1 | 4 |
| 2 | 11 | 4 | 7 |
| 3 | 15 | 7 | 8 |

Riadky sa prekrývajú. Počty nevyjadrujú úspešnosť v kampani. Pri všetkých troch kapacitách bolo možné vymeniť kartu aj bez základnej energie. Keeperov bod energie zostal k dispozícii.

### Rozhranie pre B7

[exchangeLoadoutCard](effects.mjs) prijíma potvrdenú zostavu, posledný stav pokusu a žiadosť s `campaignId`, `battleId`, `key` a `confirmed`. Pri náhľade aj zamietnutí vráti `step: null`. Zachovaj doterajší stav. Pri potvrdení znova skontroluje aktuálnu ruku a balík. Ulož celý `step` iba pri `reason: 'exchanged'`. Pôvodný jeden slot naďalej podporuje `exchangeInboxCard` z B6.1d.

```js
import * as hydra from '../b4/v21/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, exchangeLoadoutCard, restoreLoadoutBattle,
  resolveLoadoutCard, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard']}
const attempt = {campaignId: 'A', battleId: 'return-3'}
const plan = {ledger, capacity: 3, encounter: {...attempt, mode: 'challenge', bossId: 'hydra'}}
const choice = {...attempt, selected: ['inbox', 'dashboard', 'hydra']}
const ready = equipLoadout(plan, initialLoadout(plan), choice, 'before-battle')
const setup = {...plan, battleId: attempt.battleId, loadout: ready.after}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {hand: ['a', 'w'], pile: ['v', 'd']})
const opening = {turn: 1, before: 80, life: start.heroes.team.map(h => h.hp)}
const battle = {...start, opening}
const request = {...attempt, key: 'w', confirmed: false}
const preview = exchangeLoadoutCard(setup, battle, request)
const traded = exchangeLoadoutCard(setup, battle, {...request, confirmed: true})
const saved = restoreLoadoutBattle(setup, JSON.parse(JSON.stringify(traded.step)))
const guard = resolveLoadoutCard(setup, saved, 'v', [{type: 'shield', target: 'aegis', amount: 10}])
const step = resolveLoadoutTurn(setup, guard, hydra, guard.opening)
```

- Vybraná karta putuje naspodok balíka. Pri výmene zľavnenej karty zanikne zľava Oracle. Pri výmene inej karty ju pôvodná karta nestratí. Výmena sama nevyvolá dobratie, zahranie ani nabitie ulti.
- Obnova zachová `triggeredAt: 1` pre použitý Inbox. Druhé potvrdenie v prvom ťahu vráti `already-used`, ďalší ťah `expired` a žiadosť z iného pokusu `stale-battle`. Pri chýbajúcej karte alebo prázdnom balíku sa výmena nespotrebuje.
- Pri boji s Inbox Overlordom dodaj B4 pôvodné `openingHand`. Výmena mení len aktuálnu ruku a balík B3. Odstránenie spamu zostáva súčasťou odpovede bossa.

### Skúšky B6.1o

| Skúška | Overený výsledok |
|---|---|
| [Inbox v zostavách](inbox-loadout.test.mjs), pôvodný Inbox, sloty, Dashboard, dvojica a trojica | 69/69 vrátane 11 nových testov. |
| Poradie kariet | 7 zostáv s Inboxom × 9 vybraných kariet × 8 možných náhrad × 28 pozícií pri veľkostiach ruky 1 až 7 = 14 112 kontrol. Poradie ostatných kariet bolo pevné. |
| Povinné regresie | 182/182 B6 a 305/305 B1 až B4 s profilmi v21, bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

## B6.1n · Dashboard s Hydrou a Keeperom · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [d5aac395261a53e5604eb3657e7668d9c26d5cec](https://github.com/future255-top/office-nightmare/commit/d5aac395261a53e5604eb3657e7668d9c26d5cec). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1n-d5aac395). Všetkých 19 miestnych súborov súhlasilo s GitHubom. Vstupných 159 testov B6 prešlo.

### Osem zostáv proti Chybe vzorca

Hydra začína s 80 HP bez štítu a útočí na Aegis za 13. Tím zahrá Validáciu dát II na Aegis za 1 energiu. Ak má vďaka Keeperovi piaty bod energie, pridá Úder štítom za 7 poškodenia. Potom zahrá Súčet hodnôt za 10 a Absolútnu hodnotu za 8. Chronos minie posledný bod energie a pridá 1 poškodenie. V tejto skúške nie je ozvena, horenie ani odraz z ulti.

| Fragmenty | Počiatočná energia | Štít Aegis | Strata HP Aegis | HP bossa po odpovedi |
|---|---:|---:|---:|---:|
| Žiadne | 4 | 10 | 3 | 61 |
| Hydra | 4 | 10 | 3 | 61 |
| Keeper | 5 | 10 | 3 | 54 |
| Dashboard | 4 | 13 | 0 | 61 |
| Hydra a Keeper | 5 | 10 | 3 | 54 |
| Hydra a Dashboard | 4 | 13 | 0 | 58 |
| Keeper a Dashboard | 5 | 13 | 0 | 54 |
| Hydra, Keeper a Dashboard | 5 | 13 | 0 | 51 |

Pri slabšom štíte za 9 zostane aj s Dashboardom jeden bod nepokrytý. Hydra sa vtedy nespotrebuje. Pri tímovom štíte záleží aj na poradí hrdinov. V skúške Nadčasu za 9 na Aegis dostal prvý živý hrdina z jej ulti štít 11, ostatní 8. S Aegis na prvom mieste ostalo Keeperovi po odraze za 4, ozvene za 4 a protiútoku za 3 celkovo 125 zo 136 HP. S Chronosom na prvom mieste ostalo Keeperovi 132 HP. Tieto príklady nestačia na rozhodnutie o počte slotov v kampani.

### Rozhranie pre B7

[Rozhranie B6.1m](effects.mjs) teraz prijíma aj `dashboard`. V [pláne](slots.mjs) určuje kapacitu simulátor. Pri návrate použije ID pokusu aj v potvrdení výberu. Príklad obnovy po prvej karte využíva kompatibilnú Hydru v21.

```js
import * as hydra from '../b4/v21/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, restoreLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper', 'inbox', 'dashboard']}
const encounter = {campaignId: 'A', battleId: 'return-2', mode: 'challenge', bossId: 'hydra'}
const plan = {ledger, capacity: 3, encounter}
const request = {campaignId: 'A', battleId: 'return-2', selected: ['dashboard', 'keeper', 'hydra']}
const choice = equipLoadout(plan, initialLoadout(plan), request, 'before-battle')
const setup = {...plan, battleId: encounter.battleId, loadout: choice.after}
const start = beginLoadoutBattle(setup, ['aegis', 'chronos', 'ember'], {hand: ['v', 'd', 'u', 'a']})
const opening = {turn: 1, before: 80, life: start.heroes.team.map(h => h.hp)}
const guard = resolveLoadoutCard(setup, start, 'v', [{type: 'shield', amount: 10, target: 'aegis'}])
const loaded = restoreLoadoutBattle(setup, JSON.parse(JSON.stringify({...guard, opening})))
const bash = resolveLoadoutCard(setup, loaded, 'd', [{type: 'hit', amount: 7}])
const sum = resolveLoadoutCard(setup, bash, 'u', [{type: 'hit', amount: 10}])
const last = resolveLoadoutCard(setup, sum, 'a', [{type: 'hit', amount: 8}])
const step = resolveLoadoutTurn(setup, last, hydra, last.opening)
```

Pri ukladaní zachovaj celý potvrdený stav. V `state.fragments` má každý fragment vlastné `triggeredAt`. Udalosti v `activations` sú už započítané. Jeden výstup môže obsahovať protiútok Hydry v pôvodnom ťahu aj posilnenie nového štítu Aegis na začiatku ďalšieho ťahu. Vtedy zodpovedá štítu aj `opening.sh`. Ak protiútok boj ukončil, nový štít nevznikne.

### Skúšky B6.1n

| Skúška | Overený výsledok |
|---|---|
| [Prvá trojica](trio.test.mjs), Dashboard, pôvodné zostavy, sloty, základné účinky a Query | 76/76 vrátane 12 nových testov. |
| Hranice prvého bloku | 10 bossov × 8 zostáv × 6 hodnôt štítu × 4 štíty bossa = 1 920 porovnaní. Syntetický štít bol od 4 bodov pod silou zásahu po 1 bod nad ňou. Chránený bol len jeden hrdina, preto na kontrolu poškodenia Hydry stačila ozvena B4 za 3. |
| Záložná kópia | 6 poradí trojice × 4 možnosti prežitia s aktívnou Aegis × 8 zostáv = 192 kontrol cieľa pri obrátenom poradí účinkov karty. |
| Povinné regresie | 171/171 B6 a 305/305 B1 až B4 s profilmi v21, bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

## B6.1m · Hydra a Keeper v jednom boji · 31. 12. 2026

Vetva `b6-fragments` začínala na [1a0d6695f922e98a76ee80ff395ac72e48040453](https://github.com/future255-top/office-nightmare/commit/1a0d6695f922e98a76ee80ff395ac72e48040453). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1m-1a0d6695). Všetkých 18 miestnych súborov súhlasilo s GitHubom. Vstupných 146 testov B6 prešlo.

### Kedy pomôže druhý slot

Pri syntetickom štarte s dvoma bodmi energie použije Aegis Validáciu dát za 1 na seba. Ak má ešte 2 body, pridá Záložnú kópiu. Proti Chybe vzorca za 13 tak dosiahne štít 8 alebo 13. Hydra začína na 80 HP bez štítu.

| Fragmenty | Energia pred kartami | Štít Aegis | Strata HP Aegis | HP bossa po odpovedi |
|---|---:|---:|---:|---:|
| Žiadne | 2 | 8 | 5 | 80 |
| Hydra | 2 | 8 | 5 | 80 |
| Keeper | 3 | 13 | 0 | 80 |
| Hydra a Keeper | 3 | 13 | 0 | 77 |

Pri bežnom štarte so 4 bodmi a samotnej Hydre minú Validácia dát, Záložná kópia a Absolútna hodnota presne 4. Pasívka Chronosa pridá 1 poškodenie a po protiútoku zostane bossovi 68 HP. S Keeperom pri rovnakom poradí ostane 1 energia a bossovi 69 HP. Keď Aegis pred Chronosom použije ešte Úder štítom za 7 poškodenia, Chronos opäť minie posledný bod a bossovi ostane 61 HP. Ide o konkrétne poradie kariet v simulátore. Vplyv na úspešnosť kampane zostáva otvorený.

### Rozhranie pre B7

K [plánu z B6.1l](slots.mjs) pridaj potvrdený výber `loadout` a jedinečné `battleId`. Pri návrate sa musí zhodovať s ID v `encounter`. V celom pokuse používaj rovnaké nastavenie. [Nové funkcie](effects.mjs) podporujú štyri zostavy z tabuľky. Ak výber obsahuje iný fragment, vyvolajú `RangeError`. Pre všetkých desať samostatných účinkov ostáva pôvodné rozhranie B6.1c až B6.1k.

```js
import * as hydra from '../b4/v21/hydra.mjs'
import {initialLoadout, equipLoadout} from './slots.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, restoreLoadoutBattle, resolveLoadoutTurn} from './effects.mjs'

const ledger = {campaignId: 'A', owned: ['hydra', 'keeper']}
const encounter = {campaignId: 'A', battleId: 'return-1', mode: 'challenge', bossId: 'hydra'}
const plan = {ledger, capacity: 2, encounter}
const request = {campaignId: 'A', battleId: 'return-1', selected: ['keeper', 'hydra']}
const choice = equipLoadout(plan, initialLoadout(plan), request, 'before-battle')
const setup = {...plan, battleId: encounter.battleId, loadout: choice.after}
const party = ['aegis', 'chronos', 'ember']
const start = beginLoadoutBattle(setup, party, {energy: 2, hand: ['v', 'g']})
const opening = {turn: 1, before: 80, life: start.heroes.team.map(h => h.hp)}
const first = resolveLoadoutCard(setup, start, 'v', [{type: 'shield', amount: 8, target: 'aegis'}])
const saved = JSON.parse(JSON.stringify({...first, opening}))
const loaded = restoreLoadoutBattle(setup, saved)
const ready = resolveLoadoutCard(setup, loaded, 'g', party.map(target => ({type: 'shield', amount: 5, target})))
const step = resolveLoadoutTurn(setup, ready, hydra, ready.opening)
```

- `beginLoadoutBattle` patrí iba novému pokusu. Ulož celý potvrdený výstup vrátane hrdinov, `state.fragments` a avíza. Prvé avízo dodá B7. Obnova z JSON neprehrá štart ani minuté karty. Pri chybe ponechaj pôvodné údaje.
- Karty a ulti spracujú `resolveLoadoutCard` a `resolveLoadoutUltimate`. Pole `activations` opisuje účinky započítané v danom kroku. Čas použitia každého fragmentu uchováva `triggeredAt`. Náhľad nepotvrdzuj ako ďalšiu akciu.
- `resolveLoadoutTurn` zavolá spoločný ťah raz. Po ohni, ozvene a odraze sa pri pokračujúcom boji vyhodnotí prvý úplný blok. Aj úplné pohltenie protiútoku štítom spotrebuje Hydru. Smrteľný zásah zruší ďalšie rozdanie, energiu a odložené liečenie.

### Skúšky B6.1m

| Skúška | Overený výsledok |
|---|---|
| [Súbeh](loadout.test.mjs), pôvodné účinky, sloty, SAS a Corporate | 65/65 vrátane 13 nových testov. Pri troch úplných blokoch prebehla jedna odpoveď bossa, jedna aktivácia Hydry a jeden odraz. |
| Priame porovnanie s B3 a B4 | 10 bossov × 4 zostavy × 5 hodnôt HP × 4 štíty bossa × 2 úrovne ochrany tímu = 1 600 prípadov. Pri nule alebo jednom úplnom bloku slúžila ozvena za 3 ako nezávislá referencia poškodenia Hydry. |
| Hranica odrazu | Pri bloku za 13 je odraz 6. Pôvodný test chybne čakal 8. Opravená skúška pokrýva 6 až 10 HP bossa pred odrazom. |
| Povinné regresie | 159/159 B6 a 305/305 B1 až B4 s profilmi v21, bez preskočení. Tri úspešné kontroly [kampane](../../../v2/campaign/test.mjs) vrátane Q0.1 a Q0.2. |

## B6.1l · Porovnanie slotov pred bojom · 31. 12. 2026

Vetva `b6-fragments` začínala na [b58c1e2e4bb2570afefdd4c413fd74ba6c14d1eb](https://github.com/future255-top/office-nightmare/commit/b58c1e2e4bb2570afefdd4c413fd74ba6c14d1eb). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1l-b58c1e2e). Všetkých 16 miestnych súborov súhlasilo s GitHubom. Vstupných 135 testov B6 prešlo.

### Povolené zostavy

Z `n` dostupných fragmentov vzniká `n × (n − 1) / 2` dvojíc a `n × (n − 1) × (n − 2) / 6` trojíc. Pri voľných slotoch sa sčítajú počty všetkých neprázdnych zostáv do danej kapacity. Prázdny výber je prípustný a v tabuľke sa nepočíta.

| Okamih | Jeden slot | Plné dvojice | Plné trojice | Najviac dva | Najviac tri |
|---|---:|---:|---:|---:|---:|
| Po Hydre a Keeperovi | 2 | 1 | 0 | 3 | 3 |
| Pred prvým finále s deviatimi fragmentmi | 9 | 36 | 84 | 45 | 129 |
| Návrat po finále so všetkými fragmentmi | 10 | 45 | 120 | 55 | 175 |

Hneď po Keeperovi by dva sloty dovolili vziať oba dostupné fragmenty naraz. Pri jednom si hráč vyberá medzi energiou a odrazom. Pôvodný jeden slot preto zostáva východiskom. Hodnotu ďalších slotov treba zmerať v boji.

### Rozhranie pre B7

[Plán experimentu](slots.mjs) dodáva simulátor. `ledger` je stav z [B6.1a a B6.1b](fragments.mjs), `capacity` je 1, 2 alebo 3. Pri bežnej príprave vynechaj `encounter`. Iba pri návrate ho vyplň podľa B6.1k a pošli v žiadosti zhodné `battleId`. Návrat vyžaduje vlastníctvo cieľového fragmentu. Na zaradenie `corporate` musí tím vlastniť aj tento fragment.

```js
import {bossIds} from './fragments.mjs'
import {fragmentLoadouts, initialLoadout, equipLoadout, restoreLoadout} from './slots.mjs'

const ledger = {campaignId: 'A', owned: [...bossIds], equipped: 'keeper'}
const encounter = {campaignId: 'A', mode: 'challenge', bossId: 'hydra', battleId: 'return-1'}
const plan = {ledger, capacity: 3, encounter}
const options = fragmentLoadouts(plan)
const start = initialLoadout(plan)
const request = {campaignId: 'A', battleId: 'return-1', selected: ['corporate', 'keeper', 'hydra']}
const chosen = equipLoadout(plan, start, request, 'before-battle')
const loaded = restoreLoadout(plan, JSON.parse(JSON.stringify(chosen.after)))
const blocked = equipLoadout(plan, loaded, {...request, selected: []}, 'active')
```

- `initialLoadout` spusti iba pri založení variantu. Prevezme pôvodné `equipped` alebo začne naprázdno. Potom ukladaj `after` oddelene od evidencie vlastníctva. Pri obnove použi `restoreLoadout` vrátane úmyselne prázdnej voľby. Iná kapacita, cudzia kampaň či poškodená zostava vyvolá `RangeError`. Zachovaj pôvodné údaje.
- `equipLoadout` prijíma celú zostavu len pred bojom. `[]` zruší výber. O výsledku informuje `reason`. V príklade je `chosen.reason` rovné `equipped`, po obnove zostane `['hydra', 'keeper', 'corporate']` a pokus počas boja vráti `not-before-battle`. Poradie podľa `bossIds` zjednocuje zápis, neurčuje poradie účinkov.
- Zostavy sú vstup pre budúce simulácie. [Bojové funkcie](effects.mjs) naďalej prijímajú pôvodný stav s jedným slotom. Viacčlennú zostavu neskracuj na prvý fragment ani nevyhodnocuj odpoveď bossa pre každý fragment samostatne.

### Skúšky B6.1l

| Skúška | Overený výsledok |
|---|---|
| [Výber](slots.test.mjs) a [návrat](corporate.test.mjs) | 24/24 vrátane 11 nových testov. Každá zo 120 trojíc vznikla zo šiestich rôznych poradí kliknutí. |
| Nezávislé bitové masky a obnova z JSON | 1 024 množín vlastníctva, z toho 1 023 aj s cieľom návratu. Pri kapacitách 1, 2 a 3 prešlo 2 560, 8 192 a 15 360 výberov bez návratu a 2 816, 9 728 a 19 712 pri návrate. Spolu 58 368 prípadov vrátane opakovaní zostáv v rôznych stavoch. |
| Všetky testy B6 | 146/146, bez preskočení. |
| B1 až B4 s kompatibilnými modelmi v21 | 305/305, bez preskočení. |
| [Kampaň](../../../v2/campaign/test.mjs) | Tri úspešné kontroly vrátane Q0.1 a Q0.2. |

## B6.1k · Corporate Nightmare · 31. 12. 2026

Vetva `b6-fragments` začínala na [e3936449b706e20698814ad7ac763c90b24f7406](https://github.com/future255-top/office-nightmare/commit/e3936449b706e20698814ad7ac763c90b24f7406). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1k-e3936449). Pätnásť miestnych súborov súhlasilo s GitHubom. Vstupných 122 testov B6 prešlo.

### Oprava odhadu

[Architekt](../b4/corporate.mjs) si zapamätá posledného aktéra a drží sa svojho odhadu. Hráč sa z chyby môže poučiť. Pri dobrovoľnom návrate k porazenému bossovi po finále môže raz za súboj pred odpoveďou bossa presunúť 1 až 4 body existujúceho štítu medzi dvoma živými hrdinami. Názov, rozsah aj načasovanie sú pracovným návrhom pre [B6](../../BALANS_2.0.md#fragmenty-a-výzvy).

- Fragment zaberá bežný slot. Prvú výhru nad Architektom dokladá vlastníctvo `corporate`. Na návrat musí tím vlastniť aj fragment cieľového bossa. Vrátiť sa možno aj k samotnému Architektovi. Žiadna výzva nemá vyžadovať tento fragment.
- Presun je dobrovoľný. Zachová súčet štítov a môže odkryť darcu. Po potvrdení sa hneď ukončí ťah. Presun nemení aktéra, cieľ útoku, energiu ani nabitie ulti. Spoločná odpoveď B3 a B4 potom započíta skutočné bloky, horenie, ozvenu a odraz.
- Pri Druhých dverách hráč naďalej volí, kto zadrží náraz. V skúške proti trom zásahom za 10 presun zo štítov 14, 6, 10 na 10, 10, 10 ochránil Chronosa pred stratou 4 HP. Pri Tepelnej poistke sa ozvena zvýšila z 8 na 12. Pri presune z 8, 4, 8 na 4, 8, 8 proti trom zásahom za 8 sa strata 4 HP iba presunula na Aegis.

### Rozhranie pre B7

Pri vybavenom finálnom fragmente dá B7 funkcii [beginFragmentBattle](effects.mjs) štvrtý argument `encounter` zo stavu návratu. Každý nový pokus dostane nové `battleId`. Pri obnove zachovaj pôvodné ID, `heroes`, `fragment` a avízo. Pre bežné ukončenie ťahu zostáva `resolveFragmentTurn`. Pri presune volaj iba `resolveCorrectionTurn` s modulom príslušného bossa. Pre Hydru a Keepera sú podporované aj kompatibilné moduly v21.

Náhľad vráti rozdelenie štítov pred útokom. Pri `step: null` pôvodný stav ostáva platný. Pri potvrdení sa znova overia kampaň, pokus, ťah, hrdinovia, dostupný štít a predchádzajúce použitie. Ulož celý vrátený `step`. Presun sa spotrebuje pred odpoveďou aj vtedy, ak zvolený hrdina napokon neutrpí zásah.

```js
import * as corporate from '../b4/corporate.mjs'
import {beginFragmentBattle, resolveCorrectionTurn} from './effects.mjs'
import {bossIds} from './fragments.mjs'

// Syntetický návrat po desiatich potvrdených výhrach.
const ledger = {campaignId: 'run-1', owned: [...bossIds], equipped: 'corporate'}
const encounter = {mode: 'challenge', campaignId: 'run-1', bossId: 'corporate', battleId: 'return-1'}
const ready = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {boss: 192, maxBoss: 192}, encounter)
const opening = corporate.start([48, 32, 28])
ready.heroes.team[0].shield = 5
ready.heroes.team[2].shield = 14
const choice = {
  campaignId: 'run-1', battleId: 'return-1', turn: 1, from: 'aegis', to: 'ember', amount: 4, confirmed: true
}
const {step, shields} = resolveCorrectionTurn(ledger, ready, corporate, opening, choice, {lastActor: 2})
// Ember úplne pokryje zásah za 18. Architekt si ju naďalej pamätá na pozícii 2.
```

### Skúšky B6.1k

Node.js v24.24.0, Bash. Prebehli `node --test docs/simulations/b6/corporate.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [Corporate Nightmare](corporate.test.mjs) a celý B6 | 13/13 nových, spolu 135/135 bez preskočených testov. |
| Zhoda so spoločným ťahom B3 a B4 | 240/240 prípadov. Desať bossov × šesť smerov presunu × štyri množstvá. |
| Plošný útok Hydry | 6 936/6 936 prípadov pri štítoch darcu a príjemcu 0 až 16. Z toho 5 916 presunov a 1 020 odmietnutí pre nedostatok štítu. |
| Prvé víťazstvo a návrat | Smrteľné horenie pri dverách priznalo fragment až po potvrdení výhry. Výhra, prehra a remíza pri návrate ku Keeperovi nezmenili evidenciu fragmentov. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305 bez preskočených testov. Prešli tri kontroly kampane vrátane Q0.1 a Q0.2. |

**Rozsah overenia.** Ide o samostatné simulácie B6. Do stavu hlavnej kampane sa nezapisuje. B6.2 ešte musí oddeliť splnenie výziev a prevzatie ich odmien. Prepojenie s návratom z B5 a zachovanie celej kampane overí B7. Otvorený je limit presunu a súbeh s ďalšími fragmentmi.

## B6.1j · Hallucination Engine · 31. 12. 2026

Vetva `b6-fragments` začínala na [eef67f12025f14efcfe5432f62aa071e0d98f9c3](https://github.com/future255-top/office-nightmare/commit/eef67f12025f14efcfe5432f62aa071e0d98f9c3). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1j-eef67f12). Štrnásť miestnych súborov súhlasilo s GitHubom. Vstupných 109 testov B6 prešlo.

### Čo sa zopakuje

[Zadanie](../../BALANS_2.0.md#fragmenty-a-výzvy) povoľuje jedno zopakovanie posledného dobratia za súboj. Pracovne môže hráč počkať, kým si v tom istom ťahu uvoľní miesto. Rozhoduje posledné úspešné dobratie navyše po karte alebo ulti. Úvodné rozdanie, náhľad, odhalenie kópie v zrkadle ani nulový dober sa nezapočítajú.

- Pri viacerých častiach `draw` v jednej akcii si fragment pamätá počet kariet z poslednej časti, ktorá skutočne pridala aspoň jednu kartu. Nová úspešná akcia s dobratím nahradí predošlú. Na začiatku ďalšieho ťahu záznam zanikne.
- Počet nových kariet je minimum z počtu skutočne dobratých kariet, voľných miest a zostatku v balíku. Karty sa vezmú zvrchu v poradí. Ak hráč získa aspoň jednu, fragment sa spotrebuje. Pri nulovom výsledku ostáva k dispozícii.
- Pôvodná akcia sa znovu nehrá. Štít z Predtuchy a zľava z Druhej budúcnosti sa nezdvoja. Karta so zľavou si ju ponechá podľa pravidiel B3. Samotné opakovanie nevytvorí ďalší záznam dobratia.

### Vstup a obnova pre B7

Použi [resolveFragmentCard alebo resolveFragmentUltimate](effects.mjs) s reálnym poradím doberania. Výber pri Veštbe a vrátenie karty pri Dvoch cestách spracuje B7. B6 pracuje s potvrdenými časťami `draw` a dostupným balíkom B3. Miešanie odhodených kariet zostáva na B7.

Ak existuje `fragment.lastDraw`, na náhľad aj potvrdenie pošli rovnaké ID kampane, ťah a poradové číslo úspešnej akcie s dobratím. Náhľad oznámi počet bez kľúčov kariet. Potvrdenie prepočíta miesto na ruke. Starší výber po novom dobratí sa odmietne. Pri `step: null` zachovaj pôvodný stav. Po úspechu ulož celý `step` vrátane ruky, balíka a `fragment.triggeredAt`.

Pri [Inbox Overlordovi](../b4/inbox.mjs) zohľadni spam už pri pôvodnom doberaní v B7. Pri opakovaní sa bez odhodenia rezervujú všetky miesta podľa `opening.spam`. Po odhodení odovzdaj pôvodnú `opening.openingHand` a ako štvrtý argument `{discard}` s rovnakou voľbou ako pre B4. Platný limit vypočíta B4.

```js
import {beginFragmentBattle, resolveFragmentUltimate, repeatLastDraw} from './effects.mjs'

const ledger = {
  campaignId: 'run-1', equipped: 'hallucination',
  owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor', 'hallucination']
}
const ready = beginFragmentBattle(ledger, ['oracle', 'aegis', 'chronos'], {
  charge: 6, hand: ['Oracle-0', 'a', 'v'], pile: ['g', 'r', 'u', 'd', 'Oracle-1', 'Oracle-2']
})
const first = resolveFragmentUltimate(ledger, ready, 'oracle')
const request = {
  campaignId: ledger.campaignId, turn: first.heroes.turn,
  sequence: first.fragment.lastDraw.sequence, confirmed: false
}
const preview = repeatLastDraw(ledger, first, request)
const {step} = repeatLastDraw(ledger, first, {...request, confirmed: true})
// Oracle dobrala g a r. Fragment pridal u a d. Zľava ostala len na g.
```

### Skúšky B6.1j

Node.js v24.24.0, Bash. Prebehli `node --test docs/simulations/b6/hallucination.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [Hallucination Engine](hallucination.test.mjs) a celý B6 | 13/13 nových, spolu 122/122 bez preskočených testov. |
| Dobratia z kariet | 1 069/1 069 prípadov s rukou 1 až 7, požiadavkou 0 až 8 a najviac dvoma ďalšími zahraniami. Z 294 úspešných opakovaní bolo 141 čiastočných. |
| Ulti Oracle | 52/52 prípadov vrátane plnej a prázdnej ruky. Z 25 úspešných opakovaní bolo 7 čiastočných. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305 bez preskočených testov. Prešli tri kontroly kampane vrátane Q0.1 a Q0.2. |

**Otvorené pre balans.** V zostave bez ďalšieho dobratia fragment nemá spúšťač. Overiť dostupnosť príležitostí po deviatom bossovi aj pri návrate k výzvam. Počty riadených prípadov nevyjadrujú šancu na aktiváciu v kampani.

## B6.1i · Grand Auditor · 31. 12. 2026

Vetva `b6-fragments` začínala na [0216e999f0a8cfca0a045fa1193e8a4299b771e7](https://github.com/future255-top/office-nightmare/commit/0216e999f0a8cfca0a045fa1193e8a4299b771e7). Pred úpravou vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1i-0216e999). Trinásť miestnych súborov súhlasilo s GitHubom. Vstupných 95 testov B6 prešlo.

### Tri rôzne schopnosti

[Zadanie](../../BALANS_2.0.md#fragmenty-a-výzvy) určuje bonus raz za súboj. V simulátore sme zvolili +2 štítu každému živému hrdinovi po dokončení tretej rôznej schopnosti v jednom ťahu. Pravidlo vychádza z útoku Nedostatok dôkazov v [B4](../b4/auditor.mjs). Ak tretia akcia ukončí boj, štíty sa nepridelia.

- Rozhoduje aktívny kľúč karty z B2. Vylepšenie zachová kľúč, výmena ho zmení. Môže hrať aj jeden hrdina. Opakovanie už použitého kľúča môže pridať prehrešok, no počet rôznych schopností nezvýši.
- Ulti sa počíta ako jedna schopnosť. V súlade s v21 používame `!0` pre Aegis, `!1` pre Chronosa, `!2` pre Ember a `!3` pre Elixir bez ohľadu na poradie tímu. Ostatné ulti majú v simulátore predponu `!` a ID hrdinu z B1, napríklad `!volt`.
- Jednotlivé zásahy, pasívne reakcie, horenie, odraz a ozvena nevytvoria ďalšiu akciu. Štíty sa pripočítajú k aktuálnej ochrane. B3 a B4 potom vyhodnotia zásah iba raz.

### Vstup a obnova pre B7

Pri vybavenom Auditorovi používaj [resolveFragmentCard, resolveFragmentUltimate a resolveFragmentTurn](effects.mjs). Na potvrdenie ulož vrátený stav vrátane `fragment.actions`, `fragment.triggeredAt` a avíza. Pri náhľade zachovaj pôvodný stav. Vlastníka určuje pozícia hrdinu od nuly.

Pri boji s Auditorom a jeho fragmentom dostane B4 zoznam akcií automaticky. Ak dodáš aj `effects.actions`, musia sa zhodovať vlastníci, kľúče a poradie. Bez tohto fragmentu naďalej dodáva zoznam B7. Na začiatku ďalšieho ťahu sa vyčistí iba zoznam fragmentu. Pamäť bossa o posledných dvoch schopnostiach pokračuje podľa B4.

```js
import * as auditor from '../b4/auditor.mjs'
import {beginFragmentBattle, resolveFragmentCard, resolveFragmentUltimate, resolveFragmentTurn} from './effects.mjs'

const ledger = {
  campaignId: 'run-1', equipped: 'auditor',
  owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting', 'auditor']
}
const ready = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {boss: 84, maxBoss: 168, charge: 6})
const opening = {...auditor.start([48, 32, 28]), boss: 84, before: 84}
const second = resolveFragmentTurn(ledger, ready, auditor, opening, {}, {hand: ['a', 'p']})
const first = resolveFragmentCard(ledger, second, 'a', [{type: 'hit', amount: 8}])
const fuse = resolveFragmentCard(ledger, first, 'p', [{type: 'hit', amount: 3}])
const guard = resolveFragmentUltimate(ledger, fuse, 'aegis')
const impact = resolveFragmentTurn(ledger, guard, auditor, guard.opening, {perBlock: 4})
```

### Skúšky B6.1i

Node.js v24.24.0, Bash. Prebehli `node --test docs/simulations/b6/auditor.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [Auditor](auditor.test.mjs) a celý B6 | 14/14 nových, spolu 109/109 bez preskočených testov. |
| Všetkých 120 trojíc | Pri jednej karte na hrdinu a troch akciách bolo 3 240 poradí vrátane opakovaní. Bonus získalo presne 720 poradí s tromi rôznymi kľúčmi. |
| Ulti | 1 080/1 080 zhôd so stavom B3 po pripočítaní štítov. Každý člen trojice použil ulti postupne na každom z troch miest v poradí akcií. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305 bez preskočených testov. Prešli aj tri kontroly kampane vrátane Q0.1 a Q0.2. |

**Otvorené pre balans.** V riadenom príklade pri 84 HP bossa čelí tím trom zásahom za 10. Bez fragmentu dá ulti Aegis každému štít 8 a tím stratí spolu 6 HP. S fragmentom dosiahnu štíty 10 a Tepelná poistka pridá za tri úplné bloky 12 poškodenia. Odraz ostal v oboch prípadoch 8. Bossovi zostalo 65 HP bez fragmentu a 53 HP s ním. Silu bonusu treba preveriť v simuláciách obťažnosti. Počty poradí nevyjadrujú pravdepodobnosť aktivácie v kampani.

## B6.1h · Meeting Puppeteer · 31. 12. 2026

Vetva `b6-fragments` začínala na [9cbaa15a633e3a03ef6b468c40715ac41d338592](https://github.com/future255-top/office-nightmare/commit/9cbaa15a633e3a03ef6b468c40715ac41d338592). Pred úpravou vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1h-9cbaa15a). Dvanásť miestnych súborov súhlasilo s GitHubom. Vstupných 82 testov B6 prešlo.

### Pracovné pravidlá prenosu

[Zadanie](../../BALANS_2.0.md#fragmenty-a-výzvy) určuje prenos jednej karty do nasledujúceho ťahu. Pre simulátor volíme jeden úspešný prenos za súboj. Na konci ľubovoľného ťahu si hráč vyberie nezahranú kartu zo súčasnej ruky, aj siedmu alebo práve dobratú. Výber je dobrovoľný a predchádza odhaleniu nového rozdania.

- Karta obsadí prvé z najviac piatich miest. Ak by sa rozdala aj bez fragmentu, presunie sa dopredu a využitie sa započíta. Pri plnej ruke sa vytlačená karta stane vrchnou kartou balíka. Ostatné karty si zachovajú vzájomné poradie.
- Prenos nespotrebuje energiu, nenabije ulti, nespustí pasívne dobratie Oracle ani sa nezaráta ako hlas na porade. Dočasná zľava Oracle vyprší. Ďalšie dobratia v ťahu majú pôvodný limit sedem.
- Ak vlastník padne, pokračuje bežné rozdanie pre preživších. Ak boj skončí, ďalšie rozdanie nevznikne. V oboch prípadoch ostane fragment nepoužitý.

### Jedno ukončenie ťahu v B7

Bez výberu použi `resolveFragmentTurn`. Pri výbere volaj iba [resolveMeetingTurn](effects.mjs). Náhľad s `confirmed: false`, zastaraná požiadavka alebo neplatná voľba vrátia dôvod a `step: null`. Takýto výsledok stav nemení. Pri potvrdení sa karta znova overí. Ak existuje `step`, ulož ho aj pri dôvodoch `owner-fell` a `finished`. Odpoveď bossa už prebehla. Po obnove rešpektuj `fragment.triggeredAt` a uložené poradie kariet.

B7 dodáva v `next` bežnú ruku a poradie doberania pre preživších podľa B3. Prenášaný kľúč sa v nich môže nachádzať najviac raz. Ak chýba, musí ho B7 držať bokom mimo odhodených kariet. Po prenose používaj vrátené `heroes.hand` a `heroes.pile`. Pre Inbox a Hallucination z nich zostav pôvodné rozdanie pred úpravami bossa. Pri Query vyhodnoť [DELETE](../b4/query.mjs) nad novým poradím. Oddelenú kôpku odhodených kariet a miešanie spravuje B7.

```js
import * as hydra from '../b4/hydra.mjs'
import {beginFragmentBattle, resolveMeetingTurn} from './effects.mjs'

const ledger = {
  campaignId: 'run-1', equipped: 'meeting',
  owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting']
}
const ready = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {
  hand: ['a', 'g', 'w', 'v', 'h'], pile: ['d', 'r', 'u', 'p']
})
const opening = {turn: 1, before: 80, life: ready.heroes.team.map(h => h.hp)}
const request = {campaignId: 'run-1', turn: 1, key: 'g', confirmed: true}
const next = {hand: ['v', 'd', 'w', 'a', 'p'], pile: ['r', 'h', 'g', 'u']}
const {reason, step} = resolveMeetingTurn(ledger, ready, hydra, opening, request, {}, next)
// Karta g obsadí prvé miesto. Ďalšie dobratie prinesie p.
```

### Skúšky B6.1h

Node.js v24.24.0, Bash. Prebehli `node --test docs/simulations/b6/meeting.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [Meeting](meeting.test.mjs) a celý B6 | 13/13 nových, spolu 95/95 bez preskočených testov. |
| Deväť kariet | 22 230/22 230 prípadov. Každá podmnožina veľkosti 1 až 7 a každý výber z nej dali spolu 2 223 volieb. Pre každú sme skúsili deväť pozícií karty a odloženie bokom pri pevnom poradí ostatných kariet. |
| B1 až B4 s názvami v21 | 305/305 bez preskočených testov. |
| Pôvodná kampaň | Prešli tri kontroly vrátane Q0.1 a Q0.2. |

**Otvorené pre balans.** V skúške DELETE sa karta `p` presunula z posledného miesta na prvé. Query odložil kartu `a` a hráčovi ostali štyri karty. Pri meraní obťažnosti preveriť taktickú hodnotu prvého miesta aj limit jedného prenosu za súboj. Skúšky používajú riadené vstupy bez B5.

## B6.1g · SAS Necromancer · 31. 12. 2026

Vetva `b6-fragments` začínala na [ec02b65a603ce11823c7a34d616ebfa2db8f7c42](https://github.com/future255-top/office-nightmare/commit/ec02b65a603ce11823c7a34d616ebfa2db8f7c42). Pred úpravou vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1g-ec02b65a). Jedenásť miestnych súborov súhlasilo s GitHubom. Vstupných 69 testov B6 prešlo.

### Kedy skrátiť postih

Podľa [zadania](../../BALANS_2.0.md#fragmenty-a-výzvy) trvá prvý negatívny účinok na tím o ťah kratšie. [Simulátor](effects.mjs) ho vyberá po zásahu B4 a pred pridelením energie v B3. Počíta sa aj postih jedného živého člena. Ak zásah postih neuložil alebo sa boj skončil, fragment zostáva nepoužitý.

| Pracovné zaradenie | Výsledok po aktivácii |
|---|---|
| [SAS](../b4/sas.mjs) · Opakovaný výpočet | Z dvoch dávok ostane prvá. Po nej zmizne `macro` ešte pred Spojením tabuliek. Nový príplatok `overflow` môže ďalej platiť. |
| Chýbajúca hodnota alebo značka po Spojení tabuliek | Jednoťahový postih zanikne. Pri prenesenom staršom postihu sa posudzuje iba nový. Samostatnú značku sme overili zo syntetického vstupu do tretieho ťahu. |
| [Dashboard](../b4/dashboard.mjs) · energia alebo blok kombinácie | Zanikne príslušný postih v `result.next`. Pri umelom súbehu má energia prednosť, lebo sa určí pred hraním kombinácie. V aktuálnom B4 ide o rôzne fázy. |
| [Hallucination Engine](../b4/hallucination.mjs) · Cena ilúzie | Prvý príplatok zanikne. B4 dostane `paid: true`, takže už nežiada doplatok. Energia sa nestrháva ani nevracia. Ďalší cyklus má pôvodnú cenu. |

Pracovne vylučujeme priame poškodenie, odstránenie štítu, zmeny rozdania vrátane spamu a DELETE, poradie vystúpení, výber cieľa a pamäť či posilnenie bossa. Pri tejto voľbe z bossov 7 až 10 reaguje na fragment iba Hallucination Engine. Využiteľnosť po získaní fragmentu zostáva otvorená pre meranie obťažnosti.

### Vstup a obnova pre B7

Odovzdaj celý modul B4. Pri náhľade zachovaj pôvodný stav a potvrdenú odpoveď ulož spolu s `heroes`, `opening` a `fragment`. Pole `fragment.triggeredAt` označuje ťah zásahu. `activation` vysvetľuje zmenu trvania a pri jednotlivcovi uvádza jeho pozíciu od nuly. Účinok už spracoval simulátor. Pri obnove, ručnom očistení ani prechode do ďalšieho cyklu sa neopakuje.

```js
import * as sas from '../b4/sas.mjs'
import {beginFragmentBattle, resolveFragmentTurn} from './effects.mjs'

const ledger = {
  campaignId: 'run-1', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas'], equipped: 'sas'
}
const ready = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {boss: 160, maxBoss: 160})
const opening = sas.start(ready.heroes.team.map(h => h.hp))
const first = resolveFragmentTurn(ledger, ready, sas, opening)
const saved = JSON.parse(JSON.stringify(first))
const second = resolveFragmentTurn(ledger, saved, sas, saved.opening)
// Aegis stratila v druhom ťahu 6 + 3 HP. Karty zdraželi, oba postihy už nemožno spojiť.
```

### Skúšky B6.1g

Node.js v24.24.0, Bash. Prebehli `node --test docs/simulations/b6/sas.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [SAS](sas.test.mjs) a celý B6 | 13/13 nových, spolu 82/82 bez preskočených testov. |
| Hranice poškodenia a blokov | 3 888/3 888 prípadov. Dva stavy bossa pri 81 a 80 HP × dva útoky × tri pozície × 18 hodnôt zdravia × 18 hodnôt štítu. |
| B1 až B4 s názvami v21 | 305/305 bez preskočených testov. |
| Pôvodná kampaň | Prešli tri kontroly vrátane Q0.1 a Q0.2. |

**Taktický dôsledok.** V päťťahovej skúške bez kariet mieril Celkový súčet bez fragmentu na Aegis za 28. S fragmentom ostal iba jeden prisluhovač. Boss po zániku značky vybral Chronosa s 21 HP a zaútočil za 22. V samostatnej skúške dva body štítu zachránili Chronosovi posledný bod života. Pri návrhu obrany treba použiť aktuálne avízo po štvrtom ťahu.

## B6.1f · Query Architect · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [ff018451ce691db1eac26e290ba2de8a77fd2ca3](https://github.com/future255-top/office-nightmare/commit/ff018451ce691db1eac26e290ba2de8a77fd2ca3). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1f-ff018451). Desať miestnych súborov súhlasilo s GitHubom. Prešlo pôvodných 56 testov B6.

### Pracovné pravidlo a zapojenie do B7

[Zadanie](../../BALANS_2.0.md#fragmenty-a-výzvy) neurčuje silu bonusu. Pre simulátor má Query silu 3, rovnako ako Hydra. Priamy útok kartou alebo ulti musí spotrebovať aspoň bod štítu bossa. Pri úplnom pohltení, presnom rozbití aj zásahu cez zvyšok štítu sa po celej akcii živému bossovi odpočíta menšia z hodnôt 3 a zostávajúce HP. Zvyšok štítu ostane na mieste. Smrteľná akcia ďalší zásah nespustí.

- Obídenie štítu, nulový úder, samotná pasívna schopnosť, horenie, ozvena a odraz bonus neminú. Dobitie štítu ani obnova súboja ho nevrátia.
- Použi [resolveFragmentCard alebo resolveFragmentUltimate](effects.mjs) s aktuálnym stavom B3. Pri kartách odovzdaj priame zásahy ako `hit` a pri obídení štítu nastav `pierce: true`. Rozbitie štítu prvým úderom Volt vyhodnocuje B3 pred uplatnením bonusu.
- Do `effects.actionLoss` pre [ROLLBACK](../b4/query.mjs) vlož za každú potvrdenú akciu jediný rozdiel HP pred akciou a po nej vrátane núl. `activation.damage` je v tomto rozdiele už započítané. Pri náhľade zachovaj pôvodný stav. Pri obnove načítaj s hrdinami aj `fragment.triggeredAt`.

```js
import {beginFragmentBattle, resolveFragmentCard} from './effects.mjs'

const ledger = {
  campaignId: 'run-1', owned: ['hydra', 'keeper', 'inbox', 'dashboard', 'query'], equipped: 'query'
}
const ready = beginFragmentBattle(ledger, ['volt', 'chronos', 'nox'], {ward: 11, hand: ['a']})
const attack = resolveFragmentCard(ledger, ready, 'a', [{type: 'hit', amount: 8}])
const actionLoss = [ready.heroes.boss - attack.heroes.boss]
// Po zásahu zostane štít 3 a zdravie 77 z 80. Do záznamu patrí jediná hodnota 3.
```

### Skúšky B6.1f

Node.js v24.24.0, Bash, overená pracovná kópia z uvedeného SHA. Prebehli `node --test docs/simulations/b6/query.test.mjs` aj všetky [predpísané príkazy](README.md).

| Kontrola | Výsledok |
|---|---|
| [Query](query.test.mjs) a celý B6 | 13/13 nových, spolu 69/69 bez preskočených testov. |
| Priamy útok | 4 284/4 284 prípadov pre 6 hodnôt HP, štíty 0 až 16, silu 0 až 20 a obe nastavenia obídenia. |
| Ulti Volt | 4 800/4 800 prípadov pre HP 1 až 192 a štíty 0 až 24. Pri 80 HP a štíte 6 zostalo 59 HP, pri štíte 7 zostalo 66 HP. Bonus sa uplatnil raz. |
| ROLLBACK | Pri syntetickom štíte 4 spôsobil útok za 7 spolu s bonusom stratu 6 HP. Jednu akciu boss vyliečil. Pri dvoch akciách so stratami 6 a 8 sa liečenie prerušilo. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305, bez preskočených testov. Prešli aj tri kontroly kampane vrátane Q0.1 a Q0.2. |

Overená je mechanika na štíte bossa v B3. Zásahy na vedľajšie ciele musí B7 viesť oddelene. Vhodnosť hodnoty 3 a prínos proti bossom bez štítu zostávajú otvorené pre meranie obťažnosti.

## B6.1e · Dashboard Colossus · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [d07141c87ffd488126b2740b971e322c408a155c](https://github.com/future255-top/office-nightmare/commit/d07141c87ffd488126b2740b971e322c408a155c). Pred zmenami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1e-d07141c8). Všetkých deväť miestnych súborov súhlasilo s GitHubom. Prešlo pôvodných 44 testov B6.

### Kto získa bonus +3

[Pravidlá B6](../../BALANS_2.0.md#fragmenty-a-výzvy) určujú bonus k prvému štítu. Pre simulátor sa pri súbehu používajú tieto pracovné rozhodnutia.

- Bonus sa uplatní pri prvom kladnom prírastku štítu živého hrdinu. Liečenie bez prebytku, štít za nula, neúspešné dobratie, starý štít a ochrana bossa ho nespotrebujú.
- Pri jednom cieli dostane bonus priamy príjemca. Keď Nexus chráni spojenca za 6, spojenec dostane 9 a Nexus štandardné 2 za svoju pasívnu schopnosť.
- Pri súčasnej tímovej ochrane rozhoduje poradie zostavy. Z hrdinov, ktorým pribudol štít, získa bonus iba prvý živý. Platí to aj pri opačnom poradí cieľov v zozname účinkov tímovej karty. Pri ulti Elixir sa najprv obmedzí prebytok na 5 za osobu, až potom môže jeden štít získať ďalšie 3.
- Pri postupných účinkoch rozhoduje poradie akcie. Ak Oracle získa štít po dobere skôr ako tím po ochrane, dostane bonus Oracle. Ak najprv nastane tímová ochrana, bonus už na dodatočný štít nezostane.
- Pri prechode do ďalšieho ťahu B3 odstráni staré štíty. Ak vtedy prvýkrát vznikne štít Aegis, posilní sa aj v novom avíze. Po skončení súboja sa nový štít nepridá.

### Príklad pre B7

V súbojoch s fragmentmi použi [resolveFragmentCard a resolveFragmentUltimate](effects.mjs) na každú kartu a ulti. Obe funkcie vykonajú príslušnú akciu [B3](../b3-abilities.mjs) raz. B7 dodá kľúč karty a už určené základné účinky v poradí vykonania, pri ulti stačí ID hrdinu. Pri náhľade zachovaj pôvodný stav a na potvrdenie prepočítaj akciu z aktuálneho vstupu. Akciu B3 už neopakuj.

```js
import {beginFragmentBattle, resolveFragmentCard, resolveFragmentTurn} from './effects.mjs'
import * as hydra from '../b4/hydra.mjs'

const ledger = {
  campaignId: 'run-1', owned: ['hydra', 'keeper', 'inbox', 'dashboard'], equipped: 'dashboard'
}
const battle = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {hand: ['v']})
const opening = {turn: 1, before: 80, life: battle.heroes.team.map(h => h.hp)}
const guard = resolveFragmentCard(ledger, battle, 'v', [{type: 'shield', target: 'aegis', amount: 10}])
const next = resolveFragmentTurn(ledger, guard, hydra, opening)
// Štít 13 pokryje celý zásah Hydry. V druhom ťahu má Aegis štít 1.
```

`activation` označuje iba aktuálnu aktiváciu. Záznam obsahuje `id`, `turn`, `target` a `shield`. Bonus je už započítaný v `heroes`. Ulož spolu s nimi `fragment.triggeredAt` a príslušné avízo. Ďalšia akcia ani obnova z JSON už bonus nezopakuje.

### Skúšky B6.1e

Node.js v24.24.0, Bash, samostatná pracovná kópia s overenými identifikátormi súborov. Prebehli všetky [predpísané príkazy](README.md) aj samostatný beh `node --test docs/simulations/b6/dashboard.test.mjs`.

| Kontrola | Výsledok |
|---|---|
| [Dashboard](dashboard.test.mjs) a celý B6 | 12/12 nových, spolu 56/56 bez preskočených testov. |
| Tímová ochrana | 720 usporiadaní trojíc a 7 možností obsadenia živými hrdinami. Pri každom živom držiteľovi príslušnej schopnosti prešlo porovnanie s B3. Spolu 3 456 prípadov pre štyri tímové karty a 2 592 pre tri ulti. Jedinou zmenou v stave hrdinov bolo +3 k jednému štítu. |
| Blok a odraz | Proti Hydre zostalo zo zásahu 13 pri štíte 8 + 3 poškodenie 2. Pri 10 + 3 nastal úplný blok a jedna ozvena za 4. Proti Keeperovi štít 11 pohltil 9, ozvena a odraz vrátili po 4. Auditor zo štítu 13 odstránil 5 a do bloku sa započítalo 8. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305, bez preskočených testov. Prešli všetky tri kontroly kampane vrátane Q0.1 a Q0.2. |

Prípady sú syntetické. Skúška prvého štítu Aegis na začiatku ďalšieho ťahu používa už prítomnú ochranu. Meranie vplyvu poradia zostavy na úspešnosť kampane zostáva otvorené.

## B6.1d · Inbox Overlord · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [99c698f069f4184ed14bc9b73e7c8e45a34a71ea](https://github.com/future255-top/office-nightmare/commit/99c698f069f4184ed14bc9b73e7c8e45a34a71ea). Pred úpravami vznikla [overená záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1d-99c698f0). Osem miestnych súborov súhlasilo s GitHubom. Prešlo pôvodných 34 testov B6.

### Pracovné pravidlá výmeny

- Vybavený fragment umožní jednu výmenu v priebehu prvého ťahu, aj po zahraní karty alebo ulti. Hráč si vyberá konkrétnu kartu z aktuálnej ruky. Vrchná karta balíka zaujme jej miesto a vybraná karta putuje naspodok. Poradie zvyšných kariet zostane zachované. Bez náhrady sa nič nemení.
- Výmena zachová počet kariet aj pri plnej ruke. Nestojí energiu, nenabíja ulti a nespúšťa schopnosti viazané na zahranie alebo dobratie navyše. Oracle si ponechá možnosť získať štít pri prvom skutočnom dobere. Zľava na vrátenej karte zanikne, zľava na inej karte zostane.
- [Inbox v B4](../b4/inbox.mjs) dostáva pôvodnú `openingHand` s položkami `{id, owner}` pred prvou akciou. B7 ju drží oddelene od aktuálnej ruky. Spam prichádza po prvej odpovedi bossa, keď už výmena vypršala. Jeho odstránenie rieši `effects.discard` v B4. Spam sa nesmie dostať medzi kľúče kariet B3.

### Príklad pre B7

V [exchangeInboxCard](effects.mjs) je vstupom posledný stav súboja a žiadosť s ID kampane, kľúčom karty a príznakom potvrdenia. B7 dodá platné [kľúče B2](../b2-cards.mjs) živých hrdinov v `heroes.hand` a v usporiadanom `heroes.pile`. Vrch balíka má index 0. Pri obnove treba spolu načítať ruku, balík, zľavu, pôvodné avízo a `fragment.triggeredAt` z toho istého pokusu.

```js
import {beginFragmentBattle, exchangeInboxCard} from './effects.mjs'

const ledger = {campaignId: 'run-1', owned: ['hydra', 'keeper', 'inbox'], equipped: 'inbox'}
const battle = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {
  hand: ['v', 'd', 'g', 'a', 'r'], pile: ['u', 'w', 'h', 'p'], energy: 0
})
const request = {campaignId: 'run-1', key: 'g', confirmed: false}
const preview = exchangeInboxCard(ledger, battle, request)
const step = exchangeInboxCard(ledger, battle, {...request, confirmed: true})
// Náhrada 'u' je na pôvodnom mieste 'g'. Na spodku balíka je 'g'.
```

Pri `preview` je `activation` prázdne. Hráčovi sa nezobrazuje obsah balíka. Pri potvrdení B7 odošle aktuálny stav, lebo medzitým sa mohla zmeniť ruka alebo vrchná karta. Len `exchanged` vráti záznam s `outgoing` a `incoming` a nastaví `triggeredAt` na 1. Karty sú už presunuté. B7 nezapisuje ďalší dober ani odhodenie.

Neplatný výber, prázdny balík, cudzia kampaň, iný fragment, opakovanie a vypršanie možnosti vrátia dôvod bez zmeny kariet. Poškodené rozdanie, nesprávny vlastník a neplatné údaje vyvolajú `RangeError`. Volajúci zachová pôvodný stav.

### Skúšky B6.1d

Node.js v24.24.0, Bash, samostatná pracovná kópia s overenými identifikátormi súborov. Okrem [troch predpísaných príkazov](README.md) prebehol samostatne aj `node --test docs/simulations/b6/inbox.test.mjs`.

| Kontrola | Výsledok |
|---|---|
| [Inbox](inbox.test.mjs) a celý B6 | 10/10 nových, spolu 44/44 bez preskočených testov. |
| Jeden deväťkartový balík | 9 144/9 144 výmen. Pre každú množinu 1 až 7 kariet v ruke sa skúšala každá dvojica vyberanej a vrchnej karty. Z toho 2 520 prípadov malo päť kariet v ruke. Poradie ostatných kariet bolo pevné. |
| Oracle pri siedmich kartách | Prvý test prekročil dostupnú energiu. Po oprave skúšobného postupu zostalo po Požičanom čase, Veštbe a Súhvezdí postupne 3, 2 a 0 energie. Pôvodná karta po opätovnom dobere stála 1. |
| Spam pri 73 a 72 HP | Po výmene odišla jedna alebo dve správy. V druhom ťahu fragment odmietol ďalšiu výmenu. Odhodenie v B4 odstránilo jednu správu. |
| B1 až B4 s názvami v21 a pôvodná kampaň | 305/305, bez preskočených testov. Prešli aj všetky tri kontroly kampane vrátane Q0.1 a Q0.2. |

Overená je mechanika na syntetických vstupoch. Vplyv výmeny na úspešnosť priechodu a vhodnosť vrátenia karty naspodok zostávajú otvorené.

## B6.1c · Hydra a Keeper · 31. 12. 2026

Vstupné SHA vetvy `b6-fragments` bolo [af3d7be80cb89c99003a28dbbd4117d077fb7965](https://github.com/future255-top/office-nightmare/commit/af3d7be80cb89c99003a28dbbd4117d077fb7965). Pred úpravami bola vytvorená a overená [záloha rovnakého SHA](https://github.com/future255-top/office-nightmare/tree/backup/b6-before-b6-1c-af3d7be8). Miestne súbory súhlasili s GitHubom a pôvodných 19 testov B6 prešlo.

### Ako zapojiť účinok do jedného súboja

1. Pre nový súboj zavolaj [beginFragmentBattle](effects.mjs) s evidenciou B6, zostavou a voľbami pre [B3](../b3-abilities.mjs). Keeper pridá 1 k zadanej základnej energii pred prvou kartou, bez zvýšenia nabitia ulti. Pri obnove načítaj spoločne `heroes`, `fragment` a avízo. Opakované volanie začína nový súboj.
2. Na karty a ulti použi aktuálne `heroes` spolu so záznamom `fragment` cez funkcie B6.1e. B7 priradí túto dvojicu ku konkrétnemu pokusu. Stav dvoch rôznych súbojov v tej istej kampani sa nesmie zamieňať.
3. Na odpoveď bossa zavolaj `resolveFragmentTurn(ledger, battle, model, opening, effects, next)`. Odovzdaj celý modul B4 vrátane profilu a prípadnej funkcie `start`. B6 vnútri volá spoločný `resolveBossTurn` raz. Po tomto kroku už nevolaj `endTurn` ani ďalšie vyhodnotenie útoku.
4. Výstup obsahuje `heroes`, `result`, ďalšie `opening` alebo `null`, aktualizovaný `fragment` a záznam `activation` alebo `null`. Energia a poškodenie sú započítané. Náhľad pôvodný stav nemení. B7 preberie iba potvrdený výsledok a pri opakovaní používa najnovší stav.

Príklad z priečinka B6 so syntetickým vstupom pre dva po sebe idúce ťahy. V prvom ťahu Aegis nechá prejsť zásah. V druhom použije ulti proti trom zásahom.

```js
import {beginFragmentBattle, resolveFragmentTurn, resolveFragmentUltimate} from './effects.mjs'
import * as hydra from '../b4/hydra.mjs'

const ledger = {campaignId: 'run-1', owned: ['hydra', 'keeper'], equipped: 'hydra'}
const battle = beginFragmentBattle(ledger, ['aegis', 'chronos', 'ember'], {charge: 6, fire: [4, 4]})
const opening = {turn: 1, before: 80, life: battle.heroes.team.map(h => h.hp)}
const first = resolveFragmentTurn(ledger, battle, hydra, opening)
const guard = resolveFragmentUltimate(ledger, first, 'aegis')
const second = resolveFragmentTurn(ledger, guard, hydra, first.opening, {perBlock: 4})
// Po dvoch dávkach ohňa, ozvene, odraze a fragmente zostane Hydre 47 HP.
```

### Pracovné rozhodnutia o poradí

- Hydra reaguje na prvý úplný blok nenulového zásahu podľa `result.fullBlocks`. Stačí jeden hrdina aj pri čiastočnom zásahu ostatných. Ak boj po ohni, ozvene alebo odraze už skončil, ďalšia reakcia sa nevykoná.
- Protiútok má silu 3 spolu za celý súboj. Najprv ho pohlcuje zostávajúci štít bossa pri zásahu. Aj úplné pohltenie spotrebuje účinok. Záznam odlišuje silu, pohltené body a skutočný úbytok HP.
- Pri Colossovi sa použije štít pred dobitím a pri Query HP pred ROLLBACK. Smrteľný zásah zruší obnovu aj ďalší ťah. Pri prechode fázy sa upraví avízo SAS, vylepšenie Hallucination Engine alebo nástup scény Druhé dvere. Pri zmene poradia v B4 treba znovu overiť tieto väzby.
- Prázdny slot ponecháva pôvodný výpočet. Vybavený fragment bez implementovaného účinku zatiaľ vyvolá `RangeError`. V B6.1c sú funkčné dva fragmenty proti desiatim bossom.

### Skúšky B6.1c

Node.js v24.24.0, Bash, všetky tri [predpísané príkazy](README.md) v samostatnej pracovnej kópii so zdrojmi z jediného overeného SHA.

| Kontrola | Výsledok |
|---|---|
| B6 | 34/34 vrátane [15 nových testov](effects.test.mjs), žiadne preskočené. |
| Jeden úplný blok, 10 bossov × 5 hodnôt HP × 4 štíty | 200/200 zhôd s paralelným výpočtom B4 zo zhodného vstupu. Pri jedinom bloku má ozvena za 3 rovnaký číselný účinok. Kontrola odlišuje zdroj poškodenia a porovná stav tímu, výsledok i avízo. |
| Plošný útok Hydry | 2 688/2 688 kombinácií podľa počtu a rozloženia blokov, HP, štítu, ohňa, odrazu a ozveny. V samostatnom ťahu z 80 HP zostalo 52 po odpočítaní 5 za oheň, 12 za ozvenu, 8 za odraz a 3 za fragment. |
| Keeper | Pri základe 0 umožnil zahrať kartu za 1. Pri základe 4 a ulti Aurory boli úvodné energie po ťahoch 5, 5 a 4. Opätovné načítanie energiu nepridalo. |
| B1 až B4 s názvami v21 | 305/305, bez preskočených testov. |
| Pôvodná kampaň | Prešli tri kontroly vrátane Q0.1 a Q0.2. |

Účinky sú pracovné pravidlá simulátora. Tieto skúšky nemerajú úspešnosť kampane, dostupnosť konkrétnej kombinácie kariet ani vhodnosť hodnôt pre živú hru.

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
