# 2.01.3c2 — session, kampaň a úložisko (27.12.2026)

Nová programová vrstva `src/game/game-session.js` prepája existujúci battle controller, campaign a profile-storage. Žiadna zmena pravidiel boja, grafiky, HTML/CSS, verejného playtestu 1.x ani produkčného vstupu main.js.

## Kontrakt
- `createGameSession({storage,createId,createSeed,publish,present,onPresentationError,eventTimeoutMs})` načíta profil bez implicitného zápisu. Chýbajúci profil → `new`, poškodený/nedostupný → `storage-error`; žiadna automatická náhrada. Predvolené ID kampane a RNG seed využívajú Web Crypto; testy injektujú deterministické hodnoty.
- `snapshot()`: nemenný read model pre budúce menu/HUD, roster, boss lock/completed, ranky, možnosti odmien, pokus, bojový snapshot, príp. čakajúci/neuložený výsledok a chyby. Stavy: new, ready, interrupted, battle, reward, result, completed, save-error, storage-error, disposed.
- Všetky príkazy nesú session revision (nezávislá od battle revision a revízie profilu); po resete/novej bitke sa staré ovládanie neaplikuje. Počas prezentácie ďalšie príkazy zamknuté. Publikačný callback je synchrónny, bez reentrantných akcií. Renderer dostáva immutable kontext s identitou pokusu a revíziou session; rešpektuje AbortSignal.
- `newGame({confirmed}, revision)`: vytvorí prázdny profil, pri existujúcom alebo poškodenom profile požaduje explicitné potvrdenie a kontroluje aktuálnosť. Reset zmení iba 2.0 kľúč. Právo na reset nedáva predloženie vizuálu ani bežné pokračovanie.
- `startBattle({bossId,team,seed}, revision)`: najprv pripraví a uloží pokus, potom spustí controller. Neplatný tím, zamknutý boss, čakajúca odmena, predchádzajúci nedokončený pokus alebo zlyhaný zápis nepovolia ďalší boj.
- `dispatch(action, revision)`: UI nemôže dodať vlastný výsledok. Autoritatívny controller aplikuje akciu; pri terminálnom stave session sama pripojí platné campaignRef a uloží výsledok **pred asynchrónnou prezentáciou**. Odmena je k dispozícii až po úspešnom zápise a konci prezentácie. Základný save ostáva verziovaný stav kampane, nie log každej karty.
- `claim({kind,cardId}, revision)` uloží legálnu odmenu/upgrade iba raz; odomknutá karta sa prejaví v balíku pri ďalšom boji príslušného hrdinu.
- `retryBattle({confirmed,seed}, revision)` vytvorí nový pokus po prehre, prerušenom súboji alebo potvrdenom reštarte aktívneho súboja; default uložený seed a tím. Po reloade prebiehajúceho súboja sa zobrazí interrupted a retry začne od 1. ťahu, nie obnovením rozloženej ruky.
- `abandon({confirmed}, revision)`, `reload({confirmed}, revision)`: opustenie alebo opätovné načítanie s potvrdením pri živom/neuloženom pokuse. `skipPresentation()`, `dispose()` a `exportReplay()` pre riadenie prezentácie a reprodukciu.
- Ak terminálny zápis zlyhá, výsledok ostáva dočasne v pamäti, `save-error` a `retrySave(revision)` opakujú zápis presne toho výsledku; ďalší boj/odmena zablokované. Pri zatvorení stránky pred úspešným zápisom sa **neuložený výsledok môže stratiť**; pretrvá posledný uložený profil s prerušeným pokusom. Pri zastaranej revízii iného tabu sa prepis odmietne; explicitne načítať aktuálny profil a prípadne znovu bojovať. Nejde o transakčný multi-tab server ani anticheat.
- `readCampaign` pri korupcii vracia pozorovaný raw snapshot pre potvrdenú obnovu, nie pre zobrazenie súkromných dát v HUD. Nečíta ani nezapisuje 1.x kľúč.

## Testy
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/session-browser.mjs
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/controller-browser.mjs
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/browser-smoke.mjs
```
- 65/65 unit PASS (50 predchádzajúcich + 15 session). Reálne engine príkazy: dvojlevelová kampaň, odmena+upgrade, opakovaný boss bez odmeny, prehra/retry, prerušený pokus a zastaraný tab, reload počas animácie výhry, zlyhané zápisy a opakovanie, reset, corrupt, storage unavailable, busy a dispose.
- Produkčný Vite build PASS; session zatiaľ nie je vstupom hlavnej aplikácie.
- Chromium 143: session browser runtime + skutočný localStorage a reload/reset 3/3 simulovaných viewportov (1280×720, 844×390, 390×844): prerušený pokus, nový pokus s rovnakým tímom, skutočné príkazy a výhra, odmena zachovaná po ďalšom reloade, potvrdený reset, 1.x marker nedotknutý.
- Controller browser runtime 3/3, kalibračný smoke 3/3 + 2/2 WebGL fallback PASS. Fyzický mobil, klikateľné herné UI, animácie postáv a finálny vizuál ešte netestované. Testy importujú moduly do existujúcej nezmenenej stránky, nepredstierajú hotovú hru.

## Ďalej
2.01.3c3: najprv detailný vizuálny návrh bojového rozhrania (landscape, 3D aréna, kompaktné údaje a karty, schválený low-poly smer) v chate; až po výslovnom schválení začať implementáciu a reálne ovládanie. Ďalšie grafické návrhy zvlášť. Žiadna publikácia na v1.5.
