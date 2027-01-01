# MP39–MP52 · Prevzatie B11.6a do ON/1

## Moduly v poradí integrácie

Všetky názvy sú relatívne k docs/content/meta-progression/. Zachovať importy medzi súbormi. Hlavná aplikácia vlastní čas, voľbu prvého zachráneného, seed, povolenia na obnovu, verziu enginu a identitu každej akcie.

1. Prevziať zdroje profilu `catalog.mjs`, `achievements.mjs`, `rewards.mjs`, `documents.mjs`, `secrets.mjs`, `archive.mjs`, `battle.mjs`, `challenges.mjs`, `daily.mjs`, `rush.mjs` a `profile.mjs`. Ak je základ MP37 už prítomný, aktualizovať aj spracovanie udalosti retire v profile.
2. Pridať `kitchen-adapter.mjs`, `contracts.mjs`, `campaign.mjs`, `storage.mjs`, `autosave.mjs`, `transfer.mjs`, `delivery.mjs`, `recovery.mjs`, `slots4.mjs` a `legacy.mjs`. Importovať spolu ako ES moduly. delivery využíva kontrolný súčet transfer. Staré verzie bez path4 a study ostávajú platné. Pre rozpracovaný Archív pripojiť aj archiveCodec(verify) z archive-save.mjs cez extra.
3. Pripojiť `opening4.mjs`. Rozhranie opening4(deps, extra) dostane objekty modulov P z v2/campaign/path.mjs, Live z v2/live/combat.mjs, Opening z v2/campaign/opening-rewards.mjs, Progress z v2/campaign/progression.mjs a Inbox z v2/campaign/inbox-opening.mjs. Vždy použiť presnú verziu dát, na ktorej vznikol záznam. Po zmene pravidiel zachovať starý prehrávač alebo doplniť migráciu.
4. Pre spoločné potvrdenie repliky a výučby použiť `study4.mjs` a learning4(deps, rows, extra) už pri založení slotu. Pridať BD z combat-dialogues/safe.mjs a Tutor, Book a Guide z kitchen-story/tutor.mjs, discovery-book.mjs a handbook.mjs. Riadky vytvoriť cez Book.recipesFrom z cards, KOMBA, TAJNE a ODMENOVE_KOMBA podľa study4.test.mjs. Obsah pripraviť pri zostavení. Pre skripty KS/1 zachovať samostatnú revíziu cez bridge3.mjs a ks9.mjs. Súbeh so všetkými budúcimi kapitolami živého klienta ešte potrebuje rozhranie hostiteľa.
5. Prevod a import overiť na izolovaných dátach. Až po úspešnej skúške reálneho IndexedDB rozhodnúť o zapnutí ukladania v klientovi. Studená kópia cez cold4.mjs a cold-worker4.mjs je voliteľná, pozri PERFORMANCE_4.md. Obsah .inputs, testovacie fixture, Node Inspector a skripty merania do klienta nepatria.

## Minimálny príklad

Príklad používa po príprave vstupov iba pamäť a testovacie ID. Spustiť ako ES modul z tohto priečinka.

```js
import * as deps from './fixture4.mjs'
import {opening4, pathOf} from './opening4.mjs'
import {empty, install} from './campaign.mjs'
import {memory} from './storage.mjs'
import {drain} from './delivery.mjs'
import {pack, importInto} from './transfer.mjs'

const api = opening4(deps)
const state = api.create('demo4', {
  difficulty: deps.C.contracts[1], first: 'Hex', seed: 3
})
const db = memory(install(empty(), 1, state, api.codecs))
const cmd = {slot: 1, run: 'demo4', id: 'card1', confirmed: true, expected: 0, time: 1}
const action = {type: 'play', op: 'g', aim: 0}
await api.step(db, cmd, action)
const retry = await api.step(db, cmd, action)
if (!retry.duplicate) throw Error('DUPLICATE')
await drain(db, 1, 'demo4')
const target = memory()
const root = await importInto(target, 0, pack(await db.read()), api.codecs)
if (pathOf(root.slots[0].current).phase !== 'hydra') throw Error('RESTORE')
```

## Hranice zápisu a formáty

- Beh začína výberom v Path.startCampaign a uloží sa pri vstupe do Hydry. Prológ s rozpracovaným výberom zostáva hostiteľovi. Použiť jednu z Home Office, Pracovný deň a Nadčasy. Prenos z minulého behu je výslovný cez previous s campaignNo a discoveries. Sloty 1 až 3 majú samostatné trajektórie. Pri pridávaní do existujúcej databázy použiť change(db, revision, root => install(root, slot, state, api.codecs)).
- ON/1 zachováva schému SAVE_FORMATS.md. Voliteľné current.path4 má version 1, start, log, idle a check. Počas boja je celý Path v battle.payload pre B116a, inak v idle. pathOf číta presne jednu kópiu. Vstup do Inboxu číta P.inboxEntry(pathOf(state)). Zápis nevyžaduje rekonštrukciu kôp zo seedu. Neposielať ďalší príkaz play po inboxOpening.
- cmd.expected je revízia koreňa pri načítaní. cmd.id je stabilné ID zámeru v behu, nezávislé od premenlivej revízie databázy. Pri opakovaní zachovať aj presnú serializáciu parametrov v rovnakom poradí. Zmenený zámer s použitým ID hlási CONFLICT. Pri STALE znovu načítať stav a overiť výsledok pred ďalším rozhodnutím. Hra potvrdí výstup až po úspešnej transakcii. Zrušený výber vôbec neposielať.
- api.step prijíma play s op a aim 0–2, advance pre príbeh, retry po prehre, reward so stage 1 alebo 2, číslom team a kľúčom key úrovne II, exchange so slot 0–4 alebo null a inbox s team ako zoznamom ID a inactive ako mapou. Platnosť vždy určuje Path. Náhľad P.previewInbox nezverejní ruku. Pre Keepera potvrdiť aj ponechanie ruky explicitne. Pri preskočenej voľbe prvá karta zamkne výmenu.
- Udalosť clear po záchrane ide do trvalého frontu spolu s kampaňou. Pred zmenou slotu, po reštarte aj po novom rozhodnutí zavolať drain. Doručenie aktualizuje revíziu koreňa. Nepridávať k tomu druhú ručnú výhru. Bez potvrdenej štatistiky kariet a energie nepriznávať odvodené bojové úspechy. Hostiteľ nech dodá kompletný battle, keď bude dostupný.
- Voliteľný study má version 1, seq podľa dĺžky logu Path, tutor s vlastným oknom, book podľa interných ID, bd s pamäťou a kurzorom a view poslednej snímky. BD používa liveEvents a identitu beh, boss, pokus. Čítať cez api.consume(db, cmd, kind) pre line, hint a guide. Výstup odovzdať iba pri úspechu bez duplicate. Po páde medzi potvrdením a prezentáciou môže replika ostať neprehraná. Vrstva garantuje najviac jedno vydanie, fyzické prehratie nevie potvrdiť.
- Obnova cez preview a restorePoint s confirm true. Zastaralá odmena, pokus, rozhodnutie o ruke, objav alebo kurzor nesmú ísť späť. Ak je skorší bod neprípustný, použiť aktuálny stav. Vyprázdnenie jedného slotu cez retireSlot vyžaduje prázdny front, slot, run, expected a confirm true. Profilová história sa nemaže.
- pack podporuje full, profile, campaigns a slot s číslom slotu. Na čisté zariadenie preniesť prednostne full, pri čiastočnom prenose najprv profil a potom sloty s vybaveným frontom. Prijímať cez importInto, nikdy priamym zápisom súboru. Úplná záloha uchová aj front. Odmietnuté konflikty histórie nemajú automatického víťaza. Revízia sa pri úspešnom opakovanom importe môže zvýšiť, odmeny ostávajú rovnaké.
- Obálka má verziu 1, limit 8 MiB, hĺbku 64 a rozpočet 500 000 uzlov pri parsovaní. path4 povoľuje do 4 096 rozhodnutí. Replay pri importe ide cez pôvodný engine, porovná výsledný stav aj potvrdenia odmien. Kontrolný súčet zachytáva zmeny obsahu. Offline súbor nemá dôveryhodný podpis. Staré v21 čítať cez inspectV21 a ponechať zdroj nedotknutý.
