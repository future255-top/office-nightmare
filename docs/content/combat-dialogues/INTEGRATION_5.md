# Bezpečné zapojenie B01–B06

Referenciou je B11.11a. [Živý príklad s obnovením](example5.mjs) používa izolovaný úložný priestor a skutočné príkazy Inboxu. Všetky zmeny sú iba v samostatnej vetve. Zapojenie, úložisko a prepínač v hre ostávajú na hlavnom agentovi.

## Súbory na prevzatie

Pre všetkých šesť bojov vrátane kontroly priorít a obnovy treba nasledujúci uzavretý súbor 25 modulov ES z jednej revízie. Potrebujú `structuredClone`. Importy sú relatívne.

|Úloha|Súbory|
|---|---|
|Vstup BD42 a obnova prvých dvoch bojov|`client.mjs`, `resume-client.mjs`|
|B03–B06|`encounter5.mjs`, `mechanics5.mjs`, `priority5.mjs`, `session5.mjs`|
|Normalizácia a výber|`adapter.mjs`, `events.mjs`, `safe.mjs`, `dialogue.mjs`, `timing.mjs`|
|Pamäť|`memory.mjs`, `voice-history.mjs`|
|Identity a pravidlá|`lines.mjs`, `roster.mjs`, `relationships.mjs`, `rewards.mjs`|
|Texty|`bosses.mjs`, `heroes.mjs`, `pairs.mjs`, `story.mjs`, `context.mjs`, `architect.mjs`, `ult-voices.mjs`, `reactions5.mjs`|

Ak už existuje BD42, pridať päť súborov s príponou `5.mjs` z tabuľky a obnoviť `events`, `dialogue`, `timing`, `memory`, `voice-history` a `safe`. Staré `catalog` a `deliveryCatalog` ostávajú. `battleCatalog` obsahuje aj nové reakcie. Testy, výstupy merania a nástroje Node nepatria do klienta.

## Postup

1. **B01–B02.** Zachovať [rozhranie BD42](INTEGRATION_4.md) po bod 7 vrátane. `clientConfig` a `clientBridge` potrebujú potvrdený vstup, pri Keeperovi aj zápis rozhodnutia o výmene. Použiť pôvodnú snímku `action` až po úspešnom `saveTurn`, zápise a spätnom čítaní. Obnovovať cez `checkpoint` a `resumeClient` s rovnakou revíziou. Starý bod 8 pre Inbox nahrádzajú ďalšie kroky.
2. **B03–B06.** Použiť príslušné `confirmInbox`, `confirmDashboard`, `confirmQuery` alebo `confirmSas`. Pri potvrdení odovzdať pôvodný stav a výslednú uloženú kópiu. Ďalšie kroky dostane len jeden príjemca po `commitInbox`, `commitDashboard`, `commitQuery` alebo `commitSas`. Vždy najprv skontrolovať úspech vlastného zápisu. Žiadne volania pre film, plán, náhľad ani neúspešný príkaz.
3. **Väzba.** `readCommit` kontroluje spätné načítanie, fázu, prírastok žurnálu a zhodu príkazu s `current*`. Pri `null` nič neposielať. `config5` potrebuje platný vstup, lokálnu identitu kampane `run` z hostiteľa a nezávislé celé číslo pre texty. Zostavu preberá z potvrdeného stavu. Pri `reset` vytvoriť novú inštanciu. Po remíze sa `attempt` v hre nemení, mení sa základný index žurnálu. Po návrate z free6 zrušiť všetky staré ponuky. Počet návratov je súčasťou identity.
4. **Prednosť výučby.** Na potvrdenom kroku odvodiť `project5(cfg,r).view`. Do `KS.deliver` poslať globálny kontext raz, bez `packet` a `voice`. Použiť rovnaké `run`, `stage`, `battle = cfg.battleId`, `turn = view.turn` a `result = view.outcome`. Globálne `seq` a `window` prideľuje hostiteľ. Okno má byť stále v rovnakom ťahu. Hostiteľ posiela aj skutočné `facts`, `features`, `revealed`, `events` a stav scény. KS47 neposkytuje hotovú výrobu kontextu týchto štyroch bojov. Chýbajúce rozhodnutie znamená ticho.
5. **Jedno doručenie.** `gated5` vybaví `accept`. Neposlať už spracovaný paket druhýkrát. Akceptovaná udalosť môže mať `count=0`. Každú z maximálne dvoch replík ponúknuť samostatne. Pred ponukou aj potvrdením skontrolovať aktuálny pohľad vrátane života oboch účastníkov. Pri strate priority, prerušení, pauze alebo zmene vetvy použiť `skip()`. Na návrate zahodiť zastaranú ponuku. Pri filme B+ nevzniká krok, zásah, cena ani zmena HP. Súbeh skutočného zápisu s obsadeným oknom dostane `scene=true`.
6. **Koniec.** Terminálny krok spracovať na pôvodnom boji. Pri začatej záchrane či odmene odovzdať prednosť vyššej vrstve. Progres, odmeny aj návraty sú výlučne vecou kampane. Boj po free6 nezačína bez potvrdeného vstupu.

```js
// Všetky vstupy dodáva hostiteľ po potvrdení. Pri otvorení chýba move.
const r = readCommit(path, storage, {source:'commit', stage, prior, state, move})
if (!r) return
if (!move || r.reset) {
  cfg = config5(r, {run, seed:voiceSeed, timing:'salient'})
  voice = session5(cfg, {profile, heard, prior:previousMemory})
}
if (!voice) return
const projected = project5(cfg, r)
if (!projected) return
const c = tutorContext(projected.view, cfg) // hostiteľ, globálne okno
ks = KS.deliver(ks, c, tutorOptions)
const a = gated5(voice, cfg, r, ks, c, {film, mandatory, rescue, paused, resumed})
if (!a) return
const first = voice.offer(currentView()) // aktuálne hodnoty, rovnaké polia ako a.view
if (first) show(first.line, () => voice.ack(first.token, currentView()))
```

`tutorContext`, `currentView` a `show` sú zástupné funkcie hostiteľa. Druhú ponuku vyžiadať až po úspešnom potvrdení prvej. Vstup odvodený z iného žurnálu ani prehrávaný záznam z merania sa v hre nesmie poslať.

## Obnova pre MP

Uložiť nepovinnú lokálnu kópiu `voice.save(revision)` pri rovnakom trvalom zápise aj po potvrdení alebo preskočení vety. Revízia musí jednoznačne určovať konkrétny zápis a priebeh. Samotné číslo ťahu nestačí. Vstup pre `session5(cfg,{profile,saved,revision})` zostaviť z dôveryhodného stavu hry a pôvodného vstupu. Pri nesúlade vráti `null`. Do spoločnej schémy netreba dopĺňať povinné polia.

- `bd` je pôvodný `bd-live-2` s konfiguráciou, začiatočnou pamäťou, záznamom verejných udalostí a kurzorom. `view` obsahuje poradie, ťah, fázu, výsledok, zostavu, živých a blokovanie. Kontrola podľa MP52 platí pre túto časť. Zápis pre B03–B06 v MP52 nie je implementovaný.
- Obal navyše viaže verziu, revíziu, prerušenú ponuku a `heard`. Počas otvorenej ponuky sa pri obnovení zvyšok výmeny zahodí. Bez potvrdenia sa veta nezapočíta do počutých. `heard()` uchová najviac 48 skupín v profile. Medzi pokusmi odovzdať `heard` a `prior:voice.memory()`, medzi rôznymi kampaňami nanajvýš `heard`. Žiadny údaj sa nevracia do AI.
- Pri vypnutí použiť `setMuted(true)`. Pokiaľ sa ďalej sledujú potvrdené kroky, možno znovu zapnúť `setMuted(false)`. Pri poškodenej kópii, chýbajúcich krokoch alebo výnimke lokálne vypnúť dialógy do najbližšieho spoľahlivého vstupu. Stav kampane nikdy pre dialóg nevracať späť. Ak vrstva vôbec nie je zapojená, volania sa celé vynechajú.
