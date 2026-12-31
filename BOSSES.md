# Kampaň – cieľový návrh

## 2026-12-31 · Všetkých desať stretnutí

[Poradie, mechaniky a cieľové pásma B4](docs/BALANS_2.0.md#bossovia) → [fragmenty a výzvy B6](docs/BALANS_2.0.md#fragmenty-a-výzvy) → [situačné hlášky Q6](docs/KVALITA_2.0.md#hlášky-v-boji). Prvé dve stretnutia tvoria kontrolný variant v21.0. Námety a cieľové pásma ostatných ešte treba otestovať.

## 2026-12-30 – 8A · Osud bossa po boji

Bojová animácia každého bossa ukáže, ako príde o schopnosť bojovať. V [scéne po porážke](docs/8A_PLAN_SCEN.md#čo-sa-stane-po-porážke) môže zostať zjavne poranený alebo poškodený, ešte reagovať, viesť rozhovor alebo až vtedy zomrieť. Pri návrhu pózy určiť, čo má zostať možné na konci animácie. Ak sa postava už úplne rozpadla alebo zmizla, nadviazať následkami alebo použiť dejovo odôvodnený záznam. Zachovať jeden výsledok boja, jeden pád a jednu odmenu.

## 2026-12-30 – A4.9 · Dva súboje v súkromnej PWA v16.0

[V16.0](docs/PWA_V16.md) spája živé kúzla so všetkými tromi avízami oboch bossov. Excel Hydra sa zloží s hlavami spojenými s telom. Deadline Keeper má samostatnú zasadačku, druhú fázu a porážku so zastavením hodín. O výsledku rozhoduje súboj. Pre jednu porážku sa prehrá iba jeden záver, aj keď kúzlo obsahuje viac zásahov. Ďalších bossov rozširovať rovnakým spôsobom.

## 2026-12-30 – A4.7 a A4.8 · Premena a porážka Keepera

Keeper pri prvom novom avíze s najviac 68 zo 136 HP zrýchli oba ciferníky, zmení postoj a rozpošle červenú tlakovú vlnu. Útoky získajú už existujúce +3. Pri porážke sa zastavia hodiny, ruka klesne, ciferník praskne a celá silueta zhasne. **Každý boss musí mať vlastnú animáciu porážky.** Volá ju výsledok boja bez ohľadu na pôvod posledného poškodenia.

## 2026-12-30 – A4.6 · Posledný podpis R1

Používateľ schválil Nadčas B R1. [Tretí útok Keepera](v2/lab/a46/README.md) čaká na posúdenie. Vlastníka podpisu označí červená pečať. Pero opíše svetelný podpis a z konca ťahu vyletia pečate k živým hrdinom. Väčšia pečať patrí držiteľovi. Aj pri úplnom bloku ide o jediný zásah. Hodnoty a držiteľa určuje [K1.6.1](docs/K1_6_1_KEEPER.md).

## 2026-12-30 – A4.5 · Nadčas B R1

Používateľ schválil [druhý útok Keepera](v2/lab/a45/README.md). Pokiaľ ostala energia, jedno kyvadlo zasiahne cieľ za 9. Pri nule zasiahnu kyvadlá všetkých živých naraz za 5. V druhej fáze sú hodnoty 12 a 8. Ak ostane jediný živý hrdina a energia je nulová, naďalej platí slabší plošný zásah. [Pravidlá K1.6.1](docs/K1_6_1_KEEPER.md) sa nemenia. Nasleduje Posledný podpis.

## 2026-12-30 – A4.4 · Tlak termínu R1

[Prvý útok Keepera](v2/lab/a44/README.md) má pripravenú samostatnú ukážku. Úder na jedného hrdinu má silu 15, v druhej fáze 18. Červený stred ciferníka odlišuje silnejší zásah. Fázu určí oznámenie na začiatku ťahu podľa [K1.6.1](docs/K1_6_1_KEEPER.md). Používateľ schválil Tlak termínu R1.

## 2026-12-30 – A4.3 · Deadline Keeper a zasadačka R1

[Nová bojová póza a zasadačka](v2/lab/a43/README.md) vychádzajú zo schválených predlôh Keepera. V pravej ruke drží vreckové hodinky. Ľavú dlaň má voľnú na kúzlenie. Ciferník na hrudi slúži ako cieľ hráčových útokov v návrhu. Používateľ schválil vzhľad R1. Pravidlá K1.6.1 aj dočasné zobrazenie v nasadenej hre zostávajú bez zmeny.

## 2026-12-29 – K1.6.1 · päť kariet a Keeper

**Schválené pre druhý boj v [K1.6.1](docs/K1_6_1_KEEPER.md) · Deadline Keeper, 136 HP.** Prvá fáza trvá do 69 HP. Pri 68 HP alebo menej sa od najbližšieho avíza zvýši sila každého zásahu o 3. Poradie ostane zachované.

| Ťah cyklu | Fáza I | Fáza II |
|---|---|---|
| Tlak termínu | 15 jednému | 18 jednému |
| Nadčas B | 9 jednému, pri 0 energie 5 každému | 12 jednému, pri 0 energie 8 každému |
| Posledný podpis | 16 držiteľovi, 8 ostatným | 19 držiteľovi, 11 ostatným |

Podpis na začiatku tretieho ťahu drží živý hrdina s najviac HP. Každá zahraná karta či ulti ho presunie na svojho používateľa. Každý živý hrdina dostane jeden zásah. Ak hráč nič nezahrá, podpis zostane pôvodnému držiteľovi. Povinná porada ostáva iba v tréningu a ako nápad pre iného bossa. Bez nasadenia.

## 2026-12-29 – K1.6 · vyváženie súbojov

[K1.6](docs/K1_6_VYVAZENIE.md) zachováva jednoduchú Hydru, Keeperových 112 HP, Tlak termínu, hranicu 56 HP a schválený Nadčas B. V samostatnom tréningu sa dá porovnať tretí útok Posledná uzávierka za 9 / 12, 10 / 13 alebo 11 / 14 na každého. Hodnoty 11 / 14 sú návrhom na vyskúšanie. Zostava bez Aegis je pri nich výrazne krehkejšia.

## 2026-12-29 – K1.5 · pasívky, ultimátky a odmeny

Používateľ schválil Nadčas B. Pri zostatku energie Keeper zasiahne jedného za 9 alebo 12, pri 0 energie každého za 5 alebo 8 podľa fázy. Hydra zostáva jednoduchá. Tento smer má prednosť pred starším porovnaním A/B. V [tréningu K1.5](docs/K1_5_ULTI_A_ODMENY.md) aj použitie ulti môže minúť poslednú energiu a zmeniť avízo skôr, než hráč potvrdí výber. Produkčná hra ostáva nezmenená.

## 2026-12-29 – K1.4.1 · prvá výmena

Používateľ potvrdil, že Excel Hydra má zostať jednoduchým úvodom. Od druhého bossa má náročnosť rásť vďaka zaujímavým rozhodnutiam pri hre.

[K1.4.1 · Prvá výmena a Nadčas](docs/K1_4_1_PRVA_VYMENA.md) skúša pri Nadčase verziu A podľa K1.3 a alternatívu B. Pri zostatku energie obe zasiahnu jedného za 9 alebo 12. Pri nulovej energii A zasiahne jedného za 15 alebo 18, B každého za 5 alebo 8 podľa fázy. V tréningu pred potvrdením ukázať výsledok oboch možností. Výber ostáva otvorený.

## 2026-12-29 – K1.3 · zámer, útoky a obrana

[K1.3 · Útoky prvých dvoch bossov](docs/K1_3_UTOKY_BOSSOV.md). Používateľ súhlasí so smerom K1.2. Návrh K1.3 dáva Hydre prerušiteľný Kruhový odkaz a Keeperovi Nadčas závislý od poslednej energie. Pevné cykly, ciele, zmeny fáz aj hodnoty sú na schválenie. Bez úprav herného kódu, zvuku alebo nasadenia.

Táto časť je návrh správania určený na diskusiu. Zachováva schválené výtvarné podklady oboch bossov. Starší zoznam nižšie je história konceptov.

## MVP 2.0
Záväzný počet: iba 2 bossovia. Návrh podľa poradia nižšie: Excel Hydra a Deadline Keeper, dve originálne živé štylizované polygonálne arény/modely. Rozšírenie 3–10 až po výslovnom potvrdení používateľa. Nové slovenské názvy a pracovný návrh útokov: [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md).

Poradie 1–10 je aktuálny návrh po pripomienkach. Excel Hydra musí byť prvá; level 4 je výhradne Power BI, bez tlačiarne. Tlačiareň bola vyradená. Ostatné koncepty overiť voči existujúcej hre.

| Level | Boss | Útoky a mechaniky |
|---|---|---|
| 1 | The Excel Hydra | Circular Reference (opakovaný damage), Formula Error (oslabenie), Triple Breath (spoločný AoE troch hláv) |
| 2 | The Deadline Keeper | Time Pressure (rast damage), Deadline (avizovaný útok), Overtime (dodatočný útok pri nízkom HP) |
| 3 | The Inbox Overlord | Reply All (AoE), Spam Flood (dočasné spam karty), Urgent Request (označenie cieľa) |
| 4 | The Dashboard Colossus | DAX Overload (AoE), Filter Context (zvýšený damage na cieľ), Refresh Failed (obmedzenie regenerácie energie), Broken Relationship (dočasný blok komba), Gateway Offline (fáza pri 40 % HP); ochranné dátové kryštály. Obsidiánovo-zlatý golem s grafmi, bez tlačiarne. |
| 5 | The Query Architect | INNER JOIN (zdieľaný damage), DELETE (odstránenie karty z ruky), ROLLBACK (prerušiteľné liečenie) |
| 6 | The SAS Necromancer | Infinite Macro (DoT), PROC MERGE (spojenie debuffov), Memory Overflow (vyššia cena kariet), Fatal Error (avizovaný útok), Batch Resurrection (prisluhovači) |
| 7 | The Meeting Puppeteer | Mandatory Meeting (obmedzenie schopností), Agenda Shift (zmena poradia útokov), Endless Discussion (rast sily) |
| 8 | The Grand Auditor | Compliance Check (trest opakovania), Critical Finding (odstránenie štítov), Final Report (damage podľa prehreškov) |
| 9 | The Hallucination Engine | Hallucination (falošné karty), Machine Learning (odolnosť proti opakovaniu), Token Exhaustion (vyššia cena), Model Upgrade (fáza pri 50 % HP) |
| 10 | The Corporate Nightmare | Strategic Restructuring (narušenie zostavy), Infinite KPI (rast sily), Nightmare Protocol (vybrané mechaniky bossov), Final Deadline (záverečná fáza) |

## Koncepty MVP 2.0 – 27.12.2026
Vygenerované samostatné horizontálne 2D referencie (1672 × 941), vizuálne schválené používateľom 27.12.2026, nie hotové modely alebo animácie. Jednotný štýl podľa dodanej polygonálnej montáže hrdinov; teplé štúdiové svetlo a zámerné facety.
- Excel Hydra: jeden veľký štvornôžkový drak, presne tri expresívne hlavy, tri artikulovateľné krky, dva krídla, dlhý chvost, tmavé a smaragdové polygonálne šupiny s jemnými žiariacimi tabuľkovými mriežkami a symbolmi. Spoločná HP lišta, nie samostatné typy hláv. Koncept súbor lokálne `exec-d2d9f7e6-4c51-4965-ab8b-059ea946c59a.png`, SHA256 `b9515f16929bd57ef31d36f84413c493fe3acd5d9267847c6dcbae4d47a9cc49`.
- Deadline Keeper: vysoký humanoidný hodinový strážca, geometrický tmavý kancelársky oblek/prehnané ramená ako brnenie, centrálny žiariaci ciferník a odkryté ozubené kolesá, bronzové doplnky, vreckové hodiny, jantárová mágia a kruh rozlomeného ciferníka. Koncept súbor lokálne `exec-5c300ca7-03c8-4f2c-bb1f-e5551d29399a.png`, SHA256 `40ce0e9624fd1f5d941e8e069326d06dfbc443c38ddfe9d00ef9b8336c38b36b`.
Koncepty v chate, zatiaľ nezverejnené v repozitári. Po vizuálnom schválení pripraviť model sheets/rig; nezamieňať 2D obrázok za GLB.

## Excel Hydra – model sheet R1 (28.12.2026, výslovne schválený používateľom)
Šesť pohľadov/póz podľa schváleného konceptu: predný a bočný trojštvrťový pohľad, zadný pohľad, alert idle, spoločný trojitý zelený dátový výdych a obranný postoj s priesvitným polygonálnym štítom. Rovnaký jeden drak, tri krky a hlavy, štyri končatiny, dve krídla, chvost, tmavé a smaragdové fazety a svetelné tabuľkové motívy. Obranný efekt je výtvarný návrh, bez pridania hernej mechaniky. Lokálny súkromný 2D podklad `exec-c0763c16-69f0-468e-8333-08a91fef3b78.png`, SHA256 `7a45aed437f5bd604cb6b939d5bd9fcedc699c4fd5d708e99f35ede64e8676ba`. Vizuál výslovne schválený 28.12.2026, nie hotový GLB/rig. Schválenie sa týka vzhľadu, nie smerovania útokov a animácií. Pri budúcom návrhu animácií prirodzene zacieliť hlavy na zvoleného hrdinu; pri plošnom útoku môže každá hlava mieriť na iného hrdinu. Presný pohyb krkov, krídel a chvosta predložiť na samostatné schválenie; herné pravidlá nemeniť.

## Deadline Keeper – model sheet R1 (28.12.2026, výslovne schválený používateľom)
Šesť pohľadov/póz podľa schváleného konceptu: predný, bočný, zadný, idle, cast jantárovej časovej mágie a zosilnená druhá fáza. Tmavý fazetovaný oblek s bronzovými hranami, hranaté ramená, ozubené kolesá, žiariaci ciferník v hrudi, vreckové hodiny v pravej ruke, ľavá voľná na kúzlenie. Rozlomený plávajúci ciferník a častice oddelene ako VFX. Lokálny súkromný 2D podklad `exec-7c4fdf75-c4b1-4a45-ab02-5a0d1f701e65.png`, SHA256 `2a94078e744dc3f1ca2a9fe6037b43f93d66d837ffe900cc5d308f2196122fb0`. Vzhľad výslovne schválený 28.12.2026; konkrétne smerovanie kúziel a animácie sa schvaľujú neskôr. Nie hotový model ani rig; žiadna zmena mechaník.

## Arény MVP 2.0 – vizuálne podklady
- **Excel Hydra / Open Space R1 (28.12.2026, výslovne schválený používateľom):** samostatný landscape 16:9 pohľad z bojovej kamery bez postáv a UI, podľa pôvodného kompozičného konceptu. Otvorená nočná kancelária, voľný široký stred, tri pozície hrdinov vpredu, veľká zelená tabuľková runa pre Hydru vzadu, stolové zóny a rastliny po bokoch, monitory s abstraktnými grafmi, presklená rokovacia miestnosť v pozadí, vysoké okná a daždivá mestská panoráma. Fazetovaná podlaha, teplé pracovné svetlá a chladné nočné tóny; decentná zelená žiara. V skutočnej 3D scéne adaptovať kameru a mierku tak, aby bol celý boss a všetci 3 hrdinovia viditeľní aj s HUD, bez kolízie so stolmi. Kruhy sú vizuálne pozície, nie nová mechanika; farba podľa hrdinu/cieľa až pri integrácii. Súkromný 2D podklad `exec-fc678c7a-e295-4736-81d7-f781aa9a2d93.png`, SHA256 `3dd4fd4808d5ab3894bb0477c9b0e49391415d27ce53b30d2470309de998df6b`; referencia staršieho bojiska `f570391c456047d8a280be66b9a44806d2a6dcd9a748799efebce1e58e17f554`. Žiadne nové produkčné 3D assety, schválený HUD A2 nezmenený.
- **Deadline Keeper / rokovacia miestnosť R1 (28.12.2026, výslovne schválená používateľom):** samostatný landscape 16:9 pohľad z rovnakej bojovej kamery bez postáv a UI, zladený s fazetovaným Open Space a jantárovým Keeperom. Moderná manažérska zasadacia miestnosť, konferenčné stoly a kreslá po stranách (priechodný stred), drevené a geometrické obklady, obrazovky s analytickými grafmi a harmonogramom, dážď a nočná panoráma, teplé medeno-jantárové osvetlenie, výrazný rozlomený ciferník v zadnej stene a jemné žiariace ozubené kolesá. Tri neutrálne pozície hrdinov vpredu, jantárový hodinový kruh pre bossa vzadu. Schvaľuje sa environment, nie mechanika či animácie; pri 3D integrácii overiť kameru, mierku a viditeľnosť všetkých aktérov s HUD. Súkromný 2D podklad `exec-bb7d2940-8b3b-4481-be9f-0d20220ca46a.png`, SHA256 `2bbd7bcfb7188c651e55de03a8674cfed3681916c032faae81938c8d147515a1`. Žiadne nové produkčné 3D assety, HUD A2 nezmenený.

## Predbežný balans (nie výsledok simulácie)
Level: 1,2,3,4,5,6,7,8,9,10
Relatívne HP: 100,125,150,185,225,275,330,400,480,580 %
Mince: 50,65,80,100,125,150,180,220,270,350
Cieľ kôl: 4–6,5–7,5–8,6–9,7–10,7–11,8–12,9–13,10–15,12–18.
Hodnoty sú iba pracovný návrh. Po získaní kódu kalibrovať podľa skutočnej ekonomiky, úspešnosti zostáv, damage/kolo, heal, shield a spotreby energie. Nevytvárať iba HP sponge bossov.
