# Prológ 2.0 – storyboard P3

## 2026-12-29 – Prológ č. 2 · schválené
Používateľ schválil celú verziu R2 vrátane scény po voľbe Nová hra, siedmich portrétov, výberu prvej záchrany a záveru pred Excel Hydrou. Pôvodný názov Prvá záchrana. Ponechať samostatne, zatiaľ nenasadzovať ani nenapájať na hru. [Zdroj a obnova](prologue-prototypes/story02/README.md). Overená zhoda zdroja a manifestu s R2 aj integrita súkromného balíka.

## 2026-12-29 – P12.1 Prvá záchrana (súkromný návrh)
Samostatne po Nová hra. 00–06,7 s črep v zasadačke, 06,7–10,6 s cesta, 10,6–18 s Ember a Chronos, strážená brána, 18–25,9 s kľúč a väzenie, 25,9–35 s otázky trojice. Neobmedzená voľba, zlatý kryštál označí cieľ. Po potvrdení 0–4,7 s Aegis, 4,7–7,35 s otvorenie cesty a 7,35–10 s odchod trojice. Záver prototypu je avízo súboja.
Pracovné časy podľa schváleného V1; presné cue ešte nezmerané. Všetky zábery 16:9, detailný cinematic polygonálny svet vrátane prostredia, nábytku, rekvizít a VFX; žiadny fotorealistický mix. Výtvarná kontinuita: schválené civilné/magické referencie v HEROES.md. Ilustrácie sú súkromné, do verejného repozitára len špecifikácia a kontrolné súčty.

## S01 – Obyčajný deň (00:00–00:17, Amberlight)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S01-A | 00:00–00:06 | Široký open office, Oracle s kávou, Hex pri monitore a Chronos v pozadí. | Pomalý pan/push, popredie, dych, para, klávesnica. | Vizuál schválený 29.12.2026 |
| S01-B | 00:06–00:12 | Bližší dvojzáber Oracle „Už sú dáta?“ Hex „Nie.“ | Jemná mimika, pohyb ruky a hrnčeka, svetlo. | Vizuál schválený 29.12.2026 |
| S01-C | 00:12–00:17 | Reakcia na pointu, Oracle „A kedy budú?“ Hex „Keď budú.“ | Jemný pohyb hlavy, pauza, prechod. | Vizuál schválený 29.12.2026 |

S01-A 1672×941, SHA-256 `481928355642698a58c1b6bb5d12f852031f0eeeabed27a0bc894a001870aa6f`; súkromný výstup „Tiché ráno v otvorenej kancelárii.png“. Schválený ako základ architektúry a vzhľadu. S01-B 1672×941, SHA-256 `4d76ef5efe19a971036bac1c77f849c7541e22a3f5e1c0685b3a298abc37ab2b`; súkromný schválený výstup „Oracle kladie pracovnú otázku, Hex mlčí.png“. Referenčné okná vľavo, pracoviská s dvojicami monitorov, sklená zasadačka vzadu, sivé deliace panely, drevené stoly, rastliny, studené zimné svetlo a teplé svietidlá. Dialógy dynamicky, nie v obrázkoch ani bublinách; kinetické písmo pri postave. P3 stále otvorené, produkčné vrstvy a implementácia zatiaľ nevznikli.

## 2026-12-29 – P3.1 / technická skúška 2.5D-01
- S01-B používateľom schválený. S01-A/B v samostatnej súkromnej HTML ukážke 00:00–00:12; dve pôvodné ilustrácie, Canvas 2D kamera, jemné lokálne vrstvy a para, dynamické slovenské dialógy, čas master audio V1 (12 s výrez), play/pause/replay/seek/mute/fullscreen. Bez zmeny kódu či menu aktuálnej hry. Kontrola embedded assetov, ffprobe, JS syntax a simulovaný test časovania/ovládania PASS; reálny browser test neprebehol (lokálny Chromium bez binárky), fyzický mobil a vizuálny/audio retest používateľom otvorené. Dočasné masky na ilustráciách, nie finálne separované produkčné vrstvy. P3/P4 stále otvorené. Súkromný súbor: Office_Nightmares_2.5D_Test_01.html, SHA-256 `b4bef7ecd5d235a1171aaef47b775fe5235cb71f10e0815da66118042a1c64cf`.


## 2026-12-29 – 2.5D-02: kinetická typografia
- Používateľ zrušil dialógové bubliny. Repliky majú voľne vstupovať a miznúť pri hovoriacej postave s dynamickými veľkosťami slov a pohybom spredu dozadu; jednotná polygonálna typografia. Pracovný font Office Facet (geometricky upravený Barlow Condensed Bold, SIL OFL, slovenská diakritika). V2 samostatný 12 s HTML test: UŽ / SÚ / DÁTA? postupné a perspektívne, NIE. samostatná výrazná reakcia. Rovnaké obrázky a soundtrack byte-identické s V1. JS syntax, simulované časovanie a ovládanie PASS, kontrola glyphov PASS; reálny browser a používateľské vizuálne schválenie ešte otvorené. Kód hry a menu audio nezmenené. Súkromný výstup Office_Nightmares_2.5D_Test_02.html SHA-256 `cd70f03163b33705c2a3e80099fc413b3e8cd8f34af78a58bd9a88dc7dd10bbc`.


## 2026-12-29 – schválený font Obsidian Facets / 2.5D-03
- Používateľ výslovne schválil pôvodný font Office Obsidian Facets R2: ostré polygonálne kapitálky, dva veľké farebné plány na písmeno, slovenská diakritika, ľubovoľná farba scény. TTF COLR/CPAL (`currentColor`, tieň 32 %, alternatívna svetlá paleta); SHA-256 `03c3028e8894b3374a01122cb64704195637db7075f9971acdc103facfa0d257`. Fontový návrh schválený, font sa použije na všetky repliky prológu. Podľa emócie občasné rozbitie/praskanie časti písmen na geometrické fragmenty, zachovať čitateľnosť, bez efektu v bežnom rozhovore. Prvý test rozpadu pri anomálii S04/S05; detail efektu na schválenie neskôr.
- Súkromný 12 s HTML test 03 používa nový font; pôvodné audio/obrázky byte-identické. Freetype/Pillow vykreslenie oboch farebných plôch v dvoch farbách PASS, JS syntax a simulovaný test časovania/ovládania PASS; fyzický prehliadač/mobil ešte neoverený. Súbor Office_Nightmares_2.5D_Test_03.html SHA-256 `6fbdedcf7ef5def147ff2c93a403d914d38351d6f7d67c63bb4cea9eddd3131a`. P3/P4 stále otvorené, hra a menu audio nezmenené.


## 2026-12-29 – P3.1: S01-C návrh a ovládanie prológu
- Záber S01-C (00:12–00:17) vygenerovaný ako bližší pohľad cez rameno Oracle na Hex pri klávesnici, s rovnakou kanceláriou, outfity a svetlom. SHA-256 `6fdf1e5dbd079db5c19c513e8f0f265e417c7973fc7877a2628283ff650ce166`, 1672×941, súkromný výstup následne schválený 29.12.2026. Repliky Oracle „A kedy budú?“ Hex „Keď budú.“ Kinetická typografia schváleného Obsidian Facets sa pridá za behu.
- Používateľ požaduje nenápadné malé ovládanie Fullscreen a Preskočiť hore; umiestniť vpravo hore, dostatočné dotykové ciele, mimo tváre a dialógov. Preskočiť ukončí prológ a jeho audio a prejde do existujúceho menu s pôvodnou menu hudbou, nie do príbehovky 02 ani boja. Fullscreen nezmení čas prehrávania; dostupný fallback pri nepodporovanom API. Doplniť v ďalšom 17 s teste po schválení S01-C. Zatiaľ len návrh a špecifikácia, žiadna zmena hry.


## 2026-12-29 – S01 obrazovo schválená / 2.5D-04
- S01-C výslovne schválený používateľom; všetky tri obrazové zábery S01-A/B/C 00:00–00:17 sú schválené. S01 obrazová fáza dokončená, ďalší storyboard checkpoint S02 – Ember, Aegis, Elixir (17–34 s). Produkčné 2.5D vrstvy a retest stále otvorené.
- Súkromný 17 s HTML test 04: tri obrázky, všetky štyri repliky ako kinetická typografia Obsidian Facets, plynulé strihy, parallax, prvých 17 s pôvodného V1, malé Fullscreen a Preskočiť hore vpravo. Testovacie preskočenie zastaví audio a ukáže koniec ukážky; v produkcii ide do existujúceho menu (nie implementované). JS syntax, simulácia časovania štyroch replík, pauzy/replay/skip, kontrola audio metadát a pôvodných obrázkov/fontu PASS. Skutočný browser a fyzický mobil ešte neoverené; fullscreen závisí od API. Bez zmeny hry či menu hudby. Súbor Office_Nightmares_2.5D_Test_04.html SHA-256 `97689b24c6fe6e836d383986d71dc848ee80e0866e9233bfb8685f5168eb5d48`.


## S02 – Priority (00:17–00:34, Amberlight)
| Záber | Čas | Akcia / dialóg | Stav |
|---|---|---|---|
| S02-A R2 | 00:17–00:23 | Ember pri vlastnom stole: „Mám päť urgentných úloh.“ Aegis a Elixir pri svojich pracoviskách. | Schválený |
| S02-B | 00:23–00:29 | Aegis: „Tak sa spýtaj, ktorá má najvyššiu prioritu.“ Ember: „Už som sa pýtala. Všetky.“ | Akceptovaný pre 34 s ukážku |
| S02-C | 00:29–00:34 | Elixir: „Aspoň v tom majú jasno.“ | Schválený |

## 2026-12-29 – S02-A R2 a kompaktnejšie ovládanie
- S02-A (17–23 s) R1 odmietnutý používateľom pre príliš podobnú kameru a spoločný stôl. R2: otočená diagonálna kamera do inej časti open office, okná vpravo, Ember v popredí, Elixir vzadu vľavo, Aegis vzadu vpravo pri troch samostatných pracoviskách. 1672×941, SHA-256 `620137eb7b6318089470b76be26b9f853e71d8d36d3f1d7e2fc3874b57fab3f8`. Návrh R2 čaká na schválenie. Ďalšie zábery S02-B (23–29 s) a S02-C (29–34 s) ukazovať z rozličných uhlov, nie opakovať rovnaký stôl.
- Používateľ na fyzickom mobile nahlásil príliš veľké Fullscreen/Preskočiť. Súkromný test 04b: ikonka fullscreen, drobný text Preskočiť, transparentné pozadie bez rámu, nižšia vizuálna výška. Zachované obrázky, audio a font byte-identické, JS syntax PASS; fyzický retest otvorený. Súbor Office_Nightmares_2.5D_Test_04b.html SHA-256 `4b7b339ea4fb76c4855c26d5843bed96bc921520de7cd4ac3adcb1a12a47ce88`; hra bez zmeny.


## 2026-12-29 – P3.2 obrazové zábery S02-A/B/C
- S02-A R2 (17–23 s) výslovne schválený používateľom; B (23–29 s) nový uhol cez Ember na Aegis pri jej vlastnom stole, používateľ požiadal pokračovať (pracovne akceptovaný), 1672×941 SHA-256 `5d633dab882ede3f466f8e1f93eb8cacbdde25daa1126077704f11bfddcd2259`. C (29–34 s) samostatný bližší pohľad na Elixir pri jej pracovisku s kávou, Ember rozostrená v pozadí, 1672×941 SHA-256 `14e35172c31cb1f439734d43cd41c5d436e9d7d021911bf952a7e2f07927e07a`. S02-C čaká na schválenie. Ďalšie zábery S03 – porada; 34 s test až po schválení S02-C. Žiadne nové runtime testy ani zmeny hry, obrázky súkromné.


## 2026-12-29 – S01/S02 schválené / 2.5D-05 (00:00–00:34)
- Používateľ výslovne schválil S02-C a požiadal o celú schválenú časť. S01-A/B/C a S02-A R2/B/C, spolu 6 obrazov, sú akceptované na toto súkromné demo. S02: 3 samostatné pracoviská, rôzne uhly kamery, Ember/Aegis/Elixir. Ďalší obrazový checkpoint S03 – porada 34–49 s.
- Samostatný HTML test 05: šesť schválených obrazov, prvých 34 s používateľom schváleného soundtracku V1 (výrez z pôvodného súboru), plynulé prechody, jemná kamera/parallax/para, všetkých 8 replík (25 kinetických slov/fráz) v Obsidian Facets, drobné transparentné Fullscreen/Preskočiť podľa 04b. Časy S02: Ember 17.42–22.72, Aegis 23.12–26.24, Ember 26.33–28.87, Elixir 29.14–33.65. Testovacie preskočenie zastaví audio a ukáže koniec ukážky; produkčný prechod do menu ešte neimplementovaný.
- Kontrolné súčty troch dočerpaných ilustračných súborov zhodné s evidenciou; pôvodné 3 obrázky a font byte-identické s 04b, JS syntax, simulácia 8 replík/6 záberov/25 kinetických častí, pauza, replay, seek, skip a koniec PASS. Skutočný vizuálny browser a Android retest otvorené. Súbor Office_Nightmares_Prolog_00-34_Test_05.html (17 897 306 B), SHA-256 `5171ce2c3ed65ddc469660bd952201ba83daa6cf2853d41834f7c25cc2faf8c6`. Hra ani menu hudba nezmenené, žiadne súkromné médiá v GitHube.


## S03 – Porada (00:34–00:49, Amberlight)
| Záber | Čas | Akcia / dialóg | Stav |
|---|---|---|---|
| S03-A | 00:34–00:39 | Aurora: „Toto bude len krátka päťminútová porada.“ Široký záber zasadačky, Volt, Nexus, Nox počúvajú. | Schválený 29.12.2026 |
| S03-B | 00:39–00:44 | Preskok hodín +45 min, Volt: „Takže si k tomu dáme ešte jednu poradu?“ Všetci unavení. | Schválený 29.12.2026 |
| S03-C | 00:44–00:49 | Nexus: „Pošlem pozvánku.“ Nox facepalm, prvé zablikanie lampy, prechod na Chronosa. | Schválený 29.12.2026 |

## 2026-12-29 – P3.3: kompletný návrh S03 – Porada
- Používateľ schválil 34 s ukážku S01/S02 a požiadal celú scénu 3. S03 (34–49 s, Amberlight) tri nové súkromné návrhy (všetky 1672×941), čakajú na vizuálne schválenie. H7 Aurora, H8 Volt, H9 Nexus, H10 Nox pracovné priradenie dialógov podľa schváleného scenára. Zasadačka v rovnakom kancelárskom komplexe, všetky štyri civilné postavy pri stole, žiadna mágia; prvé nenápadné zablikanie svetla na konci.
- S03-A SHA-256 `5771808dd58dfee41bf7f84a838e3c4e2a2165f253ef57e7e4751aad6d7f4e77`; S03-B `62cd7d081b59f8d76c94a91a384bae72d511b4ab416a52e8a421c7ef9a0db01c`; S03-C `a5de1fbf1cf8e9756785276fab0b56d7eda1571e6f1a1c6de7bd52533504f37a`. Hodiny A/B/C vizuálne neukazujú presný +45 min konzistentne (C vracia ručičky približne na úvodnú polohu); pri 2.5D produkcii samostatná animovaná hodinová vrstva s presným preskokom a zachovaným časom v C, nezmeniť schválené postavy. Text dynamicky Obsidian Facets. Drobné bliknutie/svetlo programovo. Žiadne nové runtime testy ani zmeny hry, menu audio zachované.


## S04 – Skript (00:49–01:09, Incredulity)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S04-A | 00:49–00:54 | Chronos zazrie cudzí proces: „Čo je toto za proces?“ | Pomalý nájazd, studený jas monitora, blikajúci kurzor | Schválený 29.12.2026 |
| S04-B | 00:54–01:00 | Detail cez rameno; proces analyzuje ľudí, odmietne ukončenie | Perspektívne premietnutie logu, písanie, glitch | Schválený 29.12.2026 |
| S04-C R2 | 01:00–01:04 | Chronos vytiahne napájací kábel zo zásuvky | Ruka a kábel jemný pohyb, svetlo neprestane | Schválený 29.12.2026 |
| S04-D | 01:04–01:09 | Drží odpojený kábel; monitor stále svieti. „To nedáva zmysel.“ | Nájazd na tvár, postupné znepokojenie, kontrast monitorov | Schválený 29.12.2026 |


## 2026-12-29 – P3.4: S03 schválená / kompletný návrh S04 – Skript
- Používateľ výslovne schválil všetky tri zábery S03 (34–49 s); hodinová vrstva (+45 min a zachovaná poloha ručičiek) a prvé bliknutie zostávajú na 2.5D implementáciu. S04 (49–69 s, Incredulity) štyri súkromné polygonálne obrazové návrhy, čakajú na vizuálne schválenie. Rovnaký kancelársky interiér a civilný Chronos, dramatické ochladenie svetla bez magických schopností.
- S04-A 00:49–00:54 Chronos zazrie neznámy proces: „Čo je toto za proces?“; B 00:54–01:00 detail monitora cez rameno, progresívny zapisovaný skript a odmietnutie ukončenia; C R2 01:00–01:04 detail odpojeného napájacieho kábla (opravená európska zásuvka a okrúhle kolíky, R1 vyradený); D 01:04–01:09 Chronos s odpojenou zástrčkou, druhý monitor čierny, hlavný stále svieti; „To nedáva zmysel.“ Príbeh nemení schválený scenár. Text skriptu ako samostatná perspektívna vrstva na monitore, nie vygenerovaný obrázok: INITIALIZING PROCESS... / ANALYZING ENVIRONMENT... / HUMAN VARIABLES DETECTED: 10 / ERROR: UNDEFINED HUMAN BEHAVIOR / CORRECTION REQUIRED; po pokuse o ukončenie TERMINATION DENIED / REALITY ACCESS GRANTED. Začať logom v A, v B nechať čitateľné hlavné hlásenia, v D ponechať odmietnutie. Repliky Obsidian Facets, jemné čitateľné rozdrobenie/glitch len v kritickom momente. Presné animácie a časy textu sa otestujú pri 2.5D implementácii.
- Všetky štyri PNG dekódovateľné, 1672×941; vizuálna kontrola kamerovej kontinuity a opravy zásuvky PASS. SHA-256 S04-A `42d46e0993826c08d4a986068db8192de8c0ff825f310694fa9efc9d5a7e5c35`, B `9c51fdbad469c8c641a90d489c9e8a15c9cb850488bb8145e85b318ecb32ac5b`, C R2 `65041461d1adbde4d8a5deb0bf5e06d6e38cd1145ffda2aaccac3aa59bc1eaa1`, D `d0be2c1cb41a4f0bb9871d883e63c4e1c3a5b2d08aa92c375b800b9ee42d9bf1`. Žiadne nové runtime testy, integrácia hry ani zmena menu hudby. Ďalší obrazový checkpoint po schválení S04: S05 – Anomália (01:09–01:27).


## S05 – Anomália (01:09–01:27, Eyes in the Void)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S05-A | 01:09–01:13 | Výpadok monitorov, fialový rozlomený diamant, Chronos pri stole | Vypnutie svetiel, pulz znaku, prvé praskliny | Schválený 29.12.2026 |
| S05-B | 01:13–01:18 | Aegis od vlastného stola: „Čo sa deje?!“; Ember vzadu | Papier, jemné mimiky, šírenie geometrie | Schválený 29.12.2026 |
| S05-C | 01:18–01:22 | Ember pri sklenených dverách: „Chronos!“ | Zabuchnutie dverí, rast útvarov, šál/papiere | Schválený 29.12.2026 |
| S05-D | 01:22–01:27 | Chronos: „Preč od počítačov! Hneď!“; Aegis a Ember cúvajú | Otras, prach, fialové pukliny, fragmenty typografie | Schválený 29.12.2026 |


## 2026-12-29 – P3.5: S04 schválená / kompletný návrh S05 – Anomália
- Používateľ výslovne schválil S04-A/B/C R2/D. S05 (01:09–01:27, Eyes in the Void) štyri súkromné polygonálne obrazové návrhy, čakajú na vizuálne schválenie. Rovnaký moderný open office, civilné postavy podľa schválených referencií. Šíriaca sa matná obsidiánová geometria s fialovými škárami je prejav nepriateľského skriptu, nie schopnosti hrdinov; bez zajatia a bez odhalenia Architecta.
- S05-A 01:09–01:13: široký záber, monitory čierne, na jedinom svieti originálny fialový rozlomený diamantový znak, prvé praskliny a papiere vo vzduchu. B 01:13–01:18: Aegis od vlastného stola „Čo sa deje?!“, Ember v pozadí. C 01:18–01:22: Ember pri sklenených dverách, čierna geometria obrastá rám, „Chronos!“ D 01:22–01:27: Chronos varuje „Preč od počítačov! Hneď!“, Aegis a Ember cúvajú, silné praskliny v stenách/strope/podlahe, prach a papiere. Strihová dĺžka 18 s, všetky repliky zo schváleného scenára.
- Pre 2.5D samostatné vrstvy: výpadky/blikanie svetiel, znak na monitore, perspektívne šírenie prasklín, papiere, iskry, otras kamery, dvere (C je zatvorená koncová póza; pohyb dverí doplniť), jemný pohyb postáv. Obsidian Facets: pri „HNEĎ!“ výraznejší čitateľný rozpad vybraných písmen. Znak v A a D sa líši detailom chevronov; pri animácii jednotný symbol ako monitorová vrstva, svetlá blikajú namiesto nekonzistentného vypnutia/zapnutia. S04-D má Chronosa napoly vzpriameného, S05-A opäť pri stoličke; interpretovať ako krátke prikrčenie ku obrazovke, zjednotiť strihom. Finálne VFX, timing a runtime testy otvorené.
- Všetky štyri PNG dekódovateľné, 1672×941, kontrola štýlu a postáv PASS. SHA-256 S05-A `589dbf941cbb348e6573204d0933215d973004fcc56c1555829a4e3b6e2e911b`, B `199a8340eb1835ba70a720fa62d73446d5811e99c76c879054cd669e5c598524`, C `9c7619d96178b148f3f3530ccbce6c16ca28b862e13b02951e5104c36fa1a087`, D `a680622313197005e7de9c7bf6eeee41fa540107cb5def71fa8ea9eabea886ec`. Žiadne súkromné médiá v GitHube, bez zmeny enginu, playtestu a menu hudby. Ďalší obrazový checkpoint po schválení S05: S06 – Zajatie (01:27–01:54).


## 2026-12-29 – S05 schválená / 2.5D-06 (00:00–01:27)
- Používateľ výslovne schválil S05-A/B/C/D a požiadal test. Všetkých 17 záberov S01–S05 obrazovo schválených, súčasť súkromnej 87 s ukážky. Pôvodný 34 s test ako nezmenený záložný checkpoint; prvých 6 zdrojových obrázkov a schválený font z pôvodnej ukážky, ďalších 11 SHA-256 zhodných so storyboardom. Všetkých 17 pôvodných 1672×941 ilustrácií zachovaných, pre test prevedených do WebP kvality 93, bez zmeny výtvarného obsahu. Obrazový payload 3 977 370 B, audio 2 786 333 B (prvých ~87 s V1, bez opätovného kódovania); celkový samostatný offline HTML 9 070 606 B oproti 17 897 306 B v teste 05. Na finálnu 4-minútovú produkciu stále odporučené samostatné WebP/audio assety a postupné načítavanie.
- S03: 09:10 → 09:55 animované ručičky a zachovaný čas v C, krátke „O 45 minút neskôr“, všetky tri repliky, tlmené bliknutie pri prechode; S04: perspektívne animované runtime hlásenia vrátane TERMINATION DENIED / REALITY ACCESS GRANTED, upravený jas monitora po odpojení; S05: spoločný rozlomený diamant s chevronmi na monitoroch, výpadok/blikanie, efekty šírenia prasklín, papiere/prach, otrasy, projekčný pohyb skla pri zabuchnutí (koncový obraz dverí nie rigged animácia), rozdelenie písmen N a Ď v HNEĎ! pri zachovanej čitateľnosti. Zachované drobné transparentné Fullscreen/Preskočiť, čas, pause/replay/seek/mute. Obrázky 2.5D a kľúčové pózy, nie plnohodnotná animácia tela. Limit renderovania približne 30 fps, render pri zmene času, bez zbytočného prekresľovania pri pauze.
- JS syntax PASS, natívne Canvas/Skia dekódovanie a render všetkých 17 WebP, 15 kontrolných snímok vrátane časovej osy hodiniek, monitora, skriptu, prasklín a rozloženia textu; opravené prekrývanie tváre pri Volt a čitateľnosť logu. Simulované DOM/audio testy všetkých 17 replikových cue, 47 kinetických častí, seek, pause, replay, mute, skip, finish a fullscreen dispatch PASS. Reálny browser a Android prehrávanie/posluch neoverené (Chromium wrapper bez binárky; natívny Canvas test nenahrádza skutočný browser a CSS). Presný cue retest používateľom otvorený. Súbor Office_Nightmares_Prolog_00-87_Test_06.html SHA-256 `50596116f18b47de0c6f20143efe28c2b68bdf769270799a60940d03ae89b6bb`. Samostatný súkromný test, žiadna zmena enginu, playtestu, hudby menu či verejné zverejnenie médií. Ďalší obrazový checkpoint S06 – Zajatie (01:27–01:54).


## 2026-12-29 – zdieľateľný MP4 export 2.5D-06 (WhatsApp)
- Používateľ hlási, že HTML predané kolegovi cez WhatsApp neprehráva zvuk. Vytvorená samostatná súkromná videoverzia schválených 17 záberov / 00:00–01:27, render priamo z časovej osi Canvas testu 06, rovnaké obrázky, Obsidian Facets a schválený používateľom dodaný soundtrack V1. Kinetické CSS transformácie vrátane rozpadu písmen priblížené natívnym Canvas renderom, mierny audio fade len v posledných 0,3 s ukážky; bez herných interaktívnych ovládaní (ovláda prehrávač). Pôvodný HTML aj zdroj hry zostali nezmenené.
- MP4 H.264 Main, 1280×720, 24 fps, yuv420p; AAC LC stereo 44,1 kHz 128 kb/s; faststart, obe stopy 87,000 s, 12 975 650 B. FFprobe PASS, kompletné dekódovanie obrazu a audia bez chýb, merateľný zvuk (mean −24 dBFS, peak −7 dBFS), kontrolné snímky PASS. Skutočné doručenie/prehrávanie cez WhatsApp ešte neoverené na zariadení kolegu. Súkromný výstup Office_Nightmares_Prolog_WhatsApp.mp4 SHA-256 `5bd7412549076bb6e724e07680851309e6941c673650952a6144263e53681692`. Nezverejnené médiá v GitHube; ďalší obrazový checkpoint S06 – Zajatie.


## S06 – Zajatie (01:27–01:54, Monomyth – The Fall)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S06-A | 01:27–01:32 | Oracle a Hex zajaté; Elixir sa snaží pomôcť | Pulz väzení, prach, siahanie k bariére | Akceptovaný na pokračovanie |
| S06-B | 01:32–01:36 | Volt, Aurora, Nexus, Nox zajaté v zasadačke | Samostatné krištáľové odlesky, hodiny 09:55, iskry | Akceptovaný na pokračovanie |
| S06-C | 01:36–01:41 | Elixir: „Pomôžte nám!“ Aegis: „Chyť sa ma!“ | Pohyb k takmer dotýkajúcim sa prstom, bariéra | Akceptovaný na pokračovanie |
| S06-D | 01:41–01:46 | Ember rozbije stoličku o bariéru, Chronos bezmocný | Náraz, ripple, úlomky stoličky | Akceptovaný na pokračovanie |
| S06-E | 01:46–01:50 | HUMAN VARIABLES: 10 / CONTAINED: 7 / UNRESOLVED: 3 | Perspektívne animovaný log, zvýraznené čísla | Akceptovaný na pokračovanie |
| S06-F | 01:50–01:54 | Kryštály miznú do ďalších miestností; trojica ostáva | Presun a rozpad na častice, krátke ticho | Akceptovaný na pokračovanie |


## 2026-12-29 – P3.6: kompletný návrh S06 – Zajatie
- Používateľ požiadal pokračovať scénou 6 po MP4 exporte. S06 (01:27–01:54, Monomyth – The Fall) má šesť nových súkromných polygonálnych obrazových návrhov, čakajú na vizuálne schválenie. Jednotný nepriateľský dizajn: individuálne vysoké priesvitné tmavofialové fazetované kryštálové väzenie, špicatý horný aj dolný koniec, svetlé fialové hrany; zajatci živí, tváre a civilné outfity čitateľné, bez poškodení. Zobrazovanie zajatia po skupinách (2 + 4 + 1 = 7) zabraňuje preplnenému záberu; Chronos, Aegis a Ember zatiaľ bez schopností.
- S06-A 01:27–01:32 Oracle a Hex každá v samostatnom kryštáli, Elixir zvonka siaha k Hex; B 01:32–01:36 Volt, Aurora, Nexus, Nox v štyroch odlišných kryštáloch v pôvodnej zasadačke; C 01:36–01:41 Elixir sa sama ocitne v siedmom kryštáli, „Pomôžte nám!“ Aegis „Chyť sa ma!“, prsty sa takmer dotknú, bariéra medzi nimi; D 01:41–01:46 Ember rozbije operadlo kancelárskej stoličky o Elixirin neporušený kryštál, Chronos a Aegis bezmocne sledujú; E 01:46–01:50 detail monitora rezervovaný pre perspektívne animované hlásenia HUMAN VARIABLES: 10 / CONTAINED: 7 / UNRESOLVED: 3; F 01:50–01:54 pohľad zozadu na trojicu do vnútornej chodby, miznúce kryštály smerujú do rôznych miestností, posledné častice a ticho. Viditeľná len časť zo siedmich kryštálov vo F; počet explicitne potvrdený v E. Zachované všetky schválené repliky a pravidlá.
- 2.5D plán: pulz a jemné vrstvenie priesvitných plôch kryštálov, častice, papier a odrazy, opatrný nájazd k rukám v C, krátky náraz/otras/ripple a oddelené úlomky stoličky v D; E log za behu bez textu zapečeného v ilustrácii; F postupné miznutie kryštálov/častíc do dverí, stíšenie podľa časového masteru V1. S06-B hodiny vizuálne ukazujú iný čas než 09:55 v S03; pri produkcii zjednotiť existujúcou vrstvou ručičiek. B/C/D sú o 1 px užšie (1671×941), pri zložení normalizovať na 1672×941 bez viditeľnej deformácie. D je koncový moment nárazu, nie plná animácia úderu. S06-A a C ukazujú stavy pred/po zajatí Elixir, prepojiť prechodom/rastom kryštálu. 
- Dekódovanie všetkých šiestich PNG PASS, vizuálna kontrola 7 odlišných zajatcov a troch nezajatých PASS. SHA-256 S06-A `b3617b8018bab13fa4a242e81f9d9c5ec8fc04cc503bc99a8a518cb6d500692e` (1672×941), B `1cbd98678080805793be047e474907c73fb66515df157b8b0f67246e3b5d0a66` (1671×941), C `507fc94768360d746cbe251981a892c4bed433e0a650d34ce5253c25b6c36bbe` (1671×941), D `79fb7bcc01f25e3551bb2ec9c5d4295c33bee268a5a7455995a2ffe962bed90e` (1671×941), E `b5c271fcdf804aa90475c72fdb5f7e565b82069432a425d9408daeee195c36eb` (1672×941), F `2c60a5aab49ef8d7437aec9a64ca97db744776e16a54f0bdeb7d704e7b375d72` (1672×941). Nové runtime animácie ešte neimplementované ani netestované. Hra, playtest a menu hudba nezmenené, súkromné obrázky nedávať na public GitHub. Ďalší obrazový checkpoint po schválení S06: S07 Architect (01:54–02:16).


## S07 – Architect (01:54–02:16, The Summoning)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S07-A | 01:54–01:59 | Architect: „Nekonečné chyby. Protichodné rozhodnutia.“ | Skladanie projekcie z levitujúcich faziet, pomalý nájazd | Schválený |
| S07-B | 01:59–02:06 | Architect „Nepredvídateľné správanie. Analyzoval som vás. Vy ste chyba!“ | Pulz masky a znaku, typografia | Schválený |
| S07-C | 02:06–02:08,6 | Pauza 0,91 s. Chronos: „Čo si zač?“ | Reverzný pohľad, drobná reakcia trojice | Schválený |
| S07-D | 02:08,6–02:12 | „Oprava. Proces bude dokončený.“ | Ruka zbiera fialovú energiu, častice | Schválený |
| S07-E | 02:12–02:16 | Ničivá vlna k trojici, Aegis bez štítu | Expanzia vlny, otras a let papiera | Schválený |


## 2026-12-29 – P3.7: S06 akceptovaná na pokračovanie / kompletný návrh S07 – Architect
- Používateľ po predložení S06 požiadal priamo pokračovať; S06-A–F akceptované na pokračovanie storyboardu (bez samostatného výslovného schválenia animovanej ukážky). S07 (01:54–02:16, The Summoning) obsahuje päť nových súkromných polygonálnych obrazových návrhov čakajúcich na vizuálne schválenie. Architect je pracovná príbehová prezývka posledného bossa The Corporate Nightmare (level 10), nie Query Architect (level 5). S07 ukazuje len jeho projekciu, nie finálny bojový model. Nový pôvodný výtvarný návrh: obrovská nehmotná humanoidná silueta z odtrhnutých čierno-ametystových faziet, ostré ramená a klopy deformovaného korporátneho obleku, päťuholníková bezústna maska s úzkymi fialovými očami a zvislou svetelnou trhlinou, na hrudi rozlomený diamant s dvojicou pravosmerných chevronov z monitorového znaku S05. Dolná časť sa rozpadá na levitujúce polygóny. Všetky zábery vnútri kancelárskeho komplexu; trojica ešte civilná bez schopností.
- S07-A 01:54–01:59 projekcia sa skladá z častíc pred skrčenou trojicou: „Nekonečné chyby. Protichodné rozhodnutia.“ B 01:59–02:04 detail masky a hrude: „Nepredvídateľné správanie. Analyzoval som vás.“ C 02:04–02:08 reverzný záber na Chronosa a kolegyne, Architect: „Vy ste chyba.“ Chronos: „Čo si zač?“ D 02:08–02:12 Architect: „Oprava. Proces bude dokončený.“, dvíha ruku, zhromažďuje energiu; E 02:12–02:16 široká bočná kompozícia ničivej fialovej vlny smerujúcej k trojici, Aegis vpredu dvíha ruku, vlna ju ešte nezasiahne, bez modrého štítu. S08 nadviaže presne na túto geometriu a smer vlny (zľava doprava).
- 2.5D plán: skladanie a drobná levitácia faziet, záblesky symbolu a masky, chladné fialové typografické repliky pri Architectovi s jemným fragmentovaním, kontrastná civilná replika Chronosa, perspektívne zhromažďovanie energie, rozšírenie tlakovej vlny a pohyb papiera. V S07-A sú ešte viditeľné slabé siluety odchádzajúcich kryštálov v pozadí; použiť ako posledné miznúce dozvuky S06 pri nástupe A, nie ako nové zajatie; od B už žiadni väzni. S07-A/C trojica pri projekcii kľakne alebo sa prikrčí. B má šírku o 1 px menšiu, normalizovať v produkcii. Exact hudobné/textové cue, VFX a runtime ešte otvorené.
- PNG decode všetkých piatich PASS, vizuálna kontrola kontinuity originálneho Architecta a civilných protagonistov PASS. SHA-256 S07-A `f4e218793fcae1851fd094510701a5caaad3fcc2bb81eefeed2bcca4f88c519b` (1672×941), B `ae938444d7d1af2e22008bdc482af378f2d1f280060465cfbdf40274937d8951` (1671×941), C `f544d1fbbb0669b83df19ff9e222248784f44b73a5c705ea5a11668f17954111` (1672×941), D `bf1d0628b040c7f3c6a31ba08fef645031e891131e2a2c03cb3845ab7cdffdbb` (1672×941), E `004c50583c3bb143e08d182482ec38bd52ca21c46f9f03c2444fe0a2402f111d` (1672×941). Bez zmeny enginu, playtestu, hudby menu či balansu, žiadne súkromné médiá v public GitHube. Ďalší obrazový checkpoint po S07: S08 – Aegis (02:16–02:30).



## S08 – Aegis (02:16–02:30, Uprising)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S08-A | 02:16–02:20 | Aegis: „Za mňa!“ | Rast modrého štítu z jej dlane, približujúca sa fialová vlna | Schválený R2 |
| S08-B | 02:20–02:26 | Aegis zachytí vlnu, trojica v bezpečí | Náraz, otrasy, modro-fialové presmerované iskry a ripple | Schválený R2 |
| S08-C | 02:26–02:30 | Aegis prekvapená vlastnou schopnosťou | Pulzy od dlaní, doznievajúce častice a zvyškový štít | Schválený R2 |

## 2026-12-29 – P3.8 / P4: schválená S07, návrh S08 a animovaný spell test
- Používateľ výslovne schválil S07-A–E a požiadal o výraznejšie pohyblivé vizualizácie kúziel v S07 aj Aegis v S08. Tri nové zábery S08-A–C čakajú na schválenie: 02:16–02:20 Aegis „Za mňa!“ – prvá modrá energia a rast fazetovaného štítu; 02:20–02:26 modrý štít zachytí fialovú vlnu, fragmenty odklonené okolo bariéry; 02:26–02:30 detail Aegis a prekvapenie trojice, doznievajúce modré častice. Všetko v interiéri kancelárie, civilné oblečenie, schválená typografia, nezmenený počet zajatých. S08-A `bef0aba21a484f420fcc9cd2fb7738b0d58382d10348f098f4bf69b3d10ebce7`, B `59431278851e55fda457df1374a2d84b68e4c17660781d3e5c3745f4c4b682eb`, C `e45206df38ebb7e880482c3e46b452e5444c15434a8896fe255d460fc4aa75aa`.
- Samostatný 36 s offline HTML test 01:54–02:30 s pôvodným používateľom dodaným soundtrackom V1 (výrez 114–150 s), 8 obrazových záberov a 2 čisté pomocné vrstvy S07-A/E. Procedurálne Canvas efekty: nálet a skladanie faziet z obrázkov, pulz masky, kruhy a častice nabíjania dlane, pohyb a expanzia fialovej vlny, rast modrej konvexnej triangulovanej mriežky, náraz a odklon častíc, svetelné ripples a doznievanie. Kinetické repliky v schválenom fonte, čitateľne štiepené vybrané glyfy, malé Fullscreen/Preskočiť, čas, pause/seek/replay/mute. Obrázky postáv stále kľúčové statické pózy, nie plný rig, štít v záberoch B/C je súčasťou ilustrácie so živými efektmi. Exact zvukový cue retest používateľom otvorený.
- Test: 10 WebP dekódovaných, 20 reprezentatívnych snímok natívne Canvas/Skia PASS, JS syntax PASS, simulované DOM/audio play, 8 seek, pause, mute, fullscreen dispatch, skip, replay a ended PASS. HTML 4 514 232 B SHA-256 `4cf7ae3ee3c84518ad713fe8a16b9de57cac3a65efa8be36a6ee884b17b75a9e`, súkromná Library `Office_Nightmares_Prolog_Sceny_7-8_Spell_Test.html`. MP4 export 1280×720 24 fps H.264 / AAC stereo 44,1 kHz, obe stopy 36,000 s, 8 440 191 B, plné dekódovanie PASS, mean −22,6 dBFS/max −5,2 dBFS, SHA-256 `73f9361735a52b6f154357765581c89ac0755b43f4b5f09dc588f2763b569ba5`, súkromná Library `Office_Nightmares_Prolog_Sceny_7-8_Spell_Test.mp4`. Reálny browser, Android a WhatsApp recipient neoverené; používateľský retest otvorený. Integrácia do celého prológu, S06 animácia a produkčný engine otvorené. Hra, playtest a menu hudba nezmenené. Ďalší obrazový checkpoint po S08: S09 Ember.


## 2026-12-29 – P4: revízia spell testu S07–S08 R2
- Používateľ R1 VFX neschválil: pridávané animácie pôsobili prvoplánovo, Architectov kryštál lacno a Aegisin spell vychádzal nesprávne z predlaktia. R2: samostatný porovnávací 36 s HTML/MP4 test, čas 01:54–02:30, pôvodný soundtrack V1 aj dialógy bez zmeny. R1 zachovaný a stále dostupný. Nový návrh ešte čaká na používateľské schválenie.
- S07-D: nový detailný kľúčový obraz temnej gravitačnej trhliny s rozlámanou obsidiánovou schránkou, svetlo prenikajúce medzi fazetami, samostatné rotujúce 3D-projektované úlomky, do jadra sa zrýchľujúce častice, osvetlenie dlane, lokálne animovaná rotácia textúry víru. Zhodná čistá vrstva pre plynulý vznik bez dvojitých prstov. S07-A skladanie projekcie z pohybujúcich sa priestorových faziet, S07-E postupný pohyb čela vlny, vrstvené fazetované plochy, trajektórie častíc a odlesky.
- S08-A: očistené všetky predkreslené magické slučky z predlaktia a zápästia; jasný zdroj iba na otvorenej dlani (x približne 733, y 387 pri 1672×941), vykresľovanie živých lúčov pred dlaňou, priesvitná členitá sklenená bariéra postupne odhaľovaná od dlane, lomené modré svetlo; S08-B žiadna duplicitná drôtená mriežka cez pôvodný detailný štít, pohyb svetelných vĺn pozdĺž skutočnej krivky, tangenciálne odletujúce fragmenty, krátky náraz; S08-C odstránené predkreslené náramky, jemné doznievanie od dlaní. Vrstvenie kľúčových ilustrácií a procedural Canvas VFX, nie rigged animácia tela. Nové súkromné assety: čistá S07-D `badd02d95dc673fad641cf395b660e132bf5f945d3b9cd23e9c8274fbc168057`, nabitá S07-D `52e39d58ff9c9d90be31f5d9a81fb0b0e5e8c9fe23c3ad5174279f7e024f8151`, S08-A čistá `3aff92ddd14cd7c33d48d51e419e1f701826631b78f8ecd82b7c56c1babc3bd3`, plný vznik štítu S08-A `4f831b904620f900b3b1fc5dcf88967e303c28bad62a6fdf2c13a01f66240b21`, čisté zápästia S08-C `ce3f441bffc37d1a07a621303f27373b8e88a1016d8173b07fa880dd8312bd90`. R2 zdroj oddelený od R1. Žiadne súkromné obrázky ani audio v public repozitári.
- Testy: 12 WebP, 23 kontrolných záberov natívny Canvas/Skia PASS, JS syntax/DOM simulácia vrátane play, 8 seek, pause, mute, fullscreen dispatch, skip, replay a ended PASS. HTML 5 088 545 B SHA-256 `51afde5be9f98b893c05538bae986f6ea17f90cb15f9388e6003abf2431b85b6`. MP4 7 750 601 B SHA-256 `9b5f071a587c17abd431e3ac578093fccf0048e35a1d47a3b7440eb71c0b2651`, 1280×720 H.264 / 24 fps / AAC stereo 44,1 kHz, obe stopy 36,000 s, celé dekódovanie PASS, mean −22,6 dBFS/max −5,2 dBFS. Špecificky vizuálne kontrolovaná poloha zdroja v dlani, prechod z čistého ruky na nabitú, svetelná vrstva a collision. Reálne zariadenie, browser/Android výkon, používateľský vizuálny retest a integrácia otvorené. Hra/menu hudba/playtest nezmenené. Ďalší checkpoint S09 Ember až po schválení R2.

## S09 – Chronos (02:30–02:44)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S09-A | 02:30–02:34 | „Vidím jeho pravidlá...“ | Červené matematické znaky v odlesku okuliarov | Schválený |
| S09-B | 02:34–02:40 | „A dokážem ich zmeniť.“ | Z dlane prúdia matematické symboly, priestorové fazety | Schválený |
| S09-C | 02:40–02:44 | Narušenie fialovej bariéry | Trhlina a odletujúce fragmenty | Schválený |

## S10 – Ember (02:44–02:58)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S10-A | 02:44–02:48 | „Vráť ich.“ | Prvé teplo/iskry nad dlaňou | Schválený |
| S10-B | 02:48–02:53 | „VRÁŤ ICH!“ | Nabitie v dlani, oranžovo-zlatý fazetovaný plameň | Schválený |
| S10-C | 02:53–02:58 | Architect: „Neočakávaná odchýlka. Bude odstránená.“ | Rozpad projekcie, odletujúce úlomky, vyhasnutie | Schválený |

## 2026-12-29 – P3.9/P3.10/P4: R2 schválené, Chronos a Ember
- Používateľ výslovne schválil revíziu S07–S08 R2 a žiada pokračovanie s rovnakým vizuálnym štandardom pre Ember. Schválený scenár PROLOGUE_2.0.md určuje S09 Chronos (02:30–02:44), S10 Ember (02:44–02:58); staršia poznámka „S09 Ember“ bola nesprávnym označením, nie zmenou príbehu. Oba pripravené ako jeden súkromný 28 s test, pôvodný používateľom dodaný soundtrack V1 výrez 150–178 s. R2 záloha zachovaná, bez zmeny enginu/menu/playtestu.
- S09-A detail Chronosových okuliarov, pohyb červených odrazov matematických znakov („Vidím jeho pravidlá...“); S09-B zhodná čistá vrstva a detailný nabitý obraz, matematické priestorové plochy, čísla a symboly vychádzajú zo stredu dlane [580,441], nie z predlaktia („A dokážem ich zmeniť.“); S09-C červená energia narúša nepriateľskú fialovú bariéru, modrý Aegisin štít ostáva funkčný.
- S10-A Ember detail, prvé teplé iskry stúpajú z dlane („Vráť ich.“); S10-B zhodný čistý a plný obraz, zrážka so siluetou Architecta, pomaly nabitá dlaň [1108,515] následne vypustí rozsiahlu fazetovanú oranžovo-zlatú vlnu („VRÁŤ ICH!“); postupné odhaľovanie detailnej textúry, vrstvené dynamické plamene, žiara, iskry, odlesky podlahy a krátky otras. S10-C rozklad projekcie na geometrické fragmenty, postupné zmiznutie do záberu s prázdnou kanceláriou, slabé doznievanie („Neočakávaná odchýlka. Bude odstránená.“). Hlavný boss nie je porazený, iba jeho projekcia. Trojica zostáva v civilnom oblečení, interiér kancelárie, 7 zajatých. Typografia Obsidian Facets s kontrolovaným rozpadom písmen. 
- 6 kľúčových obrazov + 3 pomocné čisté/koncové vrstvy, WebP; Canvas VFX v `prologue-prototypes/spell-test-s09-s10.js`, animácia vrstiev a kamery, nie plný rig postáv. SHA-256 assetov v `prologue-prototypes/spell-test-s09-s10-manifest.json`. S09/10 vizuálne návrhy čakajú na používateľské schválenie.
- Testy: 9 WebP dekódovaných, 21 reprezentatívnych snímok natívny Skia Canvas PASS s vizuálnou kontrolou, JS syntax/DOM simulácia (play, 8 seek, pause, mute, fullscreen dispatch, skip, replay a ended) PASS. HTML 4 096 742 B, SHA-256 `b9e4ffb4272d74f4dabdf54a3e2748c7fbe1206b8472f4df90cabf8f9b4f5ffa`. MP4 6 621 427 B, SHA-256 `be24f7f4a198460db76936b1e54a77256c32fd5b58f91d50389e3534a12fcf10`, 1280×720 H.264 / 24 fps / AAC stereo 44,1 kHz, obe stopy 28 s, plné dekódovanie PASS, mean −18,6 dBFS/max −5,3 dBFS. HTML/MP4 v súkromnom výstupe; reálny browser, Android, presný cue a integrácia celej časovej osi stále otvorené. Žiadne súkromné obrázky/audio v public GitHube. Ďalší obrazový checkpoint S11 Nádej (02:58–03:17) po schválení S09/S10.


## S11 – Nádej (02:58–03:17, Echoes)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S11-A | 02:58–03:02.6 | Ember: „Ešte pred chvíľou sme tu boli všetci...“ | Pomalý nájazd, ticho a prach | Akceptovaný na pokračovanie |
| S11-B | 03:02.6–03:06.2 | Aegis: „Nemohli sme ich zachrániť.“ | Jemná kamera, tlmené okolie | Akceptovaný na pokračovanie |
| S11-C | 03:06.2–03:11.4 | Chronos: „Počkajte. Stále ich cítim.“ | Sedem svetiel sa postupne zapáli v úlomku | Akceptovaný na pokračovanie |
| S11-D | 03:11.4–03:17 | Ember: „Sú nažive?“ Chronos: „Všetci siedmi.“ | Všetkých sedem jemne pulzuje; reakcia trojice | Akceptovaný na pokračovanie |

## 2026-12-29 – P3.11/P4: S09/S10 schválené, S11 Nádej
- Používateľ výslovne schválil 28-sekundový spell test S09 Chronos/S10 Ember a požiadal pokračovať. Pôvodný schválený test ostáva nezmenený. Nasledujúci samostatný návrh S11 (02:58–03:17, Echoes) zachováva schválený scenár, civilné modely a rozpoznateľný kancelársky interiér; po akcii pokojnejší filmový strih. Štyri nové kľúčové obrazy, súkromné. A: Ember pred opustenými stolmi „Ešte pred chvíľou sme tu boli všetci...“; B: Aegis „Nemohli sme ich zachrániť.“, Chronos v pozadí zaregistruje úlomok; C: zblízka Chronos nad levitujúcim fialovým úlomkom „Počkajte. Stále ich cítim.“; D: detail trojice, Ember „Sú nažive?“ Chronos „Všetci siedmi.“ V C/D tmavé priesvitné vnútro úlomku bez zapečených svetiel, presne sedem samostatne pulzujúcich svetelných bodov renderovaných za behu. V D viditeľná okrajová modrá zvyšková ochrana Aegis; nejde o nové kúzlo. Nedošlo k oslobodeniu, neukazuje sa voľba konkrétneho hrdinu. Nezmenený príbeh.
- Súkromný 19 s HTML + MP4 test s výrezom pôvodného soundtracku V1 178–197 s, žiadna zmena mixu (koncový fade len pre MP4 ukážku), kinetická typografia Office Obsidian Facets (pokojné nefragmentované repliky), mierny 2.5D nájazd kamery, prach a postupné rozsvietenie siedmich svetiel s jemnou žiarou. Postavy zostávajú v kľúčových ilustráciách, nie rigged animácia tela. VFX zdroj `prologue-prototypes/scene-s11-hope.js`; SHA-256 assetov a časová os v `prologue-prototypes/scene-s11-hope-manifest.json`. Časovanie jednotlivých záberov je pracovné, používateľský cue retest otvorený.
- Testy: 4 WebP dekódované, 17 reprezentatívnych snímok natívny Skia Canvas PASS s vizuálnou kontrolou všetkých štyroch obrazov, repliky neprekrývajú tváre, sedem svetiel jasne odlíšených v konečnom detaile; JS syntax/DOM simulácia (play, 8 seek, pause, mute, fullscreen dispatch, skip, replay a ended) PASS. HTML 1 681 420 B, SHA-256 `465e4795d52f20bb1f30ff4dcdc08469f5716a97d94cc1b4075450abd8670f51`; MP4 2 797 603 B SHA-256 `3db4a7bb2381c8d46f27458c176322cab76d383d4a408a360e9a2c9904939610`, 1280×720 H.264 / 24 fps / AAC stereo 44,1 kHz, obe stopy 19 s, celé dekódovanie PASS, mean −27,4 dBFS/max −7,5 dBFS. Reálny browser/Android, integrácia, používateľské schválenie S11 otvorené. Žiadne súkromné obrázky/audio v public GitHube, bez zmeny enginu, playtestu, hudby menu či paralelných bojových zmien. Ďalší checkpoint S12 Kancelársky komplex (03:17–03:35) až po schválení S11.


## S12 – Kancelársky komplex (03:17–03:35, Balefire)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S12-A | 03:17–03:19.7 | Ovládnutý open office, dve vzdialené siluety | Pomalý prelet, pukliny a svetlá | Návrh |
| S12-B | 03:19.7–03:22.4 | Rozvetvená sklenená chodba, zamknuté dvere | Fialové bariéry a pulz prasklín | Návrh |
| S12-C | 03:22.4–03:25.1 | Serverovňa, väzenie za uzavretým prechodom | Pohyb svetla, LED indikátory | Návrh |
| S12-D | 03:25.1–03:29.4 | Architect sa v zasadačke znovu skladá: „Tento priestor už nepatrí vám.“ | Vznik zo zhodnej prázdnej vrstvy, zbiehavé fazety | Návrh |
| S12-E | 03:29.4–03:35 | „Každá miestnosť. Každý proces. Každé pravidlo. Všetko bude prepísané.“ | Pulz masky a znaku, dynamický text | Návrh |

## 2026-12-29 – P3.12/P4: S11 akceptovaná na pokračovanie, S12 Kancelársky komplex
- Používateľ po predložení S11 priamo požiadal pokračovať (S11 akceptovaná na pokračovanie storyboardu; bez ďalšieho výslovného schválenia animácie). S12 (03:17–03:35, Balefire) samostatný návrh 18 s, päť nových kľúčových obrazov a jedna zhodná čistá vrstva zasadačky pred projekciou. A: open office s dvoma vzdialenými siluetami v samostatných fialových kryštáloch, B: rozvetvená vnútorná chodba so zapečatenou bránou a vzdialenou siluetou, C: serverovňa s iba jednou anonymnou vzdialenou siluetou za bariérou, D: prázdna veľká zasadačka a postupné zloženie toho istého Architecta, E: detail masky a hrudného symbolu. Zobrazené iba časti väzníc, nejde o nové zajatia, žiadna identifikácia siedmich väzňov ani zmena poradia záchrany. Všetko striktne v interiéri kancelárskeho komplexu; Architektova projekcia je znovu zložená, nie boss fight.
- S12-A–C: kamera smerom dovnútra miestností, svetlá sledujú geometrické praskliny, jemná levitácia fragmentov, fialové väzenia, v C drobné bliknutia modrých stavových LED. D: presná čistá obrazová vrstva bez projekcie a jej odrazov, lokalizované postupné odhalenie nabitého kľúčového obrazu, nezávislé 3D-projektované úlomky a svetelné prúdy smerujúce k telu, odlesk na konferenčnom stole. E: dynamické pulzy fialového svetla na maske a symbole; kinetická typografia Office Obsidian Facets s jemnými čitateľnými fragmentmi pri „VÁM.“ a „PREPÍSANÉ.“. Zachované všetky tri repliky schváleného scenára. VFX zdroj `prologue-prototypes/scene-s12-office-complex.js`; SHA-256 assetov a časová os v `prologue-prototypes/scene-s12-office-complex-manifest.json`. Časovanie jednotlivých záberov je pracovné, používateľský cue retest otvorený.
- Testy: 6 WebP dekódovaných, 19 reprezentatívnych snímok natívny Skia Canvas PASS s vizuálnou kontrolou všetkých piatich obrazov a vznikajúcej projekcie, JS syntax/DOM simulácia (play, 8 seek, pause, mute, fullscreen dispatch, skip, replay a ended) PASS. HTML 2 125 342 B SHA-256 `d767e1fc6b47423c78c4232e805f3a80d9845e36603a822253250bc674720f13`; MP4 3 078 488 B SHA-256 `5e56164782082e9fcab146998c3a83afbdd3ec59c8534ad68629727bd7539fbe`, 1280×720 H.264 / 24 fps / AAC stereo 44,1 kHz, obe stopy 18 s, celé dekódovanie PASS, mean −22,8 dBFS/max −2,1 dBFS. Pôvodný používateľom dodaný soundtrack V1 výrez 197–215 s; koncový fade len pre MP4 ukážku. Reálny browser/Android, integrácia, používateľské schválenie S12 otvorené. Žiadne súkromné obrázky/audio v public GitHube, bez zmeny enginu, playtestu, hudby menu či paralelných bojových zmien. Ďalší checkpoint S13 Prísaha (03:35–03:52) a následne titul S14.



## S13 – Prísaha (03:35–03:52)
| Záber | Čas | Akcia / dialóg | Animácia | Stav |
|---|---|---|---|---|
| S13-A | 03:35–03:39 | Aegis: Nikoho tu nenecháme. | Modrá svetelná fazeta pri dlani | Kompletné review |
| S13-B | 03:39–03:44 | Ember: Ani keby sme museli prejsť peklom. | Plameň pri dlani aj na slove PEKLOM | Kompletné review |
| S13-C | 03:44–03:48.2 | Chronos: Tak ich privedieme domov. | Červená matematická energia okolo fragmentu | Kompletné review |
| S13-D | 03:48.2–03:52 | Trojica spoločne, pripravená na boj | Kamera dozadu, tri odlišné živé efekty | Kompletné review |

## S14 – Titul (03:52–04:00)
| S14-A | 03:52–04:00 | OFFICE NIGHTMARES / NIKTO NEZOSTANE ZABUDNUTÝ. | Fázy titulného textu, častice, záverečné stmavenie | Kompletné review |

## 2026-12-29 – P3.6 / P3.13–14 / P4: prvý kompletný filmový prológ 04:00
- Používateľ výslovne schválil S12 a požiadal dokončiť prológ a dodať kompletné video. S06 (01:27–01:54): šesť už akceptovaných ilustrácií, 2+4+1 zajatých = 7; pulz kristálových faziet, korekcia hodín 09:55, presné repliky Elixir/Aegis, náraz stoličky, monitor `HUMAN VARIABLES: 10 / CONTAINED: 7 / UNRESOLVED: 3`, chodba s kryštálmi. Kamera a lokálne VFX, nie plne rigované 3D postavy.
- S13 (03:35–03:52): 4 nové polygonálne ilustrácie v tom istom interiéri: Aegis „Nikoho tu nenecháme.“ (215–219 s), Ember „Ani keby sme museli prejsť každou miestnosťou.“ (219–224 s), Chronos „Tak ich privedieme domov.“ (224–228.2 s), spoločný odhodlaný záber + tri farby magie (228.2–232 s). S14 (03:52–04:00): samostatná tmavá symetrická kancelárska chodba, postupný titul OFFICE NIGHTMARES / NIKTO NEZOSTANE ZABUDNUTÝ. Záverečný vizuálny fade. Schválený fazetovaný font a kinetické repliky mimo bublín, presné palm anchors.
- Jediné MP4 (prvých 87 s z predtým schváleného zostrihu, S06 nová animácia, S07–12 pôvodné akceptované Canvas rendery bez testovacích čiernych fadeov, S13–14 nové). Súvislý originálny používateľský soundtrack V1 0–240 s bez strihov na hraniciach klipov. 1280×720, 24 FPS, H.264 main + AAC stereo 44.1 kHz 192 kb/s, 5760 obrazových snímok, obe stopy 240.000 s, 43 009 711 B, SHA-256 `15b940d825a357d58a0f76a4e551e42e606b1d046fa5e99562fa9434ef5e3fe9`. Kompletné FFmpeg dekódovanie bez chyby, mean −22.1 dBFS/max −0.9 dBFS, 32 vizuálne kontrolovaných snímok vrátane hraníc a finále, JS syntax PASS. Finálny titul a Chronosov nový záber skontrolované zo samotného MP4 po oprave.
- Stav: **prvé kompletné review video**, používateľské schválenie S13–14 / celej časovej osi a presný cue retest otvorené. Nie je integrované do produkčnej hry, nebol vykonaný fyzický Android/WhatsApp/browser test. Bez zmeny enginu, playtestu, hudby menu či paralelnej práce I4. Príbehovka #2 (voľba prvého väzňa až po Nová hra) zostáva ďalší samostatný blok.
- Zdrojové renderery a manifest `prologue-prototypes/scene-s06-containment.js`, `scene-s13-14-oath-title.js`, `full-prologue-render.cjs`, `full-prologue-manifest.json`; obrazové a audio súbory ostávajú súkromné. Kompletný MP4 uložený v Library; súkromný zdrojový ZIP je pripravený (55 súborov, ZIP CRC PASS). GitHub obsahuje iba kód a kontrolné súčty.

## 2026-12-29 – P4, druhý kompletný strih prológu
- Po revízii celej V1 sa časový skok porady predĺžil na 2,63 s. Repliky nad stolom majú nové rozloženie a časovanie. Chronos vytiahne kábel samostatnou vrstvou ruky a zástrčky s pohyblivým káblom a čistým pozadím. S06 má všetky riadky vnútri rámu monitora, výraznejšiu kameru a pohyb úlomkov.
- S08 od 02:24 otázka Aegis. Nový záber 02:26–02:31,5 vysvetľuje pôvod schopností. Črep prepája trojicu modrým, červeným a oranžovým prúdom. Chronosova príprava výboja od 02:34 a ďalšie hudobné body ostávajú na pôvodných miestach. Plynulé písmená s individuálnou rotáciou, mierkou a fazetami. Architektove repliky sa prekrývajú v samostatných riadkoch. Ember hovorí „Ani keby sme museli prejsť peklom.“ Slovo PEKLOM horí od 03:41,48.
- Kontrola V1 aj V2 po jednej snímke za sekundu, detaily kľúčových záberov a úplný decode V2 PASS. 5760 snímok, 1280×720, 24 fps, H.264, stereo AAC, obe stopy 240 s, −22,1 dBFS priemer a −0,9 dBFS maximum. Pôvodný súvislý soundtrack. 63 895 982 B, SHA-256 28517701897a2bd2d72c44fe28fc2a9476f684a68181d6d8b8e4af787668f25a. Súkromný zdrojový ZIP 62 položiek, CRC PASS. Kód v prologue-prototypes/r2, súkromné médiá mimo GitHubu. V2 čaká na hodnotenie. Bez nasadenia alebo fyzického testu Android/WhatsApp.

Aegis „Ako som to dokázala?“ Chronos „Pri útoku sa jeho kód vpísal do nás. Teraz aj my dokážeme meniť realitu.“ Z črepu vedú tri farebné prúdy k hrdinom.

## 2026-12-29 – P4, tretí kompletný strih
- Architekt „Vy ste chyba!“ zostáva v detaile do 02:06. Zväčšené fazetové písmo s prasklinou a úlomkami. Po 0,91 s reakcie bez textu odpovedá Chronos „Čo si zač?“
- Vysvetlenie schopností trvá 8 s (02:25,5–02:33,5). Upravili sa trvanie nárazu do štítu a príprava kúzla. Chronosova replika sa vyhýba svietidlu. Úder o 02:40 a hudba zostávajú na mieste. Oheň sleduje vrchný obrys každého písmena PEKLOM podľa masky fontu, bez plameňa nad bodkou.
- MP4 63 688 764 B, 240 s, 5760 snímok, 720p24. Celé dekódovanie PASS, 10 kontrolných záberov z MP4, rovnaký SHA-256 AAC stopy ako V2. Video SHA-256 23859fc0a1c967f9b7c42272fce735a3ba0ccf133ed51c7a5f93a391b7521891. Súkromný ZIP 62 položiek, CRC PASS. Kód prologue-prototypes/r3. V3 čaká na hodnotenie, bez nasadenia a fyzického testu Android.
