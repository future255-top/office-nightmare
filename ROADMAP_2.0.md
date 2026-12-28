# Office Nightmares 2.0 – samostatný 3D projekt

Založené 27.12.2026. **Stav: izolovaný hrateľný technický 3D proxy prototyp dvojlevelovej kampane, nie finálna 3D verzia.** Centrálne úložisko je tento repozitár; predpokladaná vývojová vetva `v2-3d`. Produkčný playtest v1.5 zostáva nedotknutý a jeho samostatný plán je [ROADMAP.md](ROADMAP.md). Checkpointy 2.0: [PROGRESS_2.0.md](PROGRESS_2.0.md).

## 0. Zmena rozsahu a hrateľnosti (priorita 27.12.2026)

**Prvá hrateľná verzia: iba 4 hrdinovia a 2 bossovia.** Každý hrdina má na začiatku tri karty, roly Tank/Fighter/Support a odlišné HP/ATK a efekty. Karty získava a vylepšuje postupne. Slovenské analytické názvy kúziel, jednotná farba každého hrdinu (Chronos červená), unikátna originálna ilustrácia každého odlišného kúzla. Navrhované roster Aegis/Chronos/Ember/Elixir a Excel Hydra/Deadline Keeper; presný systém a číselné návrhy v [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md). **Všetky nižšie uvedené počty 10 hrdinov, 10 bossov, 70 starých kariet, 45 kômb, 120 zostáv sú odložený rozširovací kontext, nie požiadavky MVP.** Neprenášať staré balíky či balans automaticky. V blokoch 2.01–2.05 vybudovať a overiť nové pravidlá a jedinú 3D arénu; v 2.06–2.07 doplniť iba štvrtého hrdinu a druhého bossa, vydať samostatne testovateľný dvojlevelový prototyp až po QA. Zvyšok obsahu až po výslovnom súhlase používateľa. Nezvyšovať teraz rozsah ani negenerovať zvyšné assety.

## 1. Záväzný výtvarný a herný smer

**Schvaľovací gate (27.12.2026):** pred každou produkciou grafiky (scény, menu/HUD, karty a ilustrácie, postavy, bossovia, 3D modely, efekty, animácie a ostatné vizuály) najprv ukázať konkrétny obrázok/mockup/model sheet/náhľad animácie v chate a počkať na výslovné schválenie používateľom. Pri zmene návrh opäť predložiť. Už schválené nezmenené koncepty ponechať; mechaniky možno testovať s neutrálnymi technickými placeholdermi. Platí pre všetky nasledujúce bloky, nielen vertical slice; podrobný postup v AGENTS.md.

- **Landscape 16:9**, primárne na šírku aj na mobile. Na iných landscape pomeroch strán adaptívne, bez orezania kariet, hrdinov, bossa a ovládania; pri portréte slušná výzva otočiť mobil, nie skrytý či nefunkčný obsah. Fullscreen/orientation lock iba ak ho prehliadač podporuje a používateľ aktivuje; hra musí fungovať aj bez neho.
- Originálne kartové RPG v prekliatej nočnej kancelárii. Veľká priestorová scéna (cieľ približne 65–75 % hernej plochy), pohľad spoza trojice hrdinov, boss v centre, kompaktné zdravie/intencie hore, karty a ovládanie dole, bez prekrývania bojiska. Spoločný tmavomodrý a decentne zlatý vizuál, čitateľnosť na mobile.
- **Záväzný výtvarný štýl 2.0: živý, výrazný štylizovaný low-poly** podľa používateľovej referenčnej montáže deviatich civilne oblečených postáv (27.12.2026). Viditeľné zámerné polygonálne plochy na oblečení, vlasoch a tele, vrstvené geometrické objemy vlasov, jemnejšie modelované a expresívne tváre s čitateľnými očami a obočím, prirodzené uvoľnené pózy, mierne štylizované proporcie, teplé prirodzené farby a mäkké svetlo. Nie fotorealizmus, primitívne hranaté bloky, extrémne chibi ani ploché 2D sprity. Outfit má vyzerať ako reálne kancelárske oblečenie; drobný magický prívesok, predmet alebo svetelný detail odlíši hrdinu. Animácia má byť plynulá, živá a osobitá (idle, gestá, emócie, nábeh, útok, reakcia, víťazstvo), aj keď geometria ostáva fazetovaná. Aj bossovia a prostredia majú využívať koherentný štylizovaný polygonálny jazyk; bossovia môžu byť monumentálni a fantastickí. Montáž je podľa používateľa záväzná konkrétna predloha vzhľadu hrdinov, nie iba štýlová referencia: zachovať modelované tváre, vlasy, proporcie, pózy a civilné outfity; len drobný fantasy prvok. Chronos je muž uprostred; ďalšie tri identity MVP priradiť k bunkám pred modelovaním, ak nie sú už známe. Nový výtvarný smer má prednosť pred detailným realistickým stvárnením postáv v starších konceptoch.
- **Hrdinovia primárne nosia moderné kancelárske oblečenie, NIE fantasy kostýmy.** Bežné saká, košele, blúzky, kancelárske nohavice, sukne, šaty, kardigány, vesty, tenisky/poltopánky podľa individuality. Približne 85–90 % civilný vzhľad a 10–15 % jemný magický akcent je pracovná výtvarná pomôcka, nie presná metrika. Farby, typ vlasov, tvár, silueta, spôsob práce s mágiou a role zostávajú rozpoznateľné. Magický efekt sa prejavuje hlavne pri schopnosti (lúč, runa na doplnku, svetelný ochranný predmet, pracovnícka karta, tablet/pero/kompaktný fokus). Žiadne veľké plášte, koruny, rytierske brnenia, epické rúcha, prehnané zbrane alebo generické stredoveké výstroje. Bossovia môžu byť fantastické príšery z kancelárskych tém a majú výrazný vizuál.
- **Primárna predloha hrdinov:** už dodaná 3×3 polygonálna montáž používateľa; používateľ 27.12.2026 spresnil, že ide o konkrétne postavy, ktoré majú byť zachované a iba doplnené malým fantasy prvkom. Nie je potrebné znovu žiadať pôvodné fotografie ani generovať nové civilné outfity. Vzhľad a oblečenie z montáže zachovať; magické akcenty existujúce v predlohe ponechať alebo jemne doplniť, neprezdobiť. Priradenie konkrétnych postáv z montáže k herným ID musí byť jednoznačné. Predlohu nezverejňovať v GitHube; žiadne reálne mená. Pred riggingom pripraviť len technické model sheets podľa predlohy, nie nový dizajn.
- Referenčné koncepty: pôvodný 16:9 obraz „Excel Hydra v nočnej kancelárii“, menu, „Prism Burst zasahuje Excel Hydru“, „Hydra útočí: trojitý výdych“, „Nový ťah: Karty proti Excel Hydre“. Určujú kompozíciu, svetlo, atmosféru, pozíciu hrdinov, karty, efekty a UI; nie realistický stupeň detailu postáv, ktorý nahrádza schválený low-poly smer. **Ich fantasy kostýmy už nie sú schválenou predlohou**; pred modelovaním použiť schválené polygonálne postavičky z montáže. Obrázky sú koncepty, nie herné assety ani dôkaz implementácie.
- Three.js je preferované 3D vykreslenie. Cieľom sú skutočné priestorové modely s funkčnou kostrou/animáciou (glTF/GLB, skeletal alebo vhodná artikulovaná animácia), nie len billboarding statických obrázkov a výmena PNG. UI zostáva HTML/CSS (alebo ekvivalent prístupnej vrstvy nad WebGL). Oddeliť pravidlá kartového enginu od grafiky, animácií a zvuku.
- Cieľ MVP: 4 hrdinovia, 2 bossovia, 12 základných kariet (3 na každého), postupné nové karty a upgrade. Plánované 4 odomykateľné karty a výber 3 hrdinov sú návrhy. Nové pravidlá kalibrovať testami, pôvodné 1.x mechaniky iba referenčný základ. Pokračovanie, Nová hra s potvrdením, retry a progres MVP, ďalšie rozsiahle systémy po schválení. Pôvodný rozširovací cieľ 10 hrdinov/10 bossov/45 kômb odložený.
- Skutočné mená kolegov, súkromné fotky a neverejné informácie nepatria do verejného repozitára. Originálne dizajny a povolené assety; viesť zoznam pôvodu a licencií. Nová hudba a SFX výhradne originálne/legálne použiteľné.

### Kancelársky styling – postavy podľa dodanej polygonálnej montáže

Schválená dodaná polygonálna montáž je konkrétna predloha vzhľadu; farebné podpisy mágie ostávajú orientačné. Neprerábať outfity; všetky identity spárovať pred výrobou.

| Hrdina | Civilný look | Jemný magický podpis (návrh) |
|---|---|---|
| Aegis | Potvrdená ľavá horná bunka: sivý rolák, krémové nohavice, tmavý cop, strieborný polmesiac | modrý holografický štít, subtílna modrá žiara prívesku pri obrane |
| Chronos | Podľa dodanej polygonálnej montáže, približne 30 rokov, prirodzené plné vlasy bez dojmu plešiny | červené čísla, funkcie a matice, drobný prívesok Σ namiesto magických hodiniek |
| Ember | Potvrdená horná stredná bunka: blond bob, bordový sveter, červený šál, tmavé nohavice, hnedé topánky | oranžové ohnivé kúzla, jemná žiara konca šálu |
| Elixir | Potvrdená ľavá stredná bunka: kučeravé hnedé vlasy, krémový top, zelené nohavice, hnedá taška | zelená liečivá aura, fľaštička a listové dátové fragmenty |
| Oracle | Podľa dodanej polygonálnej montáže | drobný kryštálový prívesok, priesvitné runy |
| Nox | Podľa dodanej polygonálnej montáže | tieňová stopa a krátka magická čepeľ len pri útoku |
| Volt | Podľa dodanej polygonálnej montáže | jemné zlaté blesky okolo ruky alebo pera |
| Hex | Podľa dodanej polygonálnej montáže | magentová runa na náramku a glitch efekt |
| Nexus | Podľa dodanej polygonálnej montáže | tyrkysové spojovacie svetelné vlákna |
| Aurora | Podľa dodanej polygonálnej montáže | tyrkysový svetelný fokus, zlaté slnečné motívy len pri kúzle |

Civilný dress code a konkrétne predlohy sú schválené; potvrdiť priradenie buniek k herným ID, subtílne magické prvky a spresnený model Chronosa.

**Spresnenie používateľa (27.12.2026):** Chronos má pri 3D modelovaní pôsobiť ako muž približne vo veku 30 rokov. Zachovať okuliare, upravenú bradu, civilnú károvanú košeľu a doplnky podľa predlohy, ale navrhnúť mladšiu tvár a prirodzené plné vlasy bez dojmu plešiny/ustupujúcej vlasovej línie. Model sheet najprv predložiť na schválenie. Každý hrdina má konzistentnú hlavnú farebnú identitu medzi magickými efektmi, doplnkami a kartami (rám, detaily, dominantné tóny unikátnej ilustrácie). Oblečenie z predlohy nepremaľovať len kvôli farbe karty; zjednotenie môže byť cez kúzla. Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená. Karty jedinečné, nie identický obrázok prefarbený do rôznych farieb.

**Chronos 2.0 – matematika, nie čas (27.12.2026):** Chronos zostáva meno hrdinu a červený fighter, ale tematika je odteraz čísla, matematické funkcie, analýza dát a výpočty. Žiadne časové kúzla, hodiny, ciferníky, hodinky ako magický fokus, kalendáre alebo manipulácia s časom. Pri tvorbe 3D modelu zachovať civilnú košeľu, okuliare a bradu, mladší vzhľad približne 30 rokov a plné vlasy; časový doplnok z predlohy nahradiť malým červeným príveskom so znakom Σ alebo kompaktným analytickým fokusom (návrh na schválenie). Mágia: červené holografické čísla, matematické operátory, zátvorky, grafy a matice, nie časové kruhy. Všetky štyri karty majú jedinečný matematický art: Absolútna hodnota, Náhodná vzorka, Súčet hodnôt, Maticový súčin. Návrh A obsahuje starý časový motív a názvy; Chronosova časť je nahradená týmto zadaním, nie schváleným finálnym artom.

## 2. Vývojové bloky a podbloky

**Pravidlo:** vždy iba jeden menší podblok v jednom rune. Pred zásahom záloha a audit, po podbloku testy, commit, záznam v PROGRESS_2.0 a v príslušnom backlo­gu/changelogu. Nepublikovať nefunkčné rozpracované súbory na existujúci verejný playtest.

### 2.01 – Technical Foundation / technický základ
- [x] 2.01.1 Audit v1.5 hotový: záloha a 79/79 zhodných blobov, 12/12 pôvodných test suite súborov a smoke 3/3 simulovaných viewportov PASS, výsledky [v2/BASELINE.md](v2/BASELINE.md). Fyzické zariadenia a výkon ostávajú na 2.01.5/2.12.
- [x] 2.01.2 Izolované 3D pracovisko `v2/` na vetve v2-3d: Three.js 0.180.0, Vite 7.2.2, Playwright 1.62.1, lockfile, samostatný vývojový storage kľúč, skutočný WebGL kalibračný renderer a explicitný fallback. Čistý npm ci, 5/5 unit testov, build, 3/3 simulované viewporty a 2/2 fallback scenáre PASS. Bez nasadenia a bez zásahu do v1.5.
- [ ] 2.01.3 Implementovať a testovať izolované pravidlá MVP podľa GAMEPLAY_2.0.md a rozhranie engine ↔ 3D renderer, HUD ↔ engine, events/animácie/zvuk; deterministic/replay testy, ochrana proti dvojkliku a zablokovaniu počas animácie. Verziované dáta a ID postáv/kariet/bossov. Rozdelené na malé podbloky:
  - [x] 2.01.3a Katalóg 4 hrdinov, 12 unikátnych štartovných kariet (3 na každého), 2 bossovia; deterministický boj, 4 energia/5 kariet, štít/heal/damage/draw/burn/weaken, avizované útoky a fázy, nemutujúce akcie a udalosti. 21/21 testov PASS, 512 simulácií, 508 výhier/4 prehry, predbežný balans (nie finálny); [v2/BATTLE_BASELINE.md](v2/BATTLE_BASELINE.md).
  - [x] 2.01.3b Progres kampane: samostatný validovaný profil, 4 odomykateľné karty, rank II, jedna odmena za prvú výhru nad každým bossom, odomknutie bossa 2, retry a potvrdený reset, ochrana pred duplicitou odmeny/stale pokusom. Izolované 37/37 testov, 544 vetvených súbojov, build PASS; UI a reálny playtest otvorené. [v2/PROGRESSION_BASELINE.md](v2/PROGRESSION_BASELINE.md).
  - [x] 2.01.3c Controller a rozhrania engine ↔ 3D renderer/HUD, deterministické replay, event queue, ochrana proti dvojkliku a prebiehajúcej animácii; testy.
    - [x] 2.01.3c1 Controller, read model, revízie príkazov, sekvenčná prezentácia udalostí, skip/timeout/dispose, replay. 50/50 unit, build, 3/3 controller browser runtime, 3/3 kalibračný smoke + 2/2 fallback PASS. [v2/CONTROLLER_BASELINE.md](v2/CONTROLLER_BASELINE.md). Žiadna zmena grafiky.
    - [x] 2.01.3c2 Session controller: profil, pokus, terminálny výsledok pred animáciou, odmena, retry/reset, validácia úložiska a bezpečné prechody. 65/65 unit, build, 3/3 session runtime s localStorage/reload/reset + regresné browser smoke PASS. [v2/SESSION_BASELINE.md](v2/SESSION_BASELINE.md). Bez grafickej zmeny.
    - [x] 2.01.3c3 Najprv vizuál HUD/ovládania a animácií predložiť v chate a počkať na schválenie. Potom napojiť HUD a 3D renderer na controller, udalosti a session profil; testy reálneho ovládania.
      - [x] 2.01.3c3a Návrh bojového rozhrania A2 (revízia A, 16:9, Excel Hydra, mladší Chronos a matematické karty, príklad support výberu cieľa – tenké modré kruhy/obrysy pri živých hrdinoch) zobrazený v chate a výslovne schválený používateľom 27.12.2026. Finálne 3D/arty/animácie schváliť samostatne.
      - [x] 2.01.3c3b Dvojkrokový výber cieľa: karta → hrdina (support) alebo aktuálny boss (útok), validácia, zmena/zrušenie výberu a revízie proti dvojkliku. 77/77 unit, build a 3/3 browser runtime PASS. Zatiaľ iba programový adaptér; [v2/TARGETING_BASELINE.md](v2/TARGETING_BASELINE.md).
      - [x] 2.01.3c3c Po schválení vzhľadu napojiť kartu a raycast/klik na entity na targeting, zreteľne zvýrazniť iba platné ciele. Overiť myš/dotyk, klávesnicu, zrušenie, stálosť bojiska a animácie.
        - [x] 2.01.3c3c1 Funkčný technický bojový HUD podľa A2 v battle.html, raycast a HP tlačidlá, session, výber cieľa, energia/HP/ťah, pevná aréna a proxy art. 78/78 unit, multi-entry build, 5/5 battle UI browser + 5/5 kalibračná regresia PASS. [v2/BATTLE_UI_BASELINE.md](v2/BATTLE_UI_BASELINE.md).
        - [x] 2.01.3c3c2 Technický výber 3/4, celé dvojlevelové kampane cez UI, odmeny, retry/reset/reload a porucha zápisu. 78/78 unit, Vite multi-entry build, 2/2 celé kampane (1280×720 myš a 844×390 emulovaný dotyk), 5/5 battle UI + 5/5 kalibračná regresia PASS. [v2/CAMPAIGN_UI_BASELINE.md](v2/CAMPAIGN_UI_BASELINE.md).
        - [x] 2.01.3c3c3 Prepojenie eventov na presentation/animácie po schválení konkrétnych vizuálov, overiť radenie a zrušenie animácií; skutočné rigy/GLB a karty následne vo výtvarných blokoch.
          - [x] 2.01.3c3c3a B1: obrazový storyboard útoku Chronosa, podpory Aegis, útoku/zásahu Hydry a nového ťahu. Predložený 27.12.2026 vrátane revízie B1.1-R1 (prirodzená orientácia hlavy Ember), **výslovne schválený 27.12.2026**, nie finálny art. [ANIMATION_STORYBOARD_2.0.md](ANIMATION_STORYBOARD_2.0.md).
          - [x] 2.01.3c3c3b Presentation adaptér, proxy pohyby/efekty, prechodný HUD, discard/draw, skip a reduced motion bez zásahu do pravidiel. 84/84 unit, Vite multi-entry build, 2/2 nové presentation browser, 5/5 battle UI + 5/5 kalibračné smoke, 2/2 celé kampane s prezentáciou PASS. [v2/PRESENTATION_BASELINE.md](v2/PRESENTATION_BASELINE.md).
          - [x] 2.01.3c3c3c Spevnený lifecycle, WAAPI timeout/abort, in-flight WebGL loss, dynamické reduced motion, terminálny skip/reload. 88/88 unit, Vite multi-entry build, 5/5 lifecycle browser, 2/2 presentation browser, 5/5 battle UI + 5/5 kalibračné smoke, 2/2 celé kampane PASS. [v2/PRESENTATION_LIFECYCLE_QA.md](v2/PRESENTATION_LIFECYCLE_QA.md).
  - Technické engine/HUD/events rozhranie dokončené; zvukové assety a časovanie sa implementujú v už plánovaných 2.04.5 a 2.11 (nie dokončené).
- [x] 2.01.4 Funkčný landscape shell, viewport, škálovanie UI, dotyk, klávesnica, safe-area, poruchy WebGL/context loss a graceful statický fallback. Offline/načítavanie assetov, chyby a retry.
  - [x] 2.01.4a Landscape safe-area, posúvateľný pás 6–7 kariet, klávesnicový fokus a regresie; 88/88 unit, build, 4/4 landscape browser, 5/5 battle UI, 5/5 kalibračné smoke, 5/5 lifecycle PASS. [v2/LANDSCAPE_BASELINE.md](v2/LANDSCAPE_BASELINE.md).
  - [x] 2.01.4b Boot watchdog/error/retry, precache verzií a offline po úspešnej príprave cache, izolovaný scope; 88/88 unit, build, 6/6 nové startup/offline browser + 19/19 regresné kontroly PASS. [v2/OFFLINE_BASELINE.md](v2/OFFLINE_BASELINE.md). Finálne GLB/audio a fyzické zariadenia v ďalších blokoch.
- [x] 2.01.5 Základy výkonu: pixel cap 1,2 M desktop/0,6 M mobil; adaptívne rozlíšenie, render-on-demand, telemetria a pracovné limity 150k tris/100 calls, 25 MiB prvý súboj. 92/92 unit, build, 5/5 performance browser + 25/25 regresné kontroly PASS; pred/po a obmedzenia [v2/PERFORMANCE_BASELINE.md](v2/PERFORMANCE_BASELINE.md). Meranie fyzického zariadenia a validácia budúcich GLB v následných blokoch.
**Checkpoint:** engine beží v izolovanom 3D shelli; stará hra nezmenená, pôvodné testy prechádzajú a existuje náhradná scéna.

### 2.02 – Visual Bible / výtvarná identita
- [x] 2.02.1 Priradiť existujúce schválené polygonálne postavy z montáže k Aegis/Chronos/Ember/Elixir (MVP); zachovať civilné oblečenie, tváre, vlasy a siluetu, pridať len malý fantasy prvok. Chronos je muž v strede. Nežiadať znovu fotografie a negenerovať nové outfity; iba pri nejasnosti priradenie buniek potvrdiť.
  - [x] 2.02.1a Chronos – model sheet R1 (6 pohľadov: front/side/back, idle, cast, guard) výslovne schválený používateľom 28.12.2026; bez modelovania.
  - [x] 2.02.1b Aegis – potvrdená ľavá horná bunka, model sheet R1 (6 pohľadov: front/side/back, idle, support cast, guard) výslovne schválený 28.12.2026; bez modelovania.
  - [x] 2.02.1c Ember – potvrdená horná stredná bunka, model sheet R1 (6 pohľadov: front/side/back, idle, cast, combat recovery) výslovne schválený 28.12.2026; bez modelovania.
  - [x] 2.02.1d Elixir – potvrdená ľavá stredná bunka, model sheet R1 (6 pohľadov: front/side/back, idle, heal, support cast) výslovne schválený 28.12.2026; bez modelovania.
- [x] 2.02.2 Schválené 2D model sheets štyroch hrdinov (front, side, rear; GLB a rig až neskôr), viditeľná fazetovaná geometria, proporcie, výraz, farebná paleta, malé charakteristické doplnky, tváre fiktívnych postáv; zachovať identity z 1.x. Jedna postava naraz, viac pohľadov/póz pre aktuálnu postavu, výslovné schválenie pred ďalšou.
- [x] 2.02.3 Výtvarné návrhy iba 2 bossov (dva samostatné originálne 2D koncepty používateľom schválené 27.12.2026; ďalší krok model sheets prostredia a bossov; BOSSES.md) (Excel Hydra a Deadline Keeper) v koherentnom štylizovanom polygonálnom jazyku a 2 tematických kancelárskych priestorov podľa BOSSES.md; model sheet Excel Hydry (všetky tri hlavy, spoločné telo). Podrobný návrh otvorenej kancelárie, svetlo a kompozícia.
  - [x] 2.02.3a Excel Hydra – model sheet R1 výslovne schválený používateľom 28.12.2026 (predný/bočný/zadný trojštvrťový pohľad, idle, trojitý výdych, guard); iba vzhľad, smer a animácie schváliť samostatne.
  - [x] 2.02.3b Deadline Keeper – model sheet R1 výslovne schválený používateľom 28.12.2026 (front/side/back, idle, cast, druhá fáza); iba vzhľad.
  - [x] 2.02.3c Podrobné koncepty dvoch tematických prostredí (už schválené nezmenené kompozície zachovať); pred produkciou schváliť nové návrhy.
    - [x] 2.02.3c1 Excel Hydra / Open Space R1 – detailný landscape pohľad z hernej kamery bez postáv a HUD výslovne schválený 28.12.2026; iba koncept.
    - [x] 2.02.3c2 Deadline Keeper / rokovacia miestnosť R1 – samostatný landscape 16:9 pohľad z hernej kamery bez postáv a HUD výslovne schválený 28.12.2026; iba koncept.
- [x] 2.02.4 Schválené návrhy menu, mapy, rosteru, hero detailu, odmeny, nastavení, kariet, battle HUD A2 a stavových obrazoviek. Audit konceptov 16:9 a hierarchie úspešný; finálny mobilný audit interaktívneho UI pri implementácii. Shop/výbava mimo rozsahu aktuálneho MVP.
  - [x] 2.02.4a Hlavné menu R5 – podľa požiadavky používateľa 28.12.2026 akčná cinematic 3D scéna namiesto statickej pózy poslednej trojice R1: Chronos v popredí útočí červenou matematickou mágiou na Excel Hydru, Ember a Aegis aktívne bojujú v pozadí s oranžovou a modrou mágiou. Všetky postavy a prostredie polygonálne podľa schválených model sheets. Vľavo zachovať Pokračovať, Nová hra s potvrdením resetu, Hrdinovia, Mapa, Nastavenia, reálny progres 0–2 bossov; príklad 1/2 nie je skutočný stav. R2 revidovaný podľa požiadavky používateľa: prirodzene viac natočiť celé telá, chodidlá a gestá k Hydre, pritom zachovať viditeľné tváre z profilu/trojštvrťového uhla. R4 odstránil verziu 2.0 z herného loga; interné označenie projektu ostáva 2.0. R5 upravil Ember zdvihom ruky a priamym súosím plameňa v smere Hydry, Aegis smerovaním štítu k najbližšej hlave Hydry. R5 výslovne schválený používateľom 28.12.2026 (2D návrh, nie implementácia). Pri produkcii oddelená opakujúca sa cinematic scéna bez zásahu do hry/profilu, bezpečná čitateľnosť UI aj pri animácii a reduced motion.
  - [x] 2.02.4b Výber 3 zo 4 hrdinov a detail hrdinu (schválené rozloženia, nie implementácia).
    - [x] 2.02.4b1 Výber zostavy R3 – štyri rozpoznateľné postavy v rovnocenných farebných paneloch, rola, HP, ATK, výber presne 3, dostupný detail, potvrdenie. R2 akčné pózy používateľ označil za príliš podobné; R3 výrazne rôzne ilustračné siluety: Chronos stojí pri výpočte, Aegis kľačí so štítom, Ember vo výskoku, Elixir v pokojnej liečivej póze. Len vizuál výberu, nie schvaľovanie animácií. Výslovne schválený používateľom 28.12.2026. Hodnoty z GAMEPLAY_2.0.md (pracovný balans), zvolená trojica v návrhu je ilustračná.
    - [x] 2.02.4b2 Detail hrdinu a jeho kariet – R1 príklad Chronos, vľavo postava/rola/HP/ATK, vpravo prehľad 3 základných a 1 odomykateľnej karty s cenou, efektom, rankom získanej karty a stavom uzamknutia. Výslovne schválený používateľom 28.12.2026 ako rozloženie; ilustrácie iba pracovné, card art schvaľovať neskôr samostatne. Pre ostatných hrdinov rovnaký layout a vlastná farba/obsah. Reálne hodnoty a progres z katalógu a profilu.
  - [x] 2.02.4c Mapa a prechody, odomknutie a odmena (schválené koncepty, nie implementácia); MVP iba 2 funkční bossovia, vizuál mapy pripravený aj na neskoršie rozšírenie.
    - [x] 2.02.4c1 Mapa R2 – používateľ chce veľkú rozšíriteľnú šachovnicovú 3D mapu z vysokého vzdialeného pohľadu s dlaždicami kancelárie, trasou, malou figúrkou odomknutého bossa. Neodomknuté bossy neodhaľovať vzhľadom ani siluetou; neutrálna hmla/zámok/otáznik, názov možno skryť. Budúce lokácie iba neverejné/neinteraktívne placeholdery, nie nový herný obsah. R2 výslovne schválený používateľom 28.12.2026; R1 priblížených dvoch arén nahradený. Iba dizajn, nie implementácia.
    - [x] 2.02.4c2 Odmena po prvej výhre R1 – vybrať presne jednu novú kartu alebo jedno vylepšenie rank II naprieč všetkými 4 hrdinami, záložky hrdinov, aktuálna cena/efekt a porovnanie, potvrdenie, odomknutie ďalšieho bossa. Výslovne schválený používateľom 28.12.2026; variant Chronos po Hydre, údaje z katalógu a profilu, art pracovný.
  - [x] 2.02.4d Návrhy všetkých 16 unikátnych card art po hrdinoch výslovne schválené; A2 battle HUD ponechať, nové prvky predložiť. Produkčné assety a dynamické UI neskôr.
    - [x] 2.02.4d1 Chronos – 4 červené karty, unikátne originálne ilustrácie v analytickom polygonálnom štýle, approval sheet R1 výslovne schválený používateľom 28.12.2026. Hodnoty z GAMEPLAY_2.0.md, dynamické UI a samostatné produkčné art assety neskôr.
    - [x] 2.02.4d2 Aegis – 4 modré karty s odlišnými polygonálnymi analytickými ilustráciami; R1 výslovne schválený používateľom 28.12.2026.
    - [x] 2.02.4d3 Ember – 4 oranžové karty s odlišnými analytickými ohnivými polygonálnymi ilustráciami; R1 výslovne schválený používateľom 28.12.2026.
    - [x] 2.02.4d4 Elixir – 4 zelené karty s odlišnými analytickými podpornými polygonálnymi ilustráciami; R1 výslovne schválený používateľom 28.12.2026.
  - [x] 2.02.4e Stavové obrazovky R3 výslovne schválené používateľom 28.12.2026: potvrdenie resetu, nastavenia (navrhované samostatné hudba/SFX, kvalita grafiky automatická, redukované animácie), prehra/retry, dokončenie kampane po poslednej odmene. Používateľ výslovne požaduje všeobecné, rozšíriteľné výsledkové obrazovky bez konkrétnych hrdinov, bossov, portrétov či siluet; v R3 prehra má zlomenú polygonálnu šachovú figúru a karty, kampaň zlatú trofej a karty v rannej kancelárii. Počet porazených bossov dynamický, 2/2 len príklad MVP. Odmena už schválená v 2.02.4c2. Vizuálna kontrola R3 ako štvorice 16:9 konceptov úspešná, čitateľné tlačidlá a hierarchia; finálny responzívny audit pri implementácii. Ďalšie len podľa rozsahu MVP.
- [x] 2.02.5 [Výtvarný register](v2/VISUAL_REGISTER_2.0.json): 18 overených súkromných PNG referencií 2.02, 16 unikátnych art ID z katalógu, verzia, schválenie, pôvod a SHA256; súkromný overený ZIP mimo verejného repozitára. A2/B1/B1.1-R1 staršie koncepty identifikované dokumentáciou, ich binárne obrázky nie sú v novom ZIP; pred produkciou obnoviť ak potrebné. Produkčné licencie a finálne GLB/animácie ešte otvorené; revidované koncepty majú prednosť.
**Checkpoint:** schválený dizajn, žiadne finálne assety bez schváleného vzhľadu.

### 2.03 – 3D Asset Pipeline / výroba a animácia modelov
- [ ] 2.03.1 Overiť dostupné nástroje (Blender alebo ekvivalent, export glTF/GLB, autorizované originálne modely). ImageGen slúži na 2D referencie, nevytvára z nich hotový rig; overiť realizovateľnosť modelovania, riggingu a animácie.
  - [x] 2.03.1a Blender 4.3.2 → originálny neutrálny rig s 2 kosťami / 2 klipmi → GLB 2.0 → Blender reimport a skutočný Three.js r180 GLTFLoader/AnimationMixer (Node): PASS vrátane váh, skinned vertex displacement, rest recovery, nezávislý klon. Žiadny finálny art; [PIPELINE_BASELINE.md](v2/PIPELINE_BASELINE.md).
  - [ ] 2.03.1b WebGL test desktop/mobil (emulované viewporty) pripravený, fixture build PASS, browser runtime blokovaný chýbajúcou Chromium binárkou a nedostupným localhost z cloud browsera. Opakovať v dostupnom prostredí pred integráciou GLB do hry; nezdržovať prípravu rig/modelov v Blenderi.
- [ ] 2.03.2 Jedna základná humanoidná kostra, proporcie, orientácia, pivot, materiály PBR s kontrolovaným fazetovaným tieňovaním, textúry, skinning, retarget a varianty, optimalizácia geometrie a LOD. Návrh kostry Hydry (tri samostatne animované krky nad spoločným telom); žiadne tri nezávislé herné HP.
  - [x] 2.03.2a Spoločný 26-kostrový humanoidný kontrakt, dva neutrálne QA proporčné profily, váhy, orientácia/pivot, PBR fixture, GLB export/reimport a Three.js native skin test, quaternion retarget v rámci rovnakého rigu PASS. [HUMANOID_RIG_BASELINE.md](v2/HUMANOID_RIG_BASELINE.md). Nie je to finálny model ani animácia.
  - [ ] 2.03.2b Chronos Character R11 – kandidát po žiadosti o poslednú revíziu hlavy; užšia tvár, oblejší kratší nos, uvoľnenejší pohľad/úsmev, upravené fúzy/brada, plynulejší rám okuliarov, smerované plné polygonálne vlasy. 9 telových mesh/UV/transformácií aj 9 atlasových dlaždíc identických s R10. Static GLB/reimport/manifold/body QA PASS, 10 primitives, 14 912 tris, 1 atlas. Privátne reálne rendery; čaká výslovné schválenie, rig/skin/LOD/animácie, WebGL QA a integrácia otvorené. Ďalšie postavy sekvenčne.
- [ ] 2.03.3 Vyrobiť prvé tri hrdinské modely podľa existujúcej schválenej polygonálnej predlohy a jemných fantasy detailov (navrhovaný prototyp Chronos/Aegis/Ember; Elixir doplniť pred dvojlevelovým playtestom), rigy, pózy. Ak dostupný modelovací nástroj nedokáže potrebnú kvalitu, použiť testovací proxy a označiť ho; získať/autorovať plnohodnotné modely neskôr so schválením.
- [ ] 2.03.4 Excel Hydra: skutočný 3D model, materiály/emitujúce prvky, kĺby, váhy, animácie všetkých troch hláv, hitbox a vizuálny anchor.
- [ ] 2.03.5 Asset validator: GLB, textúry, názvy animácií, scale, rotácia, kostra, licencie, veľkosť, preload test, statický fallback a screenshot; kresliť len viditeľné objekty.
**Checkpoint:** tri rozpoznateľné kancelárske postavy a Hydra fungujú v 3D, s validnými rigmi alebo dokumentovanou dočasnou náhradou; finálnu kvalitu nesimulovať statickým PNG.

### 2.04 – Vertical Slice / jeden kompletný hrateľný 3D level
- [ ] 2.04.1 Model 3D Open Space kancelárie (stoly, monitory, sklo, skyline, podlaha, svetlá, magické kruhy), optimalizované materiály, kamera, shadows a fallback. Vytvoriť štandard pre ďalšie arény.
- [ ] 2.04.2 Zostava troch hrdinov a Excel Hydra, ukotvené pozície, hit feedback, výber kariet a cieľov. Pre vizuálny prototyp použiť Chronos/Aegis/Ember; pre MVP umožniť výber 3 zo 4 vrátane Elixir po jej doplnení, ak sa návrh potvrdí. Samostatný 2.0 profil.
- [ ] 2.04.3 Pohyb postáv: idle, chôdza/beh alebo vhodný nábeh, melee, cast, guard, heal, hit, stagger, defeat, victory. Plynulé pohyby tela, anatomicky koordinované kĺby, hlava, trup a chodidlá (pri support reakcii bez zbytočného otáčania od bossa), prirodzené gestá, výrazy tváre podľa možností rigu, pohyb fokusov a jemne vlasov/oblečenia v rámci výkonu. Hydra: idle, breathing, telegraph, attack, hit, stagger, death. Skutočná 3D animácia, žiadne statické preklikávanie.
- [ ] 2.04.4 Dynamické kamery (default spoza tímu, cast, boss attack, návrat, reduced motion), jednotná časová os a animácia ťahania kariet, bez blokovania pravidiel enginu.
- [ ] 2.04.5 Dokončiť plnohodnotný súboj od začiatku po victory/defeat. Vizuálny efekt Súčet hodnôt, Validácia dát, Preťaženie výpočtu a Trojitý výdych Hydry (spoločný útok; pracovné názvy). Základné zvuky, karty, jednoduchý výsledok a bezpečný retry.
- [ ] 2.04.6 Playtest na fyzickom mobile landscape aj PC, zmerať výkon, čitateľnosť a stabilitu. Používateľ schváli, či vizuál zodpovedá živej polygonálnej referencii, vizuálnu kvalitu, animácie a plynulosť. Až POTOM rozširovať masovú výrobu assetov.
**Checkpoint (alpha/vertical slice):** jedna skutočne hrateľná 3D aréna, unikátne animácie a reálna odozva pravidiel. Cieľom sú kvalitné, expresívne low-poly modely zodpovedajúce schválenej montáži, nie primitívne testovacie proxy; realizovateľnosť kvality overiť v asset pipeline.

### 2.05 – Game Shell & Battle UX
- [ ] 2.05.1 Skutočné animované 3D hlavné menu: akčná opakujúca sa cinematic scéna Chronos vs Excel Hydra, Ember a Aegis bojujú v pozadí (2.02.4a R5); logo iba Office Nightmares bez 2.0; prirodzená koordinácia očí, hlavy, trupu, chodidiel a kúziel k cieľu, Ember plameň od dlane pozdĺž gesta, Aegis štít orientovaný proti zdroju útoku Hydry, zachovať čitateľnosť tvárí kamerou, nie násilnou rotáciou krku; nie pózovanie poslednej zostavy; nezávislé od výberu skutočného tímu a bez zápisu do profilu. Pokračovať, Nová hra s potvrdením, Hrdinovia, Mapa, Nastavenia, dostupnosť shop/gear podľa rozsahu. Čitateľnosť, bezpečný výkon, pauza mimo menu a reduced motion.
- [ ] 2.05.2 Landscape HUD: HP/štít, boss intent, pasíva, efekty, energia, karty, ťah; bez zmeny veľkosti bojiska pri plnej/prázdnej ruke; tooltip/detail karty a dotykový výber.
- [ ] 2.05.3 Karty: jednotný farebný rámec pre každého hrdinu (Chronos červený), unikátna originálna ilustrácia každého kúzla, slovenské analytické názvy, čitateľné ceny/efekty/ranky, balík/ťahanie/otáčanie/odklad/hraný efekt, rýchla animácia bez duplicitnej karty a taktické zvýraznenie.
- [ ] 2.05.4 Shop/hero detail/inventory/modal/rescue/retry/loot NEW v jednotnom landscape UI; prístupnosť, klávesnica, dotyk, reduced motion, preskočenie animácie.
**Checkpoint:** všetky obrazovky potrebné na celú hru fungujú v landscape a zodpovedajú enginu.

### 2.06 – Heroes Reborn 3D / štvrtý hrdina MVP, ďalší roster odložený
**MVP:** dokončiť Elixir, 4 hrdinov, 12 základných + navrhované 4 odomykateľné karty, ich upgrade a animácie. Nasledujúce staršie body o zvyšných hrdinoch sú iba odložené rozšírenie.
- [ ] 2.06.1 Dokončiť prvé tri modely Aegis, Chronos, Ember a štvrtý model Elixir v kancelárskom low-poly štýle. Otestovať výber 3 zo 4.
- [ ] 2.06.2 ODLOŽENÉ: Oracle, Nox; front/back, rig, idle/movement/cast, otestovať každú postavu.
- [ ] 2.06.3 ODLOŽENÉ: Volt, Hex, Nexus, Aurora; rig a animácie. Kontrola všetkých 10.
- [ ] 2.06.4 Pre MVP nové karty a progres podľa GAMEPLAY_2.0.md; 70 starých kariet a ďalšiu výbavu automaticky neprenášať. Štandardizovať VFX (damage, shield, heal, stun, freeze, burn, poison, crit, debuff, tempo).
- [ ] 2.06.5 Unikátne spelly a ultimátky každého hrdinu; pridávať po skupinách, nie 70 úplne nových komplexných efektov naraz. Výkon, dosiahnuteľnosť a jasný feedback.
**Checkpoint MVP:** 4 hrdinovia, skutočné animácie a správne karty; zvyšných 6 až po schválení ďalšieho rozsahu.

### 2.07 – Rise of Nightmares / druhý boss MVP, ďalších osem odložených
**MVP:** Excel Hydra a Deadline Keeper, iba dve arény, odmena a odomknutie ďalšieho levelu; ďalšie body sú odložené rozšírenie.
- [ ] 2.07.1 Audit existujúcich 6 bossov vs. cieľových 10; potvrdiť ich mapovanie, nové kapitoly a odomknutia. Zachovať Excel Hydru (level 1), Power BI (level 4) bez tlačiarne.
- [ ] 2.07.2 Excel Hydra finálny polish a Deadline Keeper: model, rig, typické kancelárske arény, jednoznačná predikcia útoku, unikátne mechaniky a animácie.
- [ ] 2.07.3 ODLOŽENÉ: Dashboard Colossus a Query Architect: Power BI/DAX/SQL mechaniky, fázy, zameranie a vhodné vizuálne efekty.
- [ ] 2.07.4 ODLOŽENÉ: SAS Necromancer, Meeting Puppeteer a Grand Auditor: odlišné taktiky, prisluhovači len ak otestované, správne odmeny a progres.
- [ ] 2.07.5 ODLOŽENÉ: Inbox Overlord, Hallucination Engine a Corporate Nightmare: pokročilé karty/AI tematika, unikátne boss phases, finálny súboj a odomknutie epilógu.
- [ ] 2.07.6 Dokončiť mapu a 2 priestorové arény MVP (ďalších 8 odložiť), postupné odomknutia, tematické prostredie, podlažia/prechody, všetky rescue scény. Každý boss musí byť poraziteľný viacerými stratégiami, nie iba HP sponge.
**Checkpoint:** 10 prepojených levelov, správny postup, 100 % boss mechaník má funkčnú vizuálnu a zvukovú odozvu.

### 2.08 – Combat Synergy / odložené po MVP
Nevyrábať 45 kômb v MVP; najprv schváliť základné role a kartové pravidlá. Neskôr možno začať najviac 6 dvojicami prvého rosteru.
- [ ] 2.08.1 Zoznam 45 dvojíc 10 hrdinov, audit ich interakcií a päť 1.x kômb; navrhnúť unikátne efekty a odomknutie. Schváliť výber dvoch aktívnych kômb z troch dvojíc zostavy.
- [ ] 2.08.2 UI komba, highlight kariet, jasné podmienky, aktivácia, spotreba, zamedzenie opakovaní a nepravých triggerov, pravidlá pre vyradeného hrdinu.
- [ ] 2.08.3 Implementovať kombá v dávkach 9–12 dvojíc, jednotka/test každého komba; pre každé načasovanie, VFX a SFX, vhodná kamera bez zdržovania. Overiť damage, heal, shield a taktické efekty.
- [ ] 2.08.4 Balans a full-matrix test kombinácií, správanie HUD pre 1/2/3 dostupné dvojice, žiadne prepojenie nepoužiteľných kariet.
**Checkpoint:** všetkých 45 kômb, zvolené aktívne kombá a jasný feedback, potvrdené testami.

### 2.09 – Progression & Game Balance
- [ ] 2.09.1 Simulačný harness 4 trojčlenných zostáv MVP (4 choose 3); 120 zostáv iba po rozšírení, scenáre bossov, rôzne ranky a výbava; sledovať win rate, dĺžku boja, spotrebu energie, damage, heal, shield a odmeny.
- [ ] 2.09.2 Obsahová kalibrácia HP, damage, cooldown, cien, coinov, rankov, progrese; permanentné HP a replay odmeny bez duplicít. Ukázať výsledky pred/po.
- [ ] 2.09.3 Easy/Medium/Hard/Nightmare, boss telegraph, obtiažnosť pomocou taktiky a nie iba násobenia HP. Nightmare a presné číselné zmeny schváliť až po simulácii.
- [ ] 2.09.4 Jeden predmet na hrdinu zachovať, kým audit nepotvrdí 3-slotový model; zbraň/brnenie/amulet voliteľný návrh, v kancelárskom vizuáli interpretovať ako tematické doplnky.
- [ ] 2.09.5 Verzionovanie save: bezpečný import/export a migrácia v1.5→2.0, mapovanie stabilných ID a zmenených levelov (pri nejednoznačnosti explicitné rozhodnutie), 1.x uloženie počas MVP len čítať na výslovný import, nikdy neprepísať; mapovanie nových mechaník a starých odmien až podľa potvrdeného návrhu. Nikdy nezmazať starý profil počas testovania; Nová hra iba po potvrdení, možnosť návratu na 1.x.
**Checkpoint:** merateľný balans a bezpečná migrácia s testami starých aj nových profilov.

### 2.10 – Cinematic Experience / príbeh
- [ ] 2.10.1 Scenár a storyboard schválených príbehov, motion comic prologue 60–90 s / 5–8 scén, kancelársky humor, príčiny nočnej katastrofy.
- [ ] 2.10.2 Priestorové/2.5D scény medzi levelmi, aktualizované kancelárske outfity hrdinov, krátke dialógy, kamera a prechody. Príbeh neblokuje retry.
- [ ] 2.10.3 Epilóg 45–75 s / 5–8 scén podľa víťaznej zostavy, rozhovory, úspechy a finálne štatistiky kampane.
- [ ] 2.10.4 Pauza, pokračovať, preskočiť, časovanie podľa textu, čitateľné bubliny/titulky, uloženie stavu, audio ducking. Vizuál aj zvuk musí byť zmysluplný bez titulkov.
**Checkpoint:** hrateľný ucelený príbeh od prológu po epilóg, ovládanie otestované.

### 2.11 – Sound & Polish
- [ ] 2.11.1 Audit existujúceho audia a vytvorenie originálnej ambientnej hudby, battle hudby, kancelárskeho prostredia; odlíšenie boss tém.
- [ ] 2.11.2 Unikátne/odlíšiteľné SFX hrdinov, bossov, kômb, kariet, heal/shield/crit/debuff, cinematic zvuky; Chronos matematický dátový efekt bez časového motívu a bez pískania.
- [ ] 2.11.3 Časovanie zvuk ↔ vizuálny efekt ↔ herný event, limity polyfónie, fade/duck, cache/retry, stíšenie pri prechode a pozadí.
- [ ] 2.11.4 Nastavenia Master/Hudba/SFX, mute, lokálne uloženie preferencií, browser autoplay až po interakcii, reduced motion. Mix overiť na reálnom mobile.
**Checkpoint:** kompletné audio s individuálnou reguláciou a bez prekrývania kritických signálov.

### 2.12 – Performance, QA & Release
- [ ] 2.12.1 Optimalizácia: asset streaming podľa bossov/zostavy, GLB kompresia (ak podporovaná), textúry, LOD, instancing, reuse materiálov, pool VFX, limit častíc/shadows a dynamické rozlíšenie, disposal/zotavenie kontextu.
- [ ] 2.12.2 Device matrix: 16:9 desktop, landscape 19.5:9+ mobil, malý landscape viewport, touch, klávesnica, reduced-motion, neprerušovaný frame pri zmene kariet a animácií. **Navrhovaný merateľný cieľ:** stabilných ~30 FPS na strednej triede mobilu, ~60 FPS na vhodnom PC s nastaviteľnou kvalitou; reálne výsledky zapísať, nič nesľubovať bez testu.
- [ ] 2.12.3 Funkčné a regresné testy MVP: 4 hrdinovia, 12 štartovných a schválené odomykateľné karty, 2 bossovia, 4 zostavy, všetky obtiažnosti, save/reload/reset/migrácia, replay, výbava, prehra/next level, UI a asset fallback. Simulovať chybné/schádzajúce assety, slabú sieť, WebGL context loss a neúspešný zápis.
- [ ] 2.12.4 Vizuaľný QA: všetky postavy viditeľné, boss nesmie byť prekrytý HUD; animácie sa plynulo vracajú, nesekajú pravidlá; zladenie civilných outfitov, kariet a arén. Manuálny používateľský playtest a opravy najkritickejších problémov.
- [ ] 2.12.5 Kandidát 2.0: oddelený staging, záloha kódu/assetov/testov, source commit, licence manifest, migračný plán a rollback; bez automatického zverejnenia nedokončenej verzie. Až po schválení plnohodnotného kandidáta nasadiť a overiť verejný funkčný build.
**Checkpoint:** 2.0 release candidate úspešne otestovaný, potvrdené nasadenie a možnosť rollbacku.

## 3. Míľniky, hranice a rozhodnutia

| Míľnik | Bloky | Výsledok |
|---|---|---|
| Dizajn a technická alfa | 2.01–2.03 | Schválený office look, funkčná kostra enginu a prvé 3D modely |
| Vertical slice | 2.04 | Jeden reálny 3D súboj: Hydra a tri animované postavy, schválenie kvality |
| Hrateľná alpha | 2.05–2.07 | Menu, karty, hrdinovia a 10 levelov |
| Gameplay beta | 2.08–2.09 | Kombá, balans, výbava a bezpečný progres |
| Obsah beta | 2.10–2.11 | Príbeh, audio a efekty |
| Release 2.0 | 2.12 | Finálna regresia, fyzické zariadenia, schválenie a publikovanie |

Nie je stanovený termín ani rozpočet. Realizovateľnosť vysokej kvality 3D artu musí potvrdiť 2.03–2.04. Prioritný najbližší krok: **2.03.2b** (Chronos Character R11 predložený ako kandidát; telo R8 akceptované a presne zachované, tvár čaká na výslovné schválenie; 2.03.2a rig/retarget PASS; 2.03.1b browser WebGL odblokovať pred integráciou). Produkcia môže bežať iteratívne; všetky bloky ostávajú otvorené, kým nie sú implementované a otestované.

Pri pokračovaní podľa 1.x plánu sa riadiť ROADMAP.md; pri práci na 2.0 riadiť sa týmto dokumentom a PROGRESS_2.0.md. Zmeny pravidiel synchronizovať len po audite/kompatibilite; nie slepým kopírovaním. 2.0 je ďalšia verzia pôvodnej hry, nie nesúvisiaci remake. 
