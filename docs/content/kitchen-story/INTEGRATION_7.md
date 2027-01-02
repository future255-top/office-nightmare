# Napojenie KS73–84 na B11.14e

## Hranica a zapnutie

Použi [overené stromy](TEST_REPORT_7.md) oddelene. V spoločnom skúšobnom zostavení nad KS72 pridaj z tohto adresára `events7`, `join7`, `source7`, `firewall7`, `result7`, `hex7`, `auditor7`, `papers7`, `flow7`, `restore7` a `host7` s príponou `.mjs`. Ponechaj ich relatívne importy a existujúce moduly KS72. Produkčný vstup [host7.mjs](host7.mjs) neimportuje testovacie dáta, cesty k vetvám ani plánovače. Vstupy `path`, `rewards` a `cards` poskytne zostavenie z `v2/campaign/path.mjs`, `v2/campaign/opening-rewards.mjs` a pomenovaného exportu `cards` v `docs/simulations/b2-cards.mjs`.

```js
import {attach7,legacy7} from './host7.mjs'
const ks = attach7({path, rewards}, cards, {enabled: enableKS7})
const flowForMP = ks ? legacy7(Flow) : Flow
```

Predvolene je rozšírenie vypnuté. Vtedy `ks === null`, ponechaj pôvodný spracovateľ a nevolaj nové čítanie. Prepínač patrí hostiteľovi. Pri vypnutí zachovaj pôvodný slot, žiadna migrácia odmien. Ak hostiteľ ešte nevie B08, samotným zapnutím KS túto hranicu neposunieš.

## Od stretnutia po bránu

1. V MP79 odovzdaj do `channels6` hodnotu `Flow: flowForMP`, naďalej s `Journal.answer = Meeting.acknowledge` cez kópiu rozhrania. Tým sa po návrate odfiltrujú známe 11b, posledná záchrana a ALL-07 ešte pred uložením. Na prvom priechode dočítaj alebo preskoč všetky tri v poradí. Pri nezmenenom MP možno osobitne použiť `settle7(path,p,book)` na zobrazenie. Jeho výsledok je kópia a nemení starý denník. Nepoužívaj oba spôsoby naraz.
2. V `meetingDone` prečítaj `ks.inspect(book,p)`. Avízo Hex je stavová informácia pred výberom, bez hlasu a bez samostatnej odmeny. Zostavu pre Firewall vyber podľa jadra. Aj po automatickej odmene sa vyžaduje samostatné potvrdenie trojice.
3. Pre B08/B09 potrebuje hostiteľ vlastnú podporu fáz v slote. Dovtedy nasledujúci postup používaj iba v izolovanej transakcii. `db` je pracovná kópia úložiska Path, `before` je naposledy potvrdený stav z nej, `book` patrí tej istej revízii. Presne raz zavolaj skutočný príkaz. Kópiu publikuj až po úspešnom spoločnom zápise.

```js
const receipt = ks.receive(db, before, () => path.confirmFirewall(db, before, team, changes))
if (receipt) {
  const next = ks.project(book, receipt, book.seq + 1, flags)
  if (next && next !== book) {
    const view = ks.inspect(next, receipt.p, flags)
    // Hostiteľ uloží receipt.p a next spolu, až potom zverejní view.
  }
}
```

Rovnakým spôsobom obaľ `commitFirewall(db,before,move)`, `commitFirewallReward(db,before,choice)`, `confirmAuditor(db,before,team,changes)`, `commitAuditor(db,before,move)` a po samostatnom náhľade `confirmKitchenReturn(db,ticket,true)`. Volaj iba jednu cestu zápisu. Ak prijatie vráti null, opätovne načítaj stav bez opakovania príkazu. Ak projekcia vráti pôvodný denník alebo null, nerozprávaj, over revíziu a zachovaj potvrdený postup jadra. Potvrdenka je interná, obsahuje aj rámec boja. Klientovi odovzdaj iba vybrané verejné údaje.

## Čo čítať

- `ks.inspect(book,p,flags,team,changes)` vie vrátiť aktívny riadok, ticho alebo zvlášť `result`, `offers`, `preview`, `retry`. Keď je aktívny príbeh, najprv ho uzavri. Zmenu vybavenia alebo tímu premietni novým náhľadom. Po strate platnosti výberu zahoď predošlý náhľad. Pred 13a zobraz dôvod účasti Hex z `preview.text`. Chronos a Ember hovoria v skupinovej scéne, hráč ich nemusí vybrať.
- `flags` nesú `paused, speaking, emotion, notice, reward, spokenLesson, dialogue, films`. Počas už začatej reči neposielaj ďalšiu. Pri čakajúcom príbehu neotváraj BD okno. Príbeh má prednosť pred odmenou aj bežnou hláškou. Pri oznámení, emócii alebo obsadenej reči sa heslo môže odomknúť potichu. `spokenLesson` obsadí okno výučby, aj keď vetu vyslovil BD. Hostiteľ ponechá boj plne ovládateľný, čítanie nespúšťa ukončenie ťahu. Samotné otvorenie filmu nepotvrdí prečítanie.
- `page7(book,id)` vo firewall7.mjs vracia objavené heslo alebo null aj pre audit. `pages7` je história pozorovaní. Aktuálnu výbavu a pomoc získaj z aktuálneho náhľadu a inventára jadra. Prijatú námietku určí výhradne príkaz `['end','hex']` spolu s výsledkom. Pri remíze jadro pridá vlastný záznam `draw`. Nikdy ho neposielaj ako nový vstup.
- Volaj `ks.overview(book,p,heroId)` iba pri otvorení detailu. Vracia aktuálne `equipped`, dočasný kľúč `temporary`, počet platných `activeClaims`, záznamy minulých potvrdení `prior`, objavy `discoveries` a identifikátory poznaných hesiel `learned`. Vráti null pre neprítomného kolegu. Dočasná hodnosť nie je trvalá výbava.
- Pred potvrdením návratu ukáž straty z `path.previewKitchenReturn(db)`. Návrat obnoví kotvu z odchodu do B07. Aktívne ostávajú štyri nároky, história v `secondKitchen.events` slúži jadru. Staré výpisy ani odmeny nepredkladaj ako aktuálne. V `auditorDone` po uzavretí 13b je `result.reserve` overená položka inventára a `result.papers` kontext pre budúcu scénu. Tu zastav postup.

## Kurzor, import a zlyhanie

```js
const h = {profile, run, slot, revision, seq: book.seq}
const token = ks.token(book, h, flags)
const updated = token && ks.answer(book, h, token, action, flags)
if (updated && updated !== book) {
  const saved = await ks.seal(updated, {...h, revision: nextRevision}, p)
  // Ulož box a stamp s novou revíziou v jednej transakcii.
}
const restored = await ks.reopen(box, {...trustedHost, stamp: trustedStamp}, p)
```

`seq` rastie pri potvrdenom hernom kroku. Revízia hostiteľa rastie aj pri čítaní. Použi presnú novú revíziu transakcie, slot 1–3, stabilný profil a ID priechodu. Rovnaké zapečatenie vykonaj aj po projekcii herného kroku. Príkazy sú `offer`, potom `next` po jednej vete alebo `skip`. Vždy získaj nový token z aktuálneho stavu. Pri rovnakom objekte po odpovedi nič nezapisuj. Čítanie nemení Path.

Na obnovenie treba Web Crypto v bezpečnom prostredí, `structuredClone` a rovnakú serializáciu potvrdeného stavu. Odtlačok chráni pred nezhodou kópií. Neoveruje pôvod ľubovoľného importu. Over manifest a slot nezávisle od denníka. Ak formát importu zmení poradie kľúčov, pôvodnú väzbu najprv over na pôvodnej kópii. Po oprávnenom prenose vytvor väzbu na novú revíziu. Pri neplatnom alebo chýbajúcom denníku potlač automatické repliky, pokračuj z platného jadra a zachovaj pôvodný export. Nevytváraj prehratím príkazov chýbajúce nároky.
