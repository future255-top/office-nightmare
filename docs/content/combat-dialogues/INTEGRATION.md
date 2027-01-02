# Mapovanie ID a pôvodný výber BD9

Pre živé udalosti používaj [aktuálny integračný postup BD18](HANDOFF_2.md). Priamy výber nižšie je staršie rozhranie. Jeho výnimky zachytáva nový modul safe.mjs.

Modul [dialogue.mjs](dialogue.mjs) beží bez knižníc v prostredí s ES modulmi, `structuredClone` a `Object.hasOwn`. Nepoužíva hodiny, DOM ani generátor náhody hry. Adaptér v klientovi patrí hlavnému agentovi.

## Prvý súboj, obnova a opakovanie

Príklad sa dá spustiť z tohto adresára cez `node --input-type=module`.

```js
import {startDialogue, restoreDialogue} from './dialogue.mjs'

const party = ['hex', 'chronos', 'aegis']
const battleId = 'c17/a1/auditor'
const options = {boss:'auditor', party, battleId, seed:1, mode:'story', attempt:1}
const run = startDialogue(options)
const base = {battleId, phase:1, alive:party}
const open = {...base, seq:1, turn:1, events:[{type:'open'}]}
console.log(run.advance(open).map(l => l.speaker))

const saved = JSON.parse(JSON.stringify(run.save()))
const resumed = restoreDialogue(saved, battleId)
console.log(resumed.advance(open)) // []
const step = {...base, seq:2, turn:3, events:[
  {type:'powerUsed', actor:'hex', power:'Právna medzera'},
  {type:'denied', mechanic:'finding'}
]}
console.log(resumed.advance(step).map(l => l.speaker))
resumed.advance({...base, seq:3, turn:4, outcome:'loss', alive:[], events:[]})

const nextId = 'c17/a2/auditor'
const retry = startDialogue({...options, battleId:nextId, attempt:2}, resumed.history())
console.log(retry.advance({...open, battleId:nextId, events:[{type:'retry'}]}).map(l => l.speaker))
```

Pri tejto vzorke zaznie postupne Auditor, po obnove ticho pri opakovanom rámci, potom Hex a Auditor pri úspechu schopnosti. V novom pokuse hovoria Auditor a Chronos. V inej vzorke môže Hex vystúpiť už pri úvode a tým minúť svoj hlas pre tento boj.

## Kontrakt

- `startDialogue(options, history = [])` vytvorí izolovaný pokus. `boss` a tri rozdielne ID v `party` sú z [roster.mjs](roster.mjs). Klient mapuje vlastné ID výslovne. Index na obrazovke nemá vplyv na identitu.
- `battleId` musí jednoznačne určiť kampaň, pokus a boj. `seed` je bezpečné celé číslo pre dialógy. `attempt` začína na 1. Predvolené hodnoty sú `mode:'story'` a `tutorial:false`. Režim `free` vypína výmeny D4. Povinnú zostavu pre vstup do príbehu kontroluje hra.
- `advance(frame)` prijíma čisté JSON údaje. Odovzdaj jeden súbor súčasných udalostí v poli `events` po vyriešení účinkov. Poradie udalostí rozhoduje pri zhode priorít. `seq` začína na 1 a rastie o 1. `turn` začína na 1, môže sa zopakovať alebo preskočiť prázdny ťah. `phase` neklesá. Hydra má 1 fázu, Architekt 3, ostatní 2. `alive` je podmnožina predošlých živých členov po vyhodnotení. Vzkriesenie nie je súčasťou tejto verzie.
- `outcome` je bežne `active`. Pri `win` vznikne príležitosť `defeated` a `victory`. Samostatné tvrdenie `defeated` počas boja nestačí. Pri `loss`, `quit` a `draw` už nikto nehovorí. Koncový rámec uzavrie pokus. `blocked:true` vyhradí ticho teraz aj počas nasledujúceho ťahu, napríklad pre návod alebo začiatok scény.
- Výstup je `[]` alebo jedna až dve položky `{id,speaker,text}` v poradí prehrania. Vykresli ich postupne ako obyčajný text pri príslušnej postave bez blokovania vstupu. Pri oneskorení znova skontroluj súboj, fázu a živých rečníkov. Zastaranú výmenu zahoď. Posledné slovo porazeného patrí pred odstránenie jeho portrétu. Prednosť má vždy scéna.
- `catalog` je nemenný zoznam skupín. Každá obsahuje `id,kind,boss,event,phase,lines` a podľa potreby `hero,power,mechanic,first,last,combo,ally`. `boss:null` znamená ľubovoľného protivníka, `phase:0` všeobecné použitie v platných fázach. Replika má vlastné ID a dedí podmienky skupiny.

## Mapovanie udalostí

Každá udalosť má pole `type`. Ďalšie polia podľa tabuľky. `amount` vyjadruje skutočný kladný celočíselný účinok po obmedzeniach. Vynechaj náhľad, zrušenú akciu aj nulové liečenie. Pri presmerovaní použi konečný cieľ.

| type | Vstup a okamih |
|---|---|
| `open`, `retry` | Prvý ťah, prvý alebo ďalší pokus. |
| `firstHit`, `heavy` | `actor, amount` po prvom zásahu do HP bossa alebo významnej strate jeho HP. Prah určuje hra. Bez známeho pôvodcu neposielaj tieto udalosti. |
| `strike`, `blocked` | Kladná strata HP po útoku bossa s `amount` alebo úplné zastavenie celého útoku. Pri druhom sa množstvo nevyžaduje. Toto je iné pole ako `frame.blocked`. |
| `mechanic`, `denied` | `mechanic` z tabuľky nižšie. Po potvrdenom účinku alebo jeho zmarení. |
| `phase`, `cycle` | V prvom rámci s novou fázou. Hydra používa `cycle` pri opakovaní cyklu najskôr v 4. ťahu. |
| `critical` | Boss dosiahol kritické HP. |
| `hit`, `ultimate` | `actor` po zásahu hrdinu s `amount` alebo po vykonaní ulti aj bez poškodenia. |
| `protect`, `heal` | `actor,target,amount`. Dvaja rôzni živí kolegovia. Môže reagovať pôvodca alebo príjemca podľa roly v [heroes.mjs](heroes.mjs). |
| `threat`, `criticalHero`, `danger` | `target`. Na adresnú hrozbu a vlastné kritické HP reaguje cieľ. Na ohrozenie spojenca reaguje iný živý člen. |
| `combo` | `first,last,combo,actor`. Smer podľa [KOMBA](../../simulations/b8-campaign/KOMBA.md), presný názov a `actor === last`. Napríklad `{type:'combo',first:'chronos',last:'aegis',actor:'aegis',combo:'Časový štít'}`. |
| `flaw`, `powerReady`, `powerUsed` | `actor` pri odhalení chyby, navyše `power` pri dostupnosti a potvrdenom použití. Skutočné použitie sa zapamätá aj pri prekrývaní výučbou. |
| `forecast`, `repeatForecast`, `secondMiss` | Architekt oznámi predpoveď v prvej fáze, v druhej zopakuje rovnaký predpoklad alebo sa druhýkrát pomýli. |
| `support` | V tretej fáze `ally` označuje skutočnú pomoc jedného zo siedmich mimo pôvodnej trojice. Reaguje iba Architekt. |
| `charge`, `interrupted`, `protocolHit` | Tretia fáza, nabíjanie, prerušenie alebo reálny zásah Posledného protokolu. Iba zásah vyžaduje `amount`. |

| Poradie | boss | mechanic | Výmena v príbehu |
|---:|---|---|---|
| 1 | hydra | dataProtection | |
| 2 | keeper | overtime | |
| 3 | inbox | spam | |
| 4 | dashboard | refresh | |
| 5 | query | rollback | |
| 6 | sas | records | |
| 7 | meeting | silence | |
| 8 | firewall | protocol | |
| 9 | auditor | finding | hex · Právna medzera zrušila príplatok alebo nález |
| 10 | kpi | goal | aurora · Svetlo pravdy zrušilo štít za cieľ po jeho získaní |
| 11 | archivist | seal | |
| 12 | replica | copy | nox · Odhalenie originálu zastavilo jeden cyklus kopírovania |
| 13 | admin | lock | nexus · Neoprávnený prístup vrátil zadržanú vrchnú kartu a odstránil zámok |
| 14 | hallucination | illusion | |
| 15 | architect | prediction | Iba fázy 1 a 2 |

Názvy schopností musia zodpovedať `powers` v [story.mjs](story.mjs). Modul nerozhoduje o štítoch, kartách, kľúčoch ani výsledku boja. Zamlčané informácie ako budúce karty sem neposielaj.

## Výber a ticho

Maximálne štyri repliky bossa a dve od rôznych hrdinov podľa [diskusie](../../simulations/b8-campaign/DISKUSIA.md). Jedna výmena dvojice minie obe miesta hrdinov. Pri voľnej kapacite ju pripustí približne pätina hodnôt výberu pri kombe. Príbehová výmena spotrebuje jedno miesto na každej strane. Tutoriál obmedzí výber na 2 + 1 a vynechá oba druhy rozhovorov. Nezávislé reakcie môžu zaznieť spolu.

Repliky nespúšťaj na každý ťah. Medzi výstupmi je celý ťah ticha. Z jednej dávky vyhrá jediná situácia. Najvyššie stojí potvrdená výhra, potom použitá schopnosť, fáza a prerušenie protokolu. Presné váhy uvádza `priority`. Limit, vyčerpaný hlas a odstup platia aj pri dôležitej udalosti. Zmeškané vety sa nehromadia. Každý typ môže zaznieť raz, pri `phase` raz pre každú dosiahnutú fázu. Zoskup súbežné návrhy do jediného rámca, modul nepozná nasledujúci rámec.

## Uloženie a bezpečné pokračovanie

1. S potvrdeným krokom hry ulož `save()` vrátane `config, initial, log, state` a verzie `bd-sk-2` v rovnakej revízii. Denník má lineárnu veľkosť, prenášaj len nevyhnutné údaje. Zachovaj poslednú platnú kópiu, kým nový zápis neoveríš.
2. Pri otvorení skontroluj príslušnosť ku kampani, zostavu, pokus a postup hry. Zavolaj `restoreDialogue(snapshot, battleId)` so známym ID z hry. Obnova znovu prejde denník bez zobrazovania, overí výsledok a vráti bežiaci modul. Identická repríza rámca vráti `[]`. Zachovaj poradie polí JSON.
3. Neznáma verzia, nezrovnalosť po obnove, iný boj, neplatná fáza, medzera v poradí alebo konfliktná repríza vyvolajú chybu. Pri chybe ponechaj priebeh hry, skús zhodnú platnú zálohu alebo stíš dialógy do ďalšieho súboja. Ide o kontrolu konzistencie. Pravdivosť nahlásených udalostí zodpovedá klientovi. Pri zmene katalógu alebo pravidiel výberu zvýš verziu a rieš migráciu.
4. Pri novom pokuse zmeň ID a `attempt`. Prenes iba `history()` s najviac 48 ID skupín v rámci kampane. Uchováva posledný variant pre kombináciu súpera, udalosti, typu, fázy záznamu a rečníkov. Pre novú kampaň začni s prázdnou pamäťou. Ani jedno ID nemení bojové rozhodnutia Architekta.
