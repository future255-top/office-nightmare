# Office Nightmares 2.0 – checkpointy

## 2026-12-27 – záväzný workflow schvaľovania vizuálov
- Na žiadosť používateľa musí každý nový grafický návrh najprv prejsť schválením vizuálneho náhľadu priamo v chate; až potom finálna výroba/implementácia. Pravidlo pre všetky grafické bloky v AGENTS.md, ROADMAP_2.0.md a BACKLOG.md. Mechanický checkpoint 2.01.3b nezmenený, 2.01.3c nasleduje; iba dokumentačná zmena, bez zmeny hry, bez potreby opakovať herné testy.

## 2026-12-27 – 2.01.3b: odmeny, ďalšie karty a izolovaný profil
- Dokončený podblok 2.01.3b; celý blok 2.01 ešte otvorený (2/5 hlavných podblokov + 2.01.3a/b). Pred zásahom overené 18/18 v2 blobov zhodných s GitHub checkpointom 9afb120fc978e63e9952741bd516f7846c866fc0; lokálna záloha Office_Nightmares_v2_before_2.01.3b.tar.gz SHA256 7d07550dfe56abcda75a99e969548a2b58769c73bdc75fe66cc8384a6a734f98.
- Katalóg 16 unikátnych kúziel (12 štartovných + 4 ďalšie), rank II, presmerovanie single útoku, časované spálenie a regenerácia; odmeny iba za prvé víťazstvo každého bossa, otvorenie Keepera, retry a bezpečné reset API. Odomknutá karta sa pridá do balíka pri výbere jej vlastníka. Vlastný profil schema 1/kľúč office-nightmares:v2:campaign:v1, validácia, kontrola revízie, potvrdený reset a ochrana poškodeného uloženia. Bez zásahu do 1.x. Živý boj akciu po akcii sa zatiaľ neukladá.
- 37/37 unit PASS (5 foundation + 16 boj + 16 progres), 512 základných simulácií 508/4/0 výhry/prehry/timeouty. Progres: 32/32 Hydra, 506/512 Keeper, 6 prehier, 0 timeoutov a 506 korektných druhých odmien; všetkých 16 prvých odmien, 4 zostavy, 8 seedov. Build PASS. Heuristika má vysokú úspešnosť: pracovný balans, nie reálny playtest. UI nezmenené, browser smoke 2.01.3a sa znovu nespúšťal; integrácia a fyzický mobil zostávajú otvorené. [v2/PROGRESSION_BASELINE.md](v2/PROGRESSION_BASELINE.md).
- Opravená dokumentačná regresia: BACKLOG.md bol v predošlom commite omylom skrátený na undefined a dve položky. Obnovený celý obsah z 4b74c33845a9e89d91a22ff4e360f7acb454b470, zachované 20f, aktualizované 20g a pridané 20h. Herný kód 1.x sa nemení.
- Ďalší checkpoint 2.01.3c controller/HUD/renderer, event queue, replay, ochrana proti dvojkliku a animáciám; následne shell a výkon. Grafiku/art/modely až v samostatných podblokoch. Bez publikovania na 1.x playtest.

## 2026-12-27 – 2.01.3a: nový základ kartového boja
- Dokončený podblok 2.01.3a, hlavný blok 2.01 ešte otvorený (2/5 hlavných podblokov + 2.01.3a). Pred zásahom 13/13 lokálnych v2 súborov zhodných s GitHubom 4b74c33845a9e89d91a22ff4e360f7acb454b470; zálohovaný v2 tar.gz (SHA256 0484a795682f2fb2f1afcd44aaf3a2cb1b379eef67420fb3173e65b6afe6a57d), nemenný predchádzajúci commit.
- Nový katalóg `v2/src/game/catalog.js`: Chronos (červený fighter), Aegis (modrý tank), Ember (oranžový fighter), Elixir (zelený support), presne 12 štartovných slovenských analytických kariet s vlastnými art ID a popisom, dvaja bossovia. `battle.js`: výber 3/4, 9 kariet, energia 4, ruka 5/max 7, draw/discard/reshuffle, štít/heal/damage/burn/weaken, vyradenie kariet padlého hrdinu, telegraph, fázy, victory/defeat, seedovaný RNG, čisté nemutujúce eventové akcie. Art ešte nie je vytvorený, engine zatiaľ nie je napojený na UI/3D scénu.
- Testy 21/21 PASS (16 boj + 5 foundation); produkčný build PASS; browser smoke kalibračnej scény 3/3 viewporty + 2/2 fallback scenáre PASS. Simulácia 512 bojov (64 seedov, 4 zostavy, 2 bossovia), bez chyby invariantov, 508 výhier, 4 prehry, 0 timeoutov. Hydra 80 HP; Keeper 112 HP, tlak a 2. fáza; hodnoty pracovné, príliš vysoké úspešnosti v niektorých zostavách vyžadujú neskorší playtest a komplet progres. Podrobnosti [v2/BATTLE_BASELINE.md](v2/BATTLE_BASELINE.md). Žiadna zmena 1.x ani nasadenie, fyzický mobil ešte neoverený.
- Ďalší podblok 2.01.3b: odomykateľné 4 ďalšie karty, upgrade/ranky, odmena, otvorenie druhého levelu, bezpečný izolovaný profil a reset. 2.01.3c integrácia s ovládaním. Celkový stav 0/12 implementačných blokov.


## 2026-12-27 – 2.01.1 uzavretý audit + 2.01.2 Three.js základ
- **2.01.1 a 2.01.2 dokončené**, blok 2.01 ešte otvorený (2/5 podblokov), celkovo 0/12 blokov. Pôvodný audit 79/79 blobov a záloha, 12/12 testových súborov. Zopakovaný smoke pôvodného Levelu 1 na 1280×720, 844×390 a 390×844: 3/3 PASS, 2D renderer, bez JS/HTTP chýb. Zachované pôvodné 1.x zdroje, žiadna zmena verejného playtestu.
- Nový izolovaný adresár [v2/](v2/) s pripnutými verziami Three.js 0.180.0, Vite 7.2.2 a Playwright 1.62.1, lockfile, samostatný lokálny dev/preview build. Kalibračná 3D scéna so skutočným WebGL, animované geometrické značky (nie herné modely), resize, disposal, základný fallback, samostatný vývojový storage kľúč bez prístupu k 1.x save.
- Čisté `npm ci`, 5/5 unit testov, produkčný build PASS, Chromium 143 smoke: 3/3 viewporty + 2/2 scenáre nedostupného WebGL/straty kontextu PASS, vizuálna kontrola. Softvérový WebGL emulovaný, fyzický mobil a výkon ešte netestované. Podrobnosti, reprodukcia a zdroje v [v2/BASELINE.md](v2/BASELINE.md). Žiadne nasadenie, karty ani mechanika zatiaľ neimplementované. Ďalší krok: 2.01.3a model dát a deterministický kartový engine po malých podblokoch.


## 2026-12-27 – schválenie vizuálu oboch bossov MVP
- Používateľ výslovne schválil zobrazené koncepty Excel Hydra a Deadline Keeper (identifikátory v BOSSES.md). Zachovať ich dizajn a živý low-poly štýl pri model sheets, 3D modeloch, kostrách a animáciách. Nezamieňať schválený obrázok za hotový 3D asset. 2.02.3 zostáva otvorený pre model sheets a arény. Ďalší technický krok: dokončiť 2.01.1, následne 2.01.2/2.01.3 izolovaný prototyp. 1.x nezmenená, 0/12 implementačných blokov.


## 2026-12-27 – konkrétne polygonálne predlohy a koncepty bossov
- Používateľ potvrdil, že už dodaná 3×3 montáž obsahuje konkrétne schválené predlohy postáv, nie iba štýlovú referenciu. Zachovať civilný vzhľad a len malý fantasy akcent. Pôvodné fotografie už nevyžadovať. Chronos muž uprostred, ďalšie identity MVP explicitne priradiť pred modelovaním. Montáž dostupná v projektových zdrojoch; nevkladať do verejného GitHubu.
- Vytvorené 2 originálne PNG koncepty Excel Hydra a Deadline Keeper v jednotnom živom low-poly štýle, 1672×941, vizuálne skontrolované; podrobnosti a identifikátory v BOSSES.md. Oba čakajú na schválenie. 2.02.1/2.02.3 čiastočne spracované, nie dokončené modely, žiadna implementácia 3D, 1.x nezmenená. Stav 0/12 implementačných blokov.


## 2026-12-27 – zmena scope a návrh hrateľnosti MVP
- Používateľ požaduje prepracovať mechaniku: iba 4 hrdinovia, 2 bossovia v prvej verzii, role Tank/Fighter/Support, tri štartovné karty na každého, nové karty a vylepšenia postupom, slovenské analytické názvy, farba hrdinu (Chronos červená), unikátne obrázky každej karty. Vytvorený [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md) s pracovným návrhom štyroch hrdinov/dvoch bossov, 12 základných a 4 odomykateľných kariet; presné hodnoty a zvyšné návrhy neschválené a neimplementované. Roadmapa prioritizuje MVP, veľký roster/kampaň/kombá odložené.
- Audit 2.01.1 (prerušený pred konečným checkpointom): lokálny zdroj Sites 15238f0 má 79 tracked súborov; všetkých 79 Git blob SHA sa zhoduje s v2-3d na 1d315cd. 39 WebP, 14 MP3; engine 10 hrdinov, 70 kariet, 5 kômb, 6 bossov, profil schema 6. Node 24.24.0, 12/12 pôvodných test suite súborov PASS. ZIP záloha v1.5 overená unzip, SHA256 bad6d9195ed73894aa09bbb33577077aa59e3b1a1dd413171552cfae6e89097e; trvalý GitHub checkpoint vetva backup/v1.5-before-v2 na 6f009be6161f7c4295f65207b7d883f0195fac30. Browser smoke neprebehol (lokálny Chromium launcher bez binárky); fyzický mobile/desktop test zostáva otvorený. Pôvodná hra nezmenená. Audit dokončiť ako krátky checkpoint, potom 2.01.2/2.01.3 po schválení mechaniky. 0/12 implementačných blokov.


## 2026-12-27 – schválený výtvarný smer: živý low-poly
- Používateľ poskytol referenčnú montáž deviatich štylizovaných polygonálnych civilných postáv a výslovne požaduje tento živý polygonálny štýl. Má prednosť pred realistickým stvárnením starších konceptov. Záväzné: zámerné fazety, expresívne tváre, prirodzené pózy a oblečenie, jemná mágia, plynulá skutočná 3D animácia, koherentní bossovia a prostredia. Konkrétne outfity a identity ešte potvrdiť; montáž necommitovaná. Dokumentačný checkpoint, 0/12 implementačných blokov dokončených, 1.x kód a nasadenie nezmenené. Ďalší krok: 2.01.1, výtvarne 2.02.1–2.02.2.

## 2026-12-27 – doplnenie výtvarnej požiadavky
- Používateľ spresnil: oblečenie 2.0 vychádza primárne zo skutočných outfitov na referenčných fotografiách; fotografie nie sú v dostupných projektových podkladoch, požiadame o ich opätovné zaslanie podľa herných mien. Necommitovať fotografie, nemeniť 1.x assety. Predbežné outfit návrhy nahradia schválené koncepty z fotografií. Blok 2.02.1 čaká na predlohy, technický blok 2.01 je naďalej možný. Stav implementácie 0/12.

## 2026-12-27 – 2.0 projekt založený (plánovanie)
- Stav: **0/12 implementačných blokov dokončených**. Oddelený plán [ROADMAP_2.0.md](ROADMAP_2.0.md).
- Baseline: verejná 1.x hra v1.5 / Sites v15, zdrojový commit 15238f0fa6207e3e17bf5ccb6a7f8b0a68f4b185; GitHub kód 6f009be6161f7c4295f65207b7d883f0195fac30. Existujúca hra, assety, save a 1.x roadmapa sa nemenia.
- Používateľ schválil landscape (16:9 ako cieľ kompozície, aj mobil na šírku), smer 3D priestoru a reálnych animácií hrdinov/bossov, nie statické preklikávanie. Pripravených 5 obrazových konceptov (boj, menu, Prism Burst, Hydra attack, ťahanie kariet) a samostatný orientačný Three.js vizuálny náčrt s provizórnou geometriou. Pri náčrte prešla statická JS kontrola a bol vyrenderovaný statický fallback z geometrie; živé WebGL v náhľade nebolo overené. Nejde o implementáciu 2.0.
- Najnovšie rozhodnutie: **hrdinovia v civilných moderných kancelárskych outfitoch s malým fantasy prvkom**, nie štylizovaní do rytierskych brnení, plášťov a epických magických kostýmov. Staršie koncepty sú referenciou prostredia, rozhrania a kompozície, nie odevov. Kancelárske koncepty pripraviť na nové schválenie.
- Plán rozdelený na 12 blokov s podblokmi, checkpointmi, testami, stagingom a rollbackom. Rozpracovanú 2.0 nepublikovať na 1.x playtest.
- Ďalší krok: 2.01.1 audit baseline; 2.02.1 kancelárske vzhľady pred modelovaním; 2.04 schválený vertical slice pred plnou produkciou.
