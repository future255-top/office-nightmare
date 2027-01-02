# Office Nightmares – pravidlá projektu

**2. 1. 2027 · R8.5.** [Prológ 01 R4](PROLOGUE_2.0.md) je hlavná predloha celej hry. Jedinou výnimkou je farba vlasov Volt podľa B-009. Dej a repliky určuje aktuálne ID v scenári 8A, nástupy do boja pravidlá B+. Integrácia a nasadenie R4 čakajú.

[Prvky anime](docs/8A_SCENAR_KAMPANE.md#prvky-anime) sú povolené vo všetkých príbehových scénach, najmä v boji. Zachovať pevné kresby, štýl 2.5D, pokojný rytmus dialógov a čas na vnímanie prostredia.

**Tempo a text.** Podľa [pravidiel scenára](docs/8A_SCENAR_KAMPANE.md#tempo-a-dialógy) ponechaj priestor ilustrácii aj po dočítaní. V pokoji drž viac replík v jednej kompozícii. Krátky dôraz v boji vystrieda čitateľný následok. Dialógové titulky sú zakázané. Text umiestni pri hlave alebo ramene viditeľného hovoriaceho. Predĺž záber aj celý film vždy, keď treba.

## 2027-01-02 · Filmový polygonálny komiks 2.5D

Pred výrobou či opravou každej scény prečítať [réžiu daného ID](docs/8A_SCENAR_KAMPANE.md#réžia-všetkých-scén) aj susedné zábery. Držať jednu kompozíciu postavy na záber. Zmenu postoja riešiť významovým strihom. Bez série kresieb na rozanimovanie gesta, deformácií alebo interpolácie. Jemný pohyb môže doplniť kameru, svetlo a prostredie. Pravidlo platí aj pre akciu B+, staré zadania a budúce ID. Pri 01 a Z01–Z07 overiť [prvý prejav všetkých desiatich](docs/8A_SCENAR_KAMPANE.md#prvý-prejav-schopnosti). Výrobu a integráciu evidovať zvlášť. Herné kúzla a ovládanie sa tým nemenia.

## 2027-01-02 · Filmová akcia B+

Pri prerábke platí [B+](docs/8A_AKCIA_B_PLUS.md) a [register](docs/8A_REGISTER_SCEN.md). Prvý zásah aj protiútok môžu byť vo filme. Po výmene sa príbehové postavy zídu vedľa seba. Kamera prejde na pripraveného bossa, ktorý vyčkáva. Až hra zobrazí vybranú trojicu a rozhodne o výsledku. Film nesmie meniť bojové hodnoty. Schválenie réžie nemení rozsah schválených vizuálnych prác.

## 2027-01-01 · 8A · Prerábka príbehových scén

Pre všetky filmy vrátane oboch prológov použiť [register scén](docs/8A_REGISTER_SCEN.md) a [pravidlo jedného nástupu na bossa](docs/8A_PLAN_SCEN.md#príprava-na-boj). Pri rozpore s pôvodným poradím 19 častí má prednosť register pre 15 bossov a štyri kuchynky. 01 R4 určuje vzhľad hrdinov s výnimkou B-009. Hráčovu zostavu zobrazí až hra. Pri preberaní súhrnov oddeliť výrobu, schválenie a nasadenie.

## 2026-12-31 · Schválený plán kvality a vyváženia

Hlavný vývoj pokračuje na `v2-3d`. Pri štarte pozri [stav](CURRENT_STATE.md), [roadmapu 2.0](ROADMAP_2.0.md), najnovší [checkpoint](PROGRESS_2.0.md) a [aktívny backlog](BACKLOG.md#aktuálny-plán). Nasadená základňa je [v21.0](docs/PWA_V21.md). Staršie dátované zápisy zachovávajú históriu. Pri rozpore s dohodou z 31. 12. majú pre ďalšiu prácu prednosť tieto rozhodnutia.

**Rozdelenie práce od 31. 12. 2026.** Každý chat pracuje vo vlastnej kópii. Pred zápisom over svoju vetvu a rozsah súborov.

| Chat | Vetva | Zodpovednosť |
|---|---|---|
| Hlavný | `v2-3d` | [B4 a B5](CURRENT_STATE.md#stav-po-b5) aj [B8 na Hydre](docs/AUDIT_21.md#prevzatie-b8-pre-hydru) vrátane [dávok D1 až D3](docs/AUDIT_21.md#prevzatie-dávok-b8), [využitia kariet a ulti U1 až U3](docs/AUDIT_21.md#prevzatie-b82b) a [načasovania T1 až T3](docs/AUDIT_21.md#prevzatie-b82c) sú prevzaté. Po [B8](CURRENT_STATE.md#stav-po-b8) zastaviť pred ladením a spolu s používateľom prejsť [B8.5](docs/simulations/b8-campaign/DISKUSIA.md). Pri piatom boji používať `startQuery`, `replayQueryAttempts` a `settleQuery`. Pri šiestom boji používať `startSas`, `replaySasAttempts` a `settleSas`. Pri siedmom boji používať `startMeeting`, `replayMeetingAttempts` a `settleMeeting`. Pri ôsmom boji používať `startAuditor`, `replayAuditorAttempts` a `settleAuditor`. Po siedmej záchrane zostáva odomknutých desať hrdinov. Pri deviatom boji používať `startHallucination`, `replayHallucinationAttempts` a `settleHallucination`. Pred finále používať `replayThirdKitchen`. Vo finále používať `startCorporate`, `replayCorporateAttempts` a `settleCorporate`. Súhrn kampane vytvára `completeCampaign`. Pri Dashboarde používať `startDashboard`, `replayDashboardAttempts` a `settleDashboard`. Pre Inbox používať `fightRules`, `replayInboxAttempts` a `settleInbox`. Starším záznamom zachovať pôvodné hranice. Spravovať spoločné dokumenty a prevziať dokončené vetvy po audite. |
| Druhý | `b6-fragments` | [B6](docs/simulations/b6/ODOVZDANIE.md) je prevzatý. Vetva zostáva uložená. |
| Tretí | `b8-ulti-timing` | [B8.2c · načasovanie ulti na Hydre](docs/AUDIT_21.md#prevzatie-b82c) je prevzaté vrátane T1 až T3. Vetva zostáva uložená. Bez ďalšej pridelenej úlohy. |

Po prevzatí B6 koordinuj ďalšie paralelné úlohy z hlavného chatu počas aktívneho behu. Každý pomocný agent má oddelený rozsah súborov. Zápis spoločných zmien na `v2-3d` vedie hlavný chat. Nevytváraj ďalšie automatizácie.

Druhý a tretí chat vedú `PROGRESS.md`, `PROGRESS_2.0.md`, `BACKLOG.md` a `CHANGELOG.md` vo vlastnom priečinku. Koreňové dokumenty iba čítajú. Hlavný chat do pridelených priečinkov počas práce ostatných nezapisuje. B5 zabezpečuje odchod na výzvy a návrat k pokusu. B6 vyhodnocuje výzvy a eviduje fragmenty a odmeny. Prevzaté merania využitia kariet a ulti pokrývajú šesť stratégií na Hydre. Porovnanie vrátane experimentátora, odmien, zranení a výbavy je [uzavreté v simulátore](docs/simulations/b8-campaign/DISKUSIA.md). Prepájanie systémov a spoločné uloženie kampane rieši hlavný chat.

Pri porovnaní s pôvodnou kampaňou používaj `B4_MODELS=docs/simulations/b4/v21`. V príbehu platia [názvy B4](docs/simulations/b4/PROGRESS.md#nazvy). Spoločný ťah ukončuje iba [resolveBossTurn](docs/simulations/b3-abilities.mjs). Samostatný výpočet `endTurn` používa na porovnanie pôvodný vstup. Zreťazenie oboch by druhýkrát účtovalo horenie, blok alebo odraz. Údaje bossov 3 až 10 ostávajú pracovné do meraní obťažnosti.

- Najskôr Q0, potom [B1–B8](docs/BALANS_2.0.md) pre celú kampaň, [B8.5](BACKLOG.md#b85), B9 a B10, potom [rozhodnutie o štýle](docs/KVALITA_2.0.md#rozhodnutie-o-vizuálnom-štýle) a [Q1–Q14](docs/KVALITA_2.0.md) pre prvé dve kapitoly. Plánovanie všetkých hrdinov a bossov prebieha v simulátore. Zápis plánu ani simulácia neznamená nasadenie.
- **Po B8 sa zastav pred ladením.** Otázky zbieraj priebežne bez zmeny herných pravidiel. V [B8.5](docs/BALANS_2.0.md#b85--herný-dizajn-a-vyhodnotenie-simulácií) predlož výsledky celej kampane vrátane počtu ulti a [postupného odomykania možností](docs/BALANS_2.0.md#postupné-odomykanie-možností). Spolu s používateľom rozhodnite, ktoré varianty porovnať v B9. Po B10 si nechaj potvrdiť výsledné mechaniky a zvlášť otvor Q1.0.
- **Pred prvou výtvarnou prácou na hre sa zastav.** Po B10, prípadne skôr pri požiadavke na vizuálny zásah, otvor s používateľom [Q1.0](BACKLOG.md#q1). Porovnajte súčasný polygonálny štýl s vybranými alternatívami. Kým používateľ výslovne nerozhodne o smere a rozsahu, nezačínaj meniť postavy, scény, menu, rozhranie ani efekty. Samostatné návrhy sú nezáväzné. Všeobecné „pokračuj“ štýl neurčuje. Toto pravidlo má prednosť pred staršími pokynmi o vzhľade.
- Hlavnou predlohou je Prológ 01 R4 s výnimkou B-009. R6 je východisko pre ovládanie. Nevyhovujúci výstup prerobiť od základu, samostatne skontrolovať a skúšku opakovať, kým každá oblasť splní 9,5/10. Neoverené vlastnosti označiť. Súkromné médiá a osobné údaje do repozitára nepatria.
- V textoch pre hráča je názov **pasívna schopnosť**. Pri celej zostave používaj **pasívne schopnosti**. „Pasívka“ je iba pracovná skratka. Rovnaké pravidlo platí v profile, návode, boji, odmenách, výučbe aj pri oslobodení hrdinu. Používaj [spoločné názvy](v2/live/guide.mjs) a over dĺžku textu na mobile.
- Cieľom je 01 iba pri prvom otvorení → menu, ďalšie prehratie iba cez Postup. Nová hra → 02. Bežné odmeny zjednotiť v Medzičase. Kuchynka ostáva po 3., 6. a 9. výhre. Bubliny patria výhradne do boja, pri príbehových scénach zachovať 8A.
- Pracovať po malých podblokoch. Pred úpravou záloha, po nej testy, aktualizácia `PROGRESS.md`, `PROGRESS_2.0.md`, `BACKLOG.md`, `CHANGELOG.md` a commit. Pri súbehu skontrolovať novší stav vetvy, zmeny iných neprepisovať.

### Priebežné informácie a úsporný postup

- Pri dlhšej práci približne každú minútu stručne po slovensky oznám, čo je overené, čo práve beží a či vznikla prekážka. Ak počas dlhého volania nemožno poslať správu, ozvi sa po jeho skončení. Pri otázke „Stav?“ odpovedz krátko a pokračuj v rozpracovanej úlohe, pokiaľ používateľ nepožiada o zastavenie.
- Over aktuálne SHA vetvy a povinné projektové dokumenty. Čítaj relevantné časti, zmenené súbory a potrebné závislosti. Pri zhodných kontrolných súčtoch využívaj už overené podklady. Neopakuj rozbor nezmeneného kódu ani celé výpisy testov.
- Pracuj po malých overiteľných podblokoch. Počas vývoja použi cielené skúšky, pred uzavretím všetky požadované regresie. Pri chybe uveď konkrétny príklad. Zachovaj zálohovanie, bezpečný zápis, následnú kontrolu na GitHube, dokumentáciu a kritériá kvality.
- Pri čiastkovom výsledku stačí zmena, počty úspešných skúšok, prípadné limity, odkaz na overený commit a nasledujúci krok.

### Súhrn po dokončení hlavného bloku

Po uzavretí každého hlavného bloku (napríklad B3 po B3.1 aj B3.2, potom B4, B5 alebo Q1) automaticky prilož používateľovi v slovenčine prehľad v rovnakom formáte ako po B2.3. Pri čiastkovom kroku stačí stručný výsledok. Súhrn celej hry pripraví hlavný chat po overení a začlenení práce zo všetkých príslušných vetiev, ktorá patrí do daného bloku.

- V tabuľke obsahu uveď vytvorené množstvo, cieľ, percentá a zmenu od posledného súhrnu. Rozlišuj návrh, simulátor, hrateľnú verziu a nasadenie.
- V tabuľke kvality ukáž stav systémov, otvorené chyby a čo ešte nebolo overené. Pri aktívnom pláne prepočítaj splnené úlohy Q0, B1–B10 vrátane B8.5 a Q1–Q14 z aktuálneho backlogu bez archívu. Podiel úloh má inú výpovednú hodnotu ako podiel hrateľnej kampane.
- Pridaj výsledky testov, odkazy na overené commity, stav nasadenia, rozdelenie práce medzi chatmi a najbližší krok. Prípadný celkový odhad vývoja označ ako odhad a vysvetli jeho základ. Zaznamenaj aktuálne počty do `CURRENT_STATE.md` a históriu porovnania do `PROGRESS_2.0.md`.

## 2026-12-30 – 8A.2 · Hráčske vydanie 21.0

Povolené vydanie siaha po druhú odmenu. Hráčsky vstup je `v2/campaign/main.mjs`. Základom ďalších blokov je [v21.0](docs/PWA_V21.md), nie testovacie vstupy z v20 a predchádzajúcich verzií. Diagnostiku a dočasné pozície nechaj mimo hry. Pre Aegis použi súkromné `ref/ten.png`, `ref/greya.png` a `ref/masters.png`. Pri úniku platí samostatný `ref/escape21.png` namiesto starého políčka B1. Skontrolovať aj úseky po súboji. Súkromné médiá zostávajú v archívoch. Ďalšie postavy v zálohe nezaraďuj do zostavy na základe samotného zobrazenia profilu.

## 2026-12-30 – 8A.1 · Vizuál a schopnosti

Aegis má neutrálnu sivú bundu s vysokým golierom a vyhrnutými rukávmi, krémové široké nohavice, svetlé tenisky, hodinky, strieborné kruhy a polmesiac. Modrý je štít. Kontrolovať spredu, zozadu i v pozadí. Vychádzať z pôvodnej predlohy, zachovať výrazné polygonálne plochy bez posunu k realistickej maľbe. Všetky zmeny schopností overiť aj v predstavení zachránenej postavy, detailoch, odmenách a archíve. Údaje a hodnoty do filmu napevno nevkladať.

## 2026-12-30 – 8A · Filmové scény a kontrola kvality

**V boji rozhoduje 0 HP o vyradení postavy. O jej ďalšom osude rozhoduje dej.** Pád môže znamenať omráčenie, vyčerpanie alebo poškodenie. Porazený boss sa môže ozvať, niečo urobiť, prežiť alebo zomrieť až v nasledujúcej scéne. Nadviazať na skutočnú polohu, zranenia a zostávajúce schopnosti postavy. Už zobrazený pád ani definitívny zánik neopakovať. Pri hrdinoch zachovať pravidlá zotavenia a následky príbehových zranení.

**Vzhľad postáv porovnávať vždy priamo s pôvodnými schválenými predlohami.** Pri každom novom uhle postaviť vedľa seba pôvodný portrét, celú postavu, nový záber a susedné zábery v strihu. Skontrolovať aj postavy v pozadí a zozadu. Porovnať proporcie, tvár, vlasy, oči, okuliare, bradu, strih aj farbu oblečenia, obuv, šperky, hodinky a drobné stopy poškodenia. Odchýlky opraviť pred skladaním. Držať sa polygonálnej kresby prológov. Filmovú atmosféru vytvárať najmä tempom, kompozíciou, pauzami a hudbou. Pracovať striedmo so svetlom, hĺbkou ostrosti a textúrou tvárí. [Podrobnosti a vzory](docs/8A_PLAN_SCEN.md#kontinuita-naprieč-časťami).

Pri výrobe každej časti dodržať [plán scén](docs/8A_PLAN_SCEN.md#ako-postupovať-pri-každej-časti). Pred strihom si samostatne pripraviť chýbajúce predlohy postáv, bossov, prostredí a samostatných kompozícií. Dopriať divákovi čas prečítať repliku, prezrieť si obraz a vnímať reakciu aj doznievanie hudby. Dĺžku záberu určuje dej. Za kontrolu kvality zodpovedá autor spracovania. Nájdené chyby logiky, obrazu, animácie, textu a zvuku opraviť z vlastnej iniciatívy a opravu pred odovzdaním znova skontrolovať.

## 2026-12-30 – A4.10 · Rozsah schválenia a tempo súbojov

Schválenie sa týka predloženej zmeny. Ďalšie okná, povinné voľby a nové obrazovky potrebujú vlastné schválenie. Po páde Hydry otvoriť priamo schválenú odmenu v spodnom páse. Výber trojice pred ňou sa nesmie vrátiť. V testovacích verziách zachovať meranie FPS a ms vpravo hore.

Pre obe strany dodržať [časovanie v17](docs/PWA_V17.md) so svižným vypustením a zásahom, dlhšou prípravou a dozvukom. Pri pridávaní ďalších schopností používať rovnaké časovanie ako pri existujúcich a uplatniť ho len raz. Overiť aj prechody, porážky, prerušenie a návrat do hry.

## 2026-12-30 – 8A · Plán 19 častí a schvaľovanie

Príbeh sa pripravuje podľa [plánu 19 častí](docs/8A_PLAN_SCEN.md). Pred každou časťou overiť schválené predlohy, logiku záberov, prítomnosť hovoriaceho a nadväznosť efektov. Hudbu prednostne vyberať z dodaných skladieb Scotta Buckleyho. Pridať iba striedme ruchy. Každú celú časť vrátane úprav odovzdať v samostatnom ZIPe s videom. Ak má obsahovať voľbu, priložiť aj funkčný náhľad. Pred výrobou ďalšej časti počkať na schválenie. Viac častí naraz len pri výslovnej požiadavke. Schválenie filmu nezapína scény v hre.

## 2026-12-30 – A4.9 · Porážka patrí ku každému bossovi

Pri každom súčasnom aj budúcom bossovi pripraviť a zapojiť jeho animáciu porážky. Rešpektovať fyziku tela a polohu na bojisku. Jeden výsledok súboja spúšťa jeden záver pri priamom zásahu, horení aj odraze. Neviazať porážku na kartu ani konkrétneho útočníka. Zmenu fázy pri porážke nespúšťať. Pred ďalšou obrazovkou overiť dokončenie animácie, obmedzenie pohybu, pauzu a obnovu stavu bez opakovania účinku či odmeny. [Postup pre prvých dvoch bossov](docs/PWA_V16.md).

## 2026-12-30 – A4.5b · Spoločné pravidlá všetkých bojových animácií

- Pri desiatich hrdinoch používame spoločné pohyby a efekty pre obe strany. Karta, ulti, pasívka aj útok bossa určujú účinok a môžu si vybrať existujúci vizuálny štýl. Vykresľovanie pracuje s typom pohybu, silou, skutočným zdrojom a zoznamom cieľov. Nevytvárať animácie pre konkrétne ID karty, meno postavy, dvojicu, zostavu ani miesto. Rovnaké pravidlo platí pre zásah, blok, návrat, pád a smrť bez ohľadu na posledný úder.
- Hrdina, boss aj samotný efekt sa môžu objaviť na ľubovoľnom bode bojiska v oboch osiach. Kotvy dlane, úst, predmetu, jadra, hlavy a chodidiel sa merajú lokálne na ilustrácii a prevádzajú cez aktuálnu polohu a pózu. Povoliť aj samostatný bod v priestore. Voľný projektil po vypustení uchová miesto štartu. Pripojená reťaz alebo lúč sleduje pohyblivú kotvu. Poloha na obrazovke neurčuje identitu ani príjemcu zásahu.
- Zachovať schválené ilustrácie, fyziku tela a tematické detaily ako vymeniteľné podklady. Nová karta používa existujúci efekt, nová postava dodá vlastné podklady a kotvy iba raz. Overiť iného pôvodcu, iný cieľ, posun v X aj Y, preskupenie a vyradeného spojenca. Platí aj pre náhradné zobrazenie bez Canvasu a pre ďalšie bloky vrátane A4.6. [Rozhranie a rozsah kontroly](docs/A45B_ANIMACIE.md) majú prednosť pred staršími pokynmi k jednotlivým kúzlam.

## 2026-12-30 – Obsadenie príbehových scén

V kampani po zajatí vystupujú v príbehových scénach na strane hrdinov iba **Chronos, Aegis a Ember**, kým uložený stav nepotvrdí odomknutie všetkých desiatich. Dovtedy s akýmkoľvek bossom hovorí iba niekto z tejto trojice. Ak je dialóg priamo v boji, rešpektovať aj skutočnú prítomnosť hovoriaceho. Zachránené postavy môžu dostať dejovú úlohu až po potvrdení celej desiatky. Pri neznámom stave platí základná trojica.

Overiť všetkých sedem rôznych identifikátorov zachránených postáv v aktuálnej kampani. Číslo bossa, počet miest v zostave, voľba kryštálu ani odomknutie všetkých postáv dostupných v prototype nestačia. Pravidlo sa týka rozprávania. Nemení výber záchrany, odomykanie, bojové schopnosti ani civilný úvod pred zajatím.

Po schválení prológu V4 R4 platí pre ďalšiu príbehovú prácu [celý scenár kampane a dialógy 8A](docs/8A_SCENAR_KAMPANE.md). Prológ č. 2 [Prvá záchrana R4](docs/8A_PLAN_SCEN.md#záznam-02--prvá-záchrana-r4) je schválený ako samostatný film a interaktívny náhľad mimo hry. Pri geste musí byť pohyb zreteľne vidieť. Ak to podklad neumožňuje, zvoliť jasnú repliku v zábere hovoriaceho. Pre ďalšie pohľady na bossa zachovať jeho schválenú anatómiu a materiály. Návrh 8A.1 „Si prvá“ je vyradený. [Pravidlo účasti postáv](PROLOGUE_2.0.md#príbehové-scény-v-kampani) má prednosť pred staršími námetmi.

## 2026-12-30 – A3.5c · Živý boj a súkromná PWA v14

**Pravidlo pre celú hru.** Poradie kariet a kombinácie hrdinov môžu meniť účinok. Každé kúzlo vrátane ulti musí fungovať samostatne pri ľubovoľnej zostave aj pri páde spojenca. Efekt vychádza z vlastnej animovanej pózy, prostredia alebo skutočného cieľa. Pre bonus sa odovzdá číselná úroveň. Nezlučovať samostatné kúzla spojencov, nepožičiavať si ich farebné lúče, gestá či grafiku. Cielenú podporu viazať na aktuálneho príjemcu. Gesto a odozvu vyberať podľa typu pohybu a fyziky efektu. Toto pravidlo nahrádza staršie pokyny o prepájaní kúziel v A3.5b.

Na pôvodnej súkromnej adrese je nasadená [PWA v14](docs/PWA_V14.md). Vstupy Súboj a Test FPS používajú rovnaké kreslenie a pravidlá. Nová hra zachováva prológ č. 2. Zostavenie pre v14 je v `v2/live`. Pôvodný profil zostáva dostupný cez `?classic=1`. Režim merania nezapisuje do kampane.


## 2026-12-30 – A3.5b · Chronos v rôznych zostavách

Používateľ schválil [A3.5 · Veľká uzávierka](docs/A3_5_VELKA_UZAVIERKA.md). [Kontrola Chronosovej sady a zostáv](docs/A3_5B_ZOSTAVY.md) prešla v samostatných ukážkach. Kúzla nad hlavou nepreberať ako všeobecnú šablónu. Pri každej schopnosti vybrať zdroj, smer pohybu, gesto a odozvu podľa postavy a účinku. Príjemcov odovzdá súboj. Zdroj čítať z pózy alebo z bodu na bojisku podľa A4.5b. Ďalej Aegis a Validácia dát. Zatiaľ bez nasadenia.

## 2026-12-30 – A3.5 · Chronos a Veľká uzávierka

Používateľ schválil [A3.4 · Časová ozvena](docs/A3_4_CASOVA_OZVENA.md). Samostatná ukážka [A3.5 · Veľká uzávierka](docs/A3_5_VELKA_UZAVIERKA.md) čaká na posúdenie. Zachovať časovanie troch fáz a bonus iba za rôznych spojencov v aktuálnom ťahu. Po schválení uzavrieť kontrolu sady Chronosa a pokračovať Validáciou dát pre Aegis. Zatiaľ bez nasadenia a bez pridávania zvukov.

## 2026-12-30 – A3.4 · Chronos a Časová ozvena

Používateľ schválil [A3.3 · Súčet hodnôt](docs/A3_3_SUCET_HODNOT.md). Samostatná ukážka [A3.4 · Časová ozvena](docs/A3_4_CASOVA_OZVENA.md) čaká na posúdenie. Zachovať jeden priamy zásah vrátane bonusu. Po schválení pripraviť A3.5 · Veľká uzávierka ako trojfázovú ulti. Bez nasadenia a bez nového zvuku.

## 2026-12-30 – A3.3 · Chronos a Súčet hodnôt

Používateľ schválil [A3.2 · Požičaný čas](docs/A3_2_POZICANY_CAS.md). Samostatná ukážka [A3.3](docs/A3_3_SUCET_HODNOT.md) čaká na posúdenie. Po schválení pripraviť A3.4 · Časová ozvena podľa [K2.12d](docs/K2_12D_LADENIE.md). Zachovať samostatné rozlíšenie zásahu štítu a straty HP. Bez nasadenia.

## 2026-12-30 – A3.2 · Chronos a Požičaný čas

Používateľ schválil [K2.12d](docs/K2_12D_LADENIE.md). Pri ďalších návrhoch kariet platia hodnoty a podmienky z tohto bloku spolu s [K2.11](docs/K2_11_POZICANY_CAS.md). Staršie obrázky K2 zobrazujú pôvodné schopnosti. [A3.2](docs/A3_2_POZICANY_CAS.md) je samostatná animovaná ukážka na posúdenie. Po schválení pokračovať návrhom Súčet hodnôt. Zatiaľ bez nasadenia.

## 2026-12-30 – Android aplikácia · schválená ikona R5/1

Používateľ výslovne schválil [ikonu Architekta R5 č. 1](docs/visuals/office-nightmares-icon-r5-1.png) a požiadal uložiť ju do GitHubu spolu s požiadavkou na Android aplikáciu. [Samostatný plán Android](docs/ANDROID_APP_2.0.md) počíta s Capacitorom, inštalovateľným APK na priame testovanie a neskôr AAB pre Google Play. Nejde o schválenie nasadenia ani zmenu herného klienta; zachovať aktuálne herné checkpointy a pauzu nasadenia.

## 2026-12-29 – K2.12 · Užitočnosť a rozmanitosť kariet

Používateľ schválil Požičaný čas I a II namiesto Náhodnej vzorky. [K2.12](docs/K2_12_KONTROLA_KARIET.md) platí pre všetkých hrdinov pred animáciami ich kariet a opakovane pri rozšírení sád. Vyhľadať nepotrebné a príliš podobné karty. Čím menší vlastný prínos karty, tým vyššia priorita výmeny. Náhrady musia obohatiť rozhodovanie hráča.

## 2026-12-29 – K2.11 · Požičaný čas I a II

Používateľ odsúhlasil skúšku [Požičaného času](docs/K2_11_POZICANY_CAS.md) namiesto Náhodnej vzorky. Obe úrovne otestované mimo klienta. Pred A3.2 potvrdiť definitívnu podobu druhej karty. Bez nasadenia.

## 2026-12-29 – Schválenie A3.1 R2 a alternatíva k Náhodnej vzorke

Používateľ schválil [animáciu A3.1 R2](docs/A3_1_R2.md). Pred A3.2 počkať na rozhodnutie o druhej karte Chronosa. [Skúška obnovy energie](docs/K2_10_ENERGIA.md) zatiaľ nemení schválené pravidlá K2.1. Bez nasadenia.

## 2026-12-29 – A3.1 R2 · Absolútna hodnota a skúška Náhodnej vzorky

Schválená je gradácia intenzity útokov. [A3.1 R2](docs/A3_1_R2.md) je silnejší vizuál základného kúzla na posúdenie. Udržať priestor pre silnejšie karty a trojfázovú ulti. Vzorka má naďalej cenu 1 a doberá 2 alebo 3 karty podľa úrovne a miesta v ruke. Rozbor jej využitia nemení pravidlá. Bez nasadenia.

## 2026-12-29 – A3.1 · Chronos a Absolútna hodnota

[A3.1](docs/A3_1_ABSOLUTNA_HODNOTA.md) čaká na vizuálne posúdenie. Základom zostávajú A1, A2 a K2.1. Spomalený detail a popis vo videu slúžia len na kontrolu. Zachovať oddelenie od klienta, ukladania a zvuku. Bez nasadenia.

## 2026-12-29 – K2.9 · Kuchynka a návrat padlých

Kuchynku zaradiť na mapu výhradne po 3., 6. a 9. bossovi. Používateľ schválil [K2.9](docs/K2_9_KUCHYNKA.md). Kuchynka nahrádza bežnú odmenu jednou voľbou medzi úplným uzdravením družiny a vylepšením jednej karty na II. Zachovať povinné vynechanie súboja pri dostupnej náhrade, dočasný strop 75 % maximálneho zdravia a prenos 4 HP za každý núdzový návrat. Klient, ukladanie, grafika a nasadenie bez zmien.

## 2026-12-29 – K2.8 · Súhra kariet a bossov

[K2.7](docs/K2_7_ODMENY.md) je schválený. [K2.8](docs/K2_8_KOMBINACIE.md) uzatvára internú kontrolu prvých štyroch sád s oboma bossmi. Zachovať silu kariet, 80 a 136 HP bossov a päť kariet pri dostatočnom počte živých hrdinov. V A3 najprv ukázať samostatnú animáciu kúzla. Bez nasadenia.

## 2026-12-29 – K2.7 · Odmena po víťazstve

[K2.6](docs/K2_6_ULTI.md) je schválený. [K2.7](docs/K2_7_ODMENY.md) je návrh na posúdenie. Používa hodnoty z K2.1 až K2.4 a vizuálny základ R2.2. K2.8 bude samostatná interná kontrola. Pokračuje zákaz nasadenia.

## 2026-12-29 – K2.6 · Pasívky a ulti

[K2.5](docs/K2_5_KARTY_NA_BOJISKU.md) je schválený. [K2.6](docs/K2_6_ULTI.md) je návrh rozhrania na schválenie. Simulátor počíta náhľad bez zmeny ťahu a bez doberania kariet. Zachovať oddelenie od klienta, existujúce uloženia aj pozastavené nasadenie.

## 2026-12-29 – K2.5 · Karty na bojisku

Používateľ schválil sady Ember a Elixir. Schválených je prvých [16 kariet](docs/visuals/k25-cards.webp) pre štyroch hrdinov. [K2.5](docs/K2_5_KARTY_NA_BOJISKU.md) je samostatný návrh ich zobrazenia na bojisku. Schválenie kariet a schválenie animácií A3 sledovať samostatne. Zachovať pozastavené nasadenie.

## 2026-12-29 – K2.2 · Aegis

[Chronos K2.1](docs/K2_1_CHRONOS.md) má schválenú sadu a postup Maticového súčinu 2 × 8 → 2 × 9. Pre nové sady používať rovnakú šablónu. [Aegis K2.2](docs/K2_2_AEGIS.md) je schválená vrátane Zastupovania 11 → 13. Pri ďalších simuláciách so Zastupovaním zapnúť `rememberRedirect:true` podľa K1.3. Schválenie návrhu kariet samo osebe nespúšťa nasadenie ani neschvaľuje nové animácie A3.

## 2026-12-29 – K2.1 · Chronos a obnova zdravia

Súboje, náročnosť a kombinácie testovať interne. Používateľovi neposielať skúšobné HTML na testovanie súbojov, pokiaľ o to výslovne nepožiada. Predkladať najmä grafické návrhy, viditeľné zmeny a stručné závery. Pravidlá pre K2 vychádzajú z piatich kariet na začiatku ťahu, obnovy polovice stratených HP po výhre a Keepera so 136 HP a Posledným podpisom. Prednosť má [aktuálny záznam K2](docs/K2_1_CHRONOS.md) pred staršími alternatívami. Karty spracovať po jednom hrdinovi. Bez nasadenia.

## Voľba modelu pred vývojovým blokom
Pred každým blokom a podblokom povedz používateľovi, ktorý model a akú úroveň rozmýšľania odporúčaš na danú prácu. Výber robí používateľ. Pre A0 a A1 odporúčanie Astra 6.3 s veľmi vysokým rozmýšľaním.

## 2026-12-29 – Ukážka A0 a A1
[Samostatná skúšobná scéna](v2/lab/a01) je schválená vrátane animácie Chronosa a Hydry. Samostatná [ukážka A2](v2/lab/a2) je schválená. [K1 – možnosti kartového boja](docs/K1_MOZNOSTI.md) sú podkladom na diskusiu. Najprv vybrať mechaniky kariet, až potom rozhodnúť o veľkosti ruky (4, 5 alebo 6) a balíka. Všetkých 16 kariet zostáva testovacích. Bez nasadenia a zmien zvuku. [Plán kariet a animácií](docs/ANIMACIE_2.0.md#karty-vsetkych-hrdinov) zaraďuje K1 a K2 pred A3. Každá karta má čitateľne ukázať účinok cez zdieľaný pohyb podľa A4.5b. Všetkých 16 kariet prototypu slúži iba na vyskúšanie hry. Stav nových sád K2 sa vedie po jednotlivých hrdinoch. V K1 a K2 vychádzať z úloh hrdinov a posudzovať aj úplne nové návrhy. Schválený vizuál R2.1, odmeny R2.2 aj pauza nasadenia zostávajú v platnosti.

## 2026-12-29 – Víťazstvo R2.2 a plán animácií
[Schválené odmeny R2.2](docs/visuals/vitazstvo-R2.2.png) nadväzujú na bojisko R2.1 bez zmeny mierky. Vylepšenia ukazujú pôvodnú a novú hodnotu, nové karty nesú NEW. [Plán A0 až A6](docs/ANIMACIE_2.0.md) čaká na realizáciu. Iba dokumentácia, zvuky a súkromná verzia 13 bez zmien. Nasadenie pozastavené.

## 2026-12-29 – Schválená šablóna všetkých súbojov
[Bojisko R2.1](docs/visuals/bojisko-R2.1.png) je finálna predloha R2 s kryštálom priamo v dlani Aegis. Nahrádza návrh R1. Nasadenie pozastavené na pokyn používateľa. Súkromný playtest zostáva vo verzii 13.

Pri každom bossovi zachovať väčšiu arénu, kompaktný spodný panel približne vo štvrtine výšky, menšie karty v jednom rade, ukazovatele životov, avízo útoku a tmavomodré tlačidlá so zlatým rámovaním podľa menu R6. Prostredie a boss sa menia podľa súboja. Kúzla ukotviť v dlaniach postáv.

## 2026-12-29 – P12.2 Prvá záchrana R2
- Podľa používateľa je schválené hlavné menu R6 základom tlačidiel naprieč hrou. Na nových stránkach aj kartách opakovane používať rovnaký tmavomodrý rám so zlatou dvojlinkou a zrezanými rohmi, zlaté pätkové popisy a rozžiarený jantárový aktívny stav. Referencia v prologue-prototypes/story02/scene.html. Zachovať nenápadné ovládanie počas prehrávania a polygonálnu typografiu dialógov.

## Anatomická kontrola I4.R7 (29.12.2026)
- Kontrolovať celé končatiny, nielen prsty: rameno → lakeť → predlaktie → zápästie → dlaň, aj pomocnú ruku pri boku. Žiadne osamotené ruky alebo premeny anatomického napojenia počas GIF. Každú snímku vizuálne overiť pred predložením, uviesť neviditeľné časti. R7 vychádza z originálneho idle postoja, nie odmietnutých výstupov.

## Pohybové pravidlo I4.R6 (29.12.2026)
- Chronosov pôvodný účes podľa aktívneho schváleného sprite, okuliare, brada, oblečenie a červený Σ prívesok sú identitné konštanty. Pri animácii sa nesmie meniť anatómia prstov, počet prstov, silueta dlane či zápästia medzi snímkami. Prirodzený minimálny pohyb: stabilné chodidlá, mierne pokrčenie kolien a reakcia trupu/ramien proti konkrétnemu výboju alebo nárazu; žiadne posúvanie, prehnané gestá ani náhodná zmena ruky, z ktorej vychádza kúzlo. Ak sekvencia zlyhá, vytvoriť nový návrh podľa originálu, nie opravovať odmietnutý GIF. Pred produkciou schváliť ukážku; po schválení kontrolovať každú snímku.

## Prológ a príbehovka 02 (29.12.2026)
Schválený príbehový kontrakt a 2.5D produkčný brief: [PROLOGUE_2.0.md](PROLOGUE_2.0.md). Pri story vetve rešpektovať časový master V1, súkromné schválené referencie desiatich hrdinov a interiér kancelárie; po prológu pôvodné menu a pôvodná menu hudba. Výber prvej záchrany až po Nová hra. Dokumentovaný cieľ plnej kampane nemení aktuálny rozsah MVP ani bojový checkpoint.

## Nadradené rozhodnutie používateľa (28.12.2026): ilustrované kartové RPG
**Jediná záväzná výtvarná predloha je posledný dodaný obraz boja s Excel Hydrou, Aegis/Chronos/Ember a piatimi kartami.** Používateľ chce čo najpresnejšiu zhodu celej hry s týmto obrazom. Vizuál a karty majú prednosť pred technológiou animácie. Kvalitné vrstvené 2D ilustrácie so vzhľadom detailnej štylizovanej 3D maľby sú finálny smer. Žiadny ďalší model-first, Blender, GLB, rigging, Quaternius, retarget ani generovanie old-style assetov. Staršie prototypy a rozporné výtvarné zadania sú archív, nie backlog. Vetva `backup/v2-before-illustrated-20261228` zachováva stav pred zmenou; privátne 3D zálohy nezverejňovať.

- **Výhradne landscape:** pri otváraní na výšku neukazovať interaktívnu hru, iba výzvu na otočenie; fullscreen sa pokúsi zamknúť orientáciu na šírku, pri obmedzeniach prehliadača funguje manuálne otočenie bez resetu. Privátny 2.0 playtest oddelene od verejného 1.x. Landscape 16:9: detailná nočná kancelária, dominantný boss, trojica hrdinov zozadu/3/4, svietiace kruhy, kompaktné zdravie/intencie hore, výrazné zdobené ilustrácie kariet dole; tmavomodrý HUD, zlaté akcenty.
- Postavy môžu byť statické. Namiesto 3D modelu vyrábať potrebné obrazové kľúčové pózy (idle, cast/attack, guard, hit, defeat; podľa potreby victory) s konzistentným outfitom, tvárou, proporciami, perspektívou, svetlom a zarovnaním chodidiel. Efekty ako štíty, projektily, matematika a oheň vrstviť samostatne; animovať len tam, kde to podporuje vizuál. Netreba 100 obrázkov na jednu animáciu.
- Chronos károvaná hnedá košeľa, tmavé nohavice, okuliare, brada, hnedé vlasy, červené matematické symboly a Σ podľa poslednej predlohy; Aegis šedý vrch, béžové nohavice, modrá ochrana; Ember blond bob, červený vrch a šál, tmavé nohavice, oranžový oheň; Elixir zelené hojenie. Nevnášať nekonzistentné staré dizajny.
- Ulti / špeciálne schopnosti: tri odlišné obrazové kľúčové pózy (príprava, zhromažďovanie energie, vypustenie), dlhšia animácia, energiu viditeľne zbierať z okolia, silný tematický vrstvený efekt; bežné karty nech sú kratšie. Nemeň pravidlá ani cenu bez zadania.
- Každá karta má vlastnú kvalitnú, významovo relevantnú ilustráciu, energetickú cenu, slovenský názov a skutočný dynamický účinok. Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená. Priorita: čitateľnosť na mobile a pôsobivý art.
- Prvé MVP ostáva 4 hrdinovia, 2 bossovia, 12 štartovných + 4 odomykateľné karty, tri postavy v súboji. Po schválení prvého ilustrovaného výrezu pokračovať ďalšími vizuálmi v tom istom štýle. Nevyžadovať schválenie samostatných 3D modelov; nepredkladať zbytočné koncepty; predkladať funkčné vizuálne podbloky.
- Externé assety len bezplatné s jasnou licenciou umožňujúcou úpravy, komerčné použitie a redistribúciu; preferovať originálne projektové ilustrácie. Evidencia pôvodu a hashov, bez skutočných mien kolegov a súkromných fotografií v public repozitári.

## Poznatky z playtestu 29.12.2026
- **Novší feedback k v10 má prednosť pred starším schválením:** I4.V4 vizuál bojových kúziel, I4.2a víťazstvo a starý HUD intent Hydry používateľ zamietol. Pred novým nasadením vyžaduje skutočné profesionálne polygonálne animácie, presný zdroj v otvorenej dlani (nie odhad podľa celej siluety), smer k reálnemu cieľu a ilustrované prémiové polia; návrhy najprv schváliť. I4.R3.0 pripravilo 5 obrazových referencií a 3 reálne pohybové štúdie (16 snímok/3,2 s). Nikdy neprehrávať kompozitný GIF s cudzím pozadím v boji, najprv vyrobiť samostatné transparentné sekvencie a overiť ukotvenie každej pózy. Nepovažovať unit test mechaník za schválenie umeleckej kvality. Nový vizuál má čakať na explicitné schválenie.
- Používateľ 29.12.2026 výslovne schválil všetky aktuálne I4.1c/d/e vizuálne návrhy vrátane Chronos R2, opravených modrých kruhov, prémiových kariet, Hydra ward, menu R6 a odmien. Schválenie sa týka vizuálneho smeru, nie zmeny enginu alebo balansu. R6 menu je aktívny, ďalšie schválené návrhy implementovať po samostatných podblokoch. Existujúca menu hudba používateľovi vyhovuje; ponechať ju.
- **Nové pravidlo vizuálnych zmien:** najprv predložiť obrazový návrh celého menu, hrdinských VFX, zvýraznenia oprávnených cieľov, boss štítov a rámy kariet; po používateľovom výslovnom schválení až implementovať. Náčrty archivovať oddelene od aktívnych assetov. Technické/audio opravy môžu ísť priamo do privátneho playtestu.
- Pri spojeneckej cieľovej karte zvýrazniť iba oprávnených spojencov intenzívnym modrým kruhom pod nohami, bez štvorca, rohov, obrysu tela alebo ďalšej bubliny. Chronosov červený Σ prívesok na krátkej zlatej retiazke musí byť konzistentný a viditeľný v každej póze a snímke útoku vrátane vypustenia. Nové vizuálne návrhy dokončiť a predložiť na výslovné schválenie pred implementáciou; R2 boj a Chronos R2 supersedujú staré chyby.
- Zachovať natívne proporcie všetkých arén a boss póz, používať rovnomerné škálovanie/crop a jasnú perspektívu: boss vzadu na podlahe, hrdinovia v popredí. Ochrana vizuálne smeruje k bossovi, nesmie zakrývať hrdinu veľkou modrou mriežkou. Dodatočné menu tlačidlá vizuálne zjednotiť s R5 rámami.
- V menu/výbere/detailoch použiť schválené tvárou viditeľné ilustračné pózy, nie zadné bojové sprity. V boji všetky postavy smerujú dovnútra k bossovi; vizuálna formácia nezávisí od poradia klikania, engine a výpočet cieľa ostávajú podľa ID.
- Menu hudba po povolenom dotyku/kliknutí; viditeľný stav prehrávania, neprepisovať uložené hlasitosti. Reálny posluch na mobile overiť. Odmeny musia byť skutočné ilustrované karty s aktuálnymi hodnotami, nie zoznam obyčajných tlačidiel.
 
## Vývojový workflow
1. GitHub `future255-top/office-nightmare` je zdroj pravdy. Načítaj AGENTS, ROADMAP_2.0, PROGRESS_2.0, BACKLOG, CHANGELOG, GAMEPLAY_2.0, HEROES a BOSSES; pre 1.x ROADMAP/PROGRESS.
2. Pokračuj v existujúcom engine na vetve `v2-3d` (historický názov vetvy, vizuál je už 2D). Zachovaj fungujúce mechaniky, príbeh, uloženia a separáciu 1.x. Nemeň balans bez zadania.
3. Pracuj po malých podblokoch. Zálohuj funkčný checkpoint pred zásadnou zmenou; neprepisuj živý 1.x playtest.
4. Testuj funkčné karty, výber cieľa, stav kampane, mobil/desktop, dostupnosť artu; pravdivo zaznamenaj obmedzenia. Nezamieňaj ilustráciu, mockup ani nepotestovaný asset za funkčnú hru.
5. Aktualizuj PROGRESS_2.0, PROGRESS, BACKLOG, CHANGELOG, podľa potreby ROADMAP a manifest, vytvor commit. Komunikuj po slovensky, predkladaj konkrétne výsledky na schválenie.
