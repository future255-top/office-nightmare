# Prevzatie v B11.8g

## Súbory a závislosti

Základ je MP66 podľa [INTEGRATION_5.md](INTEGRATION_5.md). Všetky cesty MP sú v docs/content/meta-progression/. Pôvodný klient a jeho kľúče v21 ostanú oddelené.

| Poradie | Prevziať | Čo skontrolovať |
|---|---|---|
| 1 | campaign.mjs, opening4.mjs, transfer.mjs | Spoločné porovnanie objektov samePath. Vlastnosti objektu môžu mať odlišné poradie. Prvky polí a zaznamenané príkazy zostávajú v poradí. |
| 2 | ledger5.mjs | Rovnaké rozhranie ako MP66. Navyše B07, jedna lokálna kópia overeného pohľadu a kontrola prehratej histórie. |
| 3 | content6.mjs voliteľne | Napojenie podporovaného obsahu od vstupu do Inboxu po room2. Nezapínať paralelné vydávanie tých istých replík cez content5. |
| 4 | Vypínateľný hostiteľ, ktorý dodá hlavný agent | Dialógy a výučbu zapínať oddelene od jadra. Úložisko aktivovať až po teste v prehliadači a na zariadení. |

Na samostatné zapojenie bez už prevzatého MP66 slúžia tiež nezmenené storage.mjs, clock5.mjs, delivery.mjs, recovery.mjs, slots4.mjs, autosave.mjs, contracts.mjs, catalog.mjs, profile.mjs, kitchen-adapter.mjs, battle.mjs, achievements.mjs, archive.mjs, challenges.mjs, daily.mjs, documents.mjs, rewards.mjs, rush.mjs a secrets.mjs. Zachovať ďalšie adaptéry archívu, štúdia a starších dialógov, pokiaľ sa používajú. Zoznam týchto 24 lokálnych modulov vrátane prvých piatich bol skontrolovaný cez relatívne importy.

Do deps patria exporty P z v2/campaign/path.mjs, Live z v2/live/combat.mjs, Opening, Progress, Inbox, Dashboard, Room, Query, Sas z v2/campaign/{opening-rewards,progression,inbox-opening,dashboard-path,first-kitchen,query-opening,sas-opening}.mjs. Použiť jednu revíziu B11.12c s jej závislosťami. Pre channels6 navyše dodať limits z docs/simulations/b3-abilities.mjs, z KS60 moduly Source, Flow, Journal z {source,flow,journal}5.mjs a z BD55 moduly BD, Session z encounter5.mjs a session5.mjs. Potrebné sú aj ich relatívne závislosti podľa odovzdaní oboch vlastníkov. Ukážku zostavenia obsahuje [sources6.mjs](sources6.mjs). Zavádzače Node, vzorky, trasy, merania a testy nepatria do klienta.

## Postup hostiteľa

1. Pred aktiváciou odložiť originál a exportovať full. Vytvoriť novú izolovanú databázu s iným názvom. Pre externé dáta použiť importInto s api.codecs. Nepoužívať JSON.parse ako náhradu validácie. Spätné prehratie všetkých akcií je drahšie než náhľad, preto import mimo boja. Pred prvým použitím overiť celý koreň cez validateRoot.
2. Príkaz cmd má slot 1–3, run z danej kampane, stabilné id, expected z koreňovej revízie, confirmed presne true a time. Pri aktívnych hodinách zahrnúť session a monotónny tick. Pri prepnutí volať clock so switch, pred odchodom pause, pri strate procesu recover s novým vlastníkom. Po páde neodhadovať čas od posledného ticku. Príkazy vytvárať z práve zobrazenej revízie. Pri STALE znova načítať aj rozhodnutie.
3. Voliteľný obsah začať na skutočnom potvrdení Inboxu cez opening4(deps, channels).step(db, cmd, action, channels.bind(cmd)). Následne použiť ledger5(deps, channels). Ak treba staršie kodeky, zlúčiť ich a smerovať dialogue podľa verzie. Uprostred rozohratého boja nevyrábať chýbajúce úvodné udalosti. Žiadny obsah pri chýbajúcom alebo odmietnutom vstupe. Pri vypnutí zachovať čítanie existujúcej schémy a po odchode z podporovanej fázy vyradiť zastaranú ponuku. Každý stream patrí do svojho slotu. session5 obnovuje ponuku z dôveryhodnej snímky. Kontrolný súčet offline súboru nepotvrdzuje jeho pôvod. Pri neznámom zdroji nepoužiť uložené texty bez kontroly oproti schválenému katalógu. Kanály nedostanú prístup k trvalému zápisu.
4. Od room2 vybrať platnú trojicu cez commitKitchen a až potom volať confirmMeeting bez parametrov. Boj používa commitMeeting s jedným poľom príkazu vrátane prípadného retry. Manuálne draw je zakázané. Po free7 získavať voľby len z P.meetingRewards. Do commitMeetingReward poslať konkrétnu voľbu. Ukladá sa key, tier a pri III aj branch. Text je popis. Po automatickom prechode do meetingDone už žiadny ďalší výber. Kľúč trvalého nároku tvorí run a stage7. Kampaňové claims v Path ukazujú práve aktívne vylepšenia.
5. Úspech oznámiť až po vyriešení Promise celej transakcie. Pri strate odpovede najprv skontrolovať receipts. Nikdy nezopakovať potvrdenú akciu s novým ID. Z frontu profilu doručovať cez drain(db,slot,run) aj po štarte. Nárok na odmenu a profilová udalosť o záchrane sú rôzne veci. Pri potvrdení poslednej akcie už sú free7 a udalosť spolu v koreňovom zápise. Doručenie profilu má vlastnú revíziu.
6. Pri načítaní dôveryhodného slotu použiť api.restore(s,root.revision). Náhľad návratu vydá api.preview(db,slot). Ukázať presný plan.lost a plan.restored. Volať api.confirm len s pôvodným objektom a výslovným boolean. Zrušenie nič nezapisuje. Pri chybe obnoviť náhľad. Neobchádzať pravidlá cez recovery alebo import staršieho stavu. Po návrate má slot päť trvalých nárokov, ale v prípade vybratej odmeny B07 sú aktívne iba štyri. Bez predchádzajúceho výberu zostanú štyri aj trvalo.

## Príklad pre už otvorený slot

Príklad predpokladá overenú inštanciu api a súhlas dodaný hostiteľom. Hodnoty cmd pochádzajú z hostiteľa.

```js
export async function reward(db, api, P, cmd, index) {
  const root = await db.read()
  if (root.revision !== cmd.expected) throw Error('STALE')
  const s = root.slots[cmd.slot-1].current
  if (s.run !== cmd.run) throw Error('WRONG_RUN')
  const p = api.restore(s, root.revision)
  const choice = P.meetingRewards(p)[index]
  if (!choice) throw Error('NO_OFFER')
  return api.step(db, cmd, ['commitMeetingReward',choice])
}
```

[demo6.mjs](demo6.mjs) ukazuje návrat v druhom slote, reštart, novú výhru a čistý import. [joint6.mjs](joint6.mjs) obsahuje poradie potvrdení pre texty. Pred ďalšou akciou vybaviť povinný text alebo jeho preskočenie. Pri KS zachytiť run, seq, id, status a at z pôvodnej ponuky. Offer, next a skip vykonať cez channels.interact s novou revíziou a pôvodným kurzorom. Pri BD až úspešné take poskytne výstup. Ack vyžaduje pôvodný token, rovnakú živú inštanciu a zhodnú revíziu obsahu. Pause starú ponuku zruší. Pri páde po take sa ponuka neobnovuje do zoznamu počutých. Nevydanie je možné, ak proces skončil tesne po zápise. Potvrdenie hostiteľa nie je dôkaz, že používateľ vetu skutočne prečítal.

## Vypnutie a návrat

Pre optimalizáciu nastaviť reuse na false. Pre vypnutie zobrazenia obsahu ponechať kodek prítomný, nevydávať ponuky a preskočiť už otvorené položky podporovanými voľbami. Na úplné vypnutie novej vrstvy zastaviť zápisy, uzavrieť hodiny, uchovať obe databázy a zhotoviť full aj samostatný export každého obsadeného slotu po doručení frontu. Overiť čistý import v kompatibilnej verzii. MP66 rozumie pôvodnej zálohe po room2, nemá podporu pre pokračovanie B07 ani novú históriu návratu. Nespúšťať staršiu verziu nad novými dátami, nevyrezávať príkazy a neprepisovať novšiu databázu. Starú kópiu sprístupniť oddelene. Novší postup zostane dostupný po opätovnom zapnutí kompatibilného čítača. Žiadny zápis do kľúčov v21.
