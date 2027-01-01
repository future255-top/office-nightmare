# Integrácia pre hlavného agenta

Pre ukladanie od MP13 použi prednostne [SAVE_FORMATS.md](SAVE_FORMATS.md) a [HANDOFF_2.md](HANDOFF_2.md). Udalosť difficulty pochádza z KS9.

## Poradie zapojenia

1. Prenes najprv čisté moduly v oddelenej testovacej zostave. Zachovaj relatívne importy a kódovanie UTF-8. Spusti overenie zdrojov. Ak sa B1, B2, D4, špecializácie alebo recepty zmenili, zosúlaď katalóg pred testom.
2. Vlož profil vedľa troch kampaní. Nová kampaň dostane jedinečný run, slot 1 až 3 a vlastnú ekonomiku. Žiadny obsah Archívu sa neprepisuje do kampane. Načítanie profilu nevyžaduje zmenu starého uloženia.
3. Doplň adaptér výsledkov na jediné miesto po potvrdení súboja a pred regeneráciou. Nespúšťaj druhé ukončenie ťahu. Zapoj príručku, C2, ukončenie kampane a čítačku. Nečakaj na žiadne dokumenty pri ukončení hry.
4. Po titulkoch sprístupni Archív. Voľný súboj používa openFight. Pre špeciálne výzvy vždy najprv prepare, pre denné openDaily a pre Uzávierku next z replayRush. Dočasné vybavenie poskytuje všetky štyri možnosti na hrdinu, z nich hráč vyberá tri. Bez povinnej hrdinky a dočasného príbehového II. Pri potvrdení výsledku profil overí príslušné pravidlá.
5. Prepoj lokálny PNG export až po potvrdení výsledku. Pred nasadením otestuj dotyk, obnovenie po páde, veľkosť denníka a skutočný boj. Balík neobsahuje zmeny enginu, mapu klikateľných miest klienta ani nové filmové súbory.

## Prvý zápis

```js
import {createProfile,commit,exportProfile} from './profile.mjs'
let profile=createProfile()
const e={type:'start',mode:'campaign',key:'r1-start',slot:1,run:'r1',difficulty:'Pracovný deň'}
const pending=commit(profile,e)
await persistAtomically(exportProfile(pending.profile)) // doplní klient
profile=pending.profile
```

Každá udalosť má type, mode a key. Kľúč je stabilný reťazec 1 až 160 znakov, písmená ASCII, čísla, podčiarkovník, spojovník a lomka. run a attempt sú jedinečné technické identifikátory bez lomky, najviac 80 znakov. V Uzávierke používaj najviac 64. Nikdy nevkladaj meno, e-mail ani celý objekt používateľa. Pridávaj iba uvedené polia.

| type | mode | Ďalšie polia a okamih |
|---|---|---|
| start | campaign | slot, run, difficulty pri novom behu |
| difficulty | campaign | slot, run, at ako 3, 6, 9 alebo 12, difficulty po potvrdení zmeny v C2 |
| kitchen | campaign | slot, run, visit 1 až 4 pri vstupe |
| battle | campaign | slot, run, attempt, setup, result |
| battle | free | attempt, setup, result |
| battle | special | attempt, setup, challenge ako CH-xx, result |
| battle | daily | attempt, date, version, result. Zostavu určí generátor zo začatého dňa |
| rush | rush | log po konečnej výhre, prehre alebo remíze. Nevysielaj battle za kolá |
| guide | príslušný bojový režim | inBattle true pri otvorení príručky počas rozhodovania |
| ending | campaign | slot, run, repeats ako počet opakovaní rovnakého výpočtu po prvom pokuse, pri siedmom pokuse 6. Potvrď po titulkoch aj pri preskočení |
| document | campaign | slot, run, source result, chapter a doc po preskúmaní prílohy alebo source kitchen podľa mapy C2 |
| document | menu | source archive a doc po zvolení konkrétneho spisu po titulkoch |
| secret | menu alebo aktuálny režim | area a steps výlučne z potvrdenej reakcie enterView |
| cosmetic | menu | id odmeny a on ako boolean, iba vzhľady |

## Súboj

setup obsahuje boss ako presné id z [catalog.mjs](catalog.mjs), team ako tri ID, deck ako deväť položiek a difficulty ako názov zmluvy. Karta obsahuje stabilné id a tier I, II alebo III. Iba pri III pridaj branch A alebo B. Nezamieňaj id karty za jej bojový key. Pri napojení modelu používaj boss.key, pri napojení profilu boss.id. Najmä KPI je pozícia 10, Archivist 11, corporate 15 s kľúčom 10.

```js
const result={
  outcome:'win',turns:2,start:[32,48,28],hp:[26,38,28],energy:[4,4],
  plays:[{turn:1,id:'chrono-posun'},{turn:1,id:'aegis-duplicity'}],
  ults:[],combos:[{turn:1,id:1}],healing:0,penalties:0,
  finish:'other',breaks:[]
}
```

Ukážka formátu je skrátená. Nejde o záznam skutočnej výhry. V produkcii vždy odovzdaj úplnú postupnosť.

- outcome je win, loss alebo draw. turns je počet začatých ťahov od 1. start a hp sú HP v poradí tímu pred prvou akciou a po poslednej. energy je počiatočná energia každého ťahu. Štíty sa do hp nerátajú.
- plays zachováva poradie vyriešených kariet bez stornovaných krokov. ults nesie ID pôvodcov každej skutočnej ulti. combos zapisuje potvrdené dokončenia receptu, jedenkrát za ťah na ID. Tajné 46 až 55 podľa synergy, odmenové 56 až 85. Efekt tajnej trojice obmedzuje engine. Neukazuj priebežný postup receptu.
- healing je súčet skutočne pripísaných HP, penalties počet udelených trestov. finish je passive pri víťaznom zásahu pasívnej schopnosti, inak other. breaks je množina prekonaných zámkov Admin (power, access, wall, heal, watch) alebo prerušená oprava Firewall (repair). Pri ostatných prázdne pole.
- Profil overí štruktúru a vybrané väzby. Engine zodpovedá za legálnu ruku, dostupnosť hrdinov v príbehu, cenu, RNG, zdroj posledného zásahu aj skutočný výsledok. Uzávierka má [samostatný kontrakt](BOSS_RUSH.md).

## Kuchynka C2

Overené podľa vetvy content-kitchen-story, room.mjs, objects.mjs a kitchen.mjs. Zober dávku z potvrdenia C2. Použi kitchenEvents(slot, visit, batch) z [kitchen-adapter.mjs](kitchen-adapter.mjs). Zachovaj pôvodné campaign a events. Pri recover sa odvodí návšteva, pri document sa overí príloha. Samotné inspect, otvorenie menu a obnovenie pozície nepridávajú nález. Od KS9 používaj výhradne packetEvents(slot, batch, decision) z contracts.mjs, ktorý obalí kitchenEvents a spracuje aj jedinú vlastnú udalosť difficulty. Neodvodzuj ju z príkazu.

| Návšteva | Po boji | object → doc |
|---|---|---|
| 1 | 3 | board → DOC-01, cupboard → DOC-02, manual → DOC-03 |
| 2 | 6 | table → DOC-04, laptop → DOC-05, door → DOC-06 |
| 3 | 9 | board → DOC-07, bin → DOC-08, laptop → DOC-09 |
| 4 | 12 | manual → DOC-10, cupboard → DOC-11, table → DOC-12 |

```json
{"campaign":"r1","events":[{"type":"document","key":"r1/1/document/DOC-01","source":"kitchen","mode":"campaign","visit":1,"object":"board","doc":"DOC-01"}]}
```

Nálezy DOC-13 až DOC-15 nevyžadujú kuchynku. Pre všetky existuje náhradná cesta cez Archív. Na zobrazenie používaj reader(profile.documents,profile.credits). Nevystavuj celý surový katalóg v návode. Prioritou zostáva jeden schválený koniec, bonusy sú samostatné prehrateľné scény.

## Export obrázka

render(canvas, input, 1350) alebo 1920 a následne await png(canvas). Vstup obsahuje mode, boss alebo size, pri výzvach challenge, team, difficulty, turns, losses, outcome, title a achievements ako získané ID. Povolené tituly sú v share.mjs. Pre kampaň a voľný súboj používaj pri výhre Nočná zmena, pre výzvu Riešiteľ výziev, v Uzávierke summary.title a inak Bez titulu. Tituly mimo Uzávierky sú návrhy. Pri zhode vzácnosti sa použije najnižšie číslo úspechu. Pri budúcich assetoch dodrž pôvod, lokálnu dostupnosť a povolenie exportu. Nesťahuj súkromné predlohy do verejnej vetvy.
