# B11.8g · Prevzatie MP53–MP66

## Minimálny rozdiel voči MP52

Prevziať spoločne súbory v prvých troch riadkoch. Základné závislosti profilu, katalógu a ON/1 zostávajú podľa [INTEGRATION_4.md](INTEGRATION_4.md). Pre túto vetvu netreba meniť storage.mjs, delivery.mjs ani matematiku enginu.

| Súbory | Úloha |
|---|---|
| campaign.mjs, autosave.mjs, clock5.mjs, slots4.mjs | Voliteľný stav, potvrdenie, aktívne hodiny a ochrana aktívneho slotu |
| opening4.mjs, ledger5.mjs | Pôvodný úvod, porovnanie objektov a nový most na Path od prvého rozhodnutia Inboxu |
| recovery.mjs, transfer.mjs | Vylúčenie obyčajného spätného skoku a kontrola dôkazov pri prenose |
| content5.mjs | Voliteľné pripojenie potvrdených snímok BD42 a KS47. Použiť pri ich prijatí, vrátane čítania uloženia s takýmto obsahom. |

Do ledger5(deps, extra) odovzdať nasledujúce moduly z B11.11a. Identifikátory objektov sú rovnaké ako v sources5.mjs. Testovací zavádzač používa Node a do klienta nepatrí.

| Kľúče | Moduly |
|---|---|
| P, Live | v2/campaign/path.mjs, v2/live/combat.mjs |
| Opening, Progress, Inbox | v2/campaign/opening-rewards.mjs, progression.mjs, inbox-opening.mjs |
| Dashboard, Room | v2/campaign/dashboard-path.mjs, first-kitchen.mjs |
| Query, Sas | v2/campaign/query-opening.mjs, sas-opening.mjs |

## Poradie volaní

1. Pred aktiváciou uložiť úplnú zálohu MP52. Čítať ON/1 cez jeden adaptér storage. Vybrať slot 1–3 a overiť run s revíziou koreňa. Na obnovenie dôveryhodného slotu použiť api.restore. Externý súbor vždy overiť cez importInto s api.codecs. Pri úplnej kontrole existujúceho koreňa použiť validateRoot. Pri rozpracovanom Archíve pridať archiveCodec(verify) do extra.
2. Prvé dva boje, odmeny a potvrdenie vstupu do Inboxu používať cez opening4. Prvým potvrdeným krokom z inboxOpening vznikne path5. Starší v21 čítať iba ako izolovanú kópiu cez inspectV21. Žiadny zápis neposielať na jeho primárny, záložný ani bezpečný kľúč.
3. Pri hre v popredí volať clock s type resume a pri každom rozhodnutí priložiť rovnakú session a nový tick. Použiť celé milisekundy monotónneho zdroja daného procesu. Udalosti tick, pause a switch ukladajú rozdiel od poslednej potvrdenej značky. Po návrate z pozadia použiť resume. Pri prerušení procesu použiť recover s novým ID relácie, až keď hostiteľ uznal prevzatie vlastníctva. Pri prepnutí nechať switch uzavrieť prvý interval aj otvoriť druhý v jednom zápise. Čas pred posledným nepotvrdeným tickom po páde nemožno zrekonštruovať. Date.now() nikdy nepoužiť ako tick.
4. Odovzdať api.step(db, cmd, action). cmd obsahuje slot, run, id, expected, time, confirmed a pri aktívnych hodinách session a tick. ID je stabilné v rámci behu. Pri opakovaní zachovať pôvodný príkaz aj poradie jeho parametrov. Žiadne kliknutie v náhľade nevytvára príkaz. Path vykoná pracovný zápis v izolovanej mape. Iba úspešný db.cas potvrdzuje výsledok celej zmeny. Po strate odpovede najprv skontrolovať históriu a stav. Rovnaké ID s iným zámerom spôsobí CONFLICT. Pri STALE znovu načítať koreň, nikdy automaticky neprenášať starý príkaz na novú revíziu.
5. Pre živý boj získať frame(P, current(slot.current)). Obsahuje aj RNG, ruku, odložené karty, ciele a stav pokusu. Záznamy Path sú autoritatívne. Nepočítať druhú verziu boja. Pre trvalé profilové udalosti volať drain(db, slot, run) po zápise a po reštarte. Front ostáva v príslušnom slote aj pri prepnutí. Po doručení znovu čítať revíziu.
6. Pred návratom volať api.preview(db, slot). Hodnota null znamená nedostupnosť. Zobraziť straty cez ticket.plan.lost a obnovenie cez ticket.plan.restored. Neprepisovať ani nekopírovať ticket. Po explicitnom potvrdení zavolať api.confirm(db, cmd, ticket, true). Pri zrušení použiť false. Príkaz musí zodpovedať run, slot a expected z náhľadu. Jednorazový objekt je viazaný aj na konkrétny adaptér a snímku. Po páde vytvoriť nový náhľad. V room2 sa návrat do prvej kuchynky neponúka.
7. Pri nároku rozlišovať trvalé current.claims a aktuálnu výbavu v Path. Trvalý kľúč je dvojica run a stage1, stage2, stage4 alebo stage5. V spoločnom profile ostáva najvyššia potvrdená kapitola. Po návrate sú v Path dve aktívne voľby. Pri ďalšej výhre sa pôvodná legálna odmena obnoví automaticky. Ak už oprávnená nie je, zobraziť iba možnosti ponúknuté enginom. Opätovná voľba účinkuje lokálne a neprizná druhý nárok.

## Príkazy po potvrdení vstupu

Každá akcia je pole s názvom verejnej funkcie Path a jej parametrami bez storage a p. Pre confirmQuery a confirmSas uviesť aj prázdny objekt zmien, ak sa výbava nemení.

| Fáza | Príklad |
|---|---|
| Inbox | `['commitInbox',['end']]` alebo `['commitInbox',['discard',[key]]]` |
| Kuchynka | `['commitKitchen',['enter']]`, `['commitKitchen',['team',ids,changes]]`, `['commitKitchen',['contract',name]]` |
| Dashboard | `['confirmDashboard']`, `['commitDashboard',move]`, `['commitDashboardReward',choice]` |
| Query | `['confirmQuery',ids,changes]`, `['commitQuery',move]`, `['commitQueryReward',choice]` |
| SAS | `['confirmSas',ids,changes]`, `['commitSas',move]` |

Povolené karty, ciele, obmeny a pokusy čítať zo skutočného enginu. Návrat nemá verejnú obchádzku cez step. Nikdy nedoplniť odmenu za B03 ani B06.

## Príklad bez rozhrania

Spustiteľná ukážka [demo5.mjs](demo5.mjs) používa tri samostatné kampane. Krátky výrez predpokladá už načítaný koreň a pozastavené hodiny. Hodnotu approved dodá hostiteľ po zobrazení konkrétneho náhľadu.

```js
import {ledger5} from './ledger5.mjs'
import {drain} from './delivery.mjs'

export async function offer(db, deps, slot, id, time) {
  const api = ledger5(deps)
  const ticket = await api.preview(db, slot)
  if (!ticket) return null
  return {
    plan: structuredClone(ticket.plan),
    async decide(approved) {
      const {run, expected} = ticket
      const result = await api.confirm(db, {run, slot, id, time, expected, confirmed: true}, ticket, approved)
      if (!result.cancelled) await drain(db, slot, run)
      return result
    }
  }
}
```

## Front a obsah

clear predstavuje potvrdenú výhru kapitoly bez odvodených metrík. delivery ukladá poradové číslo a dôkaz prijatia. Zápis profilu a odstránenie čela frontu sú jedna transakcia. Neposielať popri clear aj odvodenú druhú výhru. Plné štatistiky by vyžadovali dohodnutý výstup hostiteľa.

Pre skoré živé udalosti vytvoriť channels5 s deps a Client z BD42 client.mjs, Lesson z KS47 live-tutor.mjs, Priority z priority4.mjs a limits z b3-abilities.mjs. Jeho kontrolu dialogue poskytnúť opening4 aj ledger5 ako extra. Pri rovnakom behu neaktivovať paralelnú správu study4. Po úspešnom zápise volať stage s presným before a receipt z akcie a aktuálnou revíziou. Pre prvé avízo použiť vstup do boja bez receipt. Obsah môže zostať nevydaný pri prerušení medzi rozhodnutím a samostatnou projekciou. Postup a profilový nárok sú už uložené.

Stavy sú queued, delivered, acknowledged a consumed. Pri posledných troch volať consume s ID položky, cieľovým stavom a novým ID každého potvrdenia. Výstup odovzdať až po úspešnom consumed bez duplicate. Toto zaisťuje najviac jedno vydanie. Skutočné prečítanie alebo prehratie nedokazuje. Podpora BD42 clientBridge sa končí pri prvých dvoch bojoch a živý kontext KS47 pri inboxOpening. Pre ďalšie boje je extra.notice iba voliteľná zmluva s dodávateľom potvrdených ID. Bez nej sa neprodukujú odhadované repliky. Skúška expirovaného oznamu používa explicitný modelový vstup.

## Údaje a bezpečné vypnutie

- ON/1 zostáva verziou koreňa. Rozšírenia clock5 a path5 sú voliteľné. path5.v je 1. path obsahuje kompletný Path, origin parametre a log MP52, log potvrdené rozhodnutia s ID vrátane povoleného návratu. check kontroluje zápis, legacy uchováva staršie study a mail je viazaný na aktuálne rozhodnutie. Staré body previous, opening a kitchen sa v tejto časti kampane nepoužívajú na obnovenie cez všeobecné recovery. Rozhoduje Path. Návrat je výslovný prechod s vlastným dôkazom v histórii.
- Prenos podporuje full, profile, campaigns a slot. Pri čiastočnom prenose najprv doručiť front, preniesť profil a potom sloty. Full môže obsahovať nevybavený front. Externé vstupy overiť cez importInto. Uloženia musia mať zlučiteľné histórie. Dve odlišné pokračovania sa automaticky nezlúčia. Revízia patrí cieľovému úložisku. Platí limit 8 MiB a do 4 096 rozhodnutí nového logu. Pri importe sa príkazy znovu overujú pôvodným Path. Vstup s odlišným poradím vlastností objektu môže byť rovnocenný. Poradie prvkov polí a presná identita potvrdenia sa zachovávajú. Kontrolný súčet nie je elektronický podpis.
- Pri vypnutí najprv pozastaviť hodiny, bezpečne uložiť full a zachovať pôvodný súbor i novšiu kópiu oddelene. MP52 nedokáže pokračovať z B03–B06. Prepnúť možno iba na samostatnú zálohu spred aktivácie, so stratou novšieho priebehu v starej verzii. Neprepisovať novšiu históriu, neodstrániť polia zo súboru a neposúvať v21 naspäť. Po opätovnom zapnutí použiť kompatibilnú verziu enginu a úplný export.
