# Pripojenie KS34–47

Príklady bežia v [verify-live4.mjs](verify-live4.mjs), [verify-priority4.mjs](verify-priority4.mjs), [verify-kitchen4.mjs](verify-kitchen4.mjs) a [verify-tips4.mjs](verify-tips4.mjs). Cesty v [reference4.mjs](reference4.mjs) sú len pre testy. Do klienta sa neposielajú súbory testov, čítanie disku ani údaje o budúcich bojoch. Importuj produkčné moduly priamo, referencie odovzdaj ako závislosti.

## 1. Jeden potvrdený krok

| Pole v api | Export z hlavného stromu |
|---|---|
| path | celý v2/campaign/path.mjs |
| combat | celý v2/live/combat.mjs |
| rewards | celý v2/campaign/opening-rewards.mjs |
| inbox | celý v2/campaign/inbox-opening.mjs |
| limits | pomenovaný export z docs/simulations/b3-abilities.mjs |

Na novú kampaň prideľ trvalý identifikátor run pre KS20, výučbu a MP37. Použi 1–80 znakov z množiny A–Z, a–z, číslice, podčiarkovník a spojovník. Vytvor session(run, mode) z priority4.mjs. Režimy sú first, repeat a off. Vstupom je path.startCampaign s pomenovanou zmluvou. Podporovaný je vývojový postup D5 s mastery a objavmi V3.

```js
import {liveContext} from './live-tutor.mjs'
import {session, deliver, closeLesson} from './priority4.mjs'

function project(api, storage, p, last, meta, channels) {
  const c = liveContext(api, storage, p, last.context, meta)
  if (!c || c.seq <= last.joint.state.seq) return last
  const joint = deliver(last.joint, c, channels(c))
  return {context: c, joint}
}
```

- Začni s {context:null,joint:session(run)}. Hodnota p je potvrdený výsledok. Pred projekciou skontroluj zápis cez path.writeSave. Funkcie confirmOpening a confirmInbox už zapisujú samy. Výsledok null znamená ponechať predošlý stav. Pri poškodenom primárnom zápise najprv dokonči obnovu B11.
- Meta obsahuje run a seq od 1, rastúce pre celý priechod. Pri akcii pripoj before (p pred akciou) a receipt (presný výsledok combat.action). Nový stav prejde cez path.saveTurn. Pri remíze B11 ihneď vráti uložený vstup do boja. Pre tento nový vstup vynechaj starú účtenku aj starý hlas. Rovnako bez receipt spracuj filmy, voľby, odmeny a opakovanie. Záznam s iným výsledkom vyvolá chybu. Náhľad nikdy neposielaj.
- Rovnaký krok má vždy rovnaké seq aj po opätovnom doručení. Okno určí liveContext z predošlého kontextu. Nové okno nevytvára kliknutie, platba ani výmena karty v tom istom ťahu. Pre priamy test bez rozhodovania slúži applyLive. V aplikácii používaj len deliver.
- Po každom potvrdení zachovaj context a joint ako JSON spolu s revíziou kampane. Pri obnove over joint.state cez restoreTutor(JSON.stringify(joint.state),run) z tutor.mjs, ponechaj memory, voiceWindow, owner a čísla krokov. Chýbajúcu alebo nezhodnú revíziu neprehrávaj ako novú radu. Kým sa stav nezosúladí, ponechaj výučbu ticho. Chyba doplnku nesmie zopakovať hernú akciu.

## 2. Kto má slovo

Funkcia channels(c) dodá objekt volieb. Poradie je story (aj emotion), notice (critical), reward (otvorený panel), loss (c.lossAdvice), rozbehnutá reč, tutor a nová reč BD29. Pri vstupe do ponuky nechaj vysvetliť pravidlo odmeny. Počas samostatného potvrdenia alebo prekrývajúceho panela nastav reward. Pri aktívnej scéne KS20 alebo C2 odovzdaj emotion. Pri vypovedanom vysvetlení označ c.spokenLesson. Výstup owner určuje jediný povolený kanál. Pri tutor čítaj joint.state.active.text. Potvrdenie vráti closeLesson(joint), preskočenie closeLesson(joint,true). Reread v tutor.mjs je ručné.

Report je voliteľný. savedOnPurpose vyžiada ticho. Pre otázku fire alebo pair použi {confirmed:true,battle:c.battle,seq:c.seq,question}. Pri skutočnom odmietnutí pre cenu odovzdaj rejected s hodnotou ultimateCost. Samotné plné nabitie, voľná energia ani porážka nepotvrdzujú omyl. Dva rôzne zásahy bez štítu môžu pripomenúť obranu. Ďalšiu pomoc čítaj len z potvrdeného pokusu. Rozpis [first-half-hour.mjs](first-half-hour.mjs) používa minúty iba na plánovanie.

### BD29

1. Pri boji hydra alebo keeper po uzamknutí úvodnej ruky založ voice cez dialogueBridge z docs/content/combat-dialogues/safe.mjs. Konfigurácia má campaignId rovné run, battleId rovné c.battle, boss rovné c.step, party rovné c.team, seed z boja, attempt rovné p.run.attempt + 1, mode story, liveEvents true, tutorial podľa výučby. Predošlú pamäť daj do druhého parametra. Nechaj pôvodné limity BD29.
2. Raz zavolaj openingPacket(c,p.run) ako prvý packet. Má seq 1 a verejný stav pred prvou akciou. Pri ponuke výmeny vráti null. Začni až po ponechaní alebo výmene. Tým bude aj pri okamžitom ukončení prvého ťahu existovať úvodný rámec.
3. Počas boja použi speechPacket(c,receipt,{seq,phase,previousPhase,maximum,health}). Seq je voice.status().seq + 1, fáza je 2 pri late, inak 1, previousPhase patrí stavu pred akciou. Maximum je p.run.entry.boss a health je p.run.max. Obe hodnoty odovzdaj priamo. Pri prechode do víťazného filmu odovzdaj ešte voice bez paketu, scéna má prednosť. Hlas boja sa tým uzavrie. Prenes voice.memory() do nasledujúceho boja.
4. Odovzdaj {voice,packet} do deliver. Len pri owner dialogue volaj voice.next s battleId, phase, turn, seq paketu, party v rovnakom poradí, alive ako ID s kladným HP, outcome a scene false. Pri odchode preskoč zvyšok cez voice.skip(). Ulož voice.save() spolu s kurzorom po každom čítaní. Pri obnove je snímka tretí parameter dialogueBridge pri nezmenenej konfigurácii. Ak status().fault nie je null, stíš doplnok. Nikdy nedopočítavaj repliky zo zámeru bossa.

## 3. Od Inboxu ďalej

B11.6a poskytuje done a inboxOpening. Odomknutie čítaj z joint.state.unlocked. Po prvom avíze sa tu živé dáta končia. Ďalšie kapitoly vyžadujú potvrdené vstupy kampane KS20 a postup podľa [INTEGRATION_3.md](INTEGRATION_3.md). Neodvodzuj víťazstvo z poradia kapitol.

- presence4.mjs prijíma presence({first,stage,team,health,point}). Použi malé ID postáv, trojicu z boja a pre každú oslobodenú postavu dvojicu príznakov down a wound. V C2 prevádzaj injured na wound. Body fight, stop, room označujú boj, stav po záchrane a miestnosť po liečení. canSpeak kontroluje voľnú reč. Výnimky pevných scén opisuje audit.
- Pred continue v KS20 zobraz iba localReactions(story,health,{witnesses,shared,shownPages}) namiesto všeobecného zoznamu reakcií. Witnesses mapuje číslo kapitoly na ID priamych svedkov, shared je zoznam preukázateľne zdieľaných kapitol, shownPages má položky {hero,id}. Chýbajúci dôkaz ponechaj prázdny.
- Z clues4.mjs čítaj notebook(story,profile) na vyžiadanie. Pre documentNotice(story,profile,id) premietni do story.documents aj potvrdené nálezy z aktuálnej C2. Profil tu obsahuje pole ID dokumentov. Dodrž autoOpen false a spoilerWarning. Vlastníctvo rieši MP37.
- [FIRST_KITCHEN_4.md](FIRST_KITCHEN_4.md) popisuje prvý prechod. Pre kitchenPort z kitchen4.mjs odovzdaj progression z v2/campaign/progression.mjs, cards z B2, changeDifficulty z v2/live/contracts.mjs a packetEvents z docs/content/meta-progression/contracts.mjs. Druhý argument je {run,slot,first,seed,before,team,inactive,win}. Slot je 1 až 3. Before je nezmenená kniha pred výhrou, inactive mapuje ID na kľúč odloženej karty. Ponechaj tieto vstupy pre celú návštevu aj návrat.
- Na každý príkaz volaj port.advance(s,command,decision). Decision je jedinečné trvalé ID vo formáte run, rovnaké pri opakovaní zápisu. Ulož snapshot, result, out a stav príbehu iba pri zhode packet.expected s pôvodnou dĺžkou histórie a zhode revízie celého slotu. Out je zoznam už preložených udalostí MP37. Spracuj raz v tej istej transakcii alebo cez trvalý front po potvrdení. Nepouži súčasne druhý kuchynkový adaptér ani druhé pridelenie odmeny. Pri konflikte zahodíš návrh a načítaš potvrdený stav. Obnova je K.restore(snapshot) a port.ledger(s). Budúca kapitola použije result.book, team, inactive, difficulty a lowest. Odchod do KS20 vyžaduje aj snímku.
- Pri návrate zachovaj históriu profilu a už zobrazených rád. Príkaz return sa potvrdzuje nad previewReturn. Pri návrate k staršiemu boju prideľ novú identitu pokusu a zachovaj rastúcu revíziu. Odmeny sa neudeľujú druhýkrát.

## 4. Načítanie

V loading-guide.mjs vytvor loadingBank(api,game,work) z docs/loading/tips.mjs a oboch textov herne.md, pracovne.md. V loading4.mjs zavolaj openTips(api,bank,c,previous,random) s run, rastúcim screen, stage, wins, present, features, unlocked, credits a seenMechanics. Uchovaj históriu oboch zásob aj vybrané texty pred zobrazením. Pri obnove toho istého screen odovzdaj tú istú snímku. Tipy čítaj cez tipView. Volaj loadingEvent s rovnakým run a screen. Udalosť ready len sprístupní pokračovanie. Až type button a label Pokračovať po pripravení nastavia closed. Vtedy vykonaj jediný prechod a založ ďalšie screen.
