# Office Nightmares 2.0 · Súboje a rast tímu

[Plán](../ROADMAP_2.0.md) · [Úlohy](../BACKLOG.md#b1) · [Diskusia B8.5](#b85--herný-dizajn-a-vyhodnotenie-simulácií) · [Merania v21.0](AUDIT_21.md) · [Spracovanie v hre](KVALITA_2.0.md)

**Rozhodnutie z 31. 12. 2026.** Najprv prepočítať celú kampaň od Hydry po finále. B1–B10 prebiehajú mimo hráčskej verzie, bez novej grafiky, filmov a nasadenia. Celý rozsah má spoločný model, práca sa delí na malé testovateľné kroky. Schválený je smer, poradie a pravidlá na vyskúšanie. Číselné hodnoty, prahy, počty slotov a príklady účinkov sú východiská na meranie. Výsledok B10 musí rozlíšiť prijaté a zamietnuté varianty.

Cieľom je, aby hráč po tesnej prehre vedel pomenovať svoje rozhodnutie, vyskúšal iné poradie, zostavu alebo odmenu a mal dôvod dokončiť výzvu. Cesta bez opakovaného zbierania bonusov musí zostať hrateľná.

## Hrdinovia

Východisko pre B1–B3 tvorí [katalóg v21](../v2/campaign/catalog.mjs), [pravidlá súboja](../v2/live/combat.mjs) a [posledné ladenie](K2_12D_LADENIE.md). Nasadené sú prvé štyri bojové sady. Ostatných šesť má návrhy v profile. Nižšie je inventár, ktorý treba spoločne vyhodnotiť.

| Hrdina a úloha | Tri úvodné karty | Na výmenu | Pasívka / ulti |
|---|---|---|---|
| Chronos · čas a energia | Absolútna hodnota, Požičaný čas, Súčet hodnôt | Časová ozvena | Presný súčet / Veľká uzávierka |
| Aegis · obrana | Validácia dát, Úder štítom, Záložná kópia | Zastupovanie | Pamäť kryštálu / Nedobytný archív |
| Ember · oheň a odraz | Chybná formula, Prehriatie, Tepelná poistka | Krycí oheň | Žeravé jadro / Kolaps serverovne |
| Elixir · liečenie a štíty | Prenos zostatku, Delená dávka, Dvojité sérum | Automatická obnova | Druhá dávka / Núdzová obnova |
| Oracle · predvídanie | Veštba, Zlé znamenie, Súhvezdie | Dve cesty | Predtucha / Druhá budúcnosť |
| Hex · kliatby | Zápis do knihy, Pečať, Putá | Dodatok | Drobné písmo / Zakázaná kapitola |
| Aurora · svetlo a obnova | Slnečný kotúč, Úsvit, Svetelné krídla | Nový deň | Prvé svetlo / Polárna žiara |
| Volt · reťazové útoky | Výboj, Reťazový blesk, Hromozvod | Kondenzátor | Iskrenie / Búrkový front |
| Nexus · prepojenie tímu | Spojenie, Sieť, Pulz | Dvojitý uzol | Väzba / Spoločná sieť |
| Nox · údery z tieňa | Obsidián, Dve dýky, Úkryt | Zhasnutie | Bez stopy / Zatmenie |

### B1.1 · pracovný katalóg hrdinov

Simulátor používa izolovaný [katalóg B1.1](simulations/b1-heroes.mjs), ktorý obsahuje všetkých desať hrdinov, zdravie, úlohu, slabinu, okamih dostupnosti a odhad prínosu pri skorej aj neskorej záchrane. Po oprave B2.3 sa maximá párujú podľa identity v boji. Aegis má 48 HP, Chronos 32 HP, Ember 28 HP a Elixir 34 HP. Zdravie a prínosy šiestich rezerv sú výslovne označené ako pracovné hypotézy. Tento krok nemení `v2/live`, `v2/campaign` ani živý balans.

Kontrola [b1-heroes.test.mjs](simulations/b1-heroes.test.mjs) vyžaduje desať jedinečných identifikátorov, presné poradie odomknutia `Elixir → Oracle → Hex → Aurora → Volt → Nexus → Nox`, tri postavy na začiatku a desať po siedmich záchranách. Trasy overuje B1.2.

### B1.2 · trasy a prípustné zostavy

[Simulátor trás](simulations/b1-routes.mjs) oddeľuje poradie prvej voľby od hráčskeho klienta. Pre každého zo siedmich hrdinov vytvorí vlastnú trasu s rovnakou sadou rezerv, ale s vybraným hrdinom na prvom mieste. `unlockedFor(route, rescueCount)` vracia základnú trojicu a presný prefix trasy; teda 3 hrdinovia pred záchranou, 4 po prvej a 10 po siedmej. `validParties` potom vypočíta len trojice z dostupného rosteru s kladným maximálnym zdravím. Aktuálne zranenia pri výbere zostavy kontroluje [B3.2](#b32).

Kontrola [b1-routes.test.mjs](simulations/b1-routes.test.mjs) prechádza všetkých sedem trás, ich jedinečnosť, rast rosteru pri každom kroku a počet všetkých zdravím prípustných trojíc. Ide o matematický model pre B1–B10; živé hodnoty, uloženia a zobrazená dostupnosť postáv sa týmto krokom nemenia. Hypotetické zdravie šiestich rezerv ostáva označené `provisional`.

### B2.1 · katalóg kariet

[Izolovaný katalóg](simulations/b2-cards.mjs) obsahuje 30 základných kariet a 10 dodatočných kariet, presne štyri na každého hrdinu. Každá karta nesie náklad, cieľ (`boss`, `team`, `ally` alebo `none`), typ účinku, trvanie, úrovne I/II/III a pravidlo výmeny. Základná karta sa nemení odmenou; dodatočná karta môže po odmene nahradiť jednu kartu rovnakého hrdinu pri zachovaní veľkosti balíka.

Pri 16 hrateľných kartách sa kontrolujú stabilné ID, výber cieľa a [účinky I/II](simulations/b2-combat.test.mjs). Pôvodný [test](simulations/b2-cards.test.mjs) používal staršie návrhy K2.1 až K2.4. B2.3 ho nahradil kontrolou údajov celej kampane. Katalóg je oddelený od hráčskeho klienta.

### B2.2 · audit a spoločný read model

[Audit](simulations/b2-card-audit.mjs) kontroluje úplnosť a presné duplicity naprieč všetkými tromi úrovňami. `cardRecord(id,tier)` je jediný normalizovaný záznam a `viewModels` z neho odvodzuje rovnaké údaje pre simuláciu, náhľad, odmenu a archív. Tým sa zabráni tomu, aby sa neskôr menil text, cieľ, náklad alebo pravidlo výmeny iba v jednom okne.

Audit B2.2 nenašiel duplicity ani kartu, ktorá by bola v I/II/III úplne bez zmeny. Toto je kontrola dát, nie schválenie balansu: rezervy a III sa ešte musia premerať v B8–B10. Read model ostáva mimo `v2/live`.

### B2.3 · Kontrolný variant pred pasívkami a ulti

[Meranie](AUDIT_21.md#kontrola-b23) porovnáva simulátor s [profilmi kampane](../v2/campaign/catalog.mjs) po úpravách v [bojovom engine](../v2/live/combat.mjs). Simulátor neimportuje klienta. Spojenie s hráčskou verziou je iba v testoch. Kľúč určuje kartu po výmene, ID hrateľnej karty je stále aj pri zmene názvu. Cieľ v údajoch zodpovedá voľbe hráča. Účinok môže zasiahnuť aj ďalšie postavy.

| Karta | I → II | Podmienka overená v boji |
|---|---|---|
| Požičaný čas | 2 → 3 energie späť | Cena 1, ďalší ťah o 1 energiu menej. |
| Časová ozvena | 8 → 10 | Pridá najviac 5 z priameho útoku bezprostredne predchádzajúcej karty. Pôžička nadviazanie preruší. |
| Úder štítom | 4 → 6 | Vlastný štít pridá 3 a ostane zachovaný. |
| Krycí oheň | 4 → 5 | Jedna dávka ohňa do limitu štyroch. Pri plošnom útoku po zaplatení dostane vybraný hrdina štít 4. |
| Delená dávka | 2 → 3 HP | Lieči živých, vybraný získa navyše až 3 HP. |
| Dvojité sérum | 6 → 8 | Bez horenia doplní až 2 HP zranenému s najmenej HP. Pri horení pridá 10 k útoku, nelieči a oheň ponechá. |

Veštba v profile Oracle stojí 1 energiu. Putá pri kliatbe štít obídu a ponechajú ho na mieste. Obe sú súčasťou 24 rezervných návrhov. Všetky úrovne III sú označené `provisional`, vrátane variantov upravených po výmene kariet. Ich číselné a taktické účinky treba zmerať. Rovnaké údaje vracia aj simulovaný profil a predstavenie pri záchrane.

- Pre každú postavu definovať zdravie, úlohu, slabinu, okamih odomknutia a prínos aj pri skorej aj neskorej záchrane. Skontrolovať 45 dvojíc a 120 trojíc. Pri simulácii kampane pripustiť len dostupné a zdravím prípustné zostavy.
- Pre 30 základných a 10 dodatočných kariet určiť cenu, cieľ, poradie účinkov, trvanie, súbeh efektov, limity, výnimky a tri úrovne. Rovnako popísať 10 pasívok a 10 ulti. Všetko musí fungovať aj bez konkrétneho spojenca. Preveriť duplicity a karty, ktoré sa neoplatí hrať.
- Nastaviť spoločný zdroj pravidiel pre simuláciu, hru, vysvetlenia, náhľady, výmenu, záchranu a archív. Hodnoty nezapekať do videí. Zmenené karty musia aktualizovať všetky miesta, kde ich hráč vidí.
- Kontrolný variant zachováva trojicu, tri aktívne karty na člena, päť kariet na začiatku ťahu podľa dostupnosti, štyri energie pred modifikátormi, nabitie ulti 6/6 a jednu tímovú ulti za dve energie na súboj. Historické alternatívy viesť oddelene.

### B3.1

[Model schopností](simulations/b3-abilities.mjs) používa identity B1 a ceny B2. Bežná karta odovzdá svoje vyhodnotené základné účinky v poradí. Výber kariet a rozpis útokov bossa sú vstupy, ktoré neskôr dodá B7. Náhľad nemení pôvodný stav. Na potvrdenie treba živého hrdinu, živého bossa, spoločných 6/6 a aspoň 2 energie. Bod pribudne za skutočne zaplatenú energiu bežnej karty. Nabitie sa prenáša medzi ťahmi do prvej tímovej ulti, potom už nepribúda.

| Hrdina | Spustenie a limit pasívky | Poradie účinkov ulti |
|---|---|---|
| Chronos | +1 po jeho platenej karte, ak po vrátení energie zostala nula | 14 + 4 za každého iného hrdinu, ktorý už v tomto ťahu hral. Najviac 22. |
| Aegis | Aspoň jeden úplný blok nenulového zásahu dá živej Aegis štít 1 na začiatku ďalšieho ťahu | Všetkým živým štít 8. Po zásahoch odraz polovice celkovo pohltenej škody nadol, najviac 8, aj pri páde posledného hrdinu. |
| Ember | +1 k prvej spálenej dávke za ťah vrátane odpálenia | Útok 12, potom dve dávky po 4. Najviac štyri bez vytlačenia skorších. |
| Elixir | Prvý skutočne vyliečený pri karte alebo ulti podľa poradia tímu dostane na začiatku ďalšieho ťahu 1 HP, iba ak prežije | Každému živému až 8 HP, potom prebytok na štít do 5 na osobu. |
| Oracle | Štít 2 po prvom úspešnom dobere navyše za ťah | Najviac dve karty do limitu 7. Prvá je tento ťah o 1 lacnejšia, najmenej za nulu. Pri nemožnom dobere je ulti nedostupná. |
| Hex | Prvá kliatba v ťahu spôsobí 1 cez štít | Útok 10. Pri aktívnej kliatbe aj polovica posledného priameho zásahu bežnej karty v boji pred blokom, nadol. Bez uloženého zásahu iba 10. |
| Aurora | Na začiatku každého tretieho ťahu po odloženom liečení doplní 2 HP živému s najväčším počtom chýbajúcich HP | Každému živému 5 HP. Iba v nasledujúcom ťahu +1 energia. |
| Volt | Druhá karta Volt v ťahu pridá raz zásah za 3 bez ohľadu na počet úderov karty | Tri údery po 6. Posledný za 12 len pri rozbití existujúceho štítu prvým zásahom. |
| Nexus | Prvý kladný štít inému živému v ťahu dá Nexus štít 2 | Všetkým živým štít 6, potom 6 HP živému s najmenej HP. |
| Nox | +2 k prvému zásahu v ťahu, pred ktorým boss nemá štít, vrátane ulti | Cez štít za 15, pod polovicou HP pred úderom za 20. Kontrola pasívky prebehne pred zásahom. |

Štyri hrateľné sady porovnávajú [testy s v21](simulations/b3-v21.test.mjs). Zostávajúcich šesť je označených ako pracovný návrh. Pri rovnosti rozhoduje poradie v zostave. Automatický cieľ určuje aktuálny stav pri potvrdení. Odložené liečenie má pevný cieľ, po jeho páde zaniká. Horenie predchádza útoku bossa. Smrteľné horenie útok zruší. [Skúšky pravidiel](simulations/b3-abilities.test.mjs) zahŕňajú aj osamoteného hrdinu. Nepotvrdzujú vyváženie celej kampane.

### B3.2

[Model zostáv](simulations/b3-parties.mjs) rozlišuje teoretické dvojice a trojice od výberu troch hrdinov pred konkrétnym bojom. Kombinácie používajú trvalé identity. Pri výpočte akcie sa zachová skutočné poradie, lebo rozhoduje pri zhode HP aj pri súčasnom liečení.

| Rozsah | Výsledok |
|---|---|
| 10 profilov | 45 dvojíc a 120 trojíc. Každý hrdina patrí do 9 dvojíc a 36 trojíc. Každú dvojicu možno doplniť ôsmimi ďalšími hrdinami. |
| Zdravé postavy v modeli po 0 až 7 záchranách | 1, 4, 10, 20, 35, 56, 84 a 120 trojíc. Platí pre každú zo siedmich trás. |
| Hrateľná v21 pri plnom zdraví | Na Hydru jedna trojica. Po prvej záchrane Elixir sú na Keepera štyri trojice. Po inej prvej záchrane zostáva jedna. Tretí boj vo v21 nie je. |

Funkcia `partyOptions` bez zdravotných údajov počíta zdravý variant. Pri zadaní zdravia vyžaduje údaje každého odomknutého bojovníka podľa ID. Hrdinu s 0 HP vynechá. Stav `wound` obmedzí zdravie na 75 % zaokrúhlených nahor. Príznak `down` označuje vyradenie v poslednom vyhratom boji po prvotnej obnove HP. [K2.9](simulations/k29-injury.mjs) vyžaduje najskôr použiť dostupné náhrady. Iba vynútené návraty sa dostanú do `emergency`. Platba, odpočinok a liečenie v kuchynke patria do B5.

[Skúšky](simulations/b3-parties.test.mjs) preverili každú voľbu ulti v každom poradí, zmenu cieľa po vyradení aj 7 trás × 7 prípustných skupín preživších po Hydre. Ide o prípustnosť a správanie schopností. Meranie úspešnosti proti bossom patrí do B7–B10.

## Bossovia

[B4.1](simulations/b4/ODOVZDANIE.md) určuje pre každého bossa HP, útoky, výber cieľa, avízo pred akciou, cyklus, prechody fáz, obranu hráča, prerušenia a výsledok súboja. Poradie vychádza zo [scenára](8A_SCENAR_KAMPANE.md) a [prehľadu bossov](../BOSSES.md). Percentá sú cieľové pásma pre **prvý pokus priemerného hráča**, ktoré treba overiť aj s ľuďmi. Obtiažnosť rastie cez rozhodnutia. Siedmy boj môže po šiestom poskytnúť vydýchnutie.

| # | Boss | Hlavná skúška | Prvý pokus |
|---|---|---|---|
| 1 | Excel Hydra | Karty, energia, štíty, ulti a prerušenie ochrany | 95–100 % |
| 2 | Deadline Keeper | Poradie kariet, posledná energia a Časová pečiatka | 70–80 % |
| 3 | Inbox Overlord | Správa ruky, spam, vyhadzovanie nepotrebných kariet | 60–70 % |
| 4 | Dashboard Colossus | Výber cieľov, ochranné kryštály a obnova | 50–65 % |
| 5 | Query Architect | Prerušenie schopností a návratu zdravia | 45–60 % |
| 6 | SAS Necromancer | Dlhodobý plán a negatívne efekty | 40–55 % |
| 7 | Meeting Puppeteer | Prispôsobenie sa obmedzeniam a zmene poradia | 45–60 % |
| 8 | Grand Auditor | Rozmanité schopnosti a cena opakovania | 35–50 % |
| 9 | Hallucination Engine | Rozpoznať podvrh, napríklad kartu s naučiteľnou odchýlkou | 30–45 % |
| 10 | Corporate Nightmare | Kombinácia zvládnutých mechaník a finálne rozhodnutie | 20–35 % |

Hydru zatiaľ ponechať na 80 HP, Keepera na 136 HP. Od najbližšieho avíza pri 68 HP alebo menej narastie sila zásahov o 3. Pri [Nadčase a Podpise](K1_6_1_KEEPER.md) najskôr overiť náhľad, výučbu a možnosť prípravy po prehre. O prípadnom oslabení rozhodnú merania. Nezvyšovať náročnosť iba pridávaním HP.

**B4.1 a B4.2 overené v simulátore.** Desať modelov používa [35 príbehových názvov](simulations/b4/PROGRESS.md#nazvy). Čísla bossov 3 až 10 sú pracovné do simulácie obťažnosti. Pri porovnávaní s kampaňou v21 patrí k Hydre a Keeperovi [rozhranie pôvodných názvov](simulations/b4/v21/labels.mjs). [Kontrolné rozdania](AUDIT_21.md#kontrolné-rozdania-b42) a [porovnanie ťahov](AUDIT_21.md#porovnanie-ťahov-s-modelmi) zahŕňajú odmeny, zdravie, poradie a prežitie celej trojice. Pri plánovaní celého ťahu s Absolútnou hodnotou II vyhrala pôvodná trojica bez pádu v 413 z 500 pokusov, pri výbere po jednej karte v 146. Z týchto dvoch stratégií sa úspešnosť ľudí nedá určiť.

**[Spoločný ťah](AUDIT_21.md#spoločný-koniec-ťahu-b3-a-b4).** Pre B7 použiť `resolveBossTurn(state, model, opening, effects, next)` po potvrdení akcií na živej zostave. V `state` udržiavať aktuálne HP a štíty oboch strán. V `opening` ponechať avizované zdravie a priebežne aktualizovať osobitné údaje podľa [modelu](simulations/b4/ODOVZDANIE.md). Odovzdať voľby hráča vrátane posledného aktéra a prípadnej ozveny. Dávku a limit odrazu dodáva B3. B4 vypočíta zásah. Výstup `heroes` obsahuje stav tímu, `result` priebeh vrátane osobitných pravidiel a `opening` podklad ďalšieho avíza alebo `null` pri skončení. Zadať základnú energiu pred úpravami. Pri Colossovi je už započítaná energetická zrážka, blokovanie prvej kombinácie musí spracovať hranie kariet.

**Skúška zranení.** [Vstupy po vyradení](AUDIT_21.md#keeper-po-vyradení-hrdinu) oddeľujú cenu núteného návratu od celkovej zmeny zostavy. Pri posudzovaní vyhrateľnosti uchovať aj deväť príkladov, v ktorých plánovanie jedného ťahu výhru nenašlo. Kontrolovať ponuku odmien, opätovný vstup, výsledné HP a počet preživších. O cene návratu ani sile kariet zatiaľ nerozhodovať podľa záťažovej vzorky.

## Medzičas

[B5](simulations/b5/ODOVZDANIE.md) je [overený v simulátore](AUDIT_21.md#prevzatie-b5). Q8 ho prenesie do [jedného prostredia](KVALITA_2.0.md#medzičas) po výbere pravidiel. Pred finále ostáva šesť bežných odmien a tri návštevy kuchynky. Porovnávame jednu okamžitú voľbu a model s odložiteľnými bodmi. Ceny aj výsledný balans sú otvorené.

| Udalosť | Pracovné pravidlo |
|---|---|
| Prvé bežné víťazstvo po 1., 2., 4., 5., 7. a 8. bossovi | Pridať 2 body vylepšenia. Body možno šetriť. |
| I → II | 1 bod |
| II → III | 2 body, zmena taktiky. Sprístupnenie od Dashboardu otestovať. |
| Odomknutie novej karty | 2 body, výmena jednej karty rovnakého hrdinu pri zachovaní veľkosti balíka. |
| Kuchynka po 3., 6. a 9. výhre | Zachovať voľbu medzi úplným oddychom a jedným vylepšením podľa [K2.9](K2_9_KUCHYNKA.md). Započítať ju namiesto bežnej odmeny. |
| Desiaty boss | Finále. Preveriť posledné výzvy a zmysel prípadného bonusu po konci kampane. |

Odmenu viazať na účastníkov vyhratého boja, ktorí pokračujú. Čerstvá posila môže nastúpiť do ďalšieho súboja, za minulý boj kartu nedostane. Pri odložených bodoch otestovať, ako zachovať oprávnenosť a zmysluplný rast neskoro získaných postáv. Neumožniť výmenu posledného útoku za podporu. Pri strate posledného štítu varovať. Preveriť aj stav, keď už niet oprávnenej karty.

Po výhre raz doplniť polovicu chýbajúcich HP zaokrúhlenú nahor. Preto 27/48 → +11 → 38/48. Zobraziť strop 75 % pri zranení, odpočinok pri dostupnej náhrade a jednorazový prenos 4 HP pri vynútenom návrate podľa K2.9. Náhľad, návrat, prehra a opakovaný pokus nesmú liečenie či úhradu zdvojiť.

### Prepojenie Medzičasu s bojom

- Pri víťazstve použije `stepAttempt` raz `applyBattle`. Do ďalšieho kroku preniesť vrátené `state.economy`. Pri náhľade, prehre a remíze sa odmena ani obnova nepripisujú. Zostavu a nákup potvrdzuje spolu `prepareTeam`. V režime `v21` sú povolené iba pevné poradia. Režim `model` podporuje aj iné poradia.
- B5 uchováva pôvodné pozície kariet, B7 pracuje s aktívnymi kľúčmi. Pri kontrole porovnať kartu cez `slot`, vrátane ID a úrovne. [Spoločná skúška](simulations/b7-economy.test.mjs) počíta obnovu v oboch modeloch nezávisle. Pri prepojení kampane použiť zaplatené HP iba raz.
- V kuchynke je schválené liečenie alebo vylepšenie kariet. Celotímový oddych a jedna oprávnená II sú skúšané varianty. Ďalší obsah, použitie úspor, termín odomknutia III a výber z troch pravidiel šetrenia ponechať na [merania a rozhodnutie](simulations/b5/BACKLOG.md#otvorené-otázky).

### Príklady tretieho stupňa

| Karta | I | II | Návrh III na skúšku |
|---|---|---|---|
| Absolútna hodnota | 8 | 10 | 10 a +4 pri minutí poslednej energie |
| Validácia dát | 8 | 10 | 10 a prenos najviac 3 nevyužitých bodov štítu |
| Prehriatie | 4 + 4 | 5 + 5 | 5 + 5 a dodatočný účinok pri odpálení |
| Prenos zostatku | 7 | 9 | 9 a odstránenie jedného negatívneho efektu |

Ďalej preveriť bonus za úplný tímový blok pri Tepelnej poistke a menší dlh pri Požičanom čase. V B2 určiť presný spúšťač a strop každej úrovne. V B8 porovnať tempo odmien, aby bonusy nezrušili tlak bossov.

## Fragmenty a výzvy

B6. Prvé víťazstvo dá fragment moci bossa. Od príbehového kľúča, siedmich väzení a bodov kariet ho odlíšiť menom aj ikonou. Vybavenie vysvetliť po Keeperovi vrátane už získaného fragmentu Hydry. Pred súbojom vybrať spočiatku jeden, neskôr porovnať dva a tri sloty. Nasledujúce efekty sú testovacie.

| Zdroj | Efekt |
|---|---|
| Hydra | Prvý úplný blok v súboji vráti 3 poškodenia. |
| Keeper | O jednu energiu navyše v prvom ťahu. |
| Inbox | Jedna bezplatná výmena karty v prvom ťahu. |
| Dashboard | Prvý štít je o 3 silnejší. |
| Query | Prvý útok cez nepriateľský štít spôsobí dodatočné poškodenie. |
| SAS | Prvý negatívny efekt na tím trvá o ťah kratšie. |
| Meeting | Prenos jednej karty do ďalšieho ťahu. |
| Auditor | Raz za súboj bonus za tri rôzne použité schopnosti. |
| Hallucination | Raz za súboj zopakovať posledné dobratie. |
| Corporate Nightmare | Navrhnúť využitie po finále spolu s poslednými výzvami. |

Každý boss má tri dobrovoľné výzvy, spolu 30. Splniť ich možno už pri prvom priechode. Návrat k porazenému bossovi slúži na chýbajúce výzvy. Jednorazová odmena posilní fragment alebo poskytne iný otestovaný bonus. Žiadne opakované získavanie bodov, XP, hrdinov, kľúčov či liečenia. Evidovať samostatne prvú výhru, každú výzvu a jej prevzatie v kampani.

| Boss | Výzva | Podmienka |
|---|---|---|
| Hydra | Bez straty kolegu | Vyhrať so všetkými tromi živými. |
| Hydra | Chyba odstránená | Prerušiť Ochranu dát. |
| Hydra | Dokonalá obrana | Úplne zablokovať spoločný útok Hydry. |
| Keeper | Pred termínom | Vyhrať do siedmich ťahov. |
| Keeper | Bez nadčasov | Vyhrať bez aktivácie plošného Nadčasu. |
| Keeper | Zodpovedná osoba | Zablokovať celý dodatočný zásah Posledného podpisu. |

Zvyšných 24 výziev navrhnúť ku konkrétnym mechanikám B4. Pri každej presne určiť okamih splnenia, potrebu dokončiť boj a súbeh s horením či odrazom. Pri návrate zachovať postup hlavnej kampane.

## Po prehre

Ukázať HP bossa a chýbajúce poškodenie, počet ťahov, zablokované poškodenie, nevyužitú energiu, aktivácie špeciálnej mechaniky a použitie ulti. Pridať jednu radu doloženú záznamom ťahu. Napríklad vysvetliť, komu posledná karta odovzdala Podpis. Nepredstierať, že iný ťah zaručoval výhru.

- **Zopakovať súboj** obnoví vstupný stav, zdravie, zostavu a rozdanie bez opakovania filmu.
- **Medzičas** umožní do porazenia ďalšieho bossa prehodnotiť posledné vylepšenie bez duplikácie bodov.
- **Zmeniť zostavu** rešpektuje dostupnosť, zranenia a oprávnenosť odmeny.
- **Doplniť výzvy** otvorí výber porazeného bossa. **Hlavné menu** zachová pokus.
- Pri zmene zostavy vychádzať z bezpečnej snímky pred bojom. Zabrániť ďalšej strate HP, novým zraneniam, opakovanému prevodu aj bezplatnému dobitiu zdravia.

## B7.1a

[Prehratie Hydry](simulations/b7-hydra.mjs) · [Porovnanie s kampaňou](AUDIT_21.md#b71a--prehratie-hydry)

Prvý boj má základnú trojicu Aegis, Chronos a Ember. Používa deväť kariet úrovne I a jednu spoločnú náplň na ulti. Pri dobieraní sa zachová poradie odohraných a nevyužitých kariet. Karty vyradených sa odstránia pred ďalším rozdaním. Energetický dlh ostáva tímu aj po páde Chronosa. B3 odovzdá B4 jednu dávku ohňa. Zásah kartou, ktorý bossa vyradí, ukončí boj okamžite.

Príklad z koreňa repozitára prehrá začiatok rozdania 7. Prehriatie a Súčet hodnôt znížia Hydre zdravie na 60. Po odpovedi Hydry má tím 35/32/28 HP.

```sh
node --input-type=module <<'JS'
import {rules,replayHydra} from './docs/simulations/b7-hydra.mjs'
const replay={rules,seed:7,rescue:'elixir',moves:[['h'],['u'],['end']]}
const {final}=replayHydra(replay)
console.log(final.heroes.boss,final.heroes.team.map(h=>h.hp))
JS
```

`rules` má v tejto verzii hodnotu `B7.1a/hydra/v21/1`. Pri opakovaní staršieho záznamu zachovaj jeho uloženú verziu. Každá akcia obsahuje kľúč karty, `!0` až `!2` pre ulti alebo `end`. Druhý údaj je pozícia cieľa od nuly, predvolená je 0. Výpočet možno zastaviť po ľubovoľnej platnej akcii a pokračovať cez `stepHydra`. Na konci sa vracajú HP pred odmenou. Kampaň, úložisko a grafiku výpočet nemení. Na víťazstvo nadväzuje [vstup ku Keeperovi](#b71b).

## B7.1b

[Vstup ku Keeperovi](simulations/b7-keeper-entry.mjs) · [Porovnanie s kampaňou](AUDIT_21.md#b71b--vstup-ku-keeperovi)

`prepareKeeper(hydra)` prehrá prvý súboj a po víťazstve vráti povolené zostavy a odmeny v poradí v21. Volanie `start(team,reward)` nad týmto výsledkom vždy vychádza z rovnakého víťazstva. Samostatný záznam pre `startKeeper` obsahuje verziu `B7.1b/keeper-entry/v21/1`, pôvodný záznam Hydry, usporiadanú trojicu a jednu odmenu.

- Po obnove polovice chýbajúcich HP má zranený hrdina strop 75 % pôvodného maxima. Najprv využiť dostupnú náhradu. V režime v21 môže do boja nastúpiť len Elixir zo siedmich zachránených. Za každý nevyhnutný návrat sa pri potvrdení prerozdelia 4 HP. Opakovanie už zaplatený presun nezvyšuje.
- Kartu môže získať iba účastník prvého súboja, ktorý ostal v zostave. Vylepšenie `{kind:'II',key:'v'}` ponechá kartu na jej mieste. Pri výmene `{kind:'NEW',key:'A',replace:'v'}` nesie rovnaká pozícia novú kartu úrovne I. Pole `deck` spája pôvodnú pozíciu s aktívnou kartou a úrovňou. Ruka a zvyšok balíka už obsahujú aktívne kľúče.
- Príklad pre rozdanie 47 vráti HP 31/27/23, ruku `v d h r w` a prvý cieľ 0 (Aegis). Výpočet končí pred prvou akciou proti Keeperovi. Bodový obchod B5 a účinky fragmentov B6 ostávajú oddelené.

```sh
node --input-type=module <<'JS'
import {rules as hydraRules} from './docs/simulations/b7-hydra.mjs'
import {rules,startKeeper} from './docs/simulations/b7-keeper-entry.mjs'
const moves='u p w end a d !1 end u p r g end a d p end u p r g end a'.split(' ').map(k=>[k])
const hydra={rules:hydraRules,seed:47,rescue:'elixir',moves}
const team=['aegis','chronos','ember']
const entry=startKeeper({rules,hydra,team,reward:{kind:'II',key:'a'}})
console.log(entry.first.opening.life,entry.first.heroes.hand,entry.announcement.target)
JS
```

## B7.1c

[Prehratie boja s Keeperom](simulations/b7-keeper.mjs) · [Merania](AUDIT_21.md#b71c--keeper-s-pôvodnou-trojicou) · [Testy](simulations/b7-keeper.test.mjs)

Pôvodný `replayKeeper({rules,entry,moves})` používa verziu `B7.1c/keeper/v21/1`, záznam [B7.1b](#b71b) a rozhodnutia druhého boja v rovnakom formáte ako pri Hydre. Podporuje pôvodnú trojicu s jednou kartou II. Výmena a Elixir sa v tejto verzii odmietnu. Samotné otvorenie B7.1b ich už podporuje.

- `startKeeperFight(entry)` vypočíta prvé rozdanie po Hydre. `stepKeeper(state,move)` vráti nový stav a prípadnú odpoveď bossa. Pri prerušení možno pokračovať z konca prehratej postupnosti. Prípadný návrat po remíze sa pripraví z rovnakého vstupu.
- `keeperIntent(state)` zachová fázu určenú na začiatku ťahu. Prechod na 68 HP či menej sa prejaví v ďalšom avíze. Nadčas reaguje na zostávajúcu energiu. Časová pečiatka sleduje posledného zosielateľa vrátane ulti. Ak ešte nikto nekonal, rozhoduje najvyššie zdravie na začiatku ťahu.
- [Spoločný výpočet trojice](simulations/b7-trio.mjs) číta hodnoty z B2, využíva pravidlá B3 a pri ukončení volá `resolveBossTurn` iba raz. Priamy smrteľný zásah boj uzavrie hneď. Smrteľné horenie pred útokom zruší zásah. Odraz pri poslednom zásahu môže vytvoriť remízu. O odmene rozhoduje až výsledok celého ťahu.

## B7.1d

[Výmeny proti Keeperovi](AUDIT_21.md#b71d--výmeny-proti-keeperovi) · [Testy](simulations/b7-keeper-swaps.test.mjs)

`B7.1d/keeper/v21/1` prijíma odmenu II alebo NEW z B7.1b pre pôvodnú trojicu. Staršie záznamy B7.1c ostávajú prehrateľné iba s II. Pri výmene `{kind:'NEW',key:'B',replace:'r'}` sa na mieste Požičaného času hrá Časová ozvena cez `['B',0]`. V ruke, zvyšku balíka, odhodených kartách aj rozhodnutiach používa B7 aktívny kľúč. Na pôvodnú pozíciu ho prevádza len porovnanie s v21. Pri vyradení vlastníka sa odstráni aj jeho nová karta.

- **Zastupovanie** dá Aegis 11 štítu a presmeruje na ňu zásah na jediný cieľ v danom ťahu. Nadčas si pamätá skutočného príjemcu Tlaku termínu. Plošné zásahy ostávajú plošné.
- **Časová ozvena** spôsobí 8 a pridá najviac 5 z priameho útoku bezprostredne predchádzajúcej karty pred pohltením štítom. Horenie a pasívny bonus sa nekopírujú. Po podpore, Požičanom čase, ulti alebo novom ťahu je prídavok nulový.
- **Krycí oheň** pridá jednu dávku za 4 do limitu štyroch. Po zaplatení energie zistí počet cieľov. Pri viacerých dostane zvolený živý hrdina štít 4 aj pri plnom zásobníku ohňa. Neskoršia zmena avíza nič spätne nepridá.

## B7.1e

[Elixir proti Keeperovi](AUDIT_21.md#b71e--elixir-proti-keeperovi) · [Priebeh](simulations/b7-trio.mjs) · [Testy](simulations/b7-keeper-elixir.test.mjs)

`B7.1e/keeper/v21/1` prehrá pôvodnú zostavu aj tri zostavy so zachránenou Elixir podľa ponuky [B7.1b](#b71b). Pôvodní hrdinovia si zachovajú pozície. Odmenu z Hydry dostane iba účastník prvého boja, ktorý ide aj na Keepera. Elixir vstupuje s tromi základnými kartami. Staršie záznamy zostávajú viazané na pôvodnú trojicu a pravidlá verzie [B7.1c](#b71c) alebo [B7.1d](#b71d).

- **Prenos zostatku** obnoví vybranému živému hrdinovi až 7 HP. Nevyužitá časť sa zmení na štít.
- **Delená dávka** doplní každému živému až 2 HP a zvolenému až 3 navyše. Výber vyradeného hrdinu sa odmietne.
- **Dvojité sérum** spôsobí 6 poškodenia a doplní až 2 HP živému zranenému s najnižším aktuálnym zdravím. Pri zhode rozhoduje poradie v zostave. Ak boss horí, dostane 16 bez liečenia. Dávky ohňa ostávajú.
- **Núdzová obnova** ako spoločné ulti doplní každému živému až 8 HP. Prebytok poskytne najviac 5 štítu každému zvlášť. Aj tu platí znížené maximum zraneného.
- **Druhá dávka** je pasívna schopnosť. Prvý skutočne liečený hrdina v ťahu dostane na začiatku ďalšieho ťahu až 1 HP, ak prežil. Pri súčasnom liečení rozhoduje poradie zostavy. Samotný štít bonus nespotrebuje.

B3 spracuje liečenie, pasívnu schopnosť aj ulti. Tlak termínu si drží pôvodne ohlásený cieľ aj po liečení. Pri Časovej pečiatke rozhoduje pozícia posledného konajúceho hrdinu. Liečenie spojenca teda vystaví dodatočnému zásahu Elixir, ak po nej nikto ďalší nehrá.

## B7.1f

[Opakovanie Keepera](simulations/b7-keeper-retry.mjs) · [Audit a príklady](AUDIT_21.md#b71f--opakovanie-keepera)

`replayAttempts({rules,campaignNo,entry,events})` používa `B7.1f/keeper/v21/1`, číslo kampane, vstup [B7.1b](#b71b) a postupnosť rozhodnutí. Znovu odohrá Hydru, cez B5 prizná jednu voľbu a uzamkne zostavu v režime v21. Vráti priebeh pokusov, ekonomiku, fázu a identifikátor `ticket`. Po prerušení stačí prehrať rozhodnutia od začiatku. Ide o simuláciu bez prístupu k hráčskemu uloženiu.

- `{type:'play',ticket,from,moves}` použije neprázdny zoznam akcií. `from` musí zodpovedať počtu odohraných akcií aktuálneho pokusu. Výsledok určí výhradne boj. Pri remíze sa hneď obnoví začiatok toho istého boja s novým identifikátorom.
- Po prehre sa čaká na `{type:'retry',ticket}` alebo `{type:'revise',ticket,team,reward}`. Obe voľby vyžadujú aktuálny identifikátor z fázy `lost`. Druhá prepočíta odmenu, zostavu a náklady z pôvodného stavu cez [B5](simulations/b5/retry.mjs). `previewChange(record,decision)` vráti prvý stav navrhnutého boja bez záväzného výberu.
- Pri výhre použije B5 zostavu a konečné HP z posledného pokusu. Druhá záchrana sa riadi trasou [B1.2](simulations/b1-routes.mjs). Zostávajú dve výhry a jedna uplatnená odmena. Fáza `won` ďalší pokyn neprijme. Výber druhej odmeny, úplný zoznam hrdinov a pokračovanie k Inbox Overlordovi patria do B7.2.

## B7.2a

[Vstup do tretieho boja](simulations/b7-inbox-entry.mjs) · [Audit](AUDIT_21.md#b72a--vstup-do-tretieho-boja)

`startInbox({rules,keeper,team,reward})` očakáva verziu `B7.2a/inbox-entry/model/1`, víťazný záznam [B7.1f](#b71f), tri ID hrdinov v poradí na bojisku a druhú voľbu `II` alebo `NEW`. Na porovnávanie viacerých rozhodnutí po rovnakom boji slúži `prepareInbox(keeper)`.

- `teams` uvádza každú prípustnú trojicu raz. Pri výbere možného poradia zavolaj `rewards(team)`. `preview(team,reward)` ukáže prevody HP a nákup. `start(team,reward)` potvrdí vybranú možnosť na samostatnej kópii. Zdrojom je vždy to isté víťazstvo. B5 spracuje druhú voľbu v režime `choice` a zostavu v režime `model`.
- Výsledok obsahuje trasu, plán, stav B5 `attempt`, identifikátor `ticket`, balík, prvý stav B3 a avízo B4. B5 drží deväť pôvodných pozícií v poradí B2 podľa trojice. B3 používa vybavené karty, B4 v `openingHand` ich aktívne kľúče a indexy vlastníkov. Prvá ruka má päť bežných kariet, spam začína na nule.
- **Pracovné pravidlo miešania.** Číslo kampane a pôvodné rozdanie ostávajú v zázname. Pre tretí boj použijeme dvakrát `keeperSeed` od rozdania Hydry a potom miešanie K1.4. Na poradie pozícií nevplýva dĺžka skorších bojov, počet pokusov ani výmena karty. Pri budúcej zmene postupu treba zachovať verziu záznamu.
- Pokračovanie boja má používať [pravidlá Inboxu](simulations/b4/PROGRESS_2.0.md#inbox). Pracovné čísla bossa, bodový obchod a fragmenty ostávajú otvorené.

## B7.2b

[Prvý cyklus Inboxu](simulations/b7-inbox.mjs) · [Pravidlá ruky](simulations/b4/PROGRESS_2.0.md#inbox) · [Audit](AUDIT_21.md#b72b--prvý-cyklus-inbox-overlorda)

V pôvodnom formáte `replayInbox({rules,entry,moves})` očakáva verziu `B7.2b/inbox-cycle/model/1`, vstup [B7.2a](#b72a) a rozhodnutia. Vstup sa zakaždým prepočíta z predchádzajúcich bojov. `startInboxFight(entry)` otvorí súboj, `inboxIntent(state)` ukáže avízo a `stepInbox(state,move)` vykoná jedno rozhodnutie. Po treťom útoku možno skontrolovať novú ruku. Verzia zastaví ďalšie hranie aj v prípade, že súboj zostal aktívny.

- Pred prvou kartou alebo ulti možno raz odhodiť vybrané karty cez `['discard',['v']]`. Prázdny zoznam potvrdí ponechanie všetkých. Prvá zahraná karta či ulti túto možnosť uzavrie. Vyhodnotenie `['end']` už odložené karty druhýkrát nepridáva.
- Bežná karta používa aktívny kľúč, napríklad `['w']`. Spojenecká karta vyžaduje miesto v tíme, napríklad `['v',0]`. Pre Veštbu `['Oracle-0',1]` zvolí druhú kartu z vrchu. Čísla miest a kariet začínajú od nuly. `['!2']` znamená ulti tretieho člena.
- Spam sa do balíka nedostane. Až do konca plošného útoku zníži voľné miesta o počet správ, ktoré zostali po odhodení. Zľava Oracle platí len na prvú skutočne dobratú kartu. Dodatočný dober používa iba zostávajúci balík podľa B3, odklad sa zamieša pri ďalšom rozdávaní podľa K1.4.
- Cyklus spracuje pôvodné štyri sady vrátane výmen a vylepšení z B7.2a a tri základné karty Oracle. Odhadzovať možno karty všetkých hrdinov. Tento starší formát odmieta zahranie bežných kariet Hex, Aurory, Volt, Nexus a Nox. Pre Hex a Auroru použi [B7.2c1](#b72c1). Počet víťazstiev ani obtiažnosť zatiaľ nevyhodnocovať.

## B7.2c1

[Prvý cyklus Inboxu](simulations/b7-inbox.mjs) · [Merania](AUDIT_21.md#b72c1--hex-a-aurora) · [Skúšky](simulations/b7-inbox-hex-aurora.test.mjs)

Verzia `B7.2c1/inbox-cycle/model/1` pridala Hex a Auroru. Záznamy B7.2b zostávajú čitateľné vrátane odhodenia kariet Hex a Aurory. Pokus zahrať novú kartu pod starou verziou sa odmietne. Po troch odpovediach bossa ostáva ďalší priebeh otvorený.

| Karta I | Účinok v simulátore |
|---|---|
| Hex · Zápis do knihy | Útok 4 a kliatba do konca nasledujúceho ťahu. Prvá kliatba v ťahu spôsobí ďalší 1 bod cez štít. |
| Hex · Pečať | Zníži silu najbližšieho útoku o 3. Pri plošnom útoku platí pre každý zasiahnutý cieľ. |
| Hex · Putá | Útok 10. Počas kliatby obíde štít bez jeho spotreby. |
| Aurora · Slnečný kotúč | Živému cieľu obnoví až 5 HP. Ak už má pri zahraní plné zdravie, dostane štít 5. |
| Aurora · Úsvit | Útok 5 s bonusom 2 za prvú bežnú kartu celého tímu v ťahu. Odhodenie ani ulti bonus nespotrebujú. |
| Aurora · Svetelné krídla | Každý živý člen tímu získa štít 4 a obnoví si až 2 HP. |

**Pracovné rozhodnutie pre B8.5.** [Inbox B4](simulations/b4/inbox.mjs) prijíma jedno oslabenie so silou 3 alebo 4. Keď tím zahrá Pečať aj Chybnú formulu, v tomto meraní platí silnejšie oslabenie až do útoku. Obe karty stoja svoju cenu a poradie neovplyvní výsledok oslabenia. Pri vyhodnocovaní balansu skontrolovať, či sa druhá karta pri takejto kombinácii oplatí.

Na túto verziu nadväzuje [B7.2c2](#b72c2).

## B7.2c2

[Model Inboxu](simulations/b7-inbox.mjs) · [Merania](AUDIT_21.md#b72c2--volt-nexus-a-nox) · [Skúšky](simulations/b7-inbox-volt-nexus-nox.test.mjs)

Samostatný prvý cyklus používa `B7.2c2/inbox-cycle/model/1`. Záznamy B7.2b a B7.2c1 dovoľujú odhodenie aj pôvodné ulti, no nové karty sa pod staršou verziou zahrať nedajú. Hranica ostáva po tretej odpovedi bossa. Do hlásenia o zásahu sa pri zahranom Hromozvode doplní `guardCounter`.

| Karta I | Pravidlo pre úvodný cyklus |
|---|---|
| Volt · Výboj | Jeden zásah za 7. |
| Volt · Reťazový blesk | Tri samostatné zásahy po 4. Energia aj počet zahraných kariet sa účtujú raz. Iskrenie spustí druhá bežná karta Volt vrátane Hromozvodu. |
| Volt · Hromozvod | Zvolený hrdina získa štít 6. Ak jeho celkový štít úplne pohltí nenulový zásah, vráti 3 body raz za celý útok. Pri presmerovaní rozhoduje skutočný zásah. |
| Nexus · Spojenie | Cieľ získa štít 6. Živý člen tímu s najväčším počtom chýbajúcich HP si obnoví až 2 HP. Pri zhode má prednosť skoršie miesto v zostave. |
| Nexus · Sieť | Každý živý člen tímu získa štít 5. Ak majú pri zahraní všetci traja plné zdravie, získa každý 6. |
| Nexus · Pulz | Útok za 5 a ďalší bod za každého ďalšieho živého člena so štítom. Vlastný štít Nexus ani počet vrstiev sa nepripočíta. |
| Nox · Obsidián | Zásah za 5 cez štít. Štít zostáva, preto samotné obídenie nespúšťa Bez stopy. |
| Nox · Dve dýky | Dva zásahy po 6, druhý cez štít. Keď prvý zničí štít, druhý už môže dostať bonus 2 z pasívnej schopnosti. |
| Nox · Úkryt | Štít 5, navyše 3, ak je chránený hrdina pri zahraní jediným cieľom útoku. Neskoršie presmerovanie už výšku štítu nemení. |

**Pracovné rozhodnutia pre B8.5.** Overiť najmä započítanie ďalších štítov pri Hromozvode, podmienku plného zdravia pre Sieť, vylúčenie vlastného štítu pri Pulze a okamih výpočtu Úkrytu. Časová ozvena po Reťazovom blesku kopíruje jeden priamy zásah za 4. Ďalšie dva zásahy a Iskrenie nepridáva. Podmienky, čísla a odmeny rezervných postáv ostávajú pracovné.

## B7.2d

[Celý súboj s Inbox Overlordom](AUDIT_21.md#b72d--celý-súboj-s-inbox-overlordom) začína zo vstupu B7.2a. Pre nové rozhodnutia použi `fightRules` s hodnotou `B7.2d/inbox-fight/model/1` a `stepInboxFight`. `replayInbox({rules: fightRules, entry, moves})` prepočíta záznam až po poslednú zadanú voľbu. Ďalšie rozhodnutie po výsledku odmietne. Staršie záznamy sa prehrávajú cez `stepInbox` s pôvodnými obmedzeniami.

- Pri prechode z tretieho do štvrtého ťahu pokračuj so skutočnou rukou, poradím balíka, stavom generátora a preživšími. Opakuje sa poradie troch druhov útoku. Číslo ťahu rastie ďalej.
- Fázu určuje zdravie bossa na začiatku ťahu. Pokles zo 73 na 72 HP počas hry s kartami ovplyvní až nasledujúci útok. Pri prechode do druhej fázy zachovaj počet správ z predošlého útoku. Pri dvoch správach a bez oslabenia klesá sila útoku Odpovedať všetkým z 14 na 11 alebo 8 podľa počtu odhodených kariet. Limit ruky sa zvýši z 5 na 6 alebo 7.
- Pri priamom vyradení bossa sa boj skončí hneď. Pri ukončení ťahu vyhodnoť cez B3 a B4 najskôr horenie. Ak boss prežije, spracuj útok, blokovanie a odraz raz. Súčasné vyradenie oboch strán znamená remízu. Nová ruka sa rozdáva iba pri pokračovaní.
- Záznam jedného pokusu končí výsledkom boja. Opakovania riadi [B7.2e](#b72e). Hodnoty Inboxu sú pracovné.

## B7.2e

[Opakovanie Inboxu](simulations/b7-inbox-retry.mjs) používa `replayInboxAttempts({rules,entry,events})`. Verzia je `B7.2e/inbox-attempts/model/1`. Vstup [B7.2a](#b72a) zahŕňa celý postup cez Hydru a Keepera. Ukladaj rozhodnutia. Pri obnove simulátor prepočíta priebeh každého pokusu cez [B7.2d](#b72d).

- `{type:'play',ticket,from,moves}` použije aktuálny identifikátor pokusu. `from` je počet už vykonaných akcií v tomto pokuse. Dávka nesmie prekročiť koniec boja.
- Pri remíze sa okamžite otvorí ďalší pokus. Zachová sa naposledy potvrdená zostava, obe odmeny a rozdanie. Pri prehre sa čaká vo fáze `lost`. Voľba `{type:'retry',ticket}` zopakuje boj bez zmien.
- Po prehre ukáže `inboxRewardsAfterLoss(record,ticket,team)` možnosti pre dané poradie trojice. Voľbu `{type:'revise',ticket,team,reward}` možno najprv skontrolovať cez `previewInboxChange(record,decision)`. Až zápis do `events` ju potvrdí. [B5](simulations/b5/retry.mjs) vždy vychádza z pôvodného Medzičasu po Keeperovi. Odmena za Hydru zostáva uzamknutá. Zmeniť možno len druhú voľbu v rámci povolených možností.
- Po výhre sa uzavrie záznam s `phase: 'victory-pending'` a `ticket: null`. Zdravie po boji je v `attempts.at(-1).final.heroes.team`. V `economy` sú ešte iba dve výhry. Tretiu výhru spracuje [B7.2f](#b72f).

[Merania a postup kontroly](AUDIT_21.md#b72e--opakovanie-inboxu)

## B7.2e1

[Návrat z menu a výziev](AUDIT_21.md#b72e1--návrat-z-menu-a-výziev) rozširuje záznam pokusov o `visitRules` s hodnotou `B7.2e1/inbox-attempts/model/1`. Pôvodný formát B7.2e a výsledok `victory-pending` ostávajú zachované.

Po prehre môže hráč vstúpiť do menu cez `{type:'menu',ticket}` alebo do výberu výziev cez `{type:'challenges',ticket}`. Na výber sú iba porazení bossovia z `pause.bosses`. Voľba `{type:'select',ticket,boss}` sprístupní v `pause.challenge` číslo kampane a bossa. Výber výzvy sám neposkytne fragment ani odmenu.

Pri každom prechode použi nový `ticket`. Po `{type:'resume',ticket}` sa obnoví fáza `lost`. Až potvrdenie opakovania alebo zmeny zvýši číslo pokusu. Záznam nevytvára kópiu hráčskeho profilu a do B6 nezapisuje.

## B7.2f

Funkcia [settleInbox](simulations/b7-inbox-retry.mjs) prijíma iba záznam rozhodnutí B7.2e alebo B7.2e1. Prehrá aj prípadné návraty, remízy a výmeny. Z posledného víťazného pokusu vezme poradie hrdinov a konečné HP. Tretiu záchranu určí trasa. Cez B5 potvrdí výhru, zachová prvé dve odmeny a pripraví prvú kuchynku.

Po výhre sa doplní polovica chýbajúcich HP zaokrúhlená nahor. Vyradený hrdina dostane polovicu základných HP a zranenie. V rezerve sa skončí povinný oddych po Keeperovi, prípadné staršie zranenie zostáva. Výber odmeny v kuchynke je samostatný krok.

[Merania](AUDIT_21.md#b72f--výhra-nad-inboxom)

## B7.2g

[Prvá kuchynka](simulations/b7-kitchen.mjs) používa skúšobné pravidlá B5. Funkcia `prepareKitchen(inbox)` vráti po výhre zoznam 20 trojíc. Pri výbere zachová poradie hráča. `choices(team)` ponúkne oddych alebo konkrétne karty. `preview(team,choice)` ukáže zdravotný stav a voľbu pred potvrdením. `confirm(team,choice)` ju potvrdí pre štvrtý boj.

- `{kind:'heal'}` doplní HP všetkým šiestim, odstráni zranenia aj povinný oddych. Môže sa vrátiť aj bojovník vyradený v treťom súboji.
- `{kind:'II',cardId}` vylepší jedinú vybavenú kartu I. Vlastník musel bojovať s Inboxom a musí pokračovať. Platí aj pre predtým získanú výmenu. Vyradení musia oddychovať. Čerstvá posila môže bojovať, kartu za Inbox zatiaľ nedostane.
- `replayKitchen({rules,inbox,team,choice})` prepočíta postup z rozhodnutí. Verzia je `B7.2g/first-kitchen/model/1`. Náhľad ani obnova nepridajú bežnú odmenu alebo body.

[Merania](AUDIT_21.md#b72g--prvá-kuchynka)

## B7.3a

[Vstup do štvrtého boja](simulations/b7-dashboard-entry.mjs) používa `startDashboard({rules,kitchen})` s verziou `B7.3a/dashboard-entry/model/1`. Parameter `kitchen` je záznam B7.2g s rozhodnutiami od Hydry. Pri porovnávaní viacerých zostáv po tej istej výhre môže `prepareDashboard(inbox)` ponúknuť možnosti, náhľad a vstup bez opakovaného výpočtu prvých troch bojov.

[Spoločné rozdávanie](simulations/b7-model-entry.mjs) posunie pôvodné číslo rozdania na tretiu bitku dvakrát a na štvrtú trikrát cez `keeperSeed`. Poradie deviatich pozícií vznikne pred dosadením vymenených alebo vylepšených kariet. Päť ide do ruky a štyri zostávajú v balíku. V B5 ostáva pôvodné číslo kampane aj rozdania.

Model B4 začína na 150 HP s dvoma kryštálmi po 8 HP a štítom 4. Pri oboch neporušených kryštáloch ohlási Filter ohrozených zásah za 20 na hrdinu s najvyšším aktuálnym zdravím. Pri zhode má prednosť skoršia pozícia. Čísla sú pracovné. Výber cieľa rieši [B7.3b](#b73b).

[Merania](AUDIT_21.md#b73a--vstup-do-štvrtého-boja)

## B7.3b

[Pravidlá cielenia](simulations/b7-dashboard.mjs) používajú záznam `{rules,entry,moves}` s verziou `B7.3b/dashboard-cards/model/1`. Záznam B7.3b povoľuje iba rozhodnutia pred prvou odpoveďou. Pri priamom útoku pridaj ku kľúču karty cieľ `boss`, `filter` alebo `dax`. Po každom zásahu sa cez B4 vypočíta zostávajúci štít aj sila avíza. Ak sa napríklad štít už vyčerpal, rozbitie Filtra ho nedoplní.

Pracovné pravidlá pre B8.5 držia všetky údery jednej karty na tom istom cieli. Po jeho zničení reťaz skončí. Účinky na bossa vrátane horenia, kliatby a samostatného poškodenia z pasívnych schopností ostávajú na bossovi. Cena aj nabitie sa počítajú raz cez B3. Podpora a oslabenie neprijmú názov kryštálu.

[Merania](AUDIT_21.md#b73b--cielenie-na-kryštály-a-bossa)

## B7.3c

Pri verzii `B7.3c/dashboard-cycle/model/1` prijíma [prehratie](simulations/b7-dashboard.mjs) aj `['end']` až po tretiu odpoveď. Cez `resolveBossTurn` vyhodnotí útok, horenie, ochranu, odraz a obnovu raz. V prvej fáze pri treťom útoku stačí jeden funkčný kryštál na obnovu slabšieho. Pri zhode má prednosť Filter. Štít sa obnoví na 2 za každý funkčný kryštál.

Pri aktívnom spojení stojí obnova jednu energiu ďalšieho ťahu aj pri plných kryštáloch. Spolu s pôžičkou preto môže zostať iba 2 zo 4. Po zničení oboch kryštálov sa spojenie preruší. Úvodný cyklus končí po rozdaní štvrtej ruky.

[Merania](AUDIT_21.md#b73c--prvý-cyklus-útokov)

## B7.3d

Verzia `B7.3d/dashboard-fight/model/1` prehrá [rozhodnutia](simulations/b7-dashboard.mjs) od potvrdenej kuchynky až po výsledok. Formáty B7.3b a B7.3c naďalej končia pred prvou odpoveďou a po tretej odpovedi.

[Náhľad priebehu](AUDIT_21.md#b73d1--náhľad-do-konca-súboja) používa rovnaké pravidlá ako celý súboj. `previewDashboard` ukáže samotnú akciu. `forecastDashboard` predpokladá, že po nej tím ukončí ťah. `compareDashboardTargets` porovná každú možnosť s okamžitým ukončením ťahu. Pri ďalšej akcii treba predpoveď prepočítať.

Keď má boss na začiatku ťahu najviac 60 HP, jeho útoky zosilnejú o 3. Zásah pod túto hranicu nemení fázu už ohláseného útoku. Pri treťom útoku druhej fázy sa kryštály neopravia a energia sa za ne nestrháva. Ak prežije aspoň jeden, Prerušený vzťah v nasledujúcom ťahu potlačí prvý dostupný bonus kombinácie. Nevyužitý blok na konci ťahu vyprší.

**Pracovný výklad pre [B8.5](../BACKLOG.md#b85)**

| Karta alebo ulti | Čo sa potlačí |
|---|---|
| Úder štítom, Pulz | Útok navyše zo štítov |
| Časová ozvena, Zlé znamenie | Bonus z predchádzajúceho zásahu alebo doberania |
| Súčet hodnôt | Okamžité odpálenie. Dávky ohňa ostanú v poradí. |
| Dvojité sérum | Bonus pri horení. Alternatívne liečenie pri horení nevznikne. |
| Putá | Obídenie existujúceho štítu prekliateho bossa |
| Veľká uzávierka, Zakázaná kapitola | Bonus za spojencov alebo opakovanie posledného útoku pri kliatbe |

Cena, základný účinok aj pasívky ostávajú. Samostatné podmienky ako poradie prvej karty, plné zdravie, cieľ útoku, odraz po obrane alebo zásahy vnútri jednej reťaze blok nespotrebujú. Pri prázdnej dávke, nulovom bonuse alebo už zničenom cieli zostáva blok dostupný.

[Merania](AUDIT_21.md#b73d--celý-súboj-s-dashboard-colossom)

## B7.3e

[Záznam pokusov](simulations/b7-dashboard-retry.mjs) vo verzii `B7.3e/dashboard-attempts/model/1` obsahuje vstup B7.3a a rozhodnutia. [Spoločný postup](simulations/b7-model-attempts.mjs) overí identifikátor pokusu a pozíciu v prehrávaní. Výsledok určí súboj. Po remíze B5 hneď otvorí rovnaký boj. Pri prehre čaká na opakovanie alebo potvrdenú zmenu zostavy.

Počas prestávky sú dostupné menu a výber výziev prvých troch bossov. Návrat obnoví prehru, staré voľby stratia platnosť. Vykonanie výziev a pripísanie fragmentov patrí do B6. Pri zmene zostavy možno za oddych ponechať iba oddych. Po vylepšení možno zmeniť oprávnenú kartu II. B5 vždy vychádza z pôvodnej kuchynky. Stav `victory-pending` oddeľuje dohratie boja od pripísania výhry.

[Merania](AUDIT_21.md#b73e--opakovanie-štvrtého-boja)

## B7.3f

Funkcia [settleDashboard](simulations/b7-dashboard-retry.mjs) prehrá rozhodnutia B7.3e a z posledného víťazného pokusu prevezme poradie hrdinov a konečné HP. [Spoločný postup s Inboxom](simulations/b7-model-attempts.mjs) určí ďalšiu záchranu podľa čísla boja na trase. B5 obnoví polovicu chýbajúceho zdravia zaokrúhlenú nahor. Vyradený hrdina dostane zranenie a oddych. Nová posila príde s plným zdravím.

Záznam výhry otvorí jednu voľbu odmeny. Oprávnenosť karty závisí od účasti vo víťaznom boji a výberu do nasledujúcej zostavy. Záchrana sama nárok nevytvorí. Opakované prehratie rovnakých rozhodnutí vždy zostaví rovnaký výsledok.

[Merania](AUDIT_21.md#b73f--výhra-nad-dashboard-colossom)

## B7.4a

[Príprava piateho boja](simulations/b7-query-entry.mjs) používa `prepareQuery(dashboard)` po potvrdení štvrtej výhry. Pre každé poradie dostupnej trojice sa podľa B5 overia oprávnené karty, predchádzajúce vylepšenia a výmeny. Pri neprázdnej ponuke treba vybrať jednu odmenu. Prázdny zoznam oprávnených kariet vyžaduje výslovné `null`. Nepribudne nákup ani kredit. Ide o pracovné správanie B5 pre [B8.5](../BACKLOG.md#b85).

Verzia `B7.4a/query-entry/model/1` uloží záznam pokusov štvrtého boja, tím a odmenu. `startQuery` obnoví fyzické pozície deviatich kariet a až potom dosadí aktívne karty. Query Architect začína so 156 HP. Úvodný INNER JOIN rozdelí 22 bodov medzi dve najvyššie aktuálne hodnoty HP. Pri zhode má prednosť skoršia pozícia. Ďalšie ťahy a hranie kariet piateho boja sú otvorené.

[Merania](AUDIT_21.md#b74a--vstup-do-piateho-boja)

## B7.4b

[Pravidlá kariet](simulations/b7-model-cards.mjs) a [prehrávanie](simulations/b7-query.mjs) vo verzii `B7.4b/query-cards/model/1` používajú rozdiel HP pred akciou a po nej. Aj pasívka, odpálenie alebo viac zásahov tej istej karty patria do jednej položky. Samostatná ulti je nová akcia. Horenie na konci ťahu je oddelené.

| Karta | Pracovné pravidlo |
|---|---|
| Dve cesty | Vrátenie inej karty podľa jej kľúča naspodok balíka, potom doberanie v poradí. Zľava na vrátenej karte zanikne. |
| Dodatok | Iba pri aktívnej kliatbe. Predĺženie o ťah bez opätovného spustenia pasívky. |
| Nový deň | Liečenie živých striktne pod polovicou ich aktuálneho maxima. |
| Kondenzátor | Vráti energiu, ak bezprostredne predchádzala karta Volt v tom istom ťahu. Ulti preruší poradie. |
| Dvojitý uzol | Cieľ a ďalší živý spojenec s najväčším počtom chýbajúcich HP. Pri zhode rozhodne poradie. |
| Zhasnutie | Pri nule energie po zaplatení sa zdvojnásobí základný zásah. Pasívka sa pripočíta raz. |

Pri [B8.5](../BACKLOG.md#b85) posúdiť najmä zdroj kliatby a výklad zľavy pri vrátení karty.

[Merania](AUDIT_21.md#b74b--karty-proti-query-architectovi)

## B7.4c

[Prvý cyklus](simulations/b7-query.mjs) vo verzii `B7.4c/query-cycle/model/1` prijíma aj `['end']` do tretej odpovede. B3 a B4 vyhodnotia jeden spoločný koniec ťahu. INNER JOIN delí zníženú silu útoku podľa zdravia na začiatku ťahu. Presmerovanie túto dvojicu nezmení.

Pri DELETE treba zablokovať aspoň 8 na skutočnom cieli. Inak sa po rozdaní odloží posledná karta z ruky, ak sú v nej aspoň dve. Počas ťahu sa nedá doberať. Pri ďalšom uprataní sa zaradí za nepoužité karty a spolu s ostatnými prejde kontrolou preživších.

Pri ROLLBACKU musia dve po sebe idúce akcie znížiť zdravie bossa. Inak si obnoví najviac 10 HP, v druhej fáze 14. Do základu liečenia sa ráta iba strata HP z akcií. Dávka ohňa ani odraz sa nevracajú. Po skončení boja už liečenie neprebehne.

[Merania](AUDIT_21.md#b74c--prvý-cyklus-query-architecta)

## B7.4d

[Prehrávanie](simulations/b7-query.mjs) vo verzii `B7.4d/query-fight/model/1` pokračuje až do výsledku. B7.4b naďalej končí pred prvou odpoveďou a B7.4c po tretej. Ak má boss na začiatku ťahu 78 HP alebo menej, útoky zosilnejú. INNER JOIN rozdeľuje 26 bodov, DELETE má silu 19 a ROLLBACK silu 15 s liečením najviac 14. Prekročenie hranice počas ťahu už ohlásenú fázu nezmení.

Pri jedinom preživšom druhá časť INNER JOIN prepadne. Vyradenie bossa kartou ukončí boj hneď, smrteľné horenie zruší odpoveď. Ak zásah vyradí posledného hrdinu a jeho odraz aj bossa, výsledok je remíza. Prechod do ďalšieho pokusu ostáva samostatný krok.

[Merania](AUDIT_21.md#b74d--celý-súboj-s-query-architectom)

## B7.4e

[Záznam B7.4e](simulations/b7-query-retry.mjs) používa `replayQueryAttempts`. Každá akcia musí patriť k aktuálnemu pokusu a správnej pozícii v histórii. Po prehre sa dá prejsť do menu, vybrať výzvu jedného z prvých štyroch bossov a vrátiť sa. Plnenie výziev ostáva v B6.

Pri zmene zostavy B5 znova otvorí iba výber po štvrtej výhre. Ak zostava nemá oprávnenú kartu, treba výslovne odoslať `null`. Pri návrate k účastníkom výhry je dostupná odmena znova povinná. Stav `victory-pending` zatiaľ nič nepripíše.

[Merania](AUDIT_21.md#b74e--opakovanie-piateho-boja)

## B7.4f

[Potvrdenie výhry](simulations/b7-query-retry.mjs) cez `settleQuery` prehrá všetky pokusy a odovzdá B5 skutočné životy a poradie účastníkov. Iba výhra otvorí piatu odmenu. Predošlé nákupy ani rozhodnutie v kuchynke sa nemenia. Zranenie hrdinu na lavičke môže pretrvať aj po skončení povinného oddychu.

[Merania](AUDIT_21.md#b74f--výhra-nad-query-architectom)

## B7.5a

[Vstup B7.5a](simulations/b7-sas-entry.mjs) používa `prepareSas` po potvrdení výhry cez `settleQuery`. Záznam pre `startSas` obsahuje verziu, priebeh piateho boja, tím a odmenu. [Spoločný výber](simulations/b7-choice-entry.mjs) povoľuje prázdnu voľbu iba pri zostave bez oprávnenej karty.

SAS Necromancer začína so 160 HP. Prvý útok za 13 mieri na najvyššie aktuálne HP a pri zhode rozhodne poradie. Hrdinovia začínajú bez nových účinkov bossa.

[Merania](AUDIT_21.md#b75a--vstup-do-šiesteho-boja)

## B7.5b

[Karty B7.5b](simulations/b7-sas.mjs) používajú `sasCost` a `stepSasCard`. Označený hrdina platí po zľave o 1 energiu viac. Do nabitia sa počíta skutočne zaplatená cena. Ulti stojí stále 2. Priamy zásah si volí `boss`, `batch1` alebo `batch2` zo živých cieľov. Po zničení záznamu sa zvyšné zásahy série stratia. Samostatný úder pasívky stále mieri na bossa. Model neponúka bezplatné odstránenie účinku.

[Merania](AUDIT_21.md#b75b--karty-proti-sas-necromancerovi)

## B7.5c

[Prvý cyklus B7.5c](simulations/b7-sas.mjs) používa `stepSasCycle` a `replaySas` s verziou `cycleRules`. Koniec ťahu spracuje `resolveBossTurn` raz. Po piatom útoku možno skontrolovať novú ruku, ďalšia akcia je mimo rozsahu tejto verzie. Záznam B7.5b ostáva obmedzený na hranie kariet a ulti bez ukončenia ťahu.

Makro zostáva na pôvodnom hrdinovi aj pri presmerovaní útoku. Ak štít pokryje celú priamu časť druhého útoku, prirážka nevznikne ani pri zranení makrom. Ak nositeľ oboch účinkov prežije tretí aj štvrtý útok, boss obnoví dva záznamy a zameria ho. Inak obnoví jeden a zameria preživšieho s najvyššími HP po útoku. Pred piatym útokom vie hráč znížiť silu útoku zničením záznamov. Druhá fáza sa určuje podľa HP bossa na začiatku ťahu.

[Merania](AUDIT_21.md#b75c--prvý-cyklus-sas-necromancera)

## B7.5d

[Celý boj](simulations/b7-sas.mjs) používa `stepSasFight` a `replaySas` s verziou `B7.5d/sas-fight/model/1`. Predošlé formáty zachovávajú obmedzenie na akcie pred prvou odpoveďou alebo na prvých päť odpovedí. Aktívny boj pokračuje po piatom útoku novým cyklom bez starých označení a obnovených záznamov.

Druhá fáza platí pri najviac 80 HP bossa na začiatku ťahu. Jednotlivý útok zosilnie o 3 a plošný o 2 na hrdinu. Zasiahnutie hranice nemení už ohlásený útok. Pri porážke oboch strán v rovnakom kroku nastáva remíza.

[Merania](AUDIT_21.md#b75d--celý-súboj-so-sas-necromancerom)

## B7.5e

[Záznam šiesteho boja](simulations/b7-sas-retry.mjs) používa `replaySasAttempts({rules,entry,events})` s verziou `B7.5e/sas-attempts/model/1`. Každé potvrdenie potrebuje aktuálny `ticket` a hranie aj počet už potvrdených ťahov a kariet v poli `from`. Remíza obnoví tú istú ruku. Po prehre je dostupné menu, výzvy prvých piatich bossov, opakovanie alebo zmena zostavy.

Ponuky cez `sasRewardsAfterLoss` a náhľad cez `previewSasChange` vychádzajú zo stavu po piatej výhre. `revise` potrebuje tím a oprávnenú odmenu, prípadne povinné `null` pri prázdnej ponuke. [Spoločný výpočet](simulations/b7-choice-retry.mjs) zachováva správanie piateho boja. Po výhre nasleduje stav `victory-pending`.

[Merania](AUDIT_21.md#b75e--opakovanie-šiesteho-boja)

## B7.5f

[Vyhodnotenie](simulations/b7-sas-retry.mjs) používa `settleSas(record)` iba po dosiahnutí `victory-pending`. Zostavu a HP prepočíta z posledného víťazného pokusu. Záchrana vychádza zo šiestej pozície trasy. Nový hrdina vstúpi s plným zdravím. Vyradení dostanú polovicu svojho základného maxima zaokrúhlenú nahor, zranenie a povinný oddych. Preživší obnovia polovicu chýbajúcich HP zaokrúhlenú nahor.

Výhra má typ `kitchen`, nula bodov a nula bežných ponúk. Pred vstupom do ďalšieho boja treba uzavrieť rozhodnutie v kuchynke. Predchádzajúca kuchynka a už uplatnené odmeny zostávajú v histórii.

[Merania](AUDIT_21.md#b75f--výhra-nad-sas-necromancerom)

## B7.5g

[Druhá kuchynka](simulations/b7-second-kitchen.mjs) používa `prepareSecondKitchen(sas)` a `replaySecondKitchen({rules,sas,team,choice})` s verziou `B7.5g/second-kitchen/model/1`. Vstupom je záznam šiesteho boja ukončený výhrou. Výstupom je trasa, potvrdený stav kampane a plán trojice. [Spoločná logika](simulations/b7-model-kitchen.mjs) zachováva aj pôvodný formát prvej kuchynky.

Voľba `heal` obnoví zdravie všetkých deviatich postáv vrátane náhradníkov a odstráni zranenia. Pri `II` sa zdravie nemení a vyradení musia oddychovať. Vylepšiť možno jednu vybavenú kartu úrovne I patriacu členovi víťaznej zostavy, ktorý pokračuje do ďalšieho boja. Ponuka zohľadňuje aj karty získané výmenou. Hrdina oslobodený po boji môže nastúpiť, v tejto kuchynke však ešte nezíska vylepšenie.

[Merania](AUDIT_21.md#b75g--druhá-kuchynka)

## B7.6a

[Vstup do boja](simulations/b7-meeting-entry.mjs) používa `startMeeting({rules,kitchen})` s verziou `B7.6a/meeting-entry/model/1`. Vstupom je potvrdená druhá kuchynka po výhre nad SAS Necromancerom. Na porovnanie možností po jednej výhre slúži `prepareMeeting(sas)`.

Prvý útok cieli na hrdinu s najvyšším zdravím na začiatku ťahu. Pri zhode rozhoduje skoršie miesto. Ohlásené poradie ďalších útokov je zatiaľ predpoveďou pri okamžitom ukončení ťahu.

[Merania](AUDIT_21.md#b76a--vstup-do-siedmeho-boja)

## B7.6b

`meetingMoves` vychádza z rovnakých kariet, cien, cieľov, doberania a ulti ako Query. `stepMeetingCard` pri potvrdení znova overí dostupnosť. Pri Povinnej účasti dostanú prednosť hrdinovia, ktorí sa v ťahu ešte nezapojili a majú čo zahrať. Ak už nikto z nich nemôže hrať, prvý hrdina môže pokračovať. `replayMeeting` s `rules` prijíma len karty a ulti.

[Merania](AUDIT_21.md#b76b--karty-proti-meeting-puppeteerovi)

## B7.6c

[B7.6b a B7.6c](simulations/b7-meeting.mjs) spájajú `meetingMoves`, `stepMeetingCard` a `stepMeetingCycle`. Záznam `rules` prijíma iba karty a ulti, `cycleRules` najviac tri odpovede. Simulátor počíta vlastníka zaplatenej akcie. Pri nedostatku hlasov zamení druhý a tretí útok. Pri Povinnej účasti má prednosť hrdina, ktorý ešte nehral a má skutočne dostupnú akciu. Jeho účasť zníži vlastné ohrozenie o 5. Úplný blok Zamietnutej námietky vynuluje jej bonus.

[Merania](AUDIT_21.md#b76c--prvý-cyklus-meeting-puppeteera)

## B7.6d

[Boj](simulations/b7-meeting.mjs) používa `fightRules` a `stepMeetingFight`. Po každom treťom útoku sa hlasuje znova. Pri najviac 76 HP na začiatku ťahu je každý útok silnejší o 2. [Porovnanie](simulations/b7-meeting-options.mjs) ukáže, čo by sa stalo po jednej voľbe a ukončení ťahu, vrátane hlasov, odrazu a ďalšieho bonusu. Staršie záznamy zostávajú obmedzené na karty alebo prvý cyklus.

[Merania](AUDIT_21.md#b76d--celý-súboj-s-meeting-puppeteerom)

## B7.6e

[Návrat k porade](simulations/b7-meeting-retry.mjs) používa spoločný [výber po kuchynke](simulations/b7-kitchen-retry.mjs). Po prehre sa otvoria predošlé výzvy 1 až 6. Pri novom pokuse sa zahodia hlasy, bonus a poradie predošlej porady. `meetingTurn` ponúka porovnania len v aktívnom boji a `confirmMeetingMove` pridá práve jednu nanovo overenú voľbu.

[Merania](AUDIT_21.md#b76e--opakovanie-siedmeho-boja)

## B7.6f

[Uzavretie porady](simulations/b7-meeting-retry.mjs) používa `settleMeeting` až po prehratí posledného víťazného pokusu. Zdravie prepočíta B5. Nový hrdina vstupuje s plným zdravím, odmenu môže dostať iba pokračujúci účastník poslednej výhry. Po páde dvoch, jedného alebo žiadneho hrdinu ostáva 56, 84 alebo 120 možných trojíc. Pri voľbe bez oprávnenej karty nevzniká náhradný nákup.

[Merania](AUDIT_21.md#b76f--výhra-nad-meeting-puppeteerom)

## B7.7a

[Vstup B7.7a](simulations/b7-auditor-entry.mjs) používa `settleMeeting` a `prepareChoiceEntry`. Po `startAuditor` je história schopností prázdna, boss má 168 HP a Záznam o pochybení mieri na hrdinu s najvyššími aktuálnymi HP. Pri zhode má prednosť skoršia pozícia.

[Merania](AUDIT_21.md#b77a--vstup-do-ôsmeho-boja)

## B7.7b

[B7.7b](simulations/b7-auditor.mjs) používa `stepAuditorCard` a `auditorIntent`. Model zapíše len potvrdenú kartu alebo ulti, pričom použije aktuálny kľúč schopnosti. Cieľ ani počet zásahov nie sú súčasťou kľúča. História na začiatku ťahu zostane nemenná. `replayAuditor` s verziou `rules` prijíma len akcie pred prvou odpoveďou.

[Merania](AUDIT_21.md#b77b--karty-proti-grand-auditorovi)

## B7.7c

[Prvý cyklus](simulations/b7-auditor.mjs) používa `stepAuditorCycle` a `cycleRules`. Nedostatok dôkazov pred zásahom odoberie najviac 5 zo štítu každého živého hrdinu, pokiaľ tím v ťahu nepoužil tri rôzne schopnosti. Odobratá ochrana sa nezapočíta do bloku. Pri smrteľnom horení sa útok aj odobratie zrušia. Záverečná správa pridá 4 body za každé zistenie.

[Merania](AUDIT_21.md#b77c--prvý-cyklus-grand-auditora)

## B7.7d

[Boj](simulations/b7-auditor.mjs) používa `fightRules` a `stepAuditorFight`. [Náhľad](simulations/b7-auditor-options.mjs) prepočíta dôsledky jednej akcie s následným ukončením ťahu. Samostatne uvádza odobratý štít, ďalší počet zistení a posledné dve schopnosti. Pôvodné verzie záznamov ostávajú obmedzené na karty alebo prvý cyklus.

[Merania](AUDIT_21.md#b77d--celý-súboj-s-grand-auditorom)

## B7.7e

[Opakovanie](simulations/b7-auditor-retry.mjs) používa `replayAuditorAttempts`. Po prehre sprístupní iba výzvy 1 až 7. Možno prepočítať zostavu a siedmu odmenu. [Potvrdenie](simulations/b7-auditor-turn.mjs) pridá iba overenú voľbu. Rovnako dlhý priebeh s inými rozhodnutiami sa odmietne.

[Merania](AUDIT_21.md#b77e--opakovanie-ôsmeho-boja)

## B7.7f

Po `settleAuditor` sa oslobodenie ďalšieho hrdinu nevyžaduje. [Výber po bežnej výhre](simulations/b7-choice-entry.mjs) aj [kuchynka](simulations/b7-model-kitchen.mjs) používajú pre zostavy počet výhier najviac do dĺžky trasy siedmich záchran. Evidencia odmien používa naďalej skutočné číslo výhry. Kontrola B1 neprijíma neplatnú ôsmu záchranu.

[Merania](AUDIT_21.md#b77f--výhra-nad-grand-auditorom)

## B7.8a

[Vstup B7.8a](simulations/b7-hallucination-entry.mjs) používa `settleAuditor` a `prepareChoiceEntry`. Po `startHallucination` má boss pracovne 176 HP. Poloha kópií je odvodená zo stavu generátora po rozdaní a čísla ťahu. Hodiny ukazujú číslo ťahu mínus jeden modulo 60. Kópia zaostáva o sekundu. Čas nebeží.

[Merania](AUDIT_21.md#b78a--vstup-do-deviateho-boja)

## B7.8b

[Karty B7.8b](simulations/b7-hallucination.mjs) prijímajú `['mirror', pozície]` s indexmi od nuly vo vzostupnom poradí. Prázdny zoznam znamená vynechanie. Odolnosť sa zaokrúhľuje nadol zo súčtu priamych zásahov jednej karty pred štítom. Horenie a samostatné zásahy pasívnych schopností sa do súčtu nerátajú. Príplatok za prvú kartu sa platí po zľave a započítava sa aj do nabitia.

[Merania](AUDIT_21.md#b78b--karty-proti-hallucination-engine)

## B7.8c

[Prvý cyklus B7.8c](simulations/b7-hallucination.mjs) používa `resolveBossTurn` raz za potvrdený koniec ťahu. Pokiaľ hráč nepotvrdí výber alebo vynechanie odrazu, ťah sa nedá ukončiť. Záznam cyklu otvorí štvrtý ťah, ďalšie rozhodnutie už odmietne.

[Merania](AUDIT_21.md#b78c--prvý-cyklus-ilúzií)

## B7.8d

[Boj B7.8d](simulations/b7-hallucination.mjs) používa `fightRules`. [Náhľad](simulations/b7-hallucination-options.mjs) počas odrazu ukáže iba hádanku. Po potvrdení porovná legálne akcie s ukončením ťahu bez odhalenia budúcej ruky. Staršie záznamy zostávajú obmedzené na pôvodný rozsah.

[Merania](AUDIT_21.md#b78d--celý-súboj-s-hallucination-engine)

## B7.8e

[Pokusy B7.8e](simulations/b7-hallucination-retry.mjs) vychádzajú zo záznamu ôsmej výhry a potvrdených ťahov. [Potvrdenie](simulations/b7-hallucination-turn.mjs) kontroluje číslo pokusu aj obsah doterajších rozhodnutí vrátane označených pozícií. Výzvy tu overujú iba odchod a návrat cez B5.

[Merania](AUDIT_21.md#b78e--opakovanie-deviateho-boja)

## B7.8f

[Kontrola výhry B7.8f](simulations/b7-hallucination-win-check.mjs) nezávisle prepočíta liečenie každého účastníka a porovná celú ekonomiku s výsledkom `settleHallucination`. Deviata výhra je zastávka v kuchynke bez bežnej odmeny. Záverečná zostava ešte nie je určená.

[Merania](AUDIT_21.md#b78f--výhra-nad-hallucination-engine)

## B7.8g

[Tretia kuchynka B7.8g](simulations/b7-third-kitchen.mjs) používa `settleHallucination` a `kitchenStop`. Potvrdenie zapíše jednu voľbu a poradie zostavy po deviatej výhre. Vylepšiť možno kartu I preživšieho účastníka posledného boja, ktorý zostáva vo vybranej trojici. Oddych uzdraví všetkých desať hrdinov vrátane rezervy.

[Merania](AUDIT_21.md#b78g--tretia-kuchynka)

## B7.9a

[Vstup B7.9a](simulations/b7-corporate-entry.mjs) používa `replayThirdKitchen` a skutočný balíček po všetkých troch zastávkach. Boss má pracovne 192 HP. Pred prvou akciou mieri Ľudská chyba za 18 na najzdravšieho člena, pri zhode na skoršie miesto.

[Merania](AUDIT_21.md#b79a--vstup-do-finále)

## B7.9b

[Karty B7.9b](simulations/b7-corporate.mjs) odlišujú posledného aktéra od adresáta podpory aj od obrancu. Úspešná ulti zmení aktéra a ukončí kombináciu bežných kariet. Neplatný výber nevytvorí záznam.

[Merania](AUDIT_21.md#b79b--karty-proti-corporate-nightmare)

## B7.9c

[Cyklus B7.9c](simulations/b7-corporate.mjs) odovzdáva odpoveď raz cez `resolveBossTurn`. Náhľad zohľadní jednu dávku ohňa vrátane možného bonusu Ember. Úspešný protokol pridá štít minimálne 11 a zachová bonus KPI. Pri nulovej energii stúpne bonus až po plošnom zásahu.

[Merania](AUDIT_21.md#b79c--prvý-cyklus-finále)

## B7.9d

[Boj B7.9d](simulations/b7-corporate.mjs) uloží `cover` raz na daný ťah. Voľba tímu alebo živej pozície od nuly neminie kartu ani energiu. [Náhľad](simulations/b7-corporate-options.mjs) porovná obranu pred ďalšou akciou. Hráč môže zahrať kartu aj pred voľbou. Smrteľné horenie zruší nutnosť výberu.

[Merania](AUDIT_21.md#b79d--celý-súboj-s-corporate-nightmare)

## B7.9e

[Pokusy B7.9e](simulations/b7-corporate-retry.mjs) zachovajú oddych alebo vylepšenie aj pri zmene poradia. [Rozhodnutia](simulations/b7-corporate-turn.mjs) kontrolujú celý sled príkazov a číslo pokusu. Obnovená obrana nepovolí opätovné použitie starého potvrdenia ani pri totožnej ruke.

[Merania](AUDIT_21.md#b79e--opakovanie-finále)

## B7.9f

[Ukončenie B7.9f](simulations/b7-corporate-win.mjs) vytvorí `completeCampaign` z víťazného záznamu. Zostavy kontroluje podľa odomknutia pred každým bojom. HP na konci finále číta pred obnovou a oddelí ich od výsledného stavu B5. Súhrn nemutuje profil ani neuplatní ďalšiu odmenu.

[Merania](AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane)

## Overovanie

1. **B7.** Jeden opakovateľný výpočet pre samostatný ťah, súboj a všetkých desať stretnutí. Porovnať prvé dva boje s v21. Ukladať verziu pravidiel, počiatočné číslo náhody, voľby a postupnosť akcií. Prenášať zdravie, poradie siedmich rôznych záchran, sady, body, výmeny, zranenia, kuchynky, fragmenty a výzvy. Žiadne zásahy do hráčskeho uloženia.
2. **B8.** [Kontrola na Hydre](AUDIT_21.md#prevzatie-b8-pre-hydru) overila šesť stratégií. V 371 z 1 185 porovnaní s rozdielnou dĺžkou prišla rýchlejšia trojica do cieľa s nižším súčtom HP. Pri prenose výsledkov medzi bojmi preto sledovať tempo aj zostávajúce zdravie. [Obnoviteľné dávky](AUDIT_21.md#prevzatie-dávok-b8) sú overené na Hydre. [B8.2b](AUDIT_21.md#prevzatie-b82b) rozlišuje prítomnosť v ruke, platnú príležitosť a skutočné zahranie. Po spoločnom zapojení B6 a B7 rozšíriť merania na celú kampaň. Desiatky až stovky tisíc súbojov v dávkach. Rovnaké rozdania pre porovnávané varianty. Začiatočník hrá jednoduché dostupné karty, útočník maximalizuje škodu, obranca štíty a liečenie, priemerný hráč hodnotí aktuálnu situáciu, skúsený plánuje ťah, expert aj ďalšie ťahy a experimentátor strieda zostavy. Zaznamenať, aké informácie poznajú. Porovnať aj cestu bez bonusov.
3. **[B8.5](#b85--herný-dizajn-a-vyhodnotenie-simulácií).** Zastaviť sa nad výsledkami celej kampane a spoločne vybrať varianty na porovnanie.
4. **B9.** Merať výhry na prvý pokus, opakované pokusy, dĺžku, zostatky HP, prežitie trojice, prínos výmen, záchran, kariet, úrovní a zostáv. Hľadať dominantné kombinácie, nevyužité alebo zameniteľné karty, skoky náročnosti, opakované odmeny a nevyhrateľné uloženia. Meniť po jednom parametri a overovať vedľajšie účinky.
5. **B10.** Zopakovať na nových rozdaniach, uložiť odchýlky, pravidlá, kontrolné príklady, výsledky a limity. Oddeliť odhad od správania ľudí. Pred plošnou výrobou vyhodnotiť model a v Q14 preveriť zrozumiteľnosť na nových hráčoch bez pomoci.

### Využitie kariet a ulti na Hydre

[Prevzatie B8.2b](AUDIT_21.md#prevzatie-b82b) potvrdilo výsledky [U1 až U3](simulations/b8-card-usage/ODOVZDANIE.md) v 1 800 bojoch. Začiatočník mal v druhej vzorke príležitosť použiť ulti v 200/200 bojoch a využil ju v 0/200. Ostatné stratégie ju použili v 200/200 každá. Pri rozhodovaní mal začiatočník vždy k dispozícii aj bežnú kartu a uprednostnil ju.

Pred [diskusiou B8.5](#b85--herný-dizajn-a-vyhodnotenie-simulácií) odlíšiť dosiahnutie plného náboja, reálnu možnosť použitia a rozhodnutie stratégie. Pri prípadnom porovnaní v B9 držať rovnaký limit a zmeniť len poradie volieb začiatočníka. Samostatne sledovať prežitie pri výmene Záložnej kópie a využitú energiu aj dlh pri výmene Požičaného času. Pri dorazení bossa inou kartou môže dostupná karta ostať v ruke aj pri výhodnom účinku. Na rozhodnutie o balanse treba aj ďalšie zostavy a ťažšie súboje.

## B8.5 · Herný dizajn a vyhodnotenie simulácií

**Podklady sú pripravené.** [Súhrn B8 a otázky na spoločnú diskusiu](simulations/b8-campaign/DISKUSIA.md) zahŕňa všetkých desať bossov. Výber variantov ostáva otvorený.

Dňa 31. 12. 2026 sme schválili zaradenie [spoločnej diskusie](../BACKLOG.md#b85) medzi B8 a B9. Otázky a potrebné údaje zbierame priebežne. Dovtedy hráme podľa súčasných pravidiel. Rozhodnutie o počte ulti aj ostatných zmenách ostáva otvorené.

### Spoločná diskusia pred ladením

Po dokončení B6, B7 a oboch úloh B8 predložiť správu za všetkých desať bossov a sedem štýlov hry. Pri každej téme uviesť výsledok s počtom prípadov, konkrétne rozdanie, slabinu, alternatívy, odporúčanie a neistotu. Rozlíšiť prvé pokusy, opakovania a priechod bez voliteľného zbierania. Porovnať aj rovnaké rozdania pri rôznych rozhodnutiach. Samotné výsledky Hydry nestačia.

| Téma | Otázka pre diskusiu |
|---|---|
| Ulti | Kedy je voľba medzi hrdinami zaujímavá a kedy po prvom použití zostáva priveľa ťahov bez ďalšej možnosti? |
| Ruka, balík a energia | Koľko kariet je naozaj použiteľných? Ako často hráč končí ťah bez voľby alebo s energiou navyše? |
| Medzičas a vylepšenia | Koľko vylepšení hráč získa, kedy pocíti ich silu a ktoré voľby prehrávajú aj v priaznivých podmienkach? |
| Pasívne schopnosti, hrdinovia a zostavy | Ako často sa prejavia jednotlivé schopnosti? Kde má jediná zostava neprimeranú výhodu? |
| Regenerácia a vyradenie | Ako zranenie a náklady na návrat ovplyvnia nasledujúci boj? |
| Fragmenty a opakovanie | Pomôže zmena taktiky alebo dobrovoľná výzva? Kedy sa zbieranie stáva nevyhnutným? |
| Tempo a náročnosť | Kde skokovo rastú prehry, počet pokusov a dĺžka boja či kampane? Čas výpočtu simulácie nevyjadruje čas hrania. |
| Náhoda a schopnosti hráča | Čo dokáže iná stratégia pri tom istom rozdaní a ako sa výsledok tej istej stratégie mení medzi rozdaniami? |
| Zážitok a návrat do hry | Kde overiť s ľuďmi zábavnosť, napätie, pocit rastu, radosť zo silných schopností a motiváciu hrať znova? |

### Postupné odomykanie možností

**Pri ktorom bossovi už bude mať hráč prístup ku všetkým herným mechanikám a koľko bojov mu zostane na ich kombinovanie?** Objavovanie nových možností má byť súčasťou zábavy. Hydra má naučiť základný boj. Ďalšie rozhodnutia má hráč dostávať postupne a mať čas si ich vyskúšať pred finále. Presný bod úplného sprístupnenia vyberieme v B8.5.

V B8 pripraviť mapu pre všetkých desať bossov na každej zo siedmich trás. Pri každom uviesť, čo hráč ovláda pred bojom, čo nové môže spraviť v boji, čo získa po víťazstve, kedy to prvýkrát reálne využije a čo zostáva na neskôr. Rozlíšiť prvú ukážku, odomknutie a skutočné použitie. Napríklad fragment Hydry možno získať skôr, než ho hráč môže vybaviť.

| Časť kampane | Čo preveriť podľa súčasného návrhu |
|---|---|
| Hydra | Ktoré základy hráč potrebuje na prvé víťazstvo? Čo môže počkať až do Medzičasu? |
| Keeper | Dá sa už využiť nová posila, zmena zostavy alebo vylepšenie karty? Kedy sa prvý raz oplatí výber fragmentu? |
| Inbox a Dashboard | Ako rozložiť správu balíka, kuchynku, vyššie stupne kariet a výzvy, aby sa novinky nehromadili? |
| Query, SAS a Meeting | Ktoré nové taktiky prinášajú ďalší hrdinovia, pasívne schopnosti, kombinácie kariet a sloty na fragmenty? |
| Auditor, Hallucination a finále | Ostáva dosť príležitostí zvládnuť poslednú novinku a využiť celú zostavu možností? Čo má význam až po finále? |

Osobitne uviesť poslednú sprístupnenú mechaniku, posledného zachráneného hrdinu a poslednú voliteľnú odmenu. Prístup ku všetkým systémom nevyžaduje vlastníctvo každej karty, vylepšenia či fragmentu. Skontrolovať aj cestu bez opakovaného zbierania. Upozorniť na priveľa noviniek naraz, dlhé úseky bez novej voľby a odmeny získané príliš neskoro na použitie. Pri skúške s ľuďmi zistiť, na čo sa po každom víťazstve tešia a kedy ich nové pravidlá zahlcujú.

Po rozhodnutí zosúladiť [výučbu](KVALITA_2.0.md#q7-výučba), ponuku Medzičasu a skutočnú dostupnosť v hre. Preskočenie výučby nesmie meniť poradie odomykania.

### Počet ulti v boji

Pri [Keeperovi](AUDIT_21.md#b82e--načasovanie-ulti-proti-keeperovi) bolo v siedmich štýloch 1 831 prvých použití z 2 100 bojov. Pri nezmenených rozhodnutiach by sa druhá ulti dala použiť v 1 800 prípadoch, z toho v 1 797 ešte pred posledným ťahom. Začiatočník použil prvú ulti iba 31-krát, vždy až v poslednom ťahu. Pri posudzovaní limitu v B8.5 sledovať aj výber hrdinu a poradie kariet. Potenciál druhej ulti sám osebe nehovorí, aký by mala prínos.

[B8.2c](AUDIT_21.md#prevzatie-b82c) prešlo kontrolou na Hydre. Pri nezmenených rozhodnutiach by druhá ulti bola použiteľná v 1 355 z 1 500 bojov s prvou ulti (90,3 %). Ak požadujeme aspoň jeden ďalší ťah po vzniku príležitosti, zostáva 1 025 z 1 500 (68,3 %). V 157 bojoch by prvá taká možnosť prišla až pred víťaznou kartou. Začiatočník nepoužil ani prvú ulti v žiadnom z 300 bojov, preto do menovateľa nevstupuje.

Pri vyhodnotení celej kampane sledovať aj čas do konca boja a to, čo by hráč použitím druhej ulti získal. Pôvodný záznam nevie určiť výsledok po výmene karty za ulti. Varianty preto zostávajú otvorené do B8.5.

| Variant na diskusiu | Pravidlo |
|---|---|
| A | Súčasná spoločná ulti, najviac raz za súboj |
| B | Najviac dve použitia pre tím za súboj |
| C | Každý hrdina môže použiť svoju ulti raz za súboj |
| D | Opakované nabíjanie bez pevného limitu použití |
| E | Každá ďalšia ulti sa nabíja pomalšie |

V B8 pri každom súboji evidovať prvú dostupnosť, skutočné použitie, hrdinu, ťah, zostávajúce ťahy a výsledok. Osobitne rátať boje bez príležitosti a boje s nevyužitou príležitosťou. Výsledky členiť podľa bossa, stratégie a zostavy.

Pri prehratí pôvodných rozhodnutí možno od prvej ulti **mimo bojového stavu** sčítať skutočne zaplatenú energiu ďalších bežných kariet. Podľa [B3.1](#b31) oddeliť dosiahnutie 6/6 od prvého ďalšieho rozhodnutia so živým bossom, oprávneným hrdinom a aspoň 2 energiami. Do odhadu nezapočítavať cenu ulti. Výpočet nemení akcie ani stav. O vplyve druhého použitia na výsledok rozhodne až nový simulovaný boj v B9, ak tento variant vyberieme.

**Kontrolný príklad.** Pri [prehratí](simulations/b7-hydra.mjs) experta na Hydre v rozdaní 47 použila Ember ulti v 2. ťahu. Samostatný prepočet dosiahol 6/6 v 4. ťahu, keď ostala iba 1 energia. Prvá ďalšia možnosť by nastala na začiatku 5. ťahu so 4 energiami. Pôvodný boj skončil v 6. ťahu s jedinou ulti. Ide o jeden príklad merania, výber variantu zostáva otvorený.

### Rozhodnutie a pokračovanie

Po diskusii zapísať ku každej otázke, čo ponechať, čo porovnať v B9 a čo preveriť s ľuďmi. Pri variante dohodnúť pravidlo, porovnávaciu vzorku a kritériá úspechu. B9 začať až po výslovnom spoločnom výbere. B10 zopakuje kontrolu na nových rozdaniach. Potom opäť zastaviť vývoj, spoločne potvrdiť mechaniky a samostatne rozhodnúť o [vizuálnom štýle Q1.0](KVALITA_2.0.md#rozhodnutie-o-vizuálnom-štýle) pred výrobou.
