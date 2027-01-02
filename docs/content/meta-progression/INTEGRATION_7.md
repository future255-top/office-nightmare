# Zapojenie MP93 po B11.14e

Hranica je `auditorDone` a potvrdený návrat do `room2`. Jadro určuje zostavu, výbavu, všetky náhodné výsledky, pomoc aj odmeny. Hostiteľ drží jediný koreň ON/1 s tromi slotmi a spoločným profilom. Nepúšťať nad rovnakou pozíciou druhý zapisovač v21.

## Prevzatie kódu

Vychádzať z B11.14e na ceacac8410bd3392b98ac07d5c07d1070250ebfa. Tento strom už obsahuje základ MP79 a vlastnú opravu voliteľného BD. Prevziať nasledujúce súbory z rovnakého vydania MP v uvedenom poradí do skúšobnej vetvy. Aktivovať až po overení celej skupiny.

| Poradie | Súbory v docs/content/meta-progression | Väzby a zmeny |
|---|---|---|
| 1 | opening4.mjs, transfer.mjs | Pôvodný model kampane campaign, autosave, delivery, profile, catalog a contracts. Pri overení odovzdajú slot a riadok kodeku. Prvá výhra overuje vlastníka aj pri samostatnom slote. |
| 2 | ledger5.mjs | Závisí od opening4, transfer, clock5 a autosave. Zachováva path5 v1. Rozšírený zoznam akcií, kapitola podľa fázy, odmeny a úplný replay. |
| 3 | content6.mjs, host7.mjs | Voliteľný denník v6 a továreň story7. Závisia od bodov 1 a 2. Nespúšťať súčasne content5 alebo pôvodnú obsluhu tej istej udalosti. |
| 4 | Hostiteľ v2/campaign/slot-story.mjs v réžii hlavného agenta | V samostatnej prepínateľnej vetve funkcie storySlots vytvoriť story7 podľa príkladu. Starý čítač ponechať pre starú databázu. |

Žiadny zdroj zo skúšobných stromov, skript merania ani súbor s trasou nepatrí do klienta. [sources7.mjs](sources7.mjs) a [route7.mjs](route7.mjs) ukazujú presné importy pre Node. V klientovi použiť statické importy podľa tohto príkladu. Ponechať pôvodné `deps`, `Source`, `Flow`, `Journal`, `limits` a `cards` z B11.14e. Z BD67 dodať menné priestory encounter5 ako BD, session5 ako Session a priority6 ako meetingVoice. Bez BD vynechať všetky tri argumenty.

```js
import {story7} from '../../docs/content/meta-progression/host7.mjs'
import * as Firewall from './firewall-opening.mjs'
import * as Auditor from './auditor-opening.mjs'
import * as Meeting from '../../docs/content/kitchen-story/meeting6.mjs'
import * as Reward from '../../docs/content/kitchen-story/reward6.mjs'
import * as RoomStory from '../../docs/content/kitchen-story/room5.mjs'
import recipes from '../live/combo-data.mjs'

function trial({BD,Session,meetingVoice}={}) {
  return story7({...deps,Firewall,Auditor}, {
    limits,cards,Source,Flow,Journal,Meeting,Reward,RoomStory,
    BD,Session,meetingVoice,recipes
  })
}
```

Pre novú izolovanú hru bez obsahu stačí `story7({...deps,Firewall,Auditor})`. Pre uložený denník zachovať jeho kodeky. Pred prechodom do nového prostredia zastaviť hodiny a zápisy, zhotoviť úplnú zálohu, vytvoriť samostatnú databázu s jedinečným menom a importovať do prázdneho koreňa. `validateRoot(root,api.codecs)` použiť pri otvorení databázy, `importInto(db,expected,raw,api.codecs)` pre prijatý súbor. Overenie histórie vykonávať mimo reakcie na hernú akciu. Pri chybe odmietnuť zápis, zachovať pôvodný koreň aj súbor a ponúknuť opätovné čítanie. Neotvárať automaticky prázdnu pozíciu.

## Životný cyklus

1. Vstup cez `api.create(run,options)`, `install` a `api.advance(db,cmd,action)` vrátane potvrdenia Inboxu. Následne `api.step(db,cmd,action)`. Obsluha príkazu je asynchrónna. `cmd` obsahuje slot 1 až 3, run, stabilné id, expected z koreňa, confirmed presne true, time a pri aktívnych hodinách session a tick. Čas a ID vytvára hostiteľ. Pri prepínaní volať clock so switch. Čas po strate procesu nedopočítavať odhadom.
2. Obnoviť pozíciu cez `api.restore(root.slots[slot-1].current,root.revision)`. Pred ďalším rozhodnutím doručiť potvrdené profilové udalosti cez `drain(db,slot,run)` aj po páde a načítať novú revíziu. Profil môže mať ďalší zápis. Nárok je v tej istej transakcii ako Path a front. Opakované drain nemení výsledok.
3. Po strate odpovede najprv skontrolovať receipts podľa id. Opakovanie rovnakého príkazu vráti duplicate bez ďalšieho účinku. Iný zámer s rovnakým ID je CONFLICT. Pri STALE načítať nový koreň a ponuku. Žiadne slepé prečíslovanie príkazu. Úspech zobraziť až po dokončení celého CAS.
4. Od room2 vybrať trojicu cez commitKitchen a pokračovať confirmMeeting. Povinné texty vybaviť cez inspect a answer. Po free7 potvrdiť iba ponuku P.meetingRewards. Pri priamom meetingDone už ďalšiu odmenu neponúkať.
5. Pre B08 žiadať P.previewFirewall(p,team,changes). Pre B09 P.previewAuditor. Changes obsahuje iba voľby neaktívnej karty pre členov tímu. Preview nevydáva ruku. `['confirmFirewall',team,changes]` a `['confirmAuditor',team,changes]` až po potvrdení hráča. Ruku čítať z P.currentFirewall alebo P.currentAuditor obnoveného stavu. Klient neurčuje poradie kariet, dlh, HP, špecializáciu mimo ponuky ani náhodu.
6. Hra používa `['commitFirewall',move]` alebo `['commitAuditor',move]`. Pomoc a zmena tímu iba cez platný retry. Pri remíze sa obnoví pokus cez Path. Ručná námietka je `['commitAuditor',['end','hex']]`. Obyčajné ukončenie používa iba end. Vyžadovať Hex vo všetkých zostavách B09 vrátane opakovania.
7. Iba v prize8 povoliť `['commitFirewallReward',choice]` zo zoznamu P.firewallRewards. Obnovená kompatibilná voľba vedie priamo na firewallDone. Pri nesúlade obsadiť iba šiestu pozíciu. Po auditorDone čítať P.auditorVictory(p).free. Neposielať ďalší príkaz odmeny. Trvalý zoznam vlastníctva nezahŕňa dočasnú II. P.currentAuditor poskytuje dočasnú výbavu boja.
8. Návrat vyžaduje `ticket=await api.preview(db,slot)`. Ukázať presne ticket.plan.lost a restored. Vyžiadať výslovný súhlas a použiť `await api.confirm(db,cmd,ticket,agreed)`. Boolean false ruší bez zápisu. Lístok je jednorazový, viazaný na objekt úložiska, slot, run, revíziu a obsah. Po prerušení vystaviť nový. Po návrate ostávajú štyri aktívne výbery, trvalé nároky B07 a B08 podľa toho, čo už bolo vyplatené. Zostávajú čas, objavy, história najnižšej obťažnosti a profil. Čas posledného potvrdenia sa započíta raz.

## Obsah a doručenie

`inspect(root,slot)` je čítanie. Pre KS poslať do `answer(db,cmd,op,cursor)` pôvodný kurzor s run, seq, id, status a at. Offer, next a skip majú vlastné potvrdenia. Obnovenie ALL-07 pokračuje uloženou vetou. Príkaz take je povolený iba v tichom okne KS s prideleným BD. V B07 si BD67 a KS72 pamätajú obsadenie okna aj po ďalšom pohybe. Pri chybe projekcie existujúceho denníka zápis zlyhá bez výmazu denníka.

Až po potvrdenom take odovzdať výstup prehrávaču. Ack vyžaduje pôvodný token, živú inštanciu, totožnú revíziu, slot aj run. Po páde medzi take a ack sa replika znovu nevydá a do počutých sa nezapočíta. Možné je vynechanie repliky. Potvrdené účinky sú jednorazové, prehratie zvuku sa nedá zaručiť. KS seq, revízia BD a koreňová revízia majú rôzny účel.

B08 a B09 sú mimo obsahu dodaných BD67 a KS72. Hostiteľ pozastaví denník na meetingDone, odstráni živú ponuku a nevyrába udalosti. Pri skutočnom návrate obnoví kotvu room2 s ďalším seq. Nikdy nezakladať tretiu kuchynku ani B10 z tohto adaptéra.

## Vypnutie

Pre stíšenie ponechať kodeky, nevydávať hlas a vybaviť rozpracovaný povinný text podporovaným skip. Pre úplný návrat zastaviť zápisy, pozastaviť hodiny, doručiť fronty, uložiť full aj samostatné sloty a overiť čistý import do druhej testovacej databázy. MP79 otvárať iba nad zálohou vytvorenou pred aktiváciou. Aj room2 po návrate môže mať históriu B08 a B09. Novú databázu zachovať bez zmien až do opätovného zapnutia kompatibilného čítača. Žiadne orezanie logu, premenovanie nových fáz ani prepis pôvodných kľúčov.
