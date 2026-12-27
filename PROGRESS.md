# Stav k 27.12.2026

## Checkpoint 02.1 – Hero Management: detail hrdinu
- Stav: 01 dokončený, 02.1 dokončený; 1/8 celých aktualizačných blokov.
- Verzia hry v1.1, Sites verzia 11, zdrojový commit 5141413d4b1b5d077b25598c58786bd1661617ce; úspešne publikované na existujúcom playtest URL s verejným prístupom.
- Záloha v1.0 pred zásahom: Sites commit 9cc9471a60ee5dbee137864212c75473e2b32d9b, GitHub commit a9575a90c42023d185bb18cde6cede2416c886e9; lokálny ZIP archív overený.
- Samostatná obrazovka Hrdinovia je dostupná z hlavného menu aj mapy. Pri výbere tímu má každý odomknutý hrdina samostatné tlačidlo Detail; klik na pôvodnú kartu naďalej vyberá/odoberá člena tímu. Horný pás hrdinov zahŕňa odomknuté rezervy aj zamknutých (neaktívne tlačidlá s podmienkou odomknutia). Detail ukazuje skutočnú rozpracovanú zostavu, návrat ju nezmaže a nemení zvolenú miestnosť.
- Prehľad: portrét, rola, popis, pasívum, všetkých 6 efektívnych štatistík (základ/bonus), trvalé HP už zahrnuté, nasadený predmet alebo prázdny slot. Schopnosti: 7 kariet každého hrdinu vrátane ranku, ceny energie, odomknutia, ceny nákupu a opisov z enginu s aktuálnou silou/inteligenciou a rankom (náhľad rank I pre neodomknuté). Kombá: existujúce dvojice, partner, efekt, stav v zostave/odomknutie. Nexus zatiaľ nemá vlastné kombo; rozšírenie 45 dvojíc ostáva v bloku 04.
- Priamy vstup do existujúcej výbavy alebo obchodu konkrétneho hrdinu a návrat na rovnaký detail/tab s čerstvými hodnotami. V 02.1 sa nemení model jedného predmetu na hrdinu, ceny, engine, médiá ani formát profilu. Samotné prezeranie detailu nič neukladá. Nasadenie/výmena/odobratie v novom detaile, porovnanie a loot upozornenia sú v ďalších podblokoch 02.
- Zmenené: dist/game.js, dist/index.html, dist/hero-detail.js (nový read-only modul), dist/heroes.css (nový), tests/controller.test.cjs, tests/hero-detail.test.cjs (nový).
- Test: `node --test tests/*.test.cjs` – 9/9 PASS; 9 hrdinov, 63 kariet, 5 kômb, porovnanie s engine, stat bonusy výbavy/HP, ranky, zamknuté/rezervné, návrat do rozpracovanej zostavy a stav profilu bez zmeny. `node tests/difficulty.test.cjs --verify` – PASS (100/99/84 zo 100 simulovaných kampaní; 600/621/761 pokusov; nezmenené oproti v1.0). Syntax a diff whitespace PASS.
- Browser QA na 320×568, 390×844, 510×936 s izolovanými testovacími profilmi 3/6/9 odomknutých hrdinov: prehľad a všetky taby, horizontálne rolovanie portrétov, najmenšia mapa bez horizontálneho pretečenia, skutočné ranky, kombo rezervy, Nexus bez komba. Hex 54→50 HP po presunutí kľúča Nexusovi, návrat do detailu potvrdil nový predmet aj kúpu Sabotage. Návrat do rozpracovanej zostavy na Leveli 2 zachoval 2/3, potom pridaný Nox a úspešný vstup do súboja s Aegis/Ember/Nox. Fyzický mobil neoverený; testovacie fixture odstránené pred publikovaním.
- Ďalší podblok 02.2: priama správa existujúcich predmetov v detaile (nasadiť/vymeniť/odobrať, prehľad dostupných predmetov a porovnanie výsledných štatistík). Samostatne navrhnúť NEW/loot a prípadné rozšírenie slotov po overení mechaník.

## Checkpoint 01.6 – Foundation & Stability: regresný audit assetov
- Stav: 01.1–01.6 dokončené; 1/8 celých aktualizačných blokov.
- Verzia hry v1.0, Sites verzia 10, zdrojový commit 9cc9471a60ee5dbee137864212c75473e2b32d9b; úspešne publikované na existujúcom playtest URL s verejným prístupom.
- Záloha v0.9 pred zásahom: Sites commit a530fe5cd64137d3066b03334d08a9d933399c05, GitHub commit d96fc2acd8dc97cc7ceff76d0a2bd0961238924a; lokálny ZIP archív overený.
- Overených 30 WebP, 10 vložených JPEG príbehov, 14 MP3, všetky odkazy na assety a atlasové bunky pre 6 bossov a 9 hrdinov. Úplná dekódovateľnosť obrázkov a zvukov, neprázdne atlasové bunky. Pôvodné obrázky, hudba a audio súbory ostali nezmenené.
- Pri nedostupnom základnom atlase, kontexte alebo chybe renderovania hra použije statický náhradný obraz konkrétneho bossa a zostavy; skryje ho až po úspešnom vykreslení scény. Voliteľné útočné atlasy sa načítavajú nezávisle. Mapa pri chybe samostatného obrázka použije atlas; príbeh pri chybe vloženého obrázka skúsi pôvodný WebP, následne titulok s čitateľným dejom. Neúspešné načítanie zvuku sa necachuje natrvalo. Engine, obtiažnosť, progres, ekonomika a pôvodné médiá bez zmien.
- Zmenené: dist/audio.js, dist/game.js, dist/index.html, dist/motion.js, dist/v6.css, tests/controller.test.cjs a nový tests/assets.test.cjs.
- Test: `node --test tests/*.test.cjs` – 8/8 PASS; nový audit assetov vrátane simulácie nedostupného atlasu, voliteľných póz, straty kontextu, statickej rezervy, opakovaného načítania zvuku a príbehového obrázka. `node tests/difficulty.test.cjs --verify` – PASS (100/99/84 zo 100 simulovaných kampaní; 600/621/761 pokusov; nezmenené oproti v0.9). Syntax, whitespace a úplné dekódovanie médií PASS.
- Browser QA: na 320×568, 390×844, 510×936 overené všetky mapové obrázky, šesť bossov a deväť hrdinov v bojových scénach; úmyselne nedostupný atlas pri Audit Archon → statická scéna so správnym bossom, všetky tri postavy a hrateľná karta; normálne scény, útok a protiútok v 2D režime funkčné. WebGL strata kontextu overená automatizovane, hardvérové WebGL, fyzický mobil a subjektívny mix zvuku neoverené; širší bod 06 ostáva otvorený.
- Ďalší blok 02 Hero Management, podblok 02.1: audit a základ detailu hrdinu medzi bojmi (backlog 17); následne výbava, porovnanie a perzistencia, rozdelené do menších podblokov.

## Checkpoint 01.5 – Foundation & Stability: prehra, farmenie a nová hra
- Stav: 01.1–01.5 dokončené; 0/8 celých aktualizačných blokov.
- Verzia hry v0.9, Sites verzia 9, zdrojový commit a530fe5cd64137d3066b03334d08a9d933399c05; úspešne publikované na existujúcom playtest URL s verejným prístupom.
- Záloha v0.8 pred zásahom: Sites commit 58f504c07ffd0a3f5bfbb834bc3f946148255ffd, GitHub commit 844050e0ce83dfc44f4024b40496136654d7fad4; lokálny ZIP archív overený.
- Po prehre štyri možnosti: skúsiť rovnaký level s pôvodnou zostavou a plnými HP, zmeniť tím na daný level, obchod/výbava s návratom na zvolenú miestnosť, návrat na mapu. Zachovaný profil, odomknutia, mince, kúzla, výbava a HP bonusy.
- Farmenie: opakované víťazstvo má vlastný výsledok s presným počtom mincí, okamžité retry/zmena zostavy/obchod/mapa, žiadna ďalšia trvalá odmena. Mapový náhľad a výplata používajú rovnaký výpočet: 18 % pôvodnej odmeny (zaokrúhlené, min. 15 coinov); pôvodná ekonomika nezmenená, opravené nesprávne zobrazenie 25 %.
- Nová požiadavka 19: hlavné menu „Nová hra“ → potvrdzovací dialóg (bezpečná predvolená akcia Zrušiť), iba explicitné „Áno, začať odznova“ vytvorí čistý profil. Resetuje postup, coiny, ranky, HP bonusy, výbavu, zostavu, odomknutia, udalosti, tutoriál, obtiažnosť, legacy fallback aj stav prebiehajúceho súboja; ponecháva nastavenie zvuku. Prológ → výber obtiažnosti → Level 1. Pri zlyhaní zápisu hlavného profilu sa pôvodný progres nemení. Platí pre aktuálny prehliadač; produkčný hráčsky profil sa aktualizáciou sám neresetuje.
- Zmenené: dist/engine.js, dist/game.js, dist/index.html, dist/v6.css, tests/campaign.test.cjs, tests/controller.test.cjs.
- Test: `node --test tests/*.test.cjs` – 7/7 PASS; kontrolér dohral všetkých 6 bossov, prehra/retry/zmena tímu/obchod/mapa, farmenie s presnými coinmi a bez duplikácie trvalých odmien, cancel/failure/confirm reset, reload a čistý Level 1. `node tests/difficulty.test.cjs --verify` – PASS (100/99/84 zo 100 kampaní; 600/621/761 pokusov; rovnaké ako v0.8). Syntax a diff whitespace PASS.
- Browser QA na 320×568, 390×844, 510×936: zrušenie resetu bez zmeny 3/6 bossov, reálna prehra Levelu 4 na ťažkej obtiažnosti, všetky štyri akcie viditeľné, retry s 34/36/31 HP, zmena tímu, obchod s 297 coinmi, návrat na zvolený level a Level 1 preview 16 coinov. Na lokálnom testovacom profile potvrdenie resetu a reload → prológ; následne výber obtiažnosti, 0/6 bossov, 0 coinov, traja hrdinovia 42/36/30 HP a 6 zamknutých. Fyzický mobil neoverený; opakované víťazstvo overené automatizovaným kontrolérom.
- Ďalší podblok 01.6: regresný audit načítania obrázkov a ďalších assetov (backlog 11), ukončenie bloku 01 až po testoch.

## Checkpoint 01.4 – Foundation & Stability: permanentná odmena HP
- Stav: 01.1–01.4 dokončené; 0/8 celých aktualizačných blokov.
- Verzia hry v0.8, Sites verzia 8, zdrojový commit 58f504c07ffd0a3f5bfbb834bc3f946148255ffd; úspešne publikované na existujúcom playtest URL s verejným prístupom.
- Záloha v0.7 pred zásahom: Sites commit 5e66dc7a80d3ca3932a7432fcacfb65f6cde2f9b, GitHub commit b9332318afab69898e08fef0c29be8775d14645a; lokálny ZIP archív overený.
- Pôvodný dočasný +4 HP boon je nahradený kumulatívnou permanentnou odmenou. Zachovaný výber medzi HP, kúzlom a výbavou po prvom víťazstve v leveloch 1–5. Každý zvolený HP bonus +4 max. HP platí pre všetkých hrdinov vrátane rezervných a budúcich; pri začatí boja aktuálne HP = nové maximum. Najviac +20 HP, bez ďalšieho zisku opakovaním levelu. Ostatné odmeny a mínus energia pri riskovaní zachované. Výbava sa pripočítava samostatne.
- Uložený profil schémy 6 (pôvodný localStorage kľúč nezmenený): perzistentný zoznam kapitol s HP odmenou. Dedup pri načítaní, odvodenie bonusu z platných dokončených levelov. Migrácia ešte aktívneho bonusu v starom profile na trvalý; historické spotrebované HP voľby sa nedajú spätne rekonštruovať a nepridávajú sa fiktívne. Zachované coiny, ranky, výbava, výber zostavy a progres.
- UI: nová formulácia eventu a potvrdenie celkového bonusu, efektívne HP a trvalý bonus v zostave aj v obchode; bojový panel zobrazuje skutočné aktuálne/max HP.
- Zmenené: dist/engine.js, dist/game.js, dist/index.html, dist/v6.css, tests/campaign.test.cjs, tests/controller.test.cjs, tests/hp-reward.test.cjs (nový).
- Test: `node --test tests/*.test.cjs` – 7/7 PASS, vrátane celej kampane, výmeny zostavy, reloadu, výbavy, migrácie, duplicitných odmien, replay, prehry a retry na úrovni enginu. `node tests/difficulty.test.cjs --verify` – PASS (100/100 easy, 99/100 normal, 84/100 hard kompletných simulovaných kampaní; 600/621/761 pokusov; pred zmenou 100/99/79). Balans zatiaľ zámerne nemeníme; detailný balancing v bloku 06. Syntax/whitespace PASS.
- Browser QA: porazený Deadline Titan na ľahkej obtiažnosti, po výbere HP odmeny +4 všetkým šiestim odomknutým; po obnovení stránky rovnaké hodnoty, výmena Chronosa za Nox → Nox 31/31 HP, Ember 34/34 a Elixir 36/36 v Leveli 4. Na desktop aj 320×568 a 390×844: HP bonus a úplné pasívy bez orezania v kartách hrdinov. Fyzický mobil neoverený.
- Ďalší podblok 01.5: prehra/retry, návrat na mapu, zmena zostavy, farmenie mincí a obchod pri zachovaní progresu (backlog 09). Potom 01.6 regresný audit načítania assetov.

## Checkpoint 01.3 – Foundation & Stability: stabilné bojové UI
- Stav: 01.1–01.3 dokončené; 0/8 celých aktualizačných blokov.
- Verzia hry v0.7, Sites verzia 7, zdrojový commit 5e66dc7a80d3ca3932a7432fcacfb65f6cde2f9b; úspešne publikované na existujúcom playtest URL s verejným prístupom (public).
- Pred zásahom záloha funkčnej v0.6: pôvodný Sites commit 62aa422cab299fcf3d33807f7980d43f00aa94f9 a GitHub commit 97dd2d5cb88c09da33fb462179c440148ea969bf; lokálny ZIP archív overený.
- Oddelený kompaktný HUD od kreslenej scény, väčší boss, hrdinovia v hraniciach plátna; stabilné riadky kariet, komba a detailu, informačný text rolovateľný; výber hrdinov s neorezanými pasívami. Prázdna ruka má výzvu ukončiť ťah. Pôvodná grafika, zvuk, engine a progres bez zmien.
- Zmenené: dist/index.html, dist/game.js, dist/motion.js, dist/v6.css (nový), tests/controller.test.cjs.
- Test: `node --test tests/*.test.cjs` – 6/6 PASS; kontrolér dohral všetkých 6 levelov, `node tests/difficulty.test.cjs --verify` – PASS (100/100 easy, 99/100 normal, 79/100 hard kompletných kampaní). `git diff --check` – PASS.
- Browser QA na 320×568, 390×844, 510×936: Level 1, päť dostupných pasív v rostri bez orezania, výber karty, minutie všetkých 5 kariet, nové kolo s 5 kartami. Bojisko malo v každej fáze identické rozmery (výška 174, 377.95 a 453 CSS px); ovládanie a tímové štatistiky v hraniciach viewportu/panelu. Fyzické mobilné zariadenie a vizuály všetkých bossov ešte neoverené; širší regresný audit zostáva v backlogu.
- Ďalší podblok 01.4: +4 HP, aktuálne/max HP, perzistencia, zmena zostavy a odmena iba pri prvom víťazstve; najprv overiť existujúcu mechaniku. Následne prehra/retry a regresný audit assetov.

## Checkpoint 01.2 – Foundation & Stability: spoločný boss Excel Hydra
- Stav: 01.1 a 01.2 dokončené; 0/8 celých aktualizačných blokov.
- Verzia hry v0.6, Sites verzia 6, zdrojový commit 62aa422cab299fcf3d33807f7980d43f00aa94f9; nasadenie úspešné na existujúcom playtest URL, nezmenené nastavenia prístupu.
- Hydra: jeden HP pool a štít, odstránené samostatné roly hláv/HP/ciele. Spoločný cyklus bite, sweep, Duplicate (štít a sila), multi, silný bite, sweep. Trojhlavá grafika nezmenená, pôvodné max HP a obtiažnosti zachované.
- Odstránený panel hláv a staré inštrukcie. Aktualizované cache verzie, štítok v0.6. Bez zmeny formátu uloženého profilu.
- Zmenené: dist/engine.js, dist/game.js, dist/index.html, dist/v5.css, tests/controller.test.cjs, tests/difficulty.test.cjs, tests/engine.test.cjs, tests/mechanics.test.cjs.
- Test: `node --test tests/*.test.cjs` – 6/6 PASS; kontrolér úspešne dohral všetkých 6 levelov a odmeny/progres. `node tests/difficulty.test.cjs --verify` – PASS (100/100 easy, 99/100 normal, 79/100 hard kompletných simulovaných kampaní; 600/626/790 pokusov).
- Desktop browser smoke: z mapy na Level 1, výber tímu, aktualizovaný tutoriál, zobrazené tri hlavy/jeden HP ukazovateľ, Time Bolt znížil 91 → 89 HP pri 5 štíte, bez chýb viditeľných v UI. Samostatný mobilný viewport neoverený.
- Ďalší podblok 01.3: bojové UI, stabilná plocha pri výbere/hraní kariet a celý text pasív. Potom +4 HP, prehra/retry a regresný audit assetov.

## Checkpoint 01.1 – pôvodný zdroj a záloha
- GitHub baseline commit f237fd6302f32c14b8d657f987dd0862659982eb, originálny Sites commit c224903db07cfd14e4254adf5fde3178b68e63ef (overený ako Sites verzia 5).
- 61 identických súborov vrátane 44 samostatných assetov; ZIP Office_Nightmares_baseline_c224903.zip, SHA-256 e407f71e25d98732915d333efd54844d18a64d3d729ef5e87141cde40185ad65 (Library). Baseline 6/6 testov.
