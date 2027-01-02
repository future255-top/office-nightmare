# Zapojenie KS48–KS60

Najprv použiť iba na vývojovej trase B11.11a. [Zdroj každého prechodu](SOURCES_5.md) a [podmienky pre tvorcu scén](FILM_5.md) dopĺňajú rozhrania KS47. Pred prijatím neprenášať nové polia do spoločného uloženia. Textový modul je voliteľný a neprideľuje odmeny.

## Závislosti

Zobrať zachovaný strom KS47 s jeho existujúcimi dátami a zmenami v tejto vetve vrátane learning-map.mjs. Nové súbory na prevádzku sú tieto.

| Použitie | Súbory |
|---|---|
| Potvrdenie, stav, výber | source5.mjs, journal5.mjs, flow5.mjs |
| Bod deja, prechody, ponuka v miestnosti | story5.mjs, room5.mjs |
| Výučba B03–B06 | inbox5.mjs, dashboard5.mjs, query5.mjs, sas5.mjs |
| Doplnkové reakcie a osobné rozhodnutia | echo5.mjs |
| Hranica profilu a tipy | return5.mjs |

V zostavení sledovať relatívne importy. Žiadny z týchto jedenástich súborov nečíta disk. Testovacie reference4, route5, demo5, matrix5, check5, verify-*, vzorové JSON a herné testovacie vstupy nepatria do klienta. Do api odovzdať celé moduly path (v2/campaign/path.mjs), combat (v2/live/combat.mjs), rewards (v2/campaign/opening-rewards.mjs), inbox (v2/campaign/inbox-opening.mjs) a hodnotu limits z docs/simulations/b3-abilities.mjs. Názvy hrdinov v príkazoch riadi engine. Textová časť pracuje s malými ID.

## Jeden krok

```js
import {confirmed} from './source5.mjs'
import {journal, answer, nextText, resume} from './journal5.mjs'
import {project, dispatch} from './flow5.mjs'

function enterKitchen(api, db, prior, current, channels = {}) {
  const x = confirmed(api, db, prior, () =>
    api.path.commitKitchen(db, prior, ['enter']))
  if (!x) return {game: prior, book: current}
  const book = project(api, current, {...x, seq: current.seq + 1}, channels)
  return {game: x.p, book, choice: dispatch(book, channels)}
}
```

1. Na novú hru vytvor journal(run, previous.profile) so samostatným ID priechodu. Pri úplne prvom spustení je druhý parameter prázdny. Vlož mode s hodnotou first, repeat alebo off. Pri už dokončenom prvom otvorení prenes potvrdenie 01 vrátane preskočenia do profile.archive. Kód rozdeľuje existujúce 02 na čakanie a potvrdenú voľbu v rovnakej fáze. Samotné otvorenie 02 nesprístupní hrdinu.
2. Hostiteľ identifikuje príkaz ID slotu, run a očakávanou revíziou. Sériovo zavolaj confirmed presne raz pre skutočný krok. Before je nezmenený predchádzajúci stav. Hodnotu null použi výhradne pri založení novej kampane. Pri čistých prechodoch ako next, choose, saveTurn a commitReward musí callback vykonať aj writeSave a vrátiť potvrdené p alebo null. Ostatné confirm a commit s úložiskom už zapisujú samy. Pri návrate použi len pôvodný objekt z previewKitchenReturn a rozhodnutie používateľa. Prázdny náhľad ani zrušenie sa nečíslujú.
3. Po úspechu odovzdaj do project celý prechod vrátane pôvodného db a pri Hydre a Keeperovi aj receipt z vykonanej combat.action. Neopakuj akciu pre výučbu. Seq je husté poradové číslo potvrdenia v rámci run. Rovnaké potvrdenie má rovnaké číslo. Pri prvom odmietnutí sa kontext nemení. Pri chybe po úspešnom zápise vždy dôveruj kampani, stíš doplnok a akciu neopakuj. X, frame a p obsahujú aj interné dáta. Pre hráča používaj výhradne dispatch, menu, povolené options, tipView a verejné hodnoty forecast.
4. Najprv dokonči alebo preskoč text otvorenej fázy. Dispatch určí vlastníka. Pri prvom zobrazení zavolaj answer so zachytenými run, seq, id, at, status a type offer. Po prečítaní vety volaj next, pri preskočení skip. Vždy sa viaž na pôvodný krok aj kurzor. Počas čítania je status offered. V archíve môže byť aj preskočená položka, v profile.read iba dočítaná. Na ďalší text sa pýtaj znova. Note je dobrovoľný cez optional true. Pri nečinnosti je výsledkom quiet. Žiadne blokovanie hry chýbajúcim filmom. Pre nedostupný film dispatch vráti text, prípadne skipMissing ukončí aktuálnu scénu bez označenia za prečítanú. ID 05b.K2 označuje vložený záznam, nie samostatný druhý nástup.
5. Serializuj knihu po každom rozhodnutí a posune kurzora. Hostiteľ musí overiť revíziu aj pri kliknutí počas rovnakého ťahu. Obnovuj len zhodnú snímku cez resume(json, run, seq). Pri obnove nepúšťaj project s novým číslom. Prerušený text pokračuje na tej istej vete. Resume je kontrola konzistencie pomocného stavu, neoveruje pôvod importu. Použi len dôveryhodné dáta. Produkčný atómový zápis spolu s hrou je úloha hostiteľa s agentom 4.
6. V room a room2 čítaj menu až po dokončení vstupu. Výmenu a obťažnosť prenechaj p.commitKitchen s potvrdením na rovnakom úložisku. Pri voľbe dialógu volaj choose(book,id,{idle,busy}) z echo5, potom rovnaký protokol offer a next. Idle je čas voľného ticha v sekundách. Po prvej spontánnej výmene ho vynuluj. Minimá sú 12 a 30 sekúnd, spoločný strop dva. Quiet platí pre túto návštevu. Nepúšťaj ešte druhý generátor KS47. Osobné časti sa počítajú až po dočítaní. Otázku možno zvoliť znova. Reakcie na prehru alebo zmenu tímu sa viažu na skutočný úsek. Na konci B06 nie je bežná odmena. ALL-07 kontroluje reunionReady a zatiaľ ho nespúšťaj.

## Súbeh a návrat

Pre BD42 priprav clientConfig a clientBridge podľa jeho INTEGRATION_4.md po uložení vstupu a uzamknutí Keeperovej ruky. Použi withBD(book, bridge, receiptBD, channels). ReceiptBD je vstup clientBridge vrátane written, source, kind, prior, current, ctx, vlastného BD seq a battleId. Pre akciu doplň frame. Neodosielaj ten istý paket cez KS47. Film alebo emotion vyhráva, nasledujú notice, reward, rozbehnutá reč speaking, otvorený text, nová hláška a ticho. Pri už vyslovenom vysvetlení nastav spokenLesson. Prehrávanie aj nevyužité hlášky uzatvára BD. Jeho klient v tejto verzii nepokrýva B03–B06. Pre tieto súboje nechaj BD vypnutý a používaj iba skutočné avíza z enginu.

Odchod z room zachytí lokálny bod návratu. Potvrdenie návratu z free6 vráti zodpovedajúce povinnosti, výber a čítanie do prvej návštevy. Uchová profilový archív, zároveň z neho neponúkne scény za aktuálnou hranicou. Po vstupe do room2 sa bod prvej návštevy ruší. Na novú kampaň preber iba profilové znalosti. Knowledge z return5 odlišuje vlastníctvo v profile v2 MP52 od viditeľnosti v priechode. CurrentDocuments musí pochádzať z potvrdených nálezov aktuálneho priechodu. Nezobrazuj plný názov tajného spisu pri vyzdvihnutí.

Pre tipy zostav loadingBank podľa INTEGRATION_4.md. Volaj tipsFor(apiTips,bank,book,screen,previous,random) s exportmi docs/loading/tips.mjs. Históriu aj dva texty ulož pri otvorení. Nová epocha po návrate odlíši staré kliknutie aj pri rovnakom screen. LoadingEvent s type ready len odblokuje tlačidlo. Výlučne type button a label Pokračovať so zhodnými run a screen po pripravení uzavrú načítanie. Pri obnove použi uložený stav a tipView.

## Vypnutie

Použi samostatný prepínač hostiteľa pred confirmed. Keď je vypnutý, vykonaj pôvodný herný príkaz raz, nevolaj doplnok ani druhý zapisovač. Pri chybe po potvrdení nevolaj herný príkaz druhýkrát. Chýbajúcu revíziu nepreskoč v živej knihe. Obnov zhodnú zálohu alebo pokračuj bez doplnku. Na vypnutie len výučby nastav mode off od založenia priechodu. Režim repeat zachováva filter KS47 a pamäť už dočítaných tém. Nevkladaj túto samostatnú knihu do poľa study MP52. To má vlastnú schému.
