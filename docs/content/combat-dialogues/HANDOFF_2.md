# Odovzdanie BD10 až BD18 · Živé bojové dialógy

Vetva `content-combat-dialogues`. Vstup a záloha [65e2cb68](https://github.com/future255-top/office-nightmare/tree/backup/content-combat-dialogues-bd9-65e2cb68). Referencia D5 na [a4e38006](https://github.com/future255-top/office-nightmare/commit/a4e380060baed2c2f9fe1306241dfb81e5a72eb3). Prevziať revíziu BD18 s týmto dokumentom. Všetky zmeny sú v `docs/content/combat-dialogues/`. Zapojenie do klienta a zlúčenie patria hlavnému agentovi.

## Odporúčanie

Použiť `dialogueBridge` a stratégiu `reserve`. Pri bežných bojoch (7 až 12 ťahov) mal boss 3,55 repliky a tím 1,51. Pri 4 185 zo 4 414 zazneli tri alebo štyri repliky bossa. V 4 203 prehovoril aspoň jeden hrdina. V poslednej fáze Architekta bola reakcia pri 425 zo 426 vstupov. Pri `early` ich bolo 308 a pri `spaced` 321. V bežnej vzorke mal `early` o sedem viac bojov s tromi až štyrmi vetami bossa. `reserve` dal tímu hlas celkovo v 81 bojoch navyše. `spaced` s dvomi celými ťahmi ticha znížil priemer na 2,88 a 0,96.

Podpichovanie zaznelo iba v 35 zo 4 414 bežných pokusov a v prvých šiestich bojoch kampane ani raz. Overiť pri čítaní na telefóne, či ho hráč vôbec postrehne. Nezvyšovať limity pred hráčskym testom. Dlhá obranná slučka môže ostať tichá desiatky ťahov. Pri extréme 50003 bol pred poistkou posledný hlas bossa v treťom ťahu. V predĺženej diagnostike sa ozval aj v 180. ťahu.

## Čo prevziať

- Vstup [safe.mjs](safe.mjs), preklad potvrdeného stavu [adapter.mjs](adapter.mjs), [memory.mjs](memory.mjs), [timing.mjs](timing.mjs), [dialogue.mjs](dialogue.mjs).
- [roster.mjs](roster.mjs), [lines.mjs](lines.mjs), [bosses.mjs](bosses.mjs), [heroes.mjs](heroes.mjs), [story.mjs](story.mjs), [architect.mjs](architect.mjs), [pairs.mjs](pairs.mjs), [context.mjs](context.mjs) a [relationships.mjs](relationships.mjs). Zachovať relatívne importy a podporu ES modulov.
- Ostatné moduly sú testy, diagnostika a meranie. [AUDIT.md](AUDIT.md) vysvetľuje zásahy do textu. [PERSONALITIES.md](PERSONALITIES.md) určuje hlasy. [D5.md](D5.md) obsahuje postup merania. [STATISTICS.md](STATISTICS.md) a [results.json](results.json) uvádzajú rozpis po bossovi, hrdinovi a stratégii. Staršie [HANDOFF.md](HANDOFF.md) a [TEST_REPORT.md](TEST_REPORT.md) zachytávajú stav BD9.

## Rozhranie pre klienta

Príklad ilustruje už potvrdené zrušenie príplatku Auditora. Dvojicu možno prerušiť medzi hlasmi. Spustenie z tohto adresára cez `node --input-type=module`.

```js
import {dialogueBridge} from './safe.mjs'
const party = ['hex','aegis','chronos']
const cfg = {campaignId:'c17', battleId:'c17/auditor/1', boss:'auditor',
             party, attempt:1, seed:1, timing:'reserve', mode:'story'}
let d = dialogueBridge(cfg)
const state = {boss:120, maxBoss:150, ward:0,
               team:party.map(id=>({id,hp:20,max:30,shield:0}))}
const packet = {source:'commit', battleId:cfg.battleId, model:9,
  turn:1, seq:1, phase:1, previousPhase:1, outcome:'active',
  steps:[{confirmed:true, before:state, after:state, power:'hex'}]}
const view = {battleId:cfg.battleId, turn:1, seq:1, phase:1,
              party, alive:party, outcome:'active'}
console.log(d.accept(packet)) // 2
console.log(d.next(view).speaker)
const save = JSON.parse(JSON.stringify(d.save()))
d = dialogueBridge(cfg, null, save)
console.log(d.accept(packet)) // 0
console.log(d.next(view).speaker)
console.log(d.next(view)) // null
```

1. Na vstupe do boja over ID podľa [roster.mjs](roster.mjs). Pre čísla D5 použi `modelBoss(model)`. Hodnota 11 označuje KPI na 10. mieste a 10 Archivára na 11. mieste. Nepoužívaj čísla z pôvodnej desaťbojovej trasy. Inicializuj `dialogueBridge(config, previousMemory, snapshot)`. Nový pokus má nové `battleId`, skutočné číslo `attempt` a vlastný seed dialógov. Nová kampaň má nové `campaignId`. Pamäť získaj cez `memory()`. Nemeň ID uprostred pokusu.
2. Po vyriešení vplyvov vytvor dávku `steps` s nemennými snímkami pred a po každom kroku. Pošli len potvrdené skutočnosti. V teste je oknom jeden dokončený ťah vrátane koncového vyhodnotenia. Na skoršie prehrávanie v klientovi možno použiť kratšie okno, potom znovu zmerať frekvencie. `turn` začína na 1, `seq` od 1 rastie o 1, `previousPhase` je fáza poslednej dávky, `phase` je aktuálna potvrdená fáza. Pri prechode z druhej fázy do protokolu pokračuj v číslovaní ťahov. V aktívnom boji posielaj aj dávky bez vhodnej repliky. Neodosielaj výhľad, skúšobné prehratie, jednotlivé ciele jedného útoku osobitne ani nepoužité návrhy AI.
3. Volaj `accept(packet)`. Výsledkom je počet pripravených hlasov. `scene:true` na pakete stíši dané okno aj nasledujúci ťah. `tutorial:true` v konfigurácii obmedzí boj na dve vety bossa a jednu tímu. `mode:'free'` vypne príbehové schopnosti. Vypni staré paralelné zdroje hlášok.
4. Tesne pred každým zobrazením volaj `next(view)` s aktuálnym tímom, živými v poradí zostavy, identitou, sekvenciou, fázou, ťahom, výsledkom a príznakom scény. Zobraz iba vrátený text pri `speaker`. `null` znamená ticho. Nová dávka ruší nedoručený zvyšok. `skip()` zahodí výmenu a `setMuted(true)` zruší aj ďalšie prehrávanie do opätovného zapnutia. Vypnutie naštartuj ešte pred prvým paketom. Voliteľný štvrtý parameter je synchrónne vyhľadanie `id => {id,speaker,text}`. Chýbajúci riadok alebo chyba vyhľadania zruší zvyšok výmeny.
5. Ulož `save()` po prijatí a po každom prevzatí repliky spolu so zodpovedajúcim krokom kampane. Uložený kurzor označuje už prevzatý text. Predchádzajúcu platnú kópiu zachovaj. Obnov s rovnakou čistou konfiguráciou JSON vrátane poradia polí. Denník rastie s dĺžkou boja. Verzia obálky je `bd-live-2`. Staré samostatné uloženie `bd-sk-2` do obálky nepatrí. Pri chybe `status().fault` vypne doručovanie do konca pokusu a `save()` vráti `null`. Pokračuj v hre a neprepisuj platný záznam. Nový pokus má čerstvú obálku. Prípadné zlyhanie načítania modulu musí klient zvládnuť ešte pri importe.
6. Zmenu zostavy povoľ iba pri novom pokuse. Starý alebo cudzí paket sa zahodí. Pri medzere v poradí sa text stíši. Limit simulácie prekladá adaptér na `quit`. Prehra, remíza a odchod ukončia reč. Výhru oznamuj pred odchodom z bojiska, ak sa už nezačala scéna. Úspech kampane ani odmeny nesmú závisieť od doručenia textu.

## Udalosti a podmienky

| Potvrdený údaj | Vyhodnotenie |
|---|---|
| Začiatok, opakovanie, zmena fázy | Prvý platný rámec, číslo pokusu, rast fázy. Hydra má len cyklus. |
| Útok a významný zásah | Živý `actor` a kladná strata HP. Pracovný prah významného zásahu je 15 % maxima bossa. |
| Blok, prelomenie štítu | `forces`, `blocked`, `loss` po presmerovaní. Všetky kladné sily musia byť pokryté. Pri karte alebo ulti sleduj pokles bossovho `ward` na nulu. |
| Ochrana a liečenie | Kladný prírastok spoluhráča s `direct:true`. Nepripisovať aktérovi spoločný účinok neznámeho pôvodu. |
| Vyradenie, osamotenie, záchrana | Prechod cez nulu, presne jeden živý po strate kolegu alebo osobitné `saved` s potvrdeným ID. Samotné 1 HP nestačí. |
| Kombo a tajná trojica | `recipes` obsahuje novo vyhodnotené základné ID 1–45 alebo 46–55. Overujú sa účastníci a dokončujúci aktér. |
| Ulti, príbehová schopnosť | `action:'ultimate'` a skutočný `actor`. `power` je ID povinnej hrdinky až po účinku. |
| Potvrdený úspech alebo zlyhanie | `effect:'mechanic'` alebo `'denied'` s `mechanic` podľa [mapy](INTEGRATION.md). V meraní najmä oprava Firewallu, KPI, pečať, narušenie kópie a výsledok predpovede. |
| Zvrat a tesné víťazstvo | Tím prejde z horšieho pomeru HP do lepšieho zásahom, náskok vydrží do konca okna pri najviac 35 % zdravia tímu. Tesná výhra má jediného živého s 1–3 HP. Sú to pracovné prahy pre text. |
| Architekt | `secondMiss` po opakovanom omyle, `ally` až po podpore mimo trojice, `interrupted` po prerušení, `protocolHit` podľa zásahu. Hovorí Architekt. |
| Koniec | `outcome` z potvrdeného boja. Koniec má prednosť pred priebežnými udalosťami posledného okna. |

## Pokrytie a hranice

Všetky požadované kategórie BD11 mali v dávke príležitosť. Medzi nimi bolo 7 210 úplných blokov, 48 potvrdených záchran, 60 tajných trojíc, 941 účinkov príbehových schopností a 220 veľmi tesných výhier. Počty príležitostí sa líšia od vyslovených viet.

- Meranie nezachytáva každú špeciálnu mechaniku skorých bossov. Samostatné `threat`, `flaw`, `powerReady`, predbežné predpovede a nabíjanie protokolu nemajú v tomto adaptéri vlastný potvrdený signál. Repliky ostávajú v katalógu. Odmenové dvojice 56+ zámerne nespúšťajú hlášku základnej dvojice. Hra musí potvrdiť smer a ID skutočne vyhodnoteného receptu.
- Pri `finish` sú dostupné stavy, podpora, zásahy protokolu a prerušenie. Samostatné karty, ulti a recepty tejto fázy nemajú v sonde úplné priradenie aktéra, preto im text nepripisujeme. Pri bežnej záchrane požadujeme rast počítadla a jediného zodpovedajúceho preživšieho. Pri nejednoznačnosti ostane ticho.
- `memory()` rozlišuje posledné formulácie (do 48 ID), zoznam príbehových výhier a informáciu o úplnom bloku v predošlom pokuse pri posledných dvoch bossoch. Toto je pamäť modulu, autoritou o postupe je hra. Príbehová scéna musí fungovať aj bez replík. Poznámky k vzťahom sú návrhy prejavu. V režime `short` je ticho pred tretím ťahom, `late` po prvej fáze, `hot` pri zásahu bossa. Ohrozenie a strata člena potlačia žart vždy.
- Vstup vyžaduje dôveryhodného producenta. Overenie JSON kontroluje konzistenciu. Konzistentne vymyslený herný stav nedokáže rozpoznať. Pri nových verziách modulu alebo obsahu treba overiť prehratie a prípadne zmeniť verziu obálky. Neoverené zostáva zobrazenie na telefóne a súbeh s reálnym klientom.

## Regresie

Prešlo 34 z 34 automatických testov v Node.js 24. Z koreňa projektu `node --test docs/content/combat-dialogues/*.test.mjs`. Samostatne podľa [D5.md](D5.md) spusti meranie a `node bridge-check.mjs "$D5_ROOT"` z adresára modulu. Kontrola mostíka zopakovala 20 diagnostických pokusov, 384 rámcov, 95 prevzatých replík a 144 obnovení. Zhodoval sa aj odtlačok kampane. Týchto 20 pokusov je kontrolné prehratie, do 5 817 sa nepripočítavajú.

Syntetická sada BD8 s 3 600 priebehmi overuje spätne pôvodný výber. Osobitne sú pokryté všetky nové texty, prahy, história, časovanie, výmena tímu, prerušenie medzi hlasmi, duplicita a obnova. Tieto skúšky nevstupujú do frekvencií D5.
