# Office Nightmares 2.0 – prototyp novej hrateľnosti

## 2026-12-31 · Schválený plán kvality a vyváženia

[Nový model B1–B10](docs/BALANS_2.0.md) zahŕňa všetkých 10 hrdinov, 40 kariet I–III, 10 bossov, Medzičas, fragmenty a výzvy. [Skúška na 500 rozdaniach](docs/AUDIT_21.md) odôvodňuje možnosť upraviť posledné vylepšenie po prehre. [Náhľady, výučba a hlášky](docs/KVALITA_2.0.md) patria do Q. V21 je kontrolný variant so stupňami I a II. Čísla pre ďalšie stupne sú na overenie. Pôvodné schválenia nižšie dokumentujú vývoj jednotlivých verzií.

## 2026-12-29 – K2.12 · Užitočnosť a rozmanitosť kariet

Schválený Požičaný čas I a II z [K2.11](docs/K2_11_POZICANY_CAS.md) nahrádza v návrhu Náhodnú vzorku. Platí pre každý kladný zostatok energie. Po vyhodnotení celej karty je čistý zisk 1 alebo 2, nasledujúci ťah začína s 3 energiami.

## 2026-12-29 – K2.11 · Požičaný čas I a II

V [skúške K2.11](docs/K2_11_POZICANY_CAS.md) platí hráč 1, získava späť 2 na I alebo 3 na II a nasledujúci ťah začína s 3 energiami. Pôžička vyžaduje aspoň 1 energiu. Výsledok podporuje selektívne hranie oboch úrovní. Skúška nemení pravidlá nasadenej hry.

## 2026-12-29 – K2.9 · Kuchynka a návrat padlých

Kuchynka patrí iba za 3., 6. a 9. bossa. Schválené pravidlá [K2.9](docs/K2_9_KUCHYNKA.md) určujú na každej zastávke jedinú voľbu medzi úplným uzdravením odomknutej družiny a vylepšením jednej karty na II. Inde zostáva počas postupu bežná odmena. Zachovať obnovu polovice chýbajúcich HP z pôvodného maxima.

Padlý hrdina vynechá ďalšieho bossa, ak je dostupná náhrada. Jeho maximum klesne na 75 % pôvodnej hodnoty zaokrúhlenej nahor, kým osobne prežije víťazstvo alebo využije Oddych. Zranenia sa nesčítavajú. Prednosť má rezerva. Pri nedostatku postáv doplnia živí členovia novej zostavy spolu 4 HP z cieľovej obnovy každého nutného navrátilca. Úhradu vykonať raz po potvrdení, iba po prvom víťazstve. Náhľad aj prehra nesmú opakovať prevod.

## 2026-12-29 – K2.8 · Súhra kariet a bossov

[K2.8](docs/K2_8_KOMBINACIE.md) potvrdzuje význam poradia bez pridávania nových kombinácií. Pri Poslednom podpise preberá dodatočný úder posledný hrajúci hrdina. V ukážke so zhodným poškodením bossa dokázala Aegis prevziať zásah a zachrániť Ember. Pri výbere karty musí byť zrejmé, kto preberie úder. Pri Nadčase treba vidieť prechod zo zásahu jedného hrdinu na zásah celej zostavy po minutí poslednej energie.

V boji zostávajú po páde hrdinu v obehu len karty živých. Pri jednom hrdinovi sú to tri karty. Vylepšenie z odmeny sa musí prejaviť na karte aj v náhľade. Rozdiely medzi zostavami preveriť s hráčmi pred ďalším ladením.

## 2026-12-29 – K2.7 · Odmena po víťazstve

[K2.7](docs/K2_7_ODMENY.md) preveruje odmenu po Hydre v samostatnej simulácii. Zostava na ďalší boj určuje ponuku. II vylepší vybranú kartu bez zmeny ceny. NEW vymení jednu kartu toho istého hrdinu a zostane na základnej úrovni. Posledný útok nemožno vymeniť za podporu. Pri strate poslednej karty so štítom v tíme bez Aegis ukázať výstrahu. Jedna odmena nemení veľkosť balíka ani výšku obnovy zdravia.

## 2026-12-29 – K2.6 · Pasívky a ulti

[K2.6](docs/K2_6_ULTI.md) používa pravidlá K1.5 v simulátore. Po naplnení 6/6 si hráč vyberá jednu ulti živého hrdinu za dve energie na celý súboj. Prezeranie aj zrušenie sú bezplatné. Náhľad predpokladá ukončenie ťahu po použití ulti, samotné potvrdenie ťah neukončí. Pasívky sa spúšťajú samy. Plné nabitie s nedostatkom energie sa prenáša do ďalšieho ťahu. Klient ostáva bez zmeny.

## 2026-12-29 – K2.5 · Karty na bojisku

Všetky štyri sady K2.1 až K2.4 sú schválené. [K2.5](docs/K2_5_KARTY_NA_BOJISKU.md) ukazuje štartovnú ruku s piatimi kartami a doberanie do limitu sedem. Počet kariet na ruke mení polohu, veľkosť kariet zostáva stála. Elixir sa v návrhu objaví iba v samostatných situáciách po záchrane. Herné pravidlá a klient ostávajú bez zmeny.

## 2026-12-29 – K2.4 · Elixir

[Elixir K2.4](docs/K2_4_ELIXIR.md) v simulátore zachováva Prenos zostatku 7 → 9, Doplnenie hodnôt 3 → 4 a Katalyzátor 8 → 10 s bonusom 8 pri horení. Automatická obnova navrhuje postup 4 + 4 → 5 + 5. Druhá dávka nepríde po páde príjemcu ani po skončení boja. Zostave bez Aegis ukázať pred výmenou, ak by prišla o Prenos.

## 2026-12-29 – K2.3 · Ember

[Ember K2.3](docs/K2_3_EMBER.md) zachováva Chybnú formulu, navrhuje Prehriatie, Tepelnú poistku a odmenu Iskra s postupom priameho útoku 2 → 3. Základná dávka ohňa Iskry zostáva 4. Prvá dávka v ťahu dostáva +1, bez opakovania pri odpálení. Aegis aj jej Zastupovanie 11 → 13 sú schválené.

## 2026-12-29 – K2.2 · Aegis

Schválený [Chronos K2.1](docs/K2_1_CHRONOS.md) má Maticový súčin 2 × 8 → 2 × 9. [Aegis K2.2](docs/K2_2_AEGIS.md) v simulátore používa Validáciu dát 8 → 10, Kontrolu duplicít 6 → 8 a Záložnú kópiu 5 → 6 pre každého. Odmena Zastupovanie za 1 energiu navrhuje vlastný štít 11 → 13 a prevzatie útoku na jedného. Pri plošnom útoku chráni vlastný štít iba Aegis. Nadčas pri výbere nového cieľa vynechá skutočného príjemcu predchádzajúceho Tlaku termínu, ak má inú možnosť. Zmena je v simulátore K2.2.

## 2026-12-29 – K2.1 · Chronos a obnova zdravia

Po výhre sa raz doplní každému hrdinovi vrátane padlého polovica chýbajúcich HP zaokrúhlená nahor. Príklad pre Aegis je 27 → 38 zo 48 HP. Výmena karty ani opätovné otvorenie odmien nemajú poskytovať ďalšiu obnovu. Nová Elixir nastupuje s 34 HP.

[K2.1](docs/K2_1_CHRONOS.md) ponecháva tri štartovné karty Chronosa a jednu odmenu. Súčet hodnôt preberá okamžité odpálenie horenia z pracovnej Predčasnej uzávierky. Maticový súčin je v návrhu K2 za 3 energie s dvomi zásahmi po 8 a po vylepšení po 9. Pôvodné testy K1 sa nemenia.

## 2026-12-29 – K1.6.1 · päť kariet a Keeper

Po rozhodnutí používateľa je základom **5 kariet na začiatku ťahu**. Zostáva doberanie do siedmich a obmedzenie počtom dostupných kariet živých hrdinov. Návrh štyroch z K1.6 už neplatí. Náročnosť riešiť úpravami bossov. [Tréning K1.6.1](docs/K1_6_1_KEEPER.md) používa ako predvolený schválený variant Keepera so 136 HP a Posledným podpisom. Každý tretí ťah preberie zvýšený zásah hrdina, ktorý ako posledný použil kartu alebo ulti. Náhľad ukáže držiteľa pred potvrdením. Obnova polovice straty zo skúšky je potvrdená v K2.1.

## 2026-12-29 – K1.6 · vyváženie súbojov

[Schválené K1.5](docs/K1_5_ULTI_A_ODMENY.md) zostáva základom. [K1.6](docs/K1_6_VYVAZENIE.md) navrhuje skúšku so 4 kartami na začiatku ťahu, 4 energiami, 9 kartami v balíku a limitom 7 v ruke. Po výhre nad Hydrou sa každému vrátane padlých vráti polovica jeho straty HP zaokrúhlená nahor. Nová Elixir v tréningu začína s 34 HP. Bez odmeny sa hrá iba na porovnanie. Žiadny z nových parametrov zatiaľ nie je potvrdený pre kampaň.

## 2026-12-29 – K1.5 · pasívky, ultimátky a odmeny

Používateľ schválil Nadčas B. Pri zostatku energie Keeper zasiahne jedného za 9 alebo 12, pri 0 energie každého za 5 alebo 8 podľa fázy. Hydra zostáva jednoduchá.

[K1.5 · Pasívky, ulti a odmeny](docs/K1_5_ULTI_A_ODMENY.md) skúša v samostatnom tréningu štyri pasívky, štyri ultimátky, 12 vylepšení II a 4 karty NEW. Návrh používa 6 bodov spoločného nabitia, cenu 2 energie a jednu ulti za tím na súboj. K1.5 čaká na pripomienky. Nasadená verzia 13 bez zmien.

Rozdanie 53 ukazuje rozdiel medzi útokom, odrazom a ohňom pri rovnakých dvoch zahraných kartách. Pri NEW výmena prebehne v rámci toho istého hrdinu a balík má naďalej deväť kariet. V tréningu medzi bojmi obnovujeme HP a nulujeme nabitie. Pravidlá prenosu HP v kampani ostávajú otvorené.

## 2026-12-29 – K1.4.1 · prvá výmena

Používateľ potvrdil, že Excel Hydra má zostať jednoduchým úvodom. Od druhého bossa má náročnosť rásť vďaka zaujímavým rozhodnutiam pri hre.

[K1.4.1 · Prvá výmena a Nadčas](docs/K1_4_1_PRVA_VYMENA.md) je tréning štyroch zostáv pre prípad, že prvá záchrana padla na Elixir. Spôsob odomknutia v kampani sa nemení. Pri Nadčase porovnávame zosilnenie jedného útoku s prechodom na zásah celej skupiny po minutí poslednej energie. Katalyzátor zdvojnásobí zásah proti horiacemu bossovi. Prenos zostatku zmení prebytok liečenia na dočasný štít. Zatiaľ bez nasadenia.

## 2026-12-29 – K1.4 · štartovný balík

[K1.4 · Štartovný balík](docs/K1_4_STARTOVNY_BALIK.md) skúša sedem priamych účinkov a dva bonusy. Prehriatie pred Uzávierkou vezme Hydre bez štítu 18 HP pred jej akciou, opačné poradie len 14. Pri Trojitom výdychu sa dá s Poistkou, oslabením a tímovým štítom vrátiť 15 poškodenia bez straty HP. Bossovia ostávajú podľa návrhu K1.3. Počet kariet v ruke, pasívky, ulti, odmeny a výsledná obťažnosť ostávajú otvorené.

## 2026-12-29 – K1.3 · zámer, útoky a obrana

[K1.3 · Útoky prvých dvoch bossov](docs/K1_3_UTOKY_BOSSOV.md). Používateľ súhlasí so smerom K1.2. Návrh K1.3 dáva Hydre prerušiteľný Kruhový odkaz a Keeperovi Nadčas závislý od poslednej energie. Pevné cykly, ciele, zmeny fáz aj hodnoty sú na schválenie. Bez úprav herného kódu, zvuku alebo nasadenia.

V návrhu sa pri prahu fázy neprepisuje práve ohlásený útok. Pri Nadčase musí hráč ešte pred minutím poslednej energie vidieť výsledný zásah. Zvyšovanie tlaku z existujúcej verzie sa k navrhovaným hodnotám nepridáva.

## 2026-12-29 – K1.2 · čitateľné karty a avíza bossov

[K1.2 · Čitateľné karty a správanie bossov](docs/K1_2_JEDNODUCHY_BOJ.md). Používateľ chce, aby záležalo na poradí a aby si hráč zapamätal zopár kombinácií bez neustáleho čítania kariet. Pracovná vzorka 7 pevných a 2 podmienených účinkov, porovnanie avíz Hydry a Keepera a úvaha o dobrovoľnom načasovaní. Žiadny nový systém zbraní, zmeny enginu ani nasadenie.

Pri návrhu ďalších kariet využiť avízo bossa, počet cieľov a známe stavy. Bonus má byť čitateľný priamo na karte. Podrobnejšie alternatívy K1.1 vrátane vetiev II zostávajú v zásobe. Počet kariet v ruke aj finálny výber kúziel ostávajú otvorené.

## 2026-12-29 – K1.1 · poradie kariet, pasívky, ulti a odmeny

[K1.1 · Kniha kúziel](docs/K1_1_KUZLA.md) rozoberá 17 príkladov bežných kúziel, šesť taktických porovnaní a jednu skúšku poradia. Používateľ potvrdil, že na poradí zahrania kariet má záležať a každý hrdina má mať vlastnú ultimátku. Návrhy pasívok pre 10 hrdinov, konkrétne účinky, cena ulti a vetvy vylepšení čakajú na rozhodnutie. Ruka 4/5/6 je otvorená a žiadna zo 16 testovacích kariet nie je finálne schválená. Bez zmien enginu, zvuku a nasadenia.

Pri testovaní porovnať rovnaké karty na dva odlišné zámery. V návrhu je pri výdychu výhodné najprv dať Aurore štít, potom ho rozdeliť. Pri samostatnom zásahu na Auroru sa oplatí opačné poradie. Kombá majú byť čitateľné bez znalosti skrytých dvojíc.

## 2026-12-29 – Schválené A0 a A1, plán kariet pre všetkých hrdinov

[Plán kariet a animácií](docs/ANIMACIE_2.0.md#karty-vsetkych-hrdinov) pokrýva všetkých desať hrdinov. Všetkých 16 kariet prototypu slúži iba na vyskúšanie hry. Používateľ zatiaľ finálne neschválil ani jednu z nich. A0 a A1 zostávajú vizuálnym a animačným štandardom. Aj karta Súčet hodnôt použitá v A1 môže byť zmenená alebo vyradená. Ani tri štartovné karty na hrdinu nie sú pevne dané. O finálnom počte, skladbe, vlastníkoch, účinkoch a postupe získavania kariet rozhodnú K1 a K2. Pri zahraní každej karty vrátane podpory a odmien ukázať jej účinok pomocou [spoločných animácií A4.5b](docs/A45B_ANIMACIE.md). Dovtedy zostávajú v platnosti súčasné herné hodnoty.

## Cieľ plnej príbehovej kampane – doplnenie 29.12.2026
[PROLOGUE_2.0.md](PROLOGUE_2.0.md) definuje nový príbeh: po Nová hra tri štartovné postavy Chronos, Aegis, Ember; voľba jedného zo siedmich zajatcov, po Hydre sa odomkne ako štvrtý. Bossovia v pôvodnom poradí, ďalšie záchrany fixné s preskočením už oslobodeného. Toto je schválený budúci cieľ, nie aktuálny stav MVP (nižšie), ktorý dnes nemeníme.

Stav 28.12.2026: existujúci engine a progres implementované; výtvarný smer ilustrovaný 2D podľa obrazu Excel Hydra, prvý hrateľný výrez I1. Pravidlá a balans nezmenené. Výsledky [v2/BATTLE_BASELINE.md](v2/BATTLE_BASELINE.md) a [v2/PROGRESSION_BASELINE.md](v2/PROGRESSION_BASELINE.md).

## Rozsah prvej hrateľnej verzie (MVP)
- Používateľ výslovne obmedzil prvú verziu na **4 hrdinov, 2 bossov**, kartové kúzla a základný progres. Nevyrábať zvyšné modely, bossov, arény, karty ani veľký systém kômb pred schválením tejto verzie.
- Každý hrdina začína s presne **3 unikátnymi kartami**, rola je Tank / Fighter / Support; HP, atak a sila/typ kariet podľa role. Nové karty sa odomykajú a získané karty sa dajú postupne vylepšovať.
- Slovenské názvy všetkých kúziel s odkazmi na analytickú prácu (CRM, reporting, SQL, SAS, Excel, Power BI, kontrola dát, uzávierky). Herné mená hrdinov ostávajú. Každý hrdina má vlastnú farebnú identitu kariet, Chronos červenú. Každé odlišné kúzlo má originálnu unikátnu ilustráciu – nie prefarbenú rovnakú ilustráciu; čitateľný rámec, energetická cena a efekt. Low-poly kancelárska fantasy podľa schváleného výtvarného smeru. Aj bossovia a prostredia v polygonálnom štýle.
- Navrhovaný prvý roster: Aegis, Chronos, Ember, Elixir, všetci 4 dostupní od štartu prototypu; hráč vyberie 3 na súboj. Bossovia: Excel Hydra, Deadline Keeper (podľa BOSSES.md). Toto priradenie, štatistiky, efekty, cena a odmeny sú **návrh, nie potvrdený balans**.
- Pôvodný 1.x kartový engine je zdroj auditu a regresie; v2 má vlastné pravidlá a vlastné izolované uloženia. Nesmie prepísať 1.x uloženia ani identifikovať nové karty ako staré bez výslovného mapovania. Migrácia až po schválení novej mechaniky.

## Navrhované štatistiky
| Hrdina | Rola | HP | ATK | Farba | Identita |
|---|---|---:|---:|---|---|
| Chronos | Fighter | 32 | 7 | červená | čísla, matematické operácie, výpočty, vzorkovanie |
| Aegis | Tank | 48 | 4 | modrá | štíty, presmerovanie útokov |
| Ember | Fighter | 28 | 9 | oranžová | damage, spálenie a oslabenie |
| Elixir | Support | 34 | 3 | zelená | liečenie, ochrana, udržateľnosť |

Navrhovaný turnový základ: vybrať 3 zo 4; z troch základných kariet každého vznikne 9-kartový balík. Na začiatku ťahu 5 kariet, spoločná energia 4, zahrané/nezahrané karty do odkladu, po vyčerpaní premiešať. Útoky bossa vopred avizované; štíty pohltia damage do konca nasledujúcej boss akcie. Boss vykoná akciu po ukončení hráčovho ťahu. ATK určuje útočné hodnoty (napr. ATK + modifikátor karty); tabuľka uvádza výsledok pri základnej štatistike, nie hodnotu pridanú k ATK druhýkrát. Heal/štít nezávisia priamo od ATK. Bez dodatočnej komplikácie s pasívami/kombami v prvej skúške; pridávať ich po overení základných rolí. Pilotné pravidlá v kóde: max. 7 kariet v ruke, padlý hrdina svoje karty vyradí z aktívnych kôp, bez vzkriesenia. Single intent cieli najnižšie % HP (zhoda podľa poradia tímu); burn raz pred boss akciou ignoruje štít, weaken sa spotrebuje pri najbližšom damaging útoku na každý cieľ. 16 engine testov a 512 orientačných simulácií; finálny balans až po progres mechanike.

## 12 štartovných kariet na testovanie
| ID | Hrdina | Slovenský názov | Energia | Základný efekt | Návrh originálnej ilustrácie |
|---|---|---|---:|---|---|
| chrono-rez | Chronos | Absolútna hodnota | 1 | 9 damage | záporné čísla a červené zvislé matematické zátvorky sústredené do lúča |
| chrono-posun | Chronos | Náhodná vzorka | 1 | potiahni 2 karty | dva červené dátové uzly vystupujú z bodového grafu |
| chrono-prepocet | Chronos | Súčet hodnôt | 2 | 14 damage | červený znak sigma zlučuje prúdy čísel |
| aegis-validacia | Aegis | Validácia dát | 1 | 8 štítu zvolenému spojencovi | modrá ochranná kupola nad validovaným dátovým blokom |
| aegis-duplicity | Aegis | Kontrola duplicít | 1 | 6 damage | modrá čepeľ rozbíja dvojitý dátový klon |
| aegis-zaloha | Aegis | Záložná kópia | 2 | 5 štítu všetkým živým | tri modré datové kryštály v ochrannom poli |
| ember-odchylka | Ember | Kritická odchýlka | 1 | 11 damage | oranžový explodujúci odľahlý bod grafu |
| ember-pretazenie | Ember | Preťaženie výpočtu | 2 | 15 damage + 2 spálenie na najbližšej boss akcii | prehriaty oranžový procesor s plameňmi |
| ember-formula | Ember | Chybná formula | 1 | nasledujúci útok bossa -3 damage na cieľ (návrh) | prasknutá oranžová formula viažuca bossa |
| elixir-obnova | Elixir | Obnova dát | 1 | liečenie 7 HP zvolenému spojencovi | zelené regenerujúce fragmenty dát |
| elixir-hodnoty | Elixir | Doplnenie hodnôt | 2 | liečenie 5 HP každému živému | zelené svetlo vypĺňa prázdne bunky |
| elixir-korekcia | Elixir | Korekcia výstupu | 1 | 5 damage a 3 štít zvolenému spojencovi | zelený lúč opravuje poškodený výstup |

## Progres – 4 získateľné karty na testovanie
Za prvú výhru nad Hydrou aj Keeperom hráč dostane jednu voľbu: odomknutie novej karty ktoréhokoľvek zo štyroch hrdinov alebo rank II už získanej karty. Hydra odomkne Keepera; pred ďalším súbojom vybrať čakajúcu odmenu. Opakované výhry nedávajú ďalšie odmeny. Celkom 2 voľby za kampaň. Získaná karta sa automaticky pridáva do balíka, keď jej vlastník patrí do vybranej trojice. Rank II nemení energiu ani trvanie, zvyšuje damage/individuálny heal a štít o 2, plošný heal a štít/draw/stavové efekty o 1 podľa efektu. Vylepšenia zachovať po prehre a reštarte; potvrdený reset iba 2.0 profilu. Prebiehajúci boj zatiaľ neukladá jednotlivé akcie. UI odmien/resetu ešte nie je implementované; hodnoty pracovné.
- Chronos: **Maticový súčin** – 3 energie, 21 damage; priestorové červené matice čísel a geometrická vlna.
- Aegis: **Ochrana dátového skladu** – 1 energia, 5 vlastného štítu a presmerovanie najbližšieho jednotarget útoku na živého Aegis; plošný útok neovplyvní.
- Ember: **Zlyhanie makra** – 2 energie, 9 damage + 4 spálenia pred každou z dvoch nasledujúcich boss akcií.
- Elixir: **Automatická obnova** – 2 energie, 4 HP okamžite a 4 HP počas každého z dvoch nasledujúcich ťahov; bez vzkriesenia. Periodické efekty sa obnovia, nie sčítajú.
Všetkých 16 kúziel má vlastné art ID a námet; 16 originálnych ilustrácií ešte nevytvorených. Rank II zachová ilustráciu so zmeneným rámcom/rankom v budúcom UI. Presné pravidlá a testy v [v2/PROGRESSION_BASELINE.md](v2/PROGRESSION_BASELINE.md).

## 2 bossovia (návrh)
1. Excel Hydra: tri hlavy, spoločná HP lišta, predvídateľný útok na jedného / plošný trojitý výdych / obnova štítu. Príklad názvov: Kruhový odkaz, Chyba vzorca, Trojitý výdych. Prvá aréna otvorená kancelária.
2. Deadline Keeper: rast tlaku, avizovaná uzávierka, pri nízkom HP zmena fázy. Príklad názvov: Tlak termínu, Posledná uzávierka, Nadčas. Druhá aréna rokovacia miestnosť. Obaja v ilustrovanom 3D-maľovanom štýle; samostatné kľúčové obrázky idle, attack, hit, defeat podľa potreby. Predbežné implementované hodnoty po simulácii: Hydra 80 HP, single 13 / all 8 / fortify 11 (obnova štítu do tejto výšky); Keeper 112 HP, single 15 / all 9 / single 13, +1 damage za ukončený ťah, +4 damage pri druhej fáze (<=50 % HP) od nasledujúceho avizovaného útoku. Všetky hodnoty sú pracovné, po progres mechanike a reálnom playteste ich doladiť.
Obaja musia byť poraziteľní vo viacerých zostavách (4 choose 3 = 4). Pred masovou tvorbou ilustrovaných assetov overiť pravidlá izolovaným testovacím prototypom. Rozšírenie na 10 postáv a 10 bossov až po výslovnom súhlase používateľa.

## Testy akceptácie MVP
Presne 4 hrdinské identity, 2 bossovia, 3 štartovné karty na každého, unikátne ID a ilustrácie všetkých kariet; správne farby, slovenčina, role, damage, HP, energia, balík/odklad a opakovanie; výhra/prvý loot, ďalšia karta, upgrade, unlock druhej arény, retry, save/reload/reset bez zásahu do v1.5; mobile landscape a desktop. Balans 4 trojčlenných zostáv: prvé víťazstvo a druhý boss, rôzne poradia kariet; neoznačiť za schválené pred reálnym playtestom.

## Ovládanie výberom cieľa (27.12.2026)
Prvý klik/dotyk vyberie kartu bez spotreby energie/použitia. Druhý klik/dotyk na platnú entitu vykoná akciu: útok na aktuálneho bossa, individuálny support/hybrid na živého spojenca; tímový efekt klik na ľubovoľného živého spojenca, utility/self efekt klik na vlastníka karty. Pri nesprávnom cieli sa karta nepoužije. Výber zmeniť klikom na inú kartu, zrušiť opätovným klikom na tú istú alebo explicitne (napr. Escape). GUI zvýrazní platné ciele; vizuál najprv schváliť. Adaptér a testy v [v2/TARGETING_BASELINE.md](v2/TARGETING_BASELINE.md), skutočný DOM/raycast ešte nie.

## Farebná jednota postáv a kariet
Hlavné farby kariet a kúziel sa približne zhodujú, nie je potrebné prefarbiť civilnú predlohu oblečenia. Chronos červené matematické kúzla a karty, Aegis modré štíty a karty, Ember oranžový oheň a karty, Elixir zelené liečenie a karty. Rám a farebný podpis sú jednotné v rámci hrdinu, obsah ilustrácie každého kúzla je odlišný. Chronos na ilustráciách má pôsobiť ako muž približne vo veku 30 rokov s prirodzenými plnými vlasmi, zachovať okuliare, bradu a civilný outfit z predlohy. Finálny art konzistentný s poslednou predlohou.

**Chronos 2.0 – matematika, nie čas (27.12.2026):** Chronos zostáva meno hrdinu a červený fighter, ale tematika je odteraz čísla, matematické funkcie, analýza dát a výpočty. Žiadne časové kúzla, hodiny, ciferníky, hodinky ako magický fokus, kalendáre alebo manipulácia s časom. Pri tvorbe ilustrácií zachovať civilnú košeľu, okuliare a bradu, mladší vzhľad približne 30 rokov a plné vlasy; časový doplnok z predlohy nahradiť malým červeným príveskom so znakom Σ alebo kompaktným analytickým fokusom (návrh na schválenie). Mágia: červené holografické čísla, matematické operátory, zátvorky, grafy a matice, nie časové kruhy. Všetky štyri karty majú jedinečný matematický art: Absolútna hodnota, Náhodná vzorka, Súčet hodnôt, Maticový súčin. Návrh A obsahuje starý časový motív a názvy; Chronosova časť je nahradená týmto zadaním, nie schváleným finálnym artom.
Identifikátory kariet a art ID zámerne nezmenené (kompatibilita uložených profilov a replayov); rovnaké energie, účinky, ranky, ciele a čísla. Kód už používa nové slovenské názvy a art námety; finálne vizuály až po schválení.
