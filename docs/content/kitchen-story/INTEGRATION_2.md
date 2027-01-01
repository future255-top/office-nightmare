# Príbehová os KS/1

Samostatné moduly ES bez závislosti od klienta. [Scenáre](campaign.mjs) obsahujú vstup, prechod, následok, rolu a väzbu na ďalšie miesto. [Schválené dialógy](approved.mjs) vychádzajú zo scenára 8A. [Mapa](LOCATIONS.md) a [biblia](STORY_BIBLE.md) sú určené tvorcom. Hráč má vidieť len povolený výber a aktuálnu repliku. Neposielať do textového panelu podmienky, réžiu, zoznam budúcich postáv ani katalóg.

## Začiatok

Pôvodný prológ V4 R4 pred menu i druhý prológ s voľbou zostávajú v klientovi. Po potvrdení prvej záchrany v zmysle **výberu cieľa** vytvor os. K oslobodeniu dôjde až po potvrdení výhry.

```js
import {startStory, current, advanceStory, combatLink} from './story-flow.mjs'
let s = startStory('slot1-run42', 'elixir')
const send = fields => {
  s = advanceStory(s, {...fields, revision: current(s).revision})
}
send({type:'select', team:['chronos','aegis','ember']})
console.log(current(s).scene.line.text)
send({type:'skip', id:current(s).scene.id})
console.log(combatLink(s).boss)
send({type:'win', battle:current(s).battle, freed:'elixir'})
console.log(current(s).scene.id)
```

Ukážka v pamäti vráti „Rozhodnutie bolo prijaté.“, hydra a B01-win. ID kampane zodpovedá kuchynke a profilu. Všetky príkazy nesú očakávanú revíziu zobrazenú v okamihu rozhodnutia. V klientovi zachovaj pôvodnú revíziu aj pri oneskorenom doručení dotyku.

## Kto riadi scénu

| Režim current(s).mode | Vstup hostiteľa |
|---|---|
| scene | Použi scene.id, index a line. Pole speaker označuje rečníka, record je text záznamu. Pri Hydre voice rozlíši hlavy. Pred a po replike možno čítať interné pokyny before a after. Príkaz next alebo skip s id posunie repliku alebo preskočí iba túto scénu. |
| select | Ukáž notice už pri predchádzajúcom bossovi, aj po preskočení a pri opakovaní. Pole required platí pre aktuálnu zostavu. Príkaz select s team overí tri ID. Prvý pokus dostane vstupný príbeh, ďalšie pokračujú priamo v boji. |
| fight | Odovzdaj riadenie súboju. Príkazy tejto fázy vyžadujú battle z current(s). Pri medziscéne pozastav vydávanie bojových príkazov a po uzavretí pokračuj v tom istom pokuse. |
| stop | Po potvrdení riadnej odmeny v kampani pošli continue. Voliteľné reaction je jedno ID zo zoznamu reactions. Automatický výber poskytuje reaction(s)?.id z continuity.mjs. Bez ID sa nič nevloží. |
| kitchen | Otvor existujúcu návštevu C2. Po jej potvrdenom ukončení pošli exit so snapshot zo save(kitchenState). Voliteľné echoes zapne krátke dohry na odchode. |
| decision | Pošli answer s value zo zoznamu decisions. Názvy volieb sú v prompts. Náhľad dovolí len back. Potvrdenie po allow vyžaduje samostatné confirm. Pri ňom možno zapnúť echoes pre Nexus. |
| complete | Záverečný záznam už odišiel do radu udalostí. Otvor menu a čítaj sprístupnené bonusy z aktuálneho profilu. |

V tabuľke sú názvy príkazov malými písmenami. Používaj presné kľúče ukážky. Fáza closing je vnútorná, až po poslednú repliku vidno režim scene. Dlhé vety rozdeľ cez pages z pace.mjs. Index čítania patrí celej replike. Ak klient stránkuje, ulož aj pozíciu na stránke do vlastného stavu.

## Hranica s bojovými hláškami

1. Len pre príbehovú kampaň. Pri prvom vstupe do fight vytvor jeden pokus cez startDialogue s údajmi z combatLink. Potrebné nastavenia druhého agenta doplní hostiteľ. Po medziscéne nadviaž na existujúci pokus, bez nového štartu alebo rozdania. Pole battleId je lokálne označenie pokusu. Pre profil a nevratné zápisy prideľ vlastné trvalé ID aj po návrate k staršej revízii.
2. Profil berie order[stage-1].id, simulátor jeho key, bojové dialógy používajú combatLink(s).boss. Napríklad KPI → kpi, Archivist → archivist, Replicator → replica, Admin → admin, corporate → architect. Pozíciu 10 z D4 nikdy nezameň za starý kľúč 10.
3. Bežné bojové hlášky, výučba a počty hlášok ostávajú u druhého agenta. Pri prechode, potvrdenej schopnosti alebo výsledku rezervovanom pre príbeh odovzdaj aj jeho modulu celý rámec s blocked nastaveným na true. Uchová si výsledok bez súbežnej repliky. Neprehrávaj samostatne jeho storyLines pre ten istý okamih. Spoločný rozpočet hlášok eviduje hostiteľ. Pri strate, ukončení a nerozhodnom výsledku nevkladaj dohru víťazstva.
4. Pre stage 2–14 odošli phase iba pri skutočnej zmene fázy, najviac raz. Pri Hydre je text v katalógu len rezervou. Po úspešnom ručnom použití schopnosti odošli power s hero a alive podľa skutočnej zostavy pri potvrdení. Neposielaj pri samotnej dostupnosti. Reakcia na použitie má prednosť pred ďalším prechodom v rovnakom ťahu. Ostatné potvrdené udalosti uchovaj v poradí v transakcii hostiteľa. Pri už skončenom súboji neprehrávaj oneskorenú bojovú hlášku. Meno schopnosti čítaj cez witnessPower(stage, hero, powers) z katalógu druhého agenta.
5. Príkaz loss po uzavretom neúspešnom pokuse vráti výber s povinnou postavou. Prerušenie aplikácie je obnova uloženého pokusu, nikdy loss. Príkaz win odošli výhradne po skutočnej výhre, pri pozíciách 1–7 s freed podľa B1. Pri ďalších bojoch pole vynechaj. Použitie schopnosti v prehratom pokuse nemení verziu nasledujúcej výhry. Výhry a ekonomické odmeny zapisuje kampaň.
6. Záchrana používa samostatný osobný kontakt mimo bojiska. Podrobnosti čítaj cez describeRescue(hero, {byId, abilities, rank}) z rescues.mjs. byId je mapa B2, abilities je objekt B3, rank(id) vracia potvrdenú trvalú úroveň. Pri vetvenej III dodaj aktuálnu klientsku projekciu tieru konkrétnej vetvy. Neprenášaj návrh III zo staršieho katalógu do hry. Pri zmene výbavy alebo hodnôt vykresli nové údaje.

## Architekt

Pri Pracovnom dni sú orientačné hodnoty 240, 144 a 96 HP. O vyslaní udalostí vždy rozhodne engine. V KS nie je výpočet HP, tlaku, štítu ani obťažnosti. Ak boj skončí bez prechodu, nevymýšľať dodatočný prechod.

- Pošli doors s unavailable ako úplným zoznamom postáv neschopných zúčastniť sa medziscény. Pri vyradenom členovi potrebnom pre pôvodný dialóg nastúpi záznam druhých dverí. Scéna prebieha mimo bojových pozícií.
- Pošli support s pair ako dvoma rôznymi ID posíl a passive ako tretím. Z ostatných štyroch vznikne zoznam offstage. Neobsadzujú pozície ani nespôsobujú účinky. Nezverejňuj recepty kombinácií.
- Po prvom potvrdenom výsledku posledného protokolu v pokračujúcom pokuse pošli protocol s outcome interrupted alebo resolved. Ďalšie opakovania ostávajú v bežnom boji. Pri výhre postupuj priamo k win.

## Kuchynka, profil a bezpečné uloženie

[Zmluva C2](INTEGRATION.md) ostáva platná. Kampaň vedie rovnaké ID, poradie záchran a pôvodnú víťaznú trojicu. Vstupný dialóg spustí výhradne kuchynka. Po jej odchode readExit preverí návštevu, poradie, osobné kapitoly a poznámky. Do reakcií sa počítajú len prílohy nájdené v tomto priechode. Profilové nálezy zo starších kampaní sa neprezrádzajú. C2 sprístupní neskoro zachráneným postavám najbližšiu kapitolu bez núteného čítania.

- Produkčný vstup je await commitStory(s, command, persist). Funkcia persist dostane campaign, expected, revision, snapshot a events. V jedinej transakcii over revíziu príbehu a hostiteľa, ulož celý KS/1, stav kampane, C2, presný stav boja, čakajúce udalosti a dialógy. Pri chybe vyhoď výnimku. Použi novú hodnotu až po úspechu. Pri obnove restoreStory(snapshot) nepridelí odmeny. Kontrolný súčet odhaľuje náhodné poškodenie. Uloženia vyžadujú dôveryhodný zdroj.
- Profilová schéma pri fd0b4029 má v story iba phase, seen a notes. Použi profileStory(s) ako súhrn pri odchode z C2 a medzi návštevami. Počas návštevy platia čerstvé notes z C2. KS/1 patrí do samostatného záznamu so spoločným potvrdením alebo do budúcej verzie schémy. Bez neho nemožno obnoviť konkrétnu repliku. Pri zmene ID či poradia migruj verziu aj zálohy.
- Na návrat do kuchynky ponechaj stav príbehu **pred exit**, zodpovedajúce uloženie miestnosti a kampaň. Po upozornení a potvrdení obnov tento bod aj s C2 cez jeho príkaz return. Po novom odchode vytvor nový exit. Nevracaj profilové nálezy ani počítadlo trvalých ID.
- Novší profil má packetEvents(slot, packet, decisionId) v contracts.mjs. Spracuje aj zmenu difficulty. Nekombinuj ho so starším kitchenEvents ani s druhým ručným odoslaním zmeny. Pri dokončení END-6 doplň slot do udalosti ending z transakcie, repeats je 6. Funkcia endingEvents(s,slot) predstavuje ten istý obsah po potvrdení. Neodosielaj oboma cestami.
- gallery(saveStory(s)) vráti len uzavreté scény, pri opakovanom ID ich poslednú verziu. Prehranie nič neúčtuje. Pri otvorení archívu vždy znovu volaj available(profile) a replay(profile,id) z bonuses.mjs. Profil udeľuje RWD-15 ako poznámku, RWD-30 ako obed, ORIGIN za celý spis a RWD-60 po titulkoch a všetkých úspechoch. Tento modul nič neodomyká sám.
