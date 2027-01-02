# Odovzdanie BD19–BD29 · Správanie bossov a reakcie

Vetva `content-combat-dialogues` vychádza z [BD18](https://github.com/future255-top/office-nightmare/commit/471edb6f60e7307bbff165a8040bdbe932530195). [Záloha pred BD19](https://github.com/future255-top/office-nightmare/tree/backup/content-combat-dialogues-bd18-471edb6f). Meranie používa [v2-3d na ff5d6e79](https://github.com/future255-top/office-nightmare/commit/ff5d6e79f9207691a401f5950e4e3f98040810fa). Prevziať revíziu BD29 obsahujúcu tento dokument. Bez zlúčenia a nasadenia.

**Odporúčanie pre hlavného agenta** je ponechať správanie D5 a samostatne otestovať rozšírený príjem udalostí s časovaním `adaptive`. Voľby správania v tejto vetve sú hypotézy. Automatické zapnutie v kampani by zmenilo výsledky aj tam, kde to nebolo zámerom.

## Čo sa podarilo overiť

|Oblasť|Výsledok|Dôkaz|
|---|---|---|
|BD19–20|15 bossov, 45 položiek základných akcií podľa modelov a 35 obmien. Všetky sa vyskytli. 5 817 pokusov, navyše 28 kontrol nového rozdania na bossa.|[Mapa](MAPA.md), [konfigurácia](behaviour.json), [sekvencie](PREDVIDATELNOST.md), [frekvencie](patterns.json)|
|BD21|Štyri úrovne, 625 výberov, 625 volaní výberu cieľa a 22 823 prepočtov vrátane kandidátov. Bez zakázaného čítania na sledovaných hraniciach.|[Rozsah sondy](INTELLIGENCE.md), [polia](visibility.json)|
|BD22–23|15 návrhov osobností. Tri režimy pamäte pri 48 odvetách posledných dvoch bossov, všetkých 144 prehratí so zhodným bojovým záznamom.|[Osobnosti](profiles.mjs), [pamäť](PAMAT.md), [výsledky](recall.json)|
|BD24|50 130 posledných avíz pred protokolom bez rozdielu síl. Sleduj skoré straty, zmenu cieľa po bloku a dlhé slučky.|[Definície](RIZIKA.md), [prípady](risks.json)|
|BD25|8 štýlov hráča × 210 otvorení × 4 režimy, spolu 6 720 izolovaných súbojov.|[Štýly](STYLY.md), [dáta](styles.json)|
|BD26|30 smerových receptov porovnaných s D5, 23 v prirodzených aktívnych oknách. ID 56, 57, 68, 69, 70, 72, 77 overené cielene. Pôvodný katalóg postačuje.|[Udalosti](UDALOSTI.md), [recepty](rewards.mjs)|
|BD27|Zhodné odtlačky na 336 cestách s 253 395 krokmi na každej strane. Tri nové načasovania aj obe kontroly. Pri adaptívnom režime v bežnom boji priemer 3,60 repliky bossa a 1,47 tímu. 61 rozhovorov zo 4 414 oproti 35 v BD18.|[Ticho](TICHO.md), [rozpis](silence.json)|
|BD28|3 126 párovaných vstupov × 4 režimy, 12 504 skutočných simulácií. Samostatne 504 celých ciest B10 s 8 719 pokusmi vrátane odvety.|[Obťažnosti](POROVNANIE.md), [dáta po bossoch](contracts.json)|

Vzorky sa prekrývajú a rovnaké rozdania sa zámerne prehrávajú. Počty nesčítavať ako unikátne boje. Základný Pracovný deň dokončil 167 zo 168 ciest bez limitu a aj poslednú po opakovaní. Na Nadčasoch (103 % HP, 105 % sila) sa päť ciest zastavilo na Inboxe a jedna pri Architektovi. V Home Office prešlo 168 zo 168. Čísla patria modelovým hráčom. Nie sú hodnotením frustrácie ľudí ani predikciou ich úspešnosti.

## Čo preveriť pri každom bossovi

|Boss v poradí D4|Najbližší hráčsky test|
|---|---|
|1 Hydra|Ponechať pevný prvý cyklus. Zistiť, či hráč rozpozná prerušenie ochrany pred prvým 1a.|
|2 Keeper|Úvod sa zopakoval pri všetkých 125 odvetách. Preveriť zrozumiteľnosť druhého Nadčasu a zmenu cieľa.|
|3 Inbox|Priorita pre Nadčasy pred prvou kuchynkou. Overiť, či hráč chápe nový cieľ 3a po pridaní štítu.|
|4 Dashboard|Na Nadčasoch výhry 48 → 65 zo 68 už pri statickej preferencii. Samostatne preveriť frekvenciu 4a a poškodenie zdroja.|
|5 Query|Porovnať striedanie aktérov pri 5a s prerušením návratu dvoma po sebe idúcimi zásahmi.|
|6 SAS|Pri nemennom úvode overiť, či hráči využijú varovanie pred súčtom a odstránia záznamy.|
|7 Meeting|161 z 348 pokusov malo sériu na jeden cieľ. V Pracovnom dni klesli výhry zo 63 na 55 zo 70. Oddeliť tlak od poradia hlasovania.|
|8 Firewall|Zopakovať osem označených slučiek a dve skoré vyradenia. Sledovať prerušenie opravy aj pri krytí.|
|9 Auditor|Porovnať správne striedanie aktérov a zásah Hex. Nepripísať jej zrušenie nálezu bez dôkazu.|
|10 KPI|Pri 11 slučkách zmerať čas obnovy štítu, prínos Aurory a presný okamih červenej hranice.|
|11 Archivár|Chýba prirodzená odveta v základnej vzorke. Overiť vypršanie štítu a spätnú väzbu po pečati na cielenom pokuse.|
|12 Replikátor|Overiť duet bez dvoch vzoriek a odlíšiť prerušenie od zásahu Nox.|
|13 Administrátor|219 z 378 pokusov obsahovalo zmenu cieľa po bloku. Odlišovať zmenu adresáta od odomknutia kľúčom či Nexus.|
|14 Hallucination Engine|51 zo 75 odviet má zhodný úvod. Sledovať čítanie hodín aj pri známej úlohe. Pamäť ponechať len pre úvod.|
|15 Architekt|21 skorých vyradení v 519 pokusoch, 52 opakovaných omylov zo 158. Zachovať možnosť znova vyvrátiť predpoklad. Samostatne preveriť Elixir 50003.|

**Najväčšie obmedzenia** sú opakované rozdania skorých bojov, iba 11 extrémov od 40 ťahov, chýbajúca prirodzená ukážka siedmich receptov a absencia ľudského testu. V diagnostike 193 ťahov zostalo až 82 tichých ťahov oproti pôvodným 159. Hranice boli ladené aj na tomto prípade. Ďalšie vety nepridávať automaticky. Pri hráčskom teste porovnať pôvodných 0,79 % rozhovorov s cieľom 1–2 % a sledovať preskočenia. Sonda prístupu neoveruje všetky vnútorné výpočty základného zámeru ani budúci klient.

## Integrácia bez zmeny bojových pravidiel

1. Hlavný agent prevezme iba potrebné moduly v rovnakom adresári. `safe.mjs`, `adapter.mjs`, **`events.mjs` a `rewards.mjs` aj pri vypnutom rozšírení**, `memory.mjs`, `timing.mjs`, `dialogue.mjs`, `roster.mjs`, `lines.mjs`, `bosses.mjs`, `heroes.mjs`, `pairs.mjs`, `story.mjs`, `architect.mjs`, `context.mjs` a `relationships.mjs`. Zachovať relatívne ES importy. Node sondy, výsledky a boti ostanú mimo klienta.
2. Vychádzať z [BD18](HANDOFF_2.md) a [zmluvy BD26](UDALOSTI.md). Priradiť ID modelu D5 a identitu zostavy. Pri KPI je `model:11`, pri Archivárovi `model:10`. B11 v referenčnej verzii pokrýva len prvé dva boje. Začať nimi a rozširovať až po potvrdení zdrojových polí.
3. Na začiatku pokusu vytvoriť jeden mostík. Produkčný predvolený režim vetvy ostáva BD18. Pre porovnanie použiť rovnakú vstupnú udalosť a samostatné pamäte každého režimu. Semeno dialógov nesmie čerpať hodnoty z bojového RNG.
4. Najprv dokončiť herný krok, potom odovzdať kópiu potvrdeného okna `source:'commit'`. V jednom pokuse rastie `seq` od 1 bez medzier. Zásah je po štítoch, `recipes` obsahuje iba novo vyhodnotené ID, `effect` je potvrdený výsledok. Bez dokladu pole vynechať. Neodosielať skúšobné ťahy AI. Nikdy nezapisovať výber textu do boja.
5. Prečítať `next(view)` iba pri rovnakej scéne, zostave, poradí, fáze a živých. Pri prerušení uložiť `save()` s príslušným potvrdeným krokom. Obnoviť s rovnakými možnosťami a snímkou. `memory()` priradiť ku kampani po ukončení pokusu. Pri inom pokuse odovzdať iba túto pamäť. Neprepínať časovanie uprostred uloženého pokusu. Pri chybe nechať ticho a pokračovať v hre. Na návrat k BD18 pri novom pokuse vynechať `liveEvents` a zvoliť `reserve`.
6. V izolovanej simulácii možno porovnať `profiles.mjs`, `variants.mjs`, `recall.mjs` cez `bench.mjs` a `compare.mjs`. Pred ďalším experimentom zachovať D5 ako kontrolu. Nikdy nevkladať tieto testovacie úpravy do produkčného enginu.

```js
import {dialogueBridge} from './safe.mjs'
const cfg = {campaignId:'c17', battleId:'c17/keeper/2', attempt:2, seed:42,
  boss:'keeper', party:['aegis','chronos','ember'], mode:'story',
  liveEvents:true, timing:'adaptive'}
const bridge = dialogueBridge(cfg)
const state = {boss:100,maxBoss:100,ward:0,
  team:cfg.party.map(id=>({id,hp:30,max:30,shield:0}))}
const packet = {source:'commit',model:2,battleId:cfg.battleId,
  seq:1,turn:1,phase:1,outcome:'active',
  steps:[{confirmed:true,action:'start',before:state,after:state}]}
const count = bridge.accept(packet)
const view = {...packet,party:cfg.party,alive:cfg.party}
const first = bridge.next(view)
const saved = JSON.parse(JSON.stringify(bridge.save()))
const resumed = dialogueBridge(cfg,null,saved)
const duplicate = resumed.accept(packet)
```

Ilustračná snímka používa zjednodušené HP. V tomto príklade prídu dve repliky. Prvá má ID `b.keeper.retry.3.1`. Po obnove čaká druhá,  `duplicate === 0` a `resumed.status().fault === null`. Už prečítaná veta sa nezopakuje.

## Kontrola prevzatia

[Reprodukcia a príkazy](REPRODUKCIA.md). Prešlo 51 z 51 automatických testov. Sedem výsledkových JSON bolo znovu porovnaných po bajtoch. Pôvodný aj adaptívny mostík prehrali zhodných 20 diagnostických pokusov a 384 rámcov s rovnakým odtlačkom. Pôvodný mal 95 prevzatých viet a 144 obnovení, adaptívny 93 a 142. Zhodovali sa aj ID a poradie účastníkov všetkých 30 receptov so simulátorom. Ide o overenie izolovaného modulu. Prepojenie s klientom, zlučovanie a vydanie ostávajú hlavnému agentovi.
