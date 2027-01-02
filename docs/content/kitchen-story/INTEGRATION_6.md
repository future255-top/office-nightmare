# Pripojenie KS61–KS72

Rozhranie pre hostiteľa na B11.12c. Podmienky sú v [mape udalostí](EVENTS_6.md). Používa sa [pôvodný protokol KS60](INTEGRATION_5.md) s doplneniami nižšie. Žiadne nové pole do Path ani do uloženia ON/1. Prepínač hostiteľa je pred adaptérom. Pri vypnutí vynechať projekciu, zachovať pôvodný príkaz enginu aj uložené dáta.

## Čo prevziať spolu

Zachovať funkčný strom KS60. Obnoviť [source5.mjs](source5.mjs), [room5.mjs](room5.mjs), [flow5.mjs](flow5.mjs). Pridať [meeting6.mjs](meeting6.mjs), [reward6.mjs](reward6.mjs) a pre spoločné čítanie [channels6.mjs](channels6.mjs). Relatívne importy a existujúci journal5.mjs zostávajú. Ostatné zmeny sú skúšky, ukážky a dokumentácia. Nepreberať do klienta fixture, route6, demo5, demo6, matrix6, joint6, check6, verify-*, routes6 ani trace6.

Hostiteľ dodá api.path z v2/campaign/path.mjs, api.rewards z opening-rewards.mjs, zvyšok api podľa KS60 a cards z docs/simulations/b2-cards.mjs. Pre B03–B06 odovzdať bd ako spojené exporty encounter5, session5 a priority5 z BD55. Ledger je modul ledger5 z MP66. Presný príklad tvorby závislostí má [joint6.mjs](joint6.mjs).

## Poradie

1. Obnoviť žurnál KS60 alebo vytvoriť journal(run, profile) s novým run. Rovnaké číslo kampane nestačí na rozlíšenie slotov. Hostiteľ viaže dôveryhodné profile, slot, run a revision. Príkazy spracovať sériovo. Pred každým rozhodnutím vrátane čítania overiť aktuálnu revíziu.
2. V room2 dokončiť alebo preskočiť IN-2 (10). Až potom sprístupniť menu a departure. Zmeny cez commitKitchen, vždy s posledným p. Výbavu a zmluvu prečítať z výsledku. Odchod už počas rozhovoru neponúkať.
3. Pre izolovaný B07 vykonať raz napríklad tento krok. Hodnota null nikdy neznamená pokyn na opätovný zápis. Pri neistote znovu načítať hru a pokračovať bez textu.

```js
import {confirmed} from './source5.mjs'
import {project,dispatch} from './flow5.mjs'
import {departure} from './room5.mjs'
import {offers} from './reward6.mjs'
import {acknowledge,firewallReady} from './meeting6.mjs'

export function lock(api,db,p,s) {
  if (!departure(s)) return null
  const x = confirmed(api,db,p,()=>api.path.confirmMeeting(db,p))
  if (!x) return null
  const book = project(api,s,{...x,seq:s.seq+1})
  return {game:x.p,book,first:dispatch(book)}
}
```

4. Dispatch vráti 11a a podľa zoznamu films buď dostupné médium, alebo náhradné vety. Výučba mode off zachováva príbeh. Použiť nextText, následne acknowledge(s,{run,seq,id,type,at,status}) s hodnotami zachytenými na začiatku gesta. Typ offer pri skutočnom otvorení, next po prečítaní vety, skip pri preskočení. Pri dokončení média nesimulovať prečítanie textu bez potvrdenia. Ďalší herný krok až po vybavení ponuky. Rovnakou cestou pokračovať po commitMeeting. Na prvé vysvetlenie po úvode znova zavolať dispatch. Forecast číta iba zverejnené hodnoty, manual(s) obsahuje iba pozorované javy. Nevystaviť hostiteľské p, frame, celý front, internú trasu ani balíček.
5. Pri prehre rešpektovať meetingRetryOptions(p,team,changes). Nový pokus je commitMeeting s rozhodnutím retry. Remízu zapisuje jadro. Po potvrdenej výhre nasledujú 11b, FREE podľa posledného hrdinu s filmom Z06 alebo Z07 a ALL-07 s filmom 12. Pri skorších záchranách je firstSign(id) mapou registra pre hostiteľa, doterajšie uložené ID FREE sa nemenia. Pre prvý prejav použiť iba jeden zdroj.
6. Po ukončení deja a rady volať offers(api.path,cards,p,s). Pri výbere poslať konkrétne pole choice celej položky raz do commitMeetingReward. Neodvodzovať popisy III z prototypov. Pri prechode priamo na meetingDone znovu neponúkať voľbu. Funkcia firewallReady(path,p,s) oznamuje iba pripravenosť 12.1a.
7. Pred návratom získať originál previewKitchenReturn(db). Po výslovnom rozhodnutí volať confirmKitchenReturn(db,ticket,true) bez argumentu p. Použiť zhodný projektor. Zrušenie ani druhé použitie lístka nevytvoria udalosť. Po návrate sa obnovia lokálne vedomosti kuchynky, profilová história zostáva. Funkcia reread7 nevykonáva herné príkazy. Na novú hru preniesť iba profil toho istého hráča.

## Hranica zápisu a ticho

Pre B03–B06 po úspešnom MP zápise a pred ďalšou zmenou koreňa použiť receipt6(api,ledger,before,after,cmd,result). Overuje jednu revíziu vrátane dokladu. Vytvára len izolovanú čítaciu kópiu. Nespúšťa herný krok druhýkrát. Doplniť x.seq, raz project a raz bridge55(bd,path,s,x,move,previous,host,flags). Bez move pri vstupe. Host obsahuje aj samostatný voiceSeed. Prednosť má otvorený príbeh, oznam alebo odmena, rozbehnutá reč a výučba pred novou rečou. Pri bloku, návrate, nezhode alebo chybe reč zahodiť cez skip. Inak znovu skontrolovať aktuálny pohľad a použiť offer a ack z BD55. Pri B07 použiť iba priority6, bez volania BD55 a MP66. Tieto verzie nemajú podporu siedmeho súboja.

Funkcie snapshot6(s,host,receiver) a restore6(snapshot,host,path,p,bd) viažu kópiu na hostiteľskú revíziu. Pri B07 bez receiver. Žurnál musí pochádzať z dôveryhodnej snímky. Kontrola zhody nie je overením pravosti importu. Revízia hostiteľa sa mení aj pri potvrdení textu, seq KS iba pri hernom kroku. Po výpadku použiť rovnakú snímku, nezvyšovať seq ani nevytvárať novú hernú udalosť. Pri nezhode stíšiť doplnok. Prípadný starší stav bez KS obnoviť pôvodným mechanizmom hry. Neprideľovať spätne prečítané položky. Atómové uloženie textového kurzora spolu s hrou ostáva na integráciu.
