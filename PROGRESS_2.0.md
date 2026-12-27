# Office Nightmares 2.0 – checkpointy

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
