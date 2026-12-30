# Office Nightmares v18.0 · Výkon bojiska a prvá záchrana

## Skúška v telefóne

Na pôvodnej súkromnej adrese otvoriť v Chrome `/hra-18.html` na šírku. Verziu vidno pri tlačidle Súboj a vpravo hore na bojisku. Prvé načítanie potrebuje pripojenie. Hra používa rovnakú uloženú kampaň. Novú hru začína hráč.

- `/boj-18.html?test=ember` predvolí Kolaps serverovne. Ťuknutie na bossa spustí útok. Pri prvom zásahu klesne zdravie Hydry z 80 na 68 a ostanú dve dávky horenia po 4. Opakovať cez Znova, potom ihneď po snímke obrazovky. Osobitne skúsiť pauzu a návrat z inej aplikácie.
- `/boj-18.html?test=fps` alebo Test FPS v menu prehrá oba boje vrátane premeny a oboch pádov. Tieto dve skúšky nepíšu do kampane. Pri meraní natočiť telefón na šírku a nechať hru navrchu. Údaj krokov/s znamená, že prehliadač aspoň raz potreboval náhradný časovač alebo sa prehrávajú obrázky. Skutočnú frekvenciu prezentácie displeja z neho nevieme určiť.
- Prebliknutie skúšať pri státí, pri prechode z hráča na bossa a pri ďalšom ťahu. Plánované zatemnenie pri kúzlach, pohyb ručičiek a osvetlenie zasadačky zostávajú. V prológu postupne vybrať všetkých sedem portrétov a vrátiť sa k prvému. Svetlý obrys má sledovať kryštál a menovku.

## Čo sa zmenilo

1. **OPT.1** Porovnanie rovnakých akcií na dvoch revíziách. [Merací skript](../v2/live/check-motion.mjs) oddeľuje hlavnú vrstvu, pomocné plochy, rozhranie a kópiu obrazu. Časy s čítaním pixelov závisia od stroja. Na reprodukciu použiť Node s rovnakou verziou knižnice Canvas.
2. **OPT.2** Prehliadač má pri bežnom kreslení voľbu akcelerácie Canvas 2D. Na viditeľnej ploche sa nevyžaduje časté čítanie pixelov. Prvý obraz sa kontroluje na malej skúšobnej ploche. Odpadol presun hotového obrazu z druhého plátna pri každej snímke. Po chybe ostávajú postupne režimy s vyrovnávacou pamäťou, prenosom, priamym plátnom a obrázkami. Prvý možno vynútiť parametrom `buffer`. WebGL sa v tomto vydaní nepoužíva.
3. **OPT.3** Menu vo voľnej chvíli a prológ zdieľajú načítanie s prvým bojom. Zlyhanie predprípravy dovolí ďalší pokus. Úvodná ruka, dostupné ulti a grafické podklady využijú malú pracovnú plochu pred zapnutím vstupu. Výrezy postáv, prstence a svetlá vznikajú pri zostavení. Pri úspešnom načítaní výrezov prehliadač nedekóduje tri pôvodné veľké obrázky. Zlyhanie voliteľných podkladov zachová pôvodné kreslenie. Dlhá hudba sa prehráva priebežne. Pri odomknutí zvuku sa už nespúšťa hromadné dekódovanie nepoužívaných zvukov staršieho režimu.
4. **OPT.4** Podklad, pohyb a ostré rozhranie majú oddelené plochy. Za pokoja je cieľ 30 snímok za sekundu, počas akcie najviac 60. Drobné svetlá sa vzorkujú 20-krát za sekundu. Ukotvenie na ruku vždy vychádza z aktuálnej pózy. Obe strany zachovávajú [dvojnásobnú dĺžku a rýchly kontakt v17](PWA_V17.md).
5. **OPT.5** Po skrytí, otočení a návrate sa hodiny zosúladia. Dlhý výpadok ostáva v meraní, ale nevytvára sériu dobiehajúcich krokov. Pri oneskorení obnovy nastupuje časovač s cieľom 30 krokov/s. Stav súboja sa naďalej vyhodnocuje raz.
6. **OPT.6** Pri dlhšej záťaži sa obmedzia iskry, frekvencia sekundárnych svetiel a cieľ akcie na 30. Po súvislom zotavení sa hra vracia k vyššiemu detailu. Rozmery plátien, písmo, karty a postavy sa pri prepínaní nemenia.

## Kontinuita obrazu

Hydra predtým pri odovzdaní ťahu menila upravenú ilustráciu podlahy za inú verziu kancelárie. [Jednotný podklad](../v2/live/floor.mjs) teraz používa aj zásah, odpoveď bossa, zmena fázy, pád a návrat k výberu karty. Odrazy pod hrdinami sa viažu na ich postavenie. Pri páde sa mení len príslušný kruh. Menovky a spodný pás patria do vlastnej ostrej vrstvy.

[Úprava výberu](../v2/live/story-choice.mjs) vypína dotykové zvýraznenie obdĺžnikovej plochy, odstraňuje prepínanie filtrov na tlačidle, pripraví oba štýly menoviek a mení iba dotknuté voľby. Klávesnica má vlastný obrys kryštálu. Pôvodný film a zvukové dáta zostávajú v súkromnom vydaní. Nová adresa vloženého výberu bráni použitiu starej stránky z pamäte. Samostatne schválený príbehový návrh 02 R4 sa touto úpravou nenasadzuje.

## Porovnanie

Pri rovnakej fáze pred štartom útoku Hydry sa vo v17 zmenilo 27 580 zo 41 548 bodov kontrolovaného pásu podlahy mimo postáv. Hranica je rozdiel viac než šesť úrovní aspoň jedného farebného kanála. Vo v18 sa zmenilo 0 bodov. Keeper mal v oboch verziách 0. Kontrola celého cyklu v pokoji vrátane zmeny detailu prešla 366 porovnaní v každej aréne bez prekročenia prahu.

Medián počtu kresliacich operácií na hlavnej pohyblivej vrstve pri 1 116 × 628 v 40 vzorkách na prípad. Pomocné vrstvy sa merajú samostatne.

| Situácia | v17 | v18 |
|---|---:|---:|
| Hydra v pokoji | 234 | 73 |
| Odpoveď Hydry | 352 | 171 |
| Keeper v pokoji | 546 | 233 |
| Odpoveď Keepera | 792 | 462 |
| Kolaps serverovne | 757 | 312 |

Zasadačka má navyše na samostatnej vrstve v priemere 120 operácií v pokoji a 180 v riedkych vzorkách odpovede. Žiadny riadok už nepotrebuje dodatočnú kópiu celého pásu. Počet operácií sám osebe neurčuje FPS. V samostatnom teste Ember bez oddelenia vrstiev zostal medián s čítaním pixelov okolo 31 ms pri oboch verziách. Hlavný prínos vidno pri rozdelení scény.


## Kontroly a vydanie

Z priečinka `v2` spustiť `npm test`. Na kópii súkromnej distribúcie spustiť `KEEP_ART=1 node live/build.mjs <distribúcia>`, následne `node live/check-motion.mjs <distribúcia> . --continuity --floor`. Na porovnanie so staršou verziou použiť `node live/check-motion.mjs <staršia-distribúcia> <staršie-v2> --compare` a s novou `node live/check-motion.mjs <distribúcia>`.

- Prešlo 179 zo 179 testov. Simulácia preverila 173 780 prechodov v 46 278 stavoch, kontrola obrázkového režimu 1 358 prípadov a kontrola kúziel 15 054 zoslaní. V 76 klipoch na 82 stranách je 2 951 neprázdnych snímok.
- Kontroly zostáv a odmien prešli 893 snímok, 73 mierených akcií a 213 prechodov. Pri zmene polohy prešlo 170 snímok, 40 zámen označenia a 20 prenosov. Kontrola súbojov zahŕňala 154 snímok, desať odpovedí, jednu premenu a obe porážky. Prechod Keepera prešiel 884 snímok. Kontrola rozhrania preverila 18 úvodných rúk a žiadne zbytočné prekreslenie kariet pri výbuchu.
- V skúšobnom Chrome pri 1 120 × 630 prebehol celý Test FPS. Zaznamenal 29 krokov/s s náhradným časovačom. Z 4 420 krokov trvalo 95 % najviac 35 ms a 47 presiahlo 50 ms. Najdlhší výpadok mal 338 ms. Pri ulti bolo maximum 170 ms a pri premene 197 ms. Tento beh predchádzal poslednému presunu načítavania do menu a úprave tieňa portrétu. Nejde o meranie na fyzickom Androide.
- Pri pauze a pokračovaní uprostred Kolapsu serverovne sa účinok započítal raz. Pri záverečnej kontrole prebehlo prepnutie všetkých siedmich kryštálov a návrat k Elixir bez viditeľného obdĺžnika. Po páde Hydry sa dalo priamo vybrať vylepšenie Absolútnej hodnoty a pokračovať ku Keeperovi so 136 HP.
- Nasadená súkromná revízia `20e04390c09c` používa vydanie `v18.0-b5c4d755650585`. Kontrola zoznamu na hranie bez siete preverila 252 položiek s celkovou veľkosťou 60 700 045 bajtov. Predchádzajúca revízia `12e8a5acb832` ostala zachovaná. Verejná verzia 1.x sa nemenila.
- Na telefóne zostáva odmerať prvé a opakované zoslanie, skutočný výpadok pri systémovej snímke obrazovky a návrat z inej aplikácie. Overiť aj dotyk bez obdĺžnika a aktualizáciu pri prechode z už nainštalovanej verzie.
