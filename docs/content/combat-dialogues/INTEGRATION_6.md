# Ako zapojiť reakcie na Meeting Puppeteer

Určené pre izolované zostavenie hlavného agenta. Hostiteľ vlastní vstupy, úložisko, potvrdenie a zobrazovanie. BD nemá zapisovač profilu ani generátor hernej náhody. [Funkčná ukážka](example6.mjs) používa dve oddelené úložiská v pamäti.

## Čo prevziať

Z jedného stromu `docs/content/combat-dialogues/` zachovaj relatívne importy a podporu `structuredClone`. Ak už máš BD55, stačia prvé dva riadky. Pri čistom prevzatí treba všetkých 29 modulov. Uzavretosť importov kontroluje `delivery6.spec.mjs`.

|Zásah oproti BD55|Moduly|
|---|---|
|Pridať 4|`mechanics6.mjs`, `voices6.mjs`, `priority6.mjs`, `channel6.mjs`|
|Aktualizovať 6|`encounter5.mjs`, `events.mjs`, `dialogue.mjs`, `memory.mjs`, `safe.mjs`, `voice-history.mjs`|
|Ponechať staršie vstupy|`client.mjs`, `resume-client.mjs`, `mechanics5.mjs`, `priority5.mjs`, `session5.mjs`|
|Ponechať výber a dáta|`adapter.mjs`, `timing.mjs`, `lines.mjs`, `roster.mjs`, `relationships.mjs`, `rewards.mjs`|
|Ponechať texty|`bosses.mjs`, `heroes.mjs`, `pairs.mjs`, `story.mjs`, `context.mjs`, `architect.mjs`, `ult-voices.mjs`, `reactions5.mjs`|

Testy, prehrávače, Node, ukážky a štatistiky ostávajú mimo klienta. Pôvodný `battleCatalog` má stále 1 451 replík. Pre úplnú ponuku s B07 používaj `combatCatalog` s 1 498 replikami. Pôvodný formát `bd-live-2` zostáva. Staršiu pozíciu bez B07 snímky uprostred boja nechaj dohrať potichu. Neodvodzuj začiatok z rozhrania Keepera.

## Postup po jednom príkaze

1. **Potvrď hru.** V miestnosti ešte nič neposielaj. Prvý vstup je úspešný `confirmMeeting`. Pre každú ďalšiu akciu volaj `commitMeeting` presne raz. Zachyť pôvodný stav a vstup pred akciou. Pri neúspechu alebo nezhode revízie nepublikuj žiadnu vetu. Pri spoločnej transakcii môžeš pripraviť návrh v súkromnej kópii, no pred úspešným zápisom ho nesmieš zobraziť. Hra nikdy nečaká na potvrdenie BD.
2. **Over dôkaz.** `readCommit` potrebuje primárny záznam zhodný s JSON stavu, platný `readSave` a `currentMeeting`. Pri kópii použite už potvrdený výsledok z toho istého slotu. V príklade je `recipes` predvolený export `v2/live/combo-data.mjs` zo zhodnej verzie enginu. Bez neho sa nevyvodí konkrétna dvojica pri 7b. Adaptér uzná iba už objavené ID. Predikcie a dočasný náhľad nikdy nemajú `source: 'commit'`.
3. **Zviaž pokus.** `run` je stabilná identita konkrétnej kampane od hostiteľa. Rovnaký seed alebo `campaignNo` nestačia. Pri retry aj automatickej remíze zruš predošlú ponuku a vytvor nový `config5`. Pre potvrdenie použi `engineAttempt`, ktorý začína nulou. Pri draw ostáva rovnaký, mení sa index žurnálu a `battleId`. Pri návrate do kuchynky zruš aj kontext okna. Nové `secondKitchen.events` sú súčasťou identity. Po potvrdení odmeny už nevzniká bojová replika.
4. **Pridaj prioritu.** KS rozhoduje prvý. Pre jeden boj používaj stabilné ID okna počas rozhodovania v danom ťahu, novú číselnú revíziu pri každom potvrdenom kroku a zámok z predchádzajúceho kroku. Príbeh 11a, 11b, záchrana, ALL-07, povinná výučba, film či pauza blokujú hlas. Pri neistej priorite použi rezervované okno. Nezaradenú vetu nedoručuj neskôr. Zmeny scény bez nového pohybu hry odovzdaj cez `skip()`. Pri návrate z pauzy blokuj staré okno.
5. **Odovzdaj repliku.** V každom okne len jeden vlastník. Podpichovanie je jedna výmena s najviac dvoma vetami. `offer` volaj po jednej a vždy s aktuálnym pohľadom. Pôvodné `h` a token patria iba k vydanej ponuke. Pred `ack` znova porovnaj slot, revíziu, udalosť, zloženie a životy s aktívnym pohľadom hostiteľa. Pri zmene preskoč zvyšok. Opakovaná udalosť ani oneskorený callback neposunie kurzor.
6. **Ulož voliteľný stav.** `voice.save(h)` vracia prenosný objekt pre hostiteľa. `voice.heard()` drží najviac 48 skupín prevzatých formulácií. Hostiteľ ukladá potvrdenie pod svojou transakciou, vrátane identity pôvodnej bojovej udalosti. Ak medzičasom prebehla administratívna revízia, musí vedieť preukázať väzbu na tú istú bojovú udalosť. Inak stav zahoď. Nepotvrdená rozbehnutá ponuka pri obnove vyprší. Vždy sa riaď úložiskom hry.

```js
// Všetky hodnoty sú z jedného potvrdeného príkazu.
// cfg, voice a lock žijú len pre aktívny pokus. Pri vstupe move chýba.
const r = readCommit(path, storage, {source:'commit', stage:7, prior, state, move, recipes})
if (!r) return
if (!move || r.reset) {
  const heard = voice?.heard()
  voice?.skip()
  lock = null
  cfg = config5(r, {run, seed:voiceSeed, timing:'salient'})
  voice = channel6(cfg, {profile, slot, heard})
}
if (!voice) return
const h = {slot, campaignId:run, battleId:cfg.battleId, attempt:cfg.engineAttempt,
           revision, eventId, offset:r.offset}
const context = {window:windowId, revision, confirmed:true, owner, film, mandatory,
                 paused, resumed, rescue}
const result = routeVoice({accept:(x,blocked)=>voice.accept(x,h,blocked)}, r, context, lock)
if (!result) return
lock = result.lock
const item = voice.offer(h, result.a.view)
// Po skutočnom prevzatí a kontrole platnosti hostiteľom
if (item && stillCurrent(h)) voice.ack(h, item.token, currentView())
const optional = voice.save(h)
```

`stillCurrent` a `currentView` sú kontroly hostiteľa. `currentView` má rovnaké polia ako `result.a.view` vrátane `alive`, `scene`, `outcome`, `seq` a `phase`. V asynchrónnom rozhraní patrí potvrdenie do dokončenia konkrétnej ponuky. Úplný synchronizovaný príklad používa [example6.mjs](example6.mjs). Po štarte s dôveryhodným údajom `current`, uloženým `saved` a identickou konfiguráciou volaj `channel6(cfg,{profile,slot,current,saved})`. Hostiteľ porovnáva vlastné metadáta, údaj `current` nesmie slepo kopírovať zo snímky. Neplatný obsah vráti `null`. Pri poruche voliteľnej vrstvy nevracaj herný krok späť.

## Aktuálny spoločný hostiteľ

Neskoršie čítanie [B11.8g](https://github.com/future255-top/office-nightmare/blob/15e88d6d33657acc87ce08f4c4a556d6b0c0c768/docs/B11_SLOT_STORY.md) ukázalo KS72 a MP79. V [content6.mjs](https://github.com/future255-top/office-nightmare/blob/15e88d6d33657acc87ce08f4c4a556d6b0c0c768/docs/content/meta-progression/content6.mjs) `prepare` používa `Source.confirmed`, `Flow.project` a potom podmienku pre Inbox až SAS a free3–6. Samotné doplnenie BD ju nerozšíri. V budúcej integrácii treba rozlíšiť `confirmMeeting` a `commitMeeting` od `commitMeetingReward`. Posledný bojový krok môže skončiť aj rovno v `meetingDone` pri automatickej obnove. Aktivácia iba podľa výslednej fázy by jednu z týchto situácií spracovala nesprávne.

Hostiteľ môže ponechať vlastné potvrdenia MP so `session5`, alebo vložiť voliteľný `channel6` so samostatne kontrolovanou identitou do svojej transakcie. Nepúšťať dve doručovania naraz. Nesplietať obal `channel6` so starým poľom `voice` bez verziovania. Pri spoločnej skúške najprv prehraj 11a, odložený účinok, 11b, ALL-07, ďalšie potvrdenie odmeny, návrat, zmenu slotu a automatické obnovenie. S novším spoločným hostiteľom toto spojenie v balíku nebolo spustené.

## Vypnutie

Pre celý boj stačí nevolať BD. Pri vypnutí počas hry zruš ponuku cez `skip` a `setMuted(true)`. Pokračuj v odovzdávaní potvrdení v tichom režime, ak má byť možné opätovné zapnutie bez medzery v žurnáli. Pri úplnom odpojení začni až na ďalšom potvrdenom vstupe. Žiadny zásah do Path, nárokov, bojových pravidiel alebo náhodného generátora.
