# B6 · Odovzdanie hlavnému agentovi

**1. január 2027 · b6-fragments · pripravené na integračnú kontrolu**

V izolovanom simulátore funguje 10 fragmentov a 30 výziev. Na záznamoch B7 bez výbavy prešiel prevod výsledkov všetkých desiatich bossov. Zapojenie účinkov do živého rozhodovania B7, spoločné ukladanie B5/B6/B7 a meranie B8 zostávajú hlavnému agentovi. Balans, klient, grafika, zvuk aj spoločné dokumenty zostali bez zásahu.

## Čo prevziať

Referenčná hlavná vetva je [ec952d6b](https://github.com/future255-top/office-nightmare/commit/ec952d6b32a41f26d25e410e14583a09a824435c). Vstup do posledného kroku bol [e2ede52d](https://github.com/future255-top/office-nightmare/commit/e2ede52d723d4525a55acb4caa14e23e57650bc2). Finálny commit je revízia, v ktorej pribudol tento dokument. Pri preberaní ho pripni podľa SHA v odovzdávacej správe.

V trojbodovom porovnaní z vetvy v2-3d tvorí príspevok B6 iba priečinok `docs/simulations/b6/`. Pôvodný README.md je spoločný a ostáva zadaním. Všetkých 70 nových súborov je vypísaných nižšie. B5, B7 a novšie rozšírenia B3 sú na hlavnej vetve. Staršie závislosti z pracovnej vetvy nekopíruj cez hlavné. Over aktuálny rozdiel pred prevzatím.

## Čo je overené

Všetky riadky majú funkčný základný účinok, tri samostatne prevzateľné odmeny a spoločné splnenie pri pevnom rozdaní bez fragmentov. Posledný stĺpec je nezávislá kontrola jedného konkrétneho víťazného záznamu B7 na bossa. Nula v tomto stĺpci znamená víťazstvo bez dobrovoľnej výzvy.

| Boss a ID | Pracovný účinok raz za boj | B6 | Splnené v ukážke B7 |
|---|---|---|---|
| Excel Hydra · hydra | Protiútok po úplnom bloku | 3/3 | 3 |
| Deadline Keeper · keeper | Bod energie na začiatku zvoleného ťahu | 3/3 | 0 |
| Inbox Overlord · inbox | Výmena karty v prvom ťahu | 3/3 | 1 |
| Dashboard Colossus · dashboard | Tri body štítu | 3/3 | 1 |
| Query Architect · query | Najviac tri ďalšie body poškodenia | 3/3 | 2 |
| SAS Necromancer · sas | Skrátenie postihu | 3/3 | 2 |
| Meeting Puppeteer · meeting | Prenos jednej karty | 3/3 | 0 |
| Grand Auditor · auditor | Tímová ochrana po tretej rôznej schopnosti | 3/3 | 1 |
| Hallucination Engine · hallucination | Opakovanie dobratia | 3/3 | 3 |
| Corporate Nightmare · corporate | Presun existujúcej ochrany pri návrate | 3/3 | 2 |

[30 podmienok, odmien a rizík](VYZVY.md) · [Spúšťače, interakcie a návrh A až D](MERANIE.md) · [História dôkazov a záloh](PROGRESS_2.0.md)

## Rozhrania

| Modul | Vstup a výstup |
|---|---|
| fragments.mjs | bossIds v poradí 1 až 10. createFragments(campaignId) vytvorí ledger. awardFragment(ledger,event) vracia after, granted a reason. fragmentSlot a equipFragment sú starší jednoslotový režim. |
| slots.mjs | checkReturn, fragmentLoadouts, initialLoadout, equipLoadout(plan,saved,choice,phase), restoreLoadout. Enumerácia vracia neprázdne podmnožiny. Pridaj samostatne prázdnu. Kapacita 1 až 3 patrí experimentu. |
| challenges.mjs | challengeCatalog, createChallenges, restoreChallenges, settleChallenges(setup,saved,steps,confirmed), claimChallenge(ledger,saved,request). hydraRewards, keeperTurns a claimedOptions čítajú prevzaté voľby. |
| effects.mjs | checkedSetup, beginLoadoutBattle, restoreLoadoutBattle, resolveLoadoutCard, resolveLoadoutUltimate, exchangeLoadoutCard, repeatLoadoutDraw, resolveLoadoutTurn, resolveLoadoutMeetingTurn a resolveLoadoutCorrectionTurn. Staršie jednoslotové funkcie nepoužívaj súčasne. |
| bridge.mjs | campaignKey, identifyBattle, afterFinal a projectAttempt pre dôveryhodné prehratie B7 bez výbavy. Výstupom prevodu je zoznam krokov pre settleChallenges. |
| journal.mjs | openJournal, commitJournal, restoreJournal a nextBoss tvoria izolovaný skúšobný denník v1. Pri chybe obnovy ostane accepted=false a after ukazuje na posledný platný stav. |
| metrics.mjs | measureBattle a pairImpact čítajú akcie, možnosti a párované výsledky. Úplný opis je v MERANIE.md. |

## Postup integrácie

1. Na oddelenej integračnej vetve od aktuálneho v2-3d over zálohu, rozdiel a nižšie uvedené testy. Súbory prenes iba z priečinka B6. Pred prvým zápisom zálohuj aj pôvodný formát uloženia.
2. Priraď každej novej hre trvalý jedinečný identifikátor run. Zachovaj ho pri obnove. B5 očakáva kladné celočíselné campaignNo, B6 reťazec campaignKey(run,campaignNo). Číslo bossa mapuj cez bossIds[boss-1]. Pri migrácii vychádzaj z potvrdených wins, neudeľuj spätne výzvy bez záznamov. Neplatné dáta neprepisuj prázdnou kampaňou.
3. Identitu pokusu ber z aktuálneho platného lístka B5. Porovnaj celý ticket vrátane check a visit. B7 kontroluje aj from a poradie moves. identifyBattle iba skladá identitu, oprávnenie overuje B5/B7. Pri opakovaní výzvy v rovnakej návšteve ulož rastúci serial. Hydra nemá vlastný lístok B5, jej identitu musí dodať vlastník kampane. Záznam prehry, remízy alebo zmeny tímu uzavri pred ďalším pokusom.
4. Výber rob pred bojom. Zamkni ledger, challenges, capacity, loadout, battleId, bossId a prípadný encounter. Keeper sprístupní voľbu po svojom prvom víťazstve. Výbavu zoraďuje equipLoadout. Zmeny pravidiel povoľ iba z prevzatých odmien. Pri obnove použi restoreLoadoutBattle s rovnakou prípravou, aby sa nespustili štartové efekty znova.
5. Pre staré potvrdené záznamy bez fragmentov vyber z prehratia B7 jeden pokus a jeho presnú postupnosť moves podľa lístka. projectAttempt vyžaduje súvislý príbehový postup. Prevod vynechá medzikroky bez odpovede bossa okrem smrteľnej akcie. Zachová pôvodné HP pred liečením B5. Kľúče ulti odvodené z pozície mapuje na identitu hrdinu aj v pamäti Auditora.
6. V novej verzii záznamov s výbavou pridaj potvrdené rozhodnutia o fragmentoch do prehrávania B7. Napoj účinky priamo pri výpočte akcie. Zachovaj B7 úrovne, výmeny, fyzické karty, ceny, odpor, ciele, kombo, poradie balíka a RNG. B6 na tejto vetve ešte nemá parameter combat novšieho B3 vo všetkých obaloch. Prenes ho pri integrácii alebo pripoj spracovanie bonusov k jedinému výpočtu B3. Nikdy nedopočítavaj fragmenty do hotového boja. Predikcie a náhľady neúčtuj.
7. Pre koniec ťahu vyber jediný prechod. Kombinovaná oprava štítu prijíma aj key pre prenos. B4 spracuje horenie, zásah, ozvenu a odraz raz. Potom príde Hydra, prípadný postih SAS, ďalšia ruka, prenos a štartové efekty. Zachovaj pôvodné openingLife a históriu kariet pred vyčistením kola. Auditor potrebuje akcie vrátane ulti. Hallucination potrebuje openingHand, layout, second, marked a príplatok extra každej karty. Corporate potrebuje lastActor, redirect a cover vrátane číselnej nuly. Pri prázdnom ťahu odovzdaj actions ako prázdne pole.
8. Pre výzvy ulož jeden krok na odpoveď bossa plus prípadnú poslednú smrtiacu akciu. Pre merania uchovaj aj jednotlivé akcie. Výsledok odvoď z overeného prehratia. Pri victory-pending spočítaj najskôr návrh zmeny B5 aj B6. settleChallenges už zahŕňa awardFragment. Po potvrdení zapíš naraz stav B5, ledger, challenges, identitu spracovaného pokusu, verziu záznamu a ďalšiu revíziu. Ak zlyhá ktorákoľvek časť alebo sa zmení očakávaná revízia, nepouži ani jeden návrh. Po načítaní over rovnaký výsledok bez vydania odmien.
9. Prevzatie je samostatný potvrdený zápis claimChallenge. Ulož after skôr, než sprístupníš variant v ďalšom boji. Nepripisuj ďalšie body B5. Pri návrate cez readPause(state).challenge zachovaj pôvodnú ekonomiku, pokus aj jeho záznam. B6 môže doplniť iba chýbajúce výzvy. Po návrate cez resume ostane fáza lost, až retry otvorí nový pokus.
10. Po desiatom víťazstve over completeCampaign, desať záznamov a posledný druh finale. nextBoss v denníku je null. Pre dobrovoľné návraty použi afterFinal(ledger,boss,serial) a samostatný encounter bez novej ekonomickej odmeny. Finálny fragment sa dá použiť pri všetkých desiatich návratoch. B5 po finále nevystaví jedenásty príbehový lístok.

## Príklady vstupov a výsledkov

Nasledujúci príklad patrí do modulu vedľa bridge.mjs. Premenné attempt a moves dodá overené prehratie. Pri víťaznom zázname Hydry v integration-live.mjs je výsledkom jeden fragment, tri splnené výzvy a žiadna prevzatá odmena.

```js
import {createFragments} from './fragments.mjs'
import {createChallenges,settleChallenges,claimChallenge} from './challenges.mjs'
import {initialLoadout} from './slots.mjs'
import {identifyBattle,projectAttempt} from './bridge.mjs'

const id=identifyBattle('demo',{campaignNo:1,boss:1,seed:47,attempt:1,check:0})
const ledger=createFragments(id.campaignId)
const setup={...id,ledger,capacity:1}
setup.loadout=initialLoadout(setup)
const steps=projectAttempt(setup,attempt,moves)
const win=settleChallenges(setup,createChallenges(ledger),steps,true)
// win.fragment === 'hydra'
// win.completed = ['hydra-team','hydra-error','hydra-defense']
// win.challenges.claimed = []
const req={campaignId:'demo:1',id:'hydra-team',confirmed:true}
const paid=claimChallenge(win.ledger,win.challenges,req)
// paid.granted === 'hydra-team'
const again=claimChallenge(win.ledger,paid.after,req)
// again.reason === 'already-claimed' && again.granted === null
```

Skutočný príklad výberu Hydry po prehre pri Inboxe v skúške B7. Číslo 3 patrí pozastavenému pokusu a číslo 1 vybranej výzve. Hodnotu check získaj z prehratia, neukladaj ju ako konštantu v hre.

```js
const ticket={campaignNo:1,boss:3,seed:47,attempt:1,check:1937776328,visit:2}
const back=identifyBattle('demo',ticket,{campaignNo:1,boss:1},1)
// back.campaignId === 'demo:1'
// back.battleId === 'demo:1/inbox/47/1/1937776328/2/hydra/1'
// back.encounter.mode === 'challenge'
// back.encounter.bossId === 'hydra'
```

Pri úspešnom návrate s predtým splnenou hydra-team a chýbajúcimi ďalšími dvoma výzvami je výsledkom reason='return', fragment=null, completed=['hydra-error','hydra-defense']. Vlastníctvo, pôvodné claimed a hlavná kampaň sa nemenia. Pri prerušení, remíze alebo prehre nepribudne ani jedna výzva.

## Overenie z koreňa repozitára

```bash
node --test docs/simulations/b6/*.test.mjs
B4_MODELS=docs/simulations/b4/v21 node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b4/*.test.mjs
node v2/campaign/test.mjs
node docs/simulations/b6/batch.mjs 10000 1
node docs/simulations/b6/batch.mjs 20 10001 1000
# Po spojení alebo s cestou na samostatnú kópiu v2-3d
node docs/simulations/b6/integration-live.mjs docs/simulations
git diff --name-status v2-3d...b6-fragments
```

| Kontrola | Výsledok |
|---|---|
| Povinné regresie pracovnej vetvy | 429/429 B6, 305/305 B1 až B4 v21, 3/3 kampaň. Spolu 737. Cielené testy patria do týchto súčtov. |
| Kontrola B6 s priamymi závislosťami hlavnej vetvy | 429/429 použitím oddeleného načítania modulov, bez zlúčenia |
| Výzvy | 10 úplných víťazných ciest pri pevnom rozdaní B6, všetky trojice dosiahnuteľné. Hraničné sondy sú syntetické. |
| Sloty | 1 + 10 + 45 + 120 = 176 zostáv. Po deviatom bossovi 130 vrátane prázdnej, po finále 46 navyše. Tri nastavenia odmien v oboch poradiach. |
| Dávky B6 | 10 000 krátkych a 20 dlhých postupností, 205 010 rozhodnutí pred opakovaním, nulový nesúlad. Opakované referenčné cesty sú syntetické udalosti, žiadne nové náhodné boje. |
| Samostatné prehratia B7 | 10 výhier (651 rozhodnutí, 160 krokov vyhodnotenia, 15 výziev), 10 prehier, 9 remíz od Keepera po finále. Rovnaké výsledky s oboma sadami závislostí. Remíza Hydry pokrytá izolovanou sondou B6. |
| Návšteva cez B5 | Výber Hydry počas prehry pri Inboxe, potom resume. Pokusy a ekonomika zhodné, zmenený lístok. |

## Známe obmedzenia a otvorené otázky pre B8.5

- B6 odmieta nepresný súčet štítov aj po vyčerpaní Dashboardu. Pri samostatnom použití B3 odporúčam kontrolu súčtu na hranici bezpečného celého čísla. B6 tiež odmieta duplicitné hlásenie aktivácie. B3 zostal nezmenený.
- B6 dôveruje overeným krokom simulátora. Kontrola histórie nenahrádza autoritatívne prehratie ťahov. Projektor používa pôvodné kroky bez výbavy. Celé vybavené boje v B7, uloženie počas akcie a návrat po finále cez herné menu čakajú na zapojenie.
- Izolovaný denník drží celé kroky na účely kontroly. Spoločná vrstva musí zachovať poslednú platnú revíziu mimo obnovovanej kópie a vykonať podmienený zápis. Samotná stará platná záloha nepreukáže, že medzičasom prebehlo prevzatie.
- V B8.5 porovnať A až D podľa MERANIE.md. Kedy sprístupniť ďalší slot a koľko ho reálne využije slabšia zostava? Znižuje kombinácia Dashboardu, Auditora a Hydry riziko príliš výrazne? Koľko krátkych bojov znehodnotí odklad Keepera? Ako často SAS zablokuje výzvu s príplatkom? Oplatí sa návrat pre Corporate aj pri sporadických štítoch?
- Hodnoty odmien, kapacity a pravidlá ich dostupnosti sú pracovné. O úspešnosti v náhodných bojoch tieto skúšky nerozhodujú.

## Úplný zoznam súborov na prevzatie

Všetky cesty sú relatívne k `docs/simulations/b6/`. Pôvodný README.md je už na hlavnej vetve.

### Moduly, nástroje a skúšobné vstupy (26)

- [auditor-challenges.mjs](auditor-challenges.mjs) · [batch.mjs](batch.mjs) · [bridge.mjs](bridge.mjs)
- [challenge-audit.mjs](challenge-audit.mjs) · [challenge-cases.mjs](challenge-cases.mjs) · [challenge-evidence.mjs](challenge-evidence.mjs)
- [challenge-fixtures.mjs](challenge-fixtures.mjs) · [challenges.mjs](challenges.mjs) · [corporate-challenges.mjs](corporate-challenges.mjs)
- [dashboard-challenges.mjs](dashboard-challenges.mjs) · [effects.mjs](effects.mjs) · [fragments.mjs](fragments.mjs)
- [hallucination-challenges.mjs](hallucination-challenges.mjs) · [hydra-challenges.mjs](hydra-challenges.mjs) · [inbox-challenges.mjs](inbox-challenges.mjs)
- [integration-live.mjs](integration-live.mjs) · [journal.mjs](journal.mjs) · [keeper-challenges.mjs](keeper-challenges.mjs)
- [late-evidence.mjs](late-evidence.mjs) · [late-fixtures.mjs](late-fixtures.mjs) · [meeting-challenges.mjs](meeting-challenges.mjs)
- [metrics.mjs](metrics.mjs) · [query-challenges.mjs](query-challenges.mjs) · [sas-challenges.mjs](sas-challenges.mjs)
- [slot-audit.mjs](slot-audit.mjs) · [slots.mjs](slots.mjs)

### Testy (37)

- [auditor-challenges.test.mjs](auditor-challenges.test.mjs) · [auditor-loadout.test.mjs](auditor-loadout.test.mjs) · [auditor.test.mjs](auditor.test.mjs)
- [batch.test.mjs](batch.test.mjs) · [bridge.test.mjs](bridge.test.mjs) · [challenge-audit.test.mjs](challenge-audit.test.mjs)
- [corporate-challenges.test.mjs](corporate-challenges.test.mjs) · [corporate-loadout.test.mjs](corporate-loadout.test.mjs) · [corporate.test.mjs](corporate.test.mjs)
- [dashboard-challenges.test.mjs](dashboard-challenges.test.mjs) · [dashboard.test.mjs](dashboard.test.mjs) · [effects.test.mjs](effects.test.mjs)
- [fragments.test.mjs](fragments.test.mjs) · [hallucination-challenges.test.mjs](hallucination-challenges.test.mjs) · [hallucination-loadout.test.mjs](hallucination-loadout.test.mjs)
- [hallucination.test.mjs](hallucination.test.mjs) · [hydra-challenges.test.mjs](hydra-challenges.test.mjs) · [inbox-challenges.test.mjs](inbox-challenges.test.mjs)
- [inbox-loadout.test.mjs](inbox-loadout.test.mjs) · [inbox.test.mjs](inbox.test.mjs) · [journal.test.mjs](journal.test.mjs)
- [keeper-challenges.test.mjs](keeper-challenges.test.mjs) · [loadout.test.mjs](loadout.test.mjs) · [matrix.test.mjs](matrix.test.mjs)
- [meeting-challenges.test.mjs](meeting-challenges.test.mjs) · [meeting-loadout.test.mjs](meeting-loadout.test.mjs) · [meeting.test.mjs](meeting.test.mjs)
- [metrics.test.mjs](metrics.test.mjs) · [query-challenges.test.mjs](query-challenges.test.mjs) · [query-loadout.test.mjs](query-loadout.test.mjs)
- [query.test.mjs](query.test.mjs) · [sas-challenges.test.mjs](sas-challenges.test.mjs) · [sas-loadout.test.mjs](sas-loadout.test.mjs)
- [sas.test.mjs](sas.test.mjs) · [slot-audit.test.mjs](slot-audit.test.mjs) · [slots.test.mjs](slots.test.mjs)
- [trio.test.mjs](trio.test.mjs)

### Dokumentácia (7)

- [BACKLOG.md](BACKLOG.md) · [CHANGELOG.md](CHANGELOG.md) · [MERANIE.md](MERANIE.md)
- [ODOVZDANIE.md](ODOVZDANIE.md) · [PROGRESS.md](PROGRESS.md) · [PROGRESS_2.0.md](PROGRESS_2.0.md)
- [VYZVY.md](VYZVY.md)
