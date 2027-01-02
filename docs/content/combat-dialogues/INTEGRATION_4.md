# Zapojenie BD42 pre hlavného agenta

Podkladom je [d8b87ad0](https://github.com/future255-top/office-nightmare/commit/d8b87ad0c7073d55166387aa1cd4c12b87b10a69). V tejto vetve nie je zmena klienta ani jeho úložiska. Príklad [example-4.mjs](example-4.mjs) používa izolované úložisko a skutočný potvrdený vstup Hydry. Kompletné poradie volaní pre oba súboje je v [play-client.mjs](play-client.mjs).

## Presný výber súborov

Z rovnakého commitu prevziať nasledujúcich 18 súborov ako jeden adresár ES modulov. [context.mjs](context.mjs) obsahuje dialógy. Funkcia `context(run)` je v klientskom `v2/live/combat.mjs`.

| Úloha | Súbory |
|---|---|
| Vstup a overovanie | `client.mjs`, `safe.mjs`, `adapter.mjs`, `events.mjs` |
| Výber a pamäť | `dialogue.mjs`, `timing.mjs`, `memory.mjs` |
| Identity a pravidlá | `roster.mjs`, `lines.mjs`, `relationships.mjs`, `rewards.mjs` |
| Obsah | `bosses.mjs`, `heroes.mjs`, `pairs.mjs`, `story.mjs`, `architect.mjs`, `context.mjs`, `ult-voices.mjs` |

Voliteľne pridať `voice-history.mjs` pre texty medzi kampaňami a `resume-client.mjs` pre obnovu viazanú na konkrétny zápis. Všetko ostatné slúži na meranie, dokumentáciu alebo reprodukciu. Neprenášať testovacie JSON s receptmi, Node sondy, experimenty, vzorové uloženia ani `registerHooks` do klienta. Potrebné sú ES moduly a `structuredClone`.

## Hranica jednej akcie

1. **Spustenie.** Hostiteľ načíta vlastný platný uložený stav. Podporované sú iba `edition === 'D5'` a fázy `hydra` alebo `keeper`. Pred prvým Keeperom dokončiť `confirmOpening(storage,p,slot)`, aj pri výslovnom ponechaní ruky cez `null`. Až po zápise znovu načítať `p`. Predbežný výber zostavy alebo výmeny je ticho.
2. **Identita.** Volaj `ctx = context(p.run)` a `cfg = clientConfig(p,ctx,{profile,draws,seed,timing:'salient',personal:true,tutorial:false})`. Použi lokálny pseudonym profilu, poradové číslo remíz v aktuálnom stretnutí a samostatný stabilný číselný seed dialógov. Kampaň zahŕňa profil, `campaignNo`, seed hry, prvú záchranu a zmluvu. Boj pridá fázu kampane, pokus, remízy a usporiadané identity. Nemeň konfiguráciu počas boja. Predvolené časovanie zostáva `reserve` a osobné reakcie sú predvolene vypnuté.
3. **Vstup.** Vytvor `b = clientBridge(cfg,priorMemory)`. Pre začiatok nového boja pošli `b.accept({source:'commit',written:true,kind:'start',seq:1,battleId:cfg.battleId,prior:p,current:p,ctx,scene:false})`. Platí iba v `run.entry`. Úvod nesmie vzniknúť obnovením rozhraného ťahu.
4. **Potvrdenie.** Klient už počíta `f = action(ctx,p.run.s,k,aim)`. Prevziať pôvodné `f` len zo zvolenej akcie. Stav `p` pred krokom zachovať. Využiť existujúci `saveTurn`, `writeSave` a spätnú kontrolu `q = readSave(storage)`. Nikdy znovu nezahrať kartu pre dialóg. Oznámiť len úspešný a zhodný primárny zápis. Pri konflikte hovory potlačiť. Náhľad, automatické hodnotenie voľby ani pomoc po prehre neposielať ako akciu.
5. **Odovzdanie.** Prideliť nasledujúce `seq` iba jednej potvrdenej udalosti. Hostiteľ uchováva identitu zápisu, staré spätné volanie nesmie dostať novú identitu. `accept` vracia `null` pri odmietnutí. Ticho pri platnom kroku má `count:0`. Pri medzere v zázname vynechať ďalšie dialógy až do spoľahlivého obnovenia. Zlyhanie zvonka vrátane konštrukcie konfigurácie zachytiť lokálne. Hra pokračuje nezávisle.
6. **Prehrávanie.** `facts` sú údaje pre kontrolu, `packet` už bol spracovaný. Pri každej replike obnoviť `view` podľa skutočného boja vrátane `battleId,seq,turn,phase,alive,party,outcome,scene`. Výsledok úderu patrí príslušnému oknu akcie. Pri prechode do scény, novom kroku alebo strate platnosti použiť `skip()`. `setMuted(true)` zruší čakajúci text. Žiadne dopĺňanie zmeškaných hlášok.
7. **Koniec.** Terminálny krok spracovať ešte s pôvodnou konfiguráciou. Výhra prejde na `03b` alebo `04b`. Pri prehre sa nový pokus začína až po úspešnom zápise `retryRun`. Remíza vráti `entry`, `attempt` zostáva nezmenené. Hostiteľ musí osobitne uložiť a zvýšiť `draws` práve raz pre potvrdenú remízu. Pri prechode na ďalšieho bossa začať od nuly. Pri strate počítadla neobnovovať staré dialógy.
8. **Inbox.** `confirmInbox` uzamkne zostavu a `inboxEntry` vráti prvú ruku a avízo. `run` stále opisuje Keepera. Adaptér tento stav odmietne. Na pripnutej revízii treba pred rozšírením samostatný potvrdený krok Inboxu, stabilné ID tímu a aktéra, vstup, výsledok zahodenia a spamu, konečný útok, uložený výstup a poradie krokov.

Príklad prijatia už potvrdenej akcie v hostiteľovi, kde `scene` opisuje aktuálnu scénu a `seq` pridelil hostiteľ.

```js
const event = b.accept({
  source: 'commit', written: true, kind: 'action',
  battleId: cfg.battleId, seq, prior: p, current: q, ctx, frame: f, scene
})
if (event?.count) {
  // Pred každým ďalším volaním obnov celý pohľad na boj.
  const line = b.next(event.view)
  if (line) history.heard(line)
}
```

`history` je voliteľný výsledok `voiceHistory(profile,stored)`. `heard` volať len pri skutočnom prevzatí viditeľného textu. `history.save()` je zásobník 48 skupín ID. Na hranici pokusov použiť `history.prior(cfg.campaignId,b.memory())` s pamäťou predchádzajúceho boja. Bez profilovej vrstvy stačí `b.memory()`. Pamäť pozdravov a vety nikdy neposlať taktike bossa.

## Obnova po prerušení

Pri trvalom identifikátore konkrétneho zápisu použiť `checkpoint(b,revision,view)` po prijatí a po odobratí repliky. Neprázdny reťazec `revision` musí nezávisle zodpovedať použitému hernému zápisu. Vlastné úložisko dialógov oddeliť od hry a uchovať iba poslednú snímku. `resumeClient(cfg,record,revision,view)` kontroluje pohľad aj pôvodný denník, znovu neposiela začiatok. `resumePackets` slúži iba na prechod už premietnutých balíkov pri testovaní. Nepomiešať obe podoby vstupu.

Aktuálne B11 neposkytuje záväzný čítač potvrdených krokov ani číslo remízy. Samotné `campaignNo`, `turn` a `attempt` nestačia. Kým hostiteľ nemá dôveryhodnú väzbu, po reštarte radšej zachovať ticho do nového boja. Pri chybe obnovy nevracať kampaň späť. Snímka obsahuje denník aktuálneho súboja a rastie s jeho dĺžkou. Limit 48 sa týka osobitnej pamäte textov.

## Reprodukcia

Bash, Node 24.24.0. Pracovný adresár `docs/content/combat-dialogues/`. Premenná `ROOT` označuje absolútnu cestu k samostatnej čistej kópii uvedeného commitu hlavného enginu, vrátane podkladov simulátora. Nasledujúce príkazy zapisujú iba do dočasného adresára. Každú sondu spustiť v samostatnom procese. Použiť len vlastné binárne vstupy V8 z tej istej verzie Node.

```bash
set -euo pipefail
: "${ROOT:?}"
w=$(mktemp -d)
mkdir "$w/out"
node --test *.test.mjs
node --test "$ROOT"/v2/campaign/test-*.mjs
node example-4.mjs "$ROOT"
node check-v3.mjs "$ROOT" | cmp - v3-coverage.json
node visibility.mjs "$ROOT" | cmp - visibility.json
node visibility.mjs "$ROOT" strict | cmp - decision-4.json
node bridge-check.mjs "$ROOT" salient | cmp - marathon-4.json
for d in home day extra2; do
  n=24
  if [ "$d" = day ]; then n=48; fi
  node sample.mjs "$ROOT" "$w/out" "$d" 0 "$n" > "$w/$d.log"
  for ((i=0;i<n;i+=12)); do
    node fair-run.mjs "$ROOT" "$w/out" "$d" "$i" > "$w/f$d$i"
  done
  if [ "$d" != home ]; then
    node openings-4.mjs "$ROOT" "$w/out" "$d" > "$w/open$d"
  fi
done
node fair-report.mjs "$w" | cmp - fairness-4.json
node patterns.mjs "$w/out" | cmp - patterns.json
node recall-run.mjs "$ROOT" "$w/out" | cmp - recall.json
node risk-run.mjs "$ROOT" "$w/out" | cmp - risks.json
node inbox-lab.mjs "$ROOT" "$w/out" | cmp - inbox-4.json
node integrity-4.mjs "$ROOT" "$w/out" | cmp - integrity-4.json
for i in 0 18 36 54; do
  node play-client.mjs "$ROOT" "$w/client$i" "$i" "$((i+18))"
done
for i in 72 90 108 126; do
  node play-client.mjs "$ROOT" "$w/client$i" "$i" "$((i+18))" validation
done
node client-report.mjs "$w" | cmp - client-results.json
node --input-type=module -e "import {compareTiming} from './reactions.mjs';console.log(JSON.stringify(compareTiming(process.argv[1]),null,1))" "$w" | cmp - timing-4.json
node repeat.mjs "$w" | cmp - repeat.json
node extremes-4.mjs "$ROOT" "$w" | cmp - extremes-4.json
node regression-4.mjs "$w" | cmp - regression-4.json
```

`cmp` je pri zhode tichý. Bežné jednotkové testy kontrolujú aj uložené súhrny. Na nové meranie treba spustiť aj ovládače. Pri odlišnej revízii najprv skontrolovať kotvy a verziu vstupov.

## Doplnková kontrola novšej revízie

Pri odovzdaní sme porovnali aj [c990a006](https://github.com/future255-top/office-nightmare/commit/c990a006135c2834d07074fb90b8c7c4016a7d9a), o osem commitov ďalej. `ROOT` ponechať na d8b87ad0 a `LATER` nastaviť na samostatnú kópiu c990a006. V každej verzii sa zapnutá a vypnutá vrstva musia zhodnúť po bajtoch. Naprieč verziami porovnávame aj serializáciu s utriedenými kľúčmi objektov. Poradie kariet a všetkých polí zostáva zachované.

```bash
: "${LATER:?}"
node example-4.mjs "$LATER"
mkdir "$w/pinned" "$w/later"
for i in 0 18 36 54 72 90 108 126; do
  mode=initial
  if ((i>=72)); then mode=validation; fi
  node play-client.mjs "$ROOT" "$w/pinned/x$i" "$i" "$((i+18))" "$mode" compare
  node play-client.mjs "$LATER" "$w/later/x$i" "$i" "$((i+18))" "$mode" compare
done
node compatibility-4.mjs "$w/pinned" "$w/later" | cmp - compatibility-4.json
```

Na novšej verzii použiť `confirmRetry` pri výslovnej voľbe pomoci. Počkať na nenulový výsledok a znovu vytvoriť `context` až z uzamknutého pokusu. Vzor s Hydrou overí všetkých 12 volieb vrátane deviatich kariet. Automatický postup v porovnávacej dávke využíva spätnú kompatibilitu `retryRun`.

Pre budúci samostatný adaptér Inboxu už existujú `commitInbox` a `currentInbox`. `proposeInbox` ani samotné `replayEncounter` nepreukazujú úspešný zápis. Po ňom porovnať `inboxLog.events` s predchádzajúcim stavom a čítať iba prírastok. `last.move, announcement, result, earned, refund, hits, blockedCombo` podľa dostupnosti sú vstupy do kontroly. `found` je súhrn, pri obnove nesmie znovu spustiť celú históriu. Odveta a interný zápis `draw` potrebujú zvlášť identitu. Dashboard má vlastné `replayDashboard`. Ani jeden z týchto bojov neposielať cez Hydru alebo Keepera. Tieto hranice sa hodnotili čítaním rozhraní, zapojenie bojov 3 a 4 zostáva mimo BD42.
