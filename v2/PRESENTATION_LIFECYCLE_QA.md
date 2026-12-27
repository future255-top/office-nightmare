# 2.01.3c3c3c – stabilita technickej prezentácie (27.12.2026)

Pred zásahom zhodných 51/51 lokálnych v2 blobov s GitHub parent cd3423f92f0f8ddaba231021d73349532a04de57. Záloha `Office_Nightmares_v2_before_2.01.3c3c3c.tar.gz`, SHA256 573aee5c1c26bf01c448a72bd92b84b0e37b5496085e3b2902b046881d0a192b.

## Spevnenie
- DOM deal/discard: abort ukončí čakanie aj pri zlyhanom WAAPI cancel/finished, všetky získané animácie upratané aj pri zlyhaní ďalšej. Krátka dráha ku konkrétnemu deck/discard anchoru v nemennom tray. Token motion metadát bráni neskorému callbacku vymazať nový efekt.
- WebGL context loss počas motion uvoľní transientnú geometriu, zastaví 3D tick a vyčistí už neplatné hit súradnice; dostupné HP tlačidlá a kartový engine fungujú ďalej.
- Dynamické prefers-reduced-motion reaguje na zmenu aj počas boja; prepnutie na reduce preskočí aktívnu prezentáciu bez zmeny výsledku. Po návrate sa pohyb obnoví.
- Pri persisted pagehide sa aktívna prezentácia preskočí, pri pageshow sa zosúladí HUD. Pri bežnom pagehide dispose a zrušenie event listenerov. Autoritatívny výsledok ostáva nezávislý od prezentácie.
- Žiadne nové produkčné vizuály, zmena súbojových pravidiel, ukladania alebo katalógu. B1 animácie sú technické proxy; o finálnej kvalite a anatómii neposkytuje QA dôkaz.

## Reprodukcia
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/presentation-lifecycle-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/presentation-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/battle-ui-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/browser-smoke.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/campaign-ui-browser.mjs
```
Premenná CHROMIUM_EXECUTABLE je voliteľná pri nainštalovanom Playwright Chromium.

- 88/88 unit a build PASS. Štyri nové unit scenáre: neukončený WAAPI, čiastočné zlyhanie vytvorenia animácií, skutočný controller timeout s neskorým callbackom a 80 opakovaní 3D motion/abort/dispose so stabilným počtom objektov, vrátane zmeny reduced motion.
- 5/5 nové browser lifecycle scenáre: reálna strata WebGL počas cast (nie iba výber), injektovaný neukončený WAAPI s reálnym timeoutom (~2565 ms) a izoláciou neskorého dokončenia, dynamická zmena reduced motion + syntetický persisted pagehide/pageshow, skip terminálnej výhry počas aktívnej prezentácie, reálny reload počas terminálnej výhry. Obe terminálne vetvy overili uloženú výhru už počas animácie, jednu odmenu, odomknutie Keepera, neporušený 1.x kľúč.
- 2/2 presentation browser, 5/5 battle UI a 5/5 kalibračné smoke PASS.
- 2/2 celé dvojlevelové kampane so všetkými animáciami (desktop a emulovaný dotyk): Hydra, Keeper, rank II, reload/retry/reset, desktopová porucha zápisu a jej obnova PASS.
- Syntetické pagehide/pageshow testujú event handling, nie reálnu BFCache konkrétneho mobilného prehliadača. Fyzické zariadenia ani FPS/latencia finálnych rigov nie sú overené; výkon patrí do 2.01.5 a neskoršieho 2.04.6.
