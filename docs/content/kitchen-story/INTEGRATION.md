# Zapojenie kuchynky do kampane

Rozhranie [kitchen.mjs](kitchen.mjs) používa obyčajné dáta, ES moduly a `structuredClone`. Obsah je v lokálnych exportoch. Integrátor číta stav, zmeny posiela ako príkazy zložené z hodnôt JSON. Každý príkaz môže zlyhať. Vtedy ostáva platný pôvodný stav.

## Prvý vstup v pamäti

```js
import {create, step, view, save, restore} from './kitchen.mjs'

let state = create('slot1-run42')
state = step(state, {
  type: 'enter', win: 3,
  team: ['chronos', 'aegis', 'ember'],
  rescued: ['elixir', 'oracle', 'hex']
})
console.log(view(state).active.text)
state = step(state, {type: 'skip'})
state = step(state, {type: 'inspect', object: 'board'})
console.log(view(state).panel.doc)
state = restore(save(state))
console.log(view(state).people.length)
```

Očakávaj prvú repliku Ember, DOC-01 a šesť ľudí. Na skutočný zápis použi nižšie uvedené `confirm`.

## Vstup do miestnosti

1. Vytvor jeden stav na rozohratú kampaň cez `create(id, difficulty)`. ID musí byť jedinečné naprieč slotmi a novými štartmi, 1 až 80 znakov ASCII z písmen, číslic, podčiarkovníka a spojovníka. Predvolená zmluva je Pracovný deň.
2. Po potvrdení výhry, riadnej odmeny a prípadnej záchrany pošli `enter`. Pole `win` postupuje 3 → 6 → 9 → 12. Kumulatívne `rescued` zachováva poradie predchádzajúcich záchran, s dĺžkami 3, 6, 7 a 7. Legálnosť trasy určuje kampaň. Kuchynka podporuje aj iné poradia a kontroluje jedinečnosť, prítomnosť a nadväznosť.
3. `team` je skutočná víťazná trojica. Po 3. a 6. výhre v nej nesmie byť práve zachránená postava. Po 9. vyžaduj Hex, po 12. Nox. Pri vstupe sa všetci prítomní vrátia s plnými HP bez vyradenia či zranenia. Prenes `health` do kampane vrátane rezervy.
4. Odovzdaj trvalé zmeny ako `updates`, mapu ID karty na objekt s `tier` I, II alebo III. Iba III vyžaduje `branch` A alebo B. Prvé tri karty každej postavy sa založia automaticky. Štvrtú pridaj až po skutočnom odomknutí. Vstupy schvaľuje kampaň. Rešpektuj veľkosť písmen v exporte `cards`. Neprenášaj dočasné II povinnej hrdinky z D5.
5. Pri 9. a 12. víťazstve pridaj `wins` so všetkými desiatimi počtami výhier vrátane práve skončeného boja a `salt` ako nezáporné bezpečné celé číslo z kampane. Základná karta I mimo víťaznej trojice prejde na II. Prednosť má najmenej výhier spomedzi oprávnených hrdinov, zhodu rieši zvyšok po delení počtom kandidátskych kariet v poradí `cast` a `cards`. Tento krok vykoná iba kuchynka. Hostiteľ zapíše výsledok raz. Ak chýba kandidát alebo vstup, vstup do miestnosti zlyhá bez zápisu. Diagnostikuj zdrojové dáta a ponechaj predošlú zálohu.

## Ovládanie

Zobrazuj len to, čo vráti `view(state)`. Neponúkaj vopred neodomknuté mená, texty ani archívne záznamy. Všetky príkazy majú pole `type`.

| Príkaz a polia | Správanie |
|---|---|
| next, skip, pause | Ďalšia replika, preskočenie vstupu, odloženie kapitoly alebo ukončenie rozhovoru na pozadí. Vstup možno pozastaviť jednoducho zastavením časovača. |
| chapter · id | Ponúkni položky z chapters, po jednej na hrdinu. Rozčítaná kapitola pokračuje na uloženej replike. Dočítané ID v read možno znovu otvoriť. Štvrtá časť vydá story len raz. |
| talk · id, dismiss | Otázka z talks otvorí odpoveď v paneli. Dismiss ho zatvorí. Opätovné čítanie nepridáva ďalší záznam do read. |
| pan · center, width | Stred a šírka výrezu v súradniciach mapy 2400 × 900. Počas gesta posúvaj náhľad lokálne, po pustení ulož jednu pozíciu. Rovnako pri skoku a zmene výrezu. |
| mute · value, ambient · idle | Logický vypínač a počet sekúnd skutočného pokoja. Iba pri canChat, po 12 a potom 30 sekundách. Po interakcii, inom prekrytí či strate fokusu meranie reštartuj. Limit dve sa počíta od začiatku rozhovoru aj pri jeho prerušení. |
| inspect · object | Prvý text, potom opakovaný. Pri treťom dotyku zaznie skrytá replika iba v prítomnosti hovoriaceho. Ďalšie dotyky vrátia opakovaný text. |
| document · object, prípadne doc | Po preskúmaní vedome otvoriť prílohu. Duplicitné otvorenie nevydá udalosť. Už nájdené dokumenty číta externý archív. |
| difficulty · value | Home Office, Pracovný deň alebo Nadčasy. Uchovaj aj najnižšiu použitú obťažnosť v lowest. |
| branch · id, value | Zmena A/B výhradne pri trvalej III, aj v rezerve. |
| equip · hero, cards | Tri rôzne vlastnené karty príslušného hrdinu. Pri prvom vstupe sa predvolia základné tri. Zosúlaď prípadné iné vybavenie kampane pred odchodom. |
| team · team, leave | Vyžaduj tri rôzne prítomné postavy. Po Auditorovi Aurora a dve voľné miesta, po Replikátorovi Nexus a dve voľné miesta. Dvere najprv otvoria panel. Až potvrdený odchod pri canLeave spustí leave. |

Počas vstupu a rozhovorov zablokuj správu tímu. Sleduj `manage`, `required`, `next` a `branches`. Po odchode je fáza outside. Boj, schopnosti, dočasné úrovne a epilógy naďalej riadi klient.

## Trvalý zápis a návrat

`state = await confirm(state, command, persist)` vytvorí nový stav a počká na asynchrónny zápis. Vstupy zaraď do jedného radu na kampaň. Funkcia persist musí overiť `campaign` a predchádzajúcu revíziu `expected` (prvýkrát 0). V jednej transakcii zapíš `revision`, `visit`, `snapshot`, zodpovedajúci stav kampane a rad udalostí `events`. Pri chybe vyhoď výnimku a nepublikuj rozpracovaný stav. Pri konflikte načítaj aktuálnu revíziu. Príznak `checkpoint` je pravdivý pri vstupe a odchode. Uchovaj samostatne aj poslednú overenú kópiu. Na obnovu po páde použi poslednú úspešnú revíziu vrátane rozčítanej repliky.

- `save` používa formát C2/1 s históriou príkazov a kontrolným súčtom proti náhodnému poškodeniu. Úložisko musí byť dôveryhodné. `restore` históriu znova overí a vráti prázdne events. Nedoručené udalosti čítaj iba z uloženého radu. Prijímateľ deduplikuje podľa `key`. Pri zmene poradia scén, replík, voľby rozhovoru alebo kariet treba migráciu formátu. Pred vydaním zmerať veľkosť a čas obnovy dlhých histórií.
- Ručný návrat mimo kuchynky ponúkni len k poslednému odchodu aktuálnej kampane. Vytvor `const p = previewReturn(state, popisStraty)`, ukáž presný rozsah straty a umožni zrušenie. Po potvrdení pošli `{type:'return', ...p, confirm:true}`. Over aj revíziu nadväzujúceho boja. Spolu s tým obnov zodpovedajúcu kampaň, vrátane zdravia a kariet. Modul nemá prístup k histórii boja. Nevydá ďalšiu regeneráciu ani odmenu.
- Udalosti `recover` a `document` po zápise príslušnej výhry prevedie externý adaptér cez `kitchenEvents(slot, packet.visit, packet)` pre slot 1, 2 alebo 3. Zmenu `difficulty` odovzdaj osobitne s doplneným slotom a `run: packet.campaign`. `reserve` prenáša konkrétnu kartu a úroveň. `story` odovzdá poznámku a kľúč ilustrácie pre rozšírené titulky. `inspect`, `reply` a `departure` oznamujú preskúmanie, odpoveď a ďalší cieľ. Trvalé zmeny vybavenia a špecializácií prevezmi zo stavu, ktorý získaš aj cez `restore(packet.snapshot)`.

## Odkazy do Osobného spisu

| Návšteva | Dokumenty v poradí | Zdroje v rovnakom poradí |
|---|---|---|
| 1 | DOC-01 až DOC-03 | board, cupboard, manual |
| 2 | DOC-04 až DOC-06 | table, laptop, door |
| 3 | DOC-07 až DOC-09 | board, bin, laptop |
| 4 | DOC-10 až DOC-12 | manual, cupboard, table |
| Archív | DOC-13 až DOC-15 | iba externé odomknutie |

Texty dokumentov, postup čítania a úspechy spravuje štvrtý agent. Kuchynka nevydáva nové meny ani bojové bonusy za rozhovory.

## Verzia rozhrania pre profil

[Návod profilu pri 2541c130](https://github.com/future255-top/office-nightmare/blob/2541c130fb79179d4c239e8e4032df64c3713be5/docs/content/meta-progression/INTEGRATION.md) opisuje staršiu podobu C2 bez udalosti zmeny obťažnosti. Vo verzii KS9 vyber z potvrdenej dávky jedinú položku `type === 'difficulty'`. Adaptér ju vynechá. Pre profil ju odošli samostatne iba raz, bez odvodenia ďalšej z príkazu. Pri exporte doplň do kľúča trvalé ID rozhodnutia pridelené hostiteľom mimo vratnej histórie. Pri opakovanom doručení použi to isté ID. Zhodná obťažnosť nič nevydá.
