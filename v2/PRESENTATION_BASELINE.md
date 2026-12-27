# 2.01.3c3c3b – technický presentation adaptér B1 (27.12.2026)

B1 a revíziu B1.1-R1 používateľ výslovne schválil v chate. Toto je programové napojenie na existujúce testovacie objekty, nie finálna grafika, kostrové animácie, GLB modely ani finálne VFX. Skutočné prirodzené pohyby hlavy, krku, rúk a nôh sa aplikujú až na schválené rigy; zdrojový kontrakt už rešpektuje konkrétneho aktéra/cieľ a pri podpore neroztáča príjemcu. Nepoužívajú sa screenshoty ako animácie.

## Architektúra
- `src/game/battle-presentation.js`: adaptér `present(event, context)`, dočasný zamknutý HUD read model pred akciou, po jednotlivých autoritatívnych udalostiach a finálne zosúladenie s engine view. Žiadny výpočet pravidiel, RNG, zápis profilu či zmena katalógu. Dočasné počty bez samostatnej udalosti sa zosúladia pri draw/na konci.
- `src/battle-motion.js` + existujúci renderer: krátky plynulý pohyb zdroja, neutrálne farebné 3D projektily k skutočným cieľom, reakcia na zásah, transientná geometria štítu/heal, persistentný neutrálny wireframe štít podľa skutočnej hodnoty HP/štítu. Pozície obnovované, animácie sa nikdy nedotýkajú pravidiel. Druhý boss používa iba generický technický proxy, nie schválenú finálnu grafiku.
- `src/battle-card-motion.js`: DOM odchod starých a príchod iba skutočne ťahaných kariet vo fixnom tray, s krátkym oneskorením na kartu. Otváracia ruka nemá v tomto podbloku samostatnú animáciu (engine neposiela draw event pri založení súboja). Finálne rubové ilustrácie ani motion card art zatiaľ nevyrábané.
- `battle-ui.js`: počas `busy` zablokované herné akcie, technické tlačidlo Preskočiť animáciu alebo Escape; prefers-reduced-motion preskočí pohyby; controller timeout/AbortSignal a dispose upratujú transienty, UI prejde na finálny snapshot. Výsledok a odmeny sa stále uložia pred prezentáciou.
- Pred zásahom overené 45/45 blobov lokálneho v2 voči parent 0d2dc1021ed0c2a6f40bb36dd4d802be3141ce72. Záloha `Office_Nightmares_v2_before_2.01.3c3c3b.tar.gz`, SHA256 ad8039e2190865dc14896979720d14d05d092e2f5a605da4a3bef88d39ed7f08.

## Spustenie kontrol
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/presentation-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/battle-ui-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/browser-smoke.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/campaign-ui-browser.mjs
```
Premenná CHROMIUM_EXECUTABLE je voliteľná pri nainštalovanom Playwright Chromium.
- 84/84 unit vrátane 6 nových testov: výber cieľa, synchronizácia HP/štítov/kariet, osem kombinácií team-boss, replay, skip/stale, pohyb a čistota geometrie, reduced motion; build PASS.
- 2/2 nové browser: desktop 1280×720 reálny sled cast/shield/cast/hit/discard/boss/hit/draw a správny cieľ, viditeľnosť/lock/skip, pevné bojisko; emulovaný dotyk 844×390 reduced motion, výsledok 71/80 po útoku.
- 5/5 battle UI regresia (vrátane WebGL fallback a straty kontextu pri výbere), 5/5 kalibračné smoke PASS.
- 2/2 celé kampane cez UI so zapnutým presentation adaptérom (desktop 1280×720 a emulovaný dotyk 844×390): Hydra 4. ťah, Keeper 5. ťah, odmeny, rank II, reload, retry, reset a simulovaná chyba ukladania na desktope PASS.
- Nasledujúci malý blok 2.01.3c3c3c: rozšírený browser lifecycle/timeout/fallback počas aktívnej animácie, skip pri terminálnej výhre, cleanup a regressions. Fyzické zariadenia ani finálna anatómia rigu zatiaľ neoverené; zmeny nie sú publikované.

**Nadväzujúci checkpoint 2.01.3c3c3c:** výsledky rozšíreného testovania a spevnenie životného cyklu v [PRESENTATION_LIFECYCLE_QA.md](PRESENTATION_LIFECYCLE_QA.md). Finálne rigy/GLB nie sú súčasťou tohto technického podbloku.
