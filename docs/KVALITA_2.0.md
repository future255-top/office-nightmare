# Office Nightmares 2.0 · Kvalita a hráčska cesta

[Roadmapa](../ROADMAP_2.0.md) · [Backlog](../BACKLOG.md#q1) · [Audit v21](AUDIT_21.md) · [Pravidlá súbojov](BALANS_2.0.md)

**31. 12. 2026.** Prológ č. 1 V4 R4 zostáva referenciou kvality, filmovej réžie a identity postáv. Menu R6 je východiskom ovládania. Zachovať [scenár](8A_SCENAR_KAMPANE.md), pôvodné identity a fungujúce mechaniky. Nevyhovujúci výstup vyrobiť znova podľa originálu. Samotné prefarbenie, filter či ďalšia dekorácia nestačia.

## Rozhodnutie o vizuálnom štýle

**Q1.0 je otvorené.** Po B10 a vždy pred prvým vizuálnym zásahom do hry sa zastaviť a spoločne vybrať smer. Aj ponechanie súčasného polygonálneho štýlu je rozhodnutie, ktoré musí používateľ potvrdiť. Samostatné koncepty možno hodnotiť mimo hry. Dovtedy zostáva podoba klienta aj jeho grafika bez zmien. Simulátor môže pokračovať nezávisle.

Porovnať súčasný štýl s vybranými návrhmi na rovnakej situácii. Vhodný je súboj pôvodnej trojice s Hydrou na šírku telefónu, s piatimi kartami a rovnakým avízom. Pri hodnotení oddeliť viditeľné vlastnosti návrhov od toho, čo bude treba overiť v pohybe.

| Otázka na rozhodnutie | Čo skontrolovať |
|---|---|
| Čo hráč prečíta počas útoku? | Cieľ, avízo, HP, energia a cena karty pri skutočnej veľkosti obrazovky. |
| Vynikne kúzlo aj v najjasnejšom zábere? | Silueta zosielateľa, dráha kúzla, zásah, čitateľnosť postáv a kontrast pozadia. |
| Udržíme jednotnú podobu celej hry? | Tie isté postavy v prológu, menu, boji, na kartách a pri záchrane. Pri zmene vyčísliť rozsah prerábok vrátane hotových scén. |
| Dá sa štýl spoľahlivo animovať na mobile? | Rozdelenie na vrstvy, opakovateľnosť pre desať hrdinov a bossov, pamäť a plynulosť na A36. Čo sa nedá posúdiť zo statického návrhu, označiť ako neoverené. |

Po výslovnej voľbe zapísať smer, rozsah, referencie a zoznam zachovaných alebo nahrádzaných častí. Až potom začať Q1.1. Konkrétne výtvarné pokyny nižšie opisujú súčasnú verziu a pri zmene smeru ich treba najprv zosúladiť s rozhodnutím. Zachovať príbeh, rozpoznateľnosť hrdinov a fungujúce mechaniky. Súkromné predlohy zostanú mimo repozitára.

**Názvoslovie.** V profile zobraz „Pasívna schopnosť“, v zozname pre tím „Pasívne schopnosti“. Pracovnú skratku vynechaj aj v príručke, výučbe, odmenách a scénach. Po každej zmene štýlu over dlhší názov v oboch vykresleniach boja a v profile zamknutého aj odomknutého hrdinu.

## Kritériá prijatia

Cieľ je **aspoň 9,5/10 v každej oblasti osobitne**, bez otvorených kritických a závažných chýb. Hodnotenie 4,5+ na Google Play je ambícia. Výsledok kontroly musí obsahovať podklady. Chýbajúci test označiť ako neoverený.

| Oblasť | Čo doložiť pred uzavretím |
|---|---|
| Obraz a animácie | Predloha vedľa výstupu aj oboch susedných záberov. Kontrola celého tela vrátane prstov, rekvizít, perspektívy, pozadia a medziľahlých snímok. |
| Dej a réžia | Divák vie, kto čo urobil a prečo, okrem zámerne odložených odhalení. Sedí smer, poloha, výraz, zranenie, čas na čítanie a prechod k ovládaniu. |
| Menu, navigácia a mobil | Rovnaké komponenty, slovenská diakritika, čitateľnosť bez priblíženia, dostatočné plochy dotyku. Späť, pauza, preskočenie a návrat bez straty stavu. |
| Súboje a výučba | Cena, cieľ, náhľad, výsledok, pasívna schopnosť a ulti sú zhodné. Dôležitý následok sa dá predvídať pred potvrdením. Rady rešpektujú aktuálnu ruku. |
| Postup a odmeny | Všetkých sedem volieb, porážky, remízy, vyradenie, výmeny, prerušenie a obnova. Žiadne slepé vetvy, duplicitné účinky či stratené odmeny. |
| Zvuk | Posluch na zariadení, nadväznosť, časovanie, uložená hlasitosť, stíšenie a ticho. |
| Výkon a stabilita | Čas do hry, trhanie, odozva, náročné ulti, pamäť a dlhšia relácia. Cieľ 60 FPS pri bežnom hraní na cieľovom mobile. Overiť aj obmedzenie pohybu, offline, nedostatok miesta a návrat z pozadia. |

Pri každom podbloku oddeliť tvorbu a kritickú kontrolu. Uložiť verziu, referenciu, testovací postup, zariadenie, očakávaný a skutočný výsledok, chyby a skóre dotknutých oblastí. Po oprave skúšku zopakovať aj s prechodmi do susedných častí. Pri opakovanom neúspechu zmeniť postup výroby. Priemer nemôže prekryť slabšiu oblasť. Vizuálny návrh ukázať pred implementáciou podľa projektových pravidiel. Súkromné referencie a záznamy zostávajú mimo verejného repozitára.

Najprv preveriť celú cestu cez Hydru, Elixir, Medzičas a Keepera. Na nej doladiť výtvarnú šablónu a prechody pred výrobou ďalších šiestich záchran. V Q14 pozorovať nových hráčov bez externej pomoci. Kde váhajú, čo neprečítajú, prečo prehrajú a či sa chcú vrátiť? Overiť aj zrozumiteľnosť mimo kancelárskeho kolektívu.

## Q1 Výtvarné predlohy

Pre všetkých desať hrdinov zostaviť schválené pohľady spredu, zboku, z troch štvrtín i zozadu. Evidovať tvár, siluetu, relatívnu výšku, účes, odev, topánky, doplnky vrátane strany tela, paletu, magické predmety, mieru polygonálnosti a stav zranení. Vždy sa vracať k pôvodným predlohám. Kontrolovať aj malé postavy, tiene, zdroj svetla a odrazy.

- **Chronos** podľa 01 približne 1:35 a 4:05. Dospelá hranatá tvár, výrazné obočie a brada, čierne okuliare, hnedá károvaná košeľa, tmavé nohavice. V bojovej podobe zachovať červené Σ na zlatej retiazke.
- **Aegis** podľa 01 okolo 0:34. Neutrálna sivá bunda s vysokým golierom, krémové široké nohavice, svetlé tenisky, kruhové náušnice, polmesiac a rovnaké hodinky na ľavom zápästí. Modrý je štít. Odlišovať svetelný odraz od zmeny odevu.
- **Ember** podľa 01 okolo 0:25–0:40 a 4:40. Asymetrický hranatý blond účes, ostré črty, bordový vrch, červený šál a tmavé nohavice aj v boji. Po úraze rovnaká strana, tvar a vývoj jazvy.
- Ostatné identity podľa [schválených hrdinov](../HEROES.md) a pôvodných civilných aj magických predlôh. Nemeniť tvár, vek ani odev pri zmene uhla alebo schopnosti.

## Q2 Spoločný vizuálny katalóg

Vytvoriť funkčný katalóg komponentov. Z neho čerpajú menu, hra, profily, Medzičas, mapa, nastavenia a potvrdzovacie okná.

- Najviac tri rodiny písma. Polygonálne pre film a kapitoly, fantasy pätkové pre menu, tlačidlá a názvy, ľahko čitateľné pre výklady a čísla. Určiť mierku, riadkovanie a zalamovanie pri slovenskej diakritike.
- Rám R6 s tmavomodrou výplňou, zrezanými rohmi a zlatou dvojlinkou. Jednotná hrúbka, ozdoby, odsadenia, medzery, zarovnanie, tiene, priehľadnosť a veľkosť ikon. Zlatá hlavná akcia, tmavomodrá vedľajšia, červená nebezpečná, sivá nedostupná. Samostatný ikonový variant. Pre každý definovať reakciu na dotyk, stlačenie, čakanie, deaktiváciu, animáciu a zvuk.
- Zlatá označuje výber a odmenu, modrá ochranu, tyrkysová energiu, zelená obnovu, červená škodu alebo riziko, fialová anomálie, väzenia a Architekta. Význam potvrdiť ikonou alebo textom.
- Späť a nastavenia na predvídateľnom mieste. Rovnaké zatváranie detailov a dialógov, ochrana rozbehnutej hry, systémové Späť na Androide. Na výšku iba výzva otočiť telefón. V režime na šírku rešpektovať výrezy, lišty a fullscreen.

## Q3 Spustenie a menu

| Situácia | Výsledok |
|---|---|
| Prvé otvorenie | Schválené intro Future Gaming R8 → 01 → hlavné menu. Po titulku nechať doznieť hudbu. |
| Dokončenie alebo preskočenie 01 | Zapísať príznak do profilu oddelene od kampane. Vždy skončiť v menu. |
| Prerušenie počas prvého 01 | Uchovať pozíciu a umožniť pokračovanie alebo preskočenie. |
| Ďalšie otvorenie | Po intre menu. Automaticky nespúšťať ani zbytočne nenačítavať 01. Pri návrate z pozadia obnoviť rozpracovaný stav. |
| Nová hra | Chrániť prepis rozohranej kampane potvrdením. Začať 02, zachovať archív, príznak úvodu a nastavenia. |
| Pokračovať | Obnoviť presný uložený stav vrátane nevybavenej voľby. |
| Postup | Jediné miesto na dobrovoľné prehratie dokončeného alebo preskočeného 01. Prehrávanie nemení kampaň, voľby ani odmeny. |
| Aktualizácia z v21 | Rozpoznať absolvovaný 01 aj podľa postupu starého profilu. Otestovať nedokončený úvod, prechod z 02, preinštalovanie aktualizácie a prvý štart bez kampane. |

Vyrobiť nanovo obraz Chronos proti Hydre v temnej kancelárii podľa 01. Ponechať kompozíciu, dominantný názov, hudbu a štýl tlačidiel R6. Jemný dych, látka vo vetre, pulzujúci rotujúci kryštál a čísla, tri nezávislé hlavy, oči, para, monitory, odrazy a málo prachu. Skúsiť vzácnu väčšiu reakciu hlavy a Chronosa po 20–40 s. Bez neustáleho približovania a blikajúceho pozadia. Skontrolovať aspoň dvojminútový pokojný pohľad, obmedzenie pohybu a zaťaženie.

## Q4 Od filmu k rozhodnutiu

Príchod → príbeh a predstavenie bossa → rovnaká miestnosť, mierka a svetlo počas prechodu do boja → súboj → jeden výsledok. Po výhre nadviazať na polohu bossa, vyrozprávať následky a prípadnú záchranu v poradí [scenára 8A](8A_SCENAR_KAMPANE.md), aktualizovať mapu a odovzdať hráčovi Medzičas alebo kuchynku. Prehra vedie k príprave. Menu sa otvára zámerne. Krátky názov kapitoly pomáha pri zmene prostredia.

- Doplniť do 02 reakcie namiesto opakovaných identických póz z 01. Otočenie úlomku v Chronosovej dlani, naklonenie Ember, dotyk svetla Aegis, odozva zvoleného kryštálu a tváre. Ukázať prechod zo sedu do stoja.
- Pri všetkých siedmich kryštáloch ponúknuť meno, úlohu, typickú schopnosť, karty a informáciu, kedy môže postava bojovať. Dočasne priznať zálohu. Cieľom je použiteľnosť každej prvej záchrany po dokončení jej sady. Poradie už uložených záchran nemení aktualizácia.
- Vysvetliť krátkym obrazom pomoc cez kryštál a jej ukončenie po boji. Nadviazať aj po páde hrdinu. Do potvrdenia siedmich rôznych záchran zostáva v príbehových dialógoch pôvodná trojica. Nevyrábať film pre každú kombináciu.
- Pozícia pri prerušení sa ukladá aj v 02. Pri opakovaní dovoliť preskočiť po najbližšie rozhodnutie bez preskočenia povinnej voľby. Ovládanie a stav zvuku zachovať pri prestrihu medzi klipmi. Nevkladať profil či menu doprostred príbehovej udalosti.

## Q5 Hydra

Zachovať morálnu dilemu, rozpad hrudného znaku, kľúč, mapu a reakciu na 3 → 4. Rozprávajúcej hlave dať vlastný pohyb očí a čeľuste, ostatným subtílne reakcie, krídlam a svetlu odozvu. Bojovú Hydru vyrobiť podľa filmu. Zjednotiť mohutnosť, krky, hlavy, farbu a znak ÷ vpravo namiesto +. Stlmiť neónovú podlahu, ponechať zelený kruh.

Po 0 HP odstrániť avízo hrozby, nespúšťať ďalšie nabíjanie ani radostné gestá pred posledným výdychom. Oheň dohasína, štít klesá, Chronos sleduje pád. Poradie po Hydre je posledný výdych → kľúč → jedna záchrana → správna vetva mapy → počítadlo a reakcia Ember a Chronosa → Medzičas. Prázdnu zasadačku s hodinami neukazovať dvakrát.

## Q6 Čitateľnosť súboja

- Výraznejšie kontaktné tiene, odrazy a odozva zásahov, stabilné chodidlá, zranenie v postoji, odlišné reakcie na spoločný zásah a prirodzený návrat do postoja. Zachovať [zdieľané pohyby a kotvy](A45B_ANIMACIE.md).
- Stlmiť neaktívne kruhy. Oprávnené ciele rozsvietiť, vybratý cieľ odlíšiť jemnou polygonálnou žiarou a očakávaným účinkom. Zväčšiť označenú kartu, vysunúť detail a uvoľniť priestor pre text na mobile. Panel pasívnych schopností nesmie zakryť rozhodujúce údaje. Stabilizovať ruku pri rýchlych vstupoch.
- **Ukončiť ťah** zreteľne odlíšiť počas animácie. Prijať nanajvýš jeden viditeľne čakajúci príkaz alebo ukázať neaktívny stav. Nikdy stratený dotyk na svietiacom aktívnom tlačidle.
- Ukázať, koľko štítu chýba, zásahy po ochrane, hroziaci pád a zmenu zámeru ešte pred použitím karty. Ochrana dát ukáže priebežne napríklad 7/18, 10/18, 18/18 a „Prerušené“. Pri Nadčase porovnať zostávajúcu energiu a nulu. Pri Podpise ukázať budúceho držiteľa, dodatočných 8 aj konečnú ujmu každého. Označiť začiatok druhej fázy.
- Poistku rozložiť na základ, počet plných blokov a odplatu. Odraz Aegis zobraziť zvlášť, polovica pohlteného poškodenia, najviac 8 v kontrolnom variante. Pasívnej schopnosti Aegis stačí aspoň jeden úplne pokrytý kladný zásah, ak Aegis prežije. Požičaný čas ukáže čistý zisk aj ďalší ťah. Úder štítom prepočítať podľa vlastného štítu. Oddeliť priamy zásah Súčtu od odpálených dávok a ukázať ostávajúce horenie. Vysvetliť aj pasívne schopnosti, ulti a bonus Časovej ozveny.

## Q7 Výučba

**Poradie výučby je pracovné.** Po [B8.5](BALANS_2.0.md#postupné-odomykanie-možností) a overení v B9 a B10 zosúladiť rady so schválenou mapou odomykania. Na Hydre učiť základy. Nové možnosti vysvetľovať až vtedy, keď ich hráč môže využiť. Preskočenie návodu nemení dostupnosť mechaník.

Na Hydre podľa skutočnej situácie raz krátko pozastaviť hru a zvýrazniť relevantnú časť. Postupne ukázať zámer a cieľ, ruku a energiu, ochranu (13 − 8 = 5), útok a cielenie, koniec ťahu, horenie a Súčet hodnôt, výber ulti pri 6/6 a prerušenie Ochrany dát. Hráč vykonáva akcie sám. Ak karta chýba alebo akcia už nedáva zmysel, radu odložiť.

Celú výučbu možno preskočiť a znova povoliť v nastaveniach. Pri nových bossoch dopĺňať iba nové pravidlá. Pri Keeperovi ešte pred minutím poslednej energie vysvetliť Nadčas. Medzičas, zostavu a upgrade odhaliť po Hydre, vybavenie fragmentov po Keeperovi, správu balíka pri Inboxe, kuchynku po ňom a III približne pri Dashboarde. Následky zranenia vysvetliť aj skôr, ak sa vyskytnú.

## Medzičas

**Q8 · Medzičas.** Vytvoriť samostatné prostredie zastavenej kancelárie so stolom, vznášajúcimi sa kartami, papiermi, úlomkami a tlmeným svetlom. Po Hydre zelené doznievanie, po Keeperovi zlato a ručičky. Výtvarný motív sám osebe nepridáva Chronosovi dejovú schopnosť.

V jednej súvislej obrazovke ukázať obnovu a zranenia, voliteľný profil, nasledujúcu zostavu a jej silné aj slabé stránky, oprávnených príjemcov, výber karty, potvrdenie a pokračovanie. Po voľbe tímu nechať hráča porovnať útok, obranu, liečenie a stratené kombinácie. Uplatniť [pravidlá odmien aj návratu po prehre](BALANS_2.0.md#medzičas).

**Cena návratu.** Po náhľade obnovy ukázať odpočinok, limit zdravia zraneného, kto poskytuje HP a kto sa vracia. Pri zmene zostavy hneď prepočítať hodnoty ešte pred potvrdením. Na [rozdaní 1028](AUDIT_21.md#zrozumiteľnosť-návratu) má Chronos po výhre 2 HP, po obnove 17 HP a pri dvoch návratoch odovzdá 8 HP. Pri nástupe Elixir odovzdá každý z dvojice iba 2 HP. Po opakovaní či obnovení pozície nesmie prenos prebehnúť znova.

Pri upgrade dať vedľa seba dve veľké karty. Ukázať cenu, cieľ, aktuálnu a novú úroveň a zvýrazniť iba rozdiely, napríklad 8 → 10, +25 % pri rovnakej cene. Pri výmene porovnať aj odchádzajúcu kartu a stratu odpálenia ohňa. Po potvrdení zdvihnutie, energia po okrajoch, zmena rámu, zvuk a návrat do balíka. Zreteľné I/II/III, nová karta a stav v balíku aj bez detailu. Overiť obnovu pred a po potvrdení bez dvojitej platby.

## Q9 Sedem oslobodení

Vyrobiť nové krátke scény po približne 8–10 s. Raz rozbiť kryštál, nadviazať svetlom, ukázať dych, prvý krok, emóciu, gesto a reakciu prostredia. Oslobodená postava je sama. Zachovať siluetu, mierku a svetlo. Odstrániť ostré obdĺžniky v rozmazanom pozadí a opakované pózovanie s rovnakými črepmi. Text musí mať oporu v obraze. Neviazať gesto na poradie záchrany alebo konkrétneho bossa.

| Hrdinka | Filmový moment |
|---|---|
| Elixir | Nadýchne sa, zachytí kvapku nad dlaňou či fľaštičkou. Druhá príde o úder srdca neskôr. |
| Oracle | V črepoch sa mihnú rôzne možné budúcnosti. |
| Hex | Na prázdnej strane sa vypáli prvá runa. |
| Aurora | Teplé svetlo sa rozleje od chodidiel cez tmavú miestnosť. |
| Volt | Výboj rozsvieti rad kancelárskych svetiel. |
| Nexus | Palica spojí úlomky svetelnými vláknami. |
| Nox | Zastaví sa a jej tieň dokončí pohyb s oneskorením. |

## Q10 Deadline Keeper

Obe filmové časti vyrobiť nanovo. Zachovať dialógy, schválený dizajn bossa a [poradie odhalení](8A_SCENAR_KAMPANE.md#2-the-deadline-keeper). Časy sú orientačné pozície v samostatných klipoch v21.

| Miesto | Kontrola pri novej výrobe |
|---|---|
| 04a 0:00–0:05 | Odstrániť tri bojové kruhy z prázdnej zasadačky. Udržať geografiu priestoru. |
| 04a 0:12–0:19 | Text mimo ciferníka, dostatočný kontrast. Rozličná rýchlosť, spätný chod a zastavenie hodín. |
| 04a 0:20–0:25 a 0:35–0:39 | Dve rozdielne reakcie dospelého sústredeného Chronosa. Odstrániť opakovaný úsmev s bradou v ruke. |
| 04a 0:39–0:46 | Detail sekundovky, prsty, úplné zaklapnutie, kovový zvuk, stop hodín, ticho a posledná replika. Opätovné otvorenie v boji ukázať. |
| 04b 0:04–0:11 | Tri skutočné prechody cez prah. Prst pred stlačením zostáva mimo tlačidla. |
| 04b 0:12–0:17 | Napnutie článku, časový tlak, potvrdenie na paneli a jediné stlačenie. Žiadny úsmev. |
| 04b 0:18–0:33 | Čitateľná poloha skla a štítu v zužujúcej sa medzere, zásah zápästia, dokončenie prechodu a až potom uzáver. |
| 04b 0:34–0:59 | Chronos aj Ember v štýle 01. Pri zásahu sa javí ľavé zápästie s priečnou ranou, v dialógu pravé s pozdĺžnou. Vybrať jednu stranu a tvar, preniesť do druhej kamery aj kuchynky. Rozlíšiť obe reakcie Ember. Vrátane záberu 0:50–0:53 skontrolovať ľavé hodinky Aegis. |
| 04b okolo 1:06 | Po Architektovi ukázať pôvod druhého kľúča alebo zrozumiteľný prenos ku kryštálu. Vyhnúť sa nevysvetlenému návratu na Hydrinu podlahu. |

**Poradie úniku.** Rozpad hodín → vlna → prah prekročí Chronos, potom Ember a napokon Aegis (detail tenisky) → fyzický displej EVAKUÁCIA 3/3 → napnutý článok → Chronos kontroluje displej, priblíži prst a raz stlačí → dvere sa zatvárajú → reťaz povolí → Aegis zbadá Ember a vloží štít → medzera sa zužuje → Ember prejde, poraní sa, prejde posledná noha → uzáver → náraz na sklo → ticho a rozhovor. Zostať pri pohľade Chronosa. Dôvod návratu, členok a navijak ukázať až po Overlordovi.

## Q11 Postup a profily

Oddeliť **Cestu** cez bossov od **Väzení** so siedmimi kryštálmi, menami, stavom a aktuálnym cieľom. Zachovať správnu jednotlivú vetvu mapy. Počet ohrozených osôb 3 → 4 a Evakuácia 3/3 majú odlišný význam a grafiku. V Postupe sprístupniť archív a chýbajúce výzvy. Pri konci druhej kapitoly v rozpracovanom vydaní jasne pomenovať dostupný rozsah, ukázať 2/7 a zachovať uloženie.

Profily vyrobiť nanovo s prednými portrétmi, bez rozmazaných výplní. Pri mene uviesť úlohu a dostupnosť vrátane zálohy. Zobraziť pasívnu schopnosť s podmienkou, tri základné karty, výmenu, ulti, aktuálnu úroveň a členstvo v balíku. Odomknutý profil sám osebe neoprávňuje nastúpiť do boja.

## Hlášky v boji

Pri Q2 navrhnúť vzhľad, v Q6 spúšťače a v Q14 preveriť načasovanie. Krátke slovenské výmeny v existujúcom súboji bez nových scén, nutnosti kliknúť a dodatočného čakania. Tmavá priesvitná polygonálna bublina, tenký farebný rám a ukazovateľ k hovoriacemu. Najviac dva riadky naraz, jemný nástup a automatické zmiznutie. Nezakrývať životy, karty ani útok. Filmové repliky zostávajú bez bublín.

- Pripraviť približne 15–25 situácií na bossa, obvykle najviac 2–3 výmeny na súboj. Striedať varianty. Obmedziť posmech po opakovaných prehrách. Pri vážnych momentoch a počas výučby ustúpiť. Architekt zostáva chladný.
- Udalosti zahŕňajú prvé stretnutie, ďalší pokus, viac prehier, silný zásah, úplný blok, ulti, posledného živého hrdinu, posledných 10 % HP bossa, kombináciu a špeciálnu mechaniku. Vždy overiť skutočne prítomného živého hovoriaceho. Do „Opäť desiati“ rešpektovať obsadenie dialógov s bossom podľa 8A. Ak niet oprávneného partnera, repliku vynechať.
- **Tón postáv.** Chronos suchý sarkazmus, Aegis stručný pragmatizmus, Ember drzosť, Elixir láskavá irónia, Oracle narážky na budúcnosť, Hex čierny humor, Aurora nadmieru optimistická, Volt netrpezlivá, Nexus organizačný humor, Nox úsporná a chladná.

| Situácia | Námet na krátku výmenu |
|---|---|
| Keeper, prvý návrat | „Zase si tu? Myslíš, že tentoraz ma porazíš? Na to zabudni.“ Chronos „Minule si tiež tvrdil, že je to posledný termín.“ |
| Keeper, druhý návrat | „Vy tu dnes plánujete aj spať?“ Ember „Záleží. Preplácaš nadčasy?“ |
| Keeper, tretí návrat | „Koľkokrát ešte?!“ Chronos „Mám čas.“ |
| Nadčas | „Dnes zostávate dlhšie!“ Aegis „Ja mám už vypnutý počítač.“ |
| Prerušená ochrana Hydry | „Tento výsledok mi nevychádza!“ Chronos „Skús zamknúť bunky.“ |
| Silný zásah Hydry | Tri hlavy postupne „Kto z vás to počítal?!“ „Ja som to len skopírovala.“ „Ja som bola na obede.“ |
| Inbox | „Máte 847 neprečítaných správ!“ Ember „Označiť všetko ako prečítané.“ Boss „Čože?!“ |
| Dashboard | „Vaše dáta sú zastarané!“ Chronos „Viem. Gateway zase nejde.“ |
| SAS | „Tvoje výpočty budú trvať večne!“ Chronos „Tak to pustím cez noc.“ |
| Meeting | „Táto porada potrvá iba päť minút.“ Aegis „Klamár.“ |
| Auditor | „Máte na toto písomné schválenie?“ Ember „Mám screenshot z Teamsu.“ |
| Hallucination | „Som si na 100 % istý, že ste prehrali.“ Chronos „Over si zdroje.“ |

## Q12 až Q14 Zvuk, výkon a vydanie

Zladiť hlasitosť filmov a slučiek, plynulo ich prepojiť. Doplniť primerané zvuky tlačidiel, kariet, kúziel, odrazu, zásahov, blokov, prasknutia štítu a bossov. Rozlíšiť ulti a bežný útok. Zachovať hudbu menu, filmové ticho, voľby hráča a oprávnenia na použitie zvuku.

Najprv pripraviť aktuálne potrebné zdroje. Spustenie pripraveného súboja nesmie neobmedzene čakať na všetky filmy. Zaviesť časové limity, zrozumiteľný stav pri chýbajúcom mieste, bezpečný návrat a uvoľnenie prehrávača. Počas boja nesťahovať ani nedekódovať budúce filmy. Overiť prvý aj opakovaný štart, súkromnú PWA a [Android](ANDROID_APP_2.0.md).

Po dokončení B10 preveriť všetky cesty v prvých dvoch kapitolách vrátane prvého spustenia, všetkých dostupných zostáv, reštartu, návratu z archívu, prepísania kampane a prechodu zo starej verzie. Rozšírenie o tretiu kapitolu nasleduje po kontrole Q14. Nasadenie má samostatné rozhodnutie.
