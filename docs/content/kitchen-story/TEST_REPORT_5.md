# Kontroly KS60 · 2. januára 2027

Node.js 24.24.0, Linux, ES moduly, bez balíkov npm. Rovnaké pripnuté referencie používajú všetky nové skúšky. Každý vstup kampane je lokálna kópia iba na čítanie. Ukladanie testované v pamäti cez rozhranie B11. Samostatné stromy sa nekombinujú do jednej vetvy.

| Strom | Commit |
|---|---|
| B11.11a · v2-3d | `c6bd011be48d781e6c62a2b661a81a288692c8c8` |
| BD42 · content-combat-dialogues | `5721890501a9951bd4156a5e78f2819127b8a3e5` |
| MP52 · content-meta-progression | `732db929518bd40efd15467368b7af3fc13357f6` |
| KS47 · východisko a záloha | `152eb3c304656f6c4e713eedc37ee05de511c69c` |

## Reprodukcia

V čistej kópii odovzdanej vetvy spusti z docs/content/kitchen-story jediný príkaz. Argumenty sú korene troch pracovných stromov na uvedených SHA. Súbory docs sú súčasťou závislostí.

```bash
node check5.mjs /cesta/B11 /cesta/BD42 /cesta/MP52
```

Kontrola beží bez siete. Overí syntax, testy KS, pôvodnú kontrolu zdrojov, všetky kampanové test*.mjs, check-platform.mjs, presnú reprodukciu trás a ukážky. Nezasahuje do stromov. Na samostatný výpis ukážky s oboma priebehmi použi nasledujúci príkaz.

```bash
KS_MAIN=/cesta/B11 KS_BD=/cesta/BD42 KS_MP=/cesta/MP52 node demo5.mjs
```

Po exporte týchto troch premenných umožní node matrix5.mjs --report vytlačiť všetky dáta. Kontrola bez --report porovná záznamy aj repliky s odovzdanými JSON. Používaj presné SHA. Zmenená verzia môže mať iné poradie krokov.

## Výsledky

| Sada | Prešlo | Zlyhalo | Vynechané |
|---|---:|---:|---:|
| Testy KS1–47 na nových vstupoch | 63 | 0 | 0 |
| Nové kontroly KS48–60 v node:test | 16 | 0 | 0 |
| Pôvodné testy kampane B11 | 190 | 0 | 0 |
| Pôvodná trasa check-platform s náhradami Node | 3 | 0 | 0 |
| Matica živých trás po obe vetvy | 21 | 0 | 0 |

Node hlási spolu 269 testov. Trojicu a maticu evidujeme osobitne, nemajú sa pripočítavať ako ďalšie jednotkové testy. Žiadny zrušený test. Overená syntax 81 modulov KS. Kontrola pravidiel KS47 pracovala aj s B1–B3, 630 zostavami, 80 vetvami, 85 kombináciami a 300 tipmi. Text MP24 v staršom výpise označuje schému receptov. Navyše prešlo 63/63 testov na pôvodných referenciách uvedených v [TEST_REPORT_4.md](TEST_REPORT_4.md), vrátane kontroly zdrojov. Táto regresia sa do súčtu druhýkrát nezapočítava.

## 1. Potvrdené akcie enginu

Elixir so seedom 47 prešla na všetkých troch zmluvách pôvodným check-platform. V našom prechode boli kroky prehraté od 01 cez zvolenú záchranu, Hydru, Keepera a Inbox vrátane rozhodnutí vnútri boja. Pred Keeperom zostala pôvodná ruka výslovne potvrdená. B04 a B05 vrátane odmien a B06 sa odohrali cez path. Vo všetkých 21 prípadoch sa ešte pred rozvetvením potvrdilo spolu 5 044 krokov. V každej prvej kuchynke bolo šesť ľudí a dvadsať trojíc. Pri free6 sú už zaplatené iba B01, B02, B04 a B05.

V každej trase sa z toho istého free6 otvorila druhá návšteva s 9 postavami a 84 trojicami, bez možnosti vrátiť sa do prvej. V samostatnej kópii zrušenie náhľadu nezmenilo pozíciu. Výslovný návrat odobral výhry 4–6, obnovil room, tri záchrany a dva nároky. Starý vstup do room2 sa odmietol v engine aj vo výučbe. Ide o dve alternatívy, nie dve po sebe idúce návštevy.

| Prvá záchrana | Zmluva | Kroky po free6 vrátane | Línia SAS | Dosah | Chýba | Príbeh + voliteľné slová | Bloky |
|---|---|---:|---|---|---|---:|---:|
| Elixir | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Oracle | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Hex | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Aurora | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Volt | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Nexus | Home Office | 197 | pevná | room2 | Nox | 1111 + 368 | 59 |
| Nox | Home Office | 197 | pevná | room2 | Nexus | 1097 + 368 | 59 |
| Elixir | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Oracle | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Hex | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Aurora | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Volt | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Nexus | Pracovný deň | 263 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Nox | Pracovný deň | 263 | pevná | room2 | Nexus | 1097 + 427 | 65 |
| Elixir | Nadčasy | 252 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Oracle | Nadčasy | 252 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Hex | Nadčasy | 252 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Aurora | Nadčasy | 252 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Volt | Nadčasy | 252 | pevná | room2 | Nox | 1111 + 427 | 65 |
| Nexus | Nadčasy | 282 | odvodená | room2 | Nox | 1111 + 427 | 65 |
| Nox | Nadčasy | 282 | odvodená | room2 | Nexus | 1097 + 427 | 65 |

V dvoch prípadoch pri Nadčasoch sa Volt do free5 ešte neoslobodila. Pôvodná trojica Elixir, Aurora, Volt sa preto nedá potvrdiť. Pre Nexus aj Nox použil test prvú legálnu víťaznú zostavu podľa sasTeams a existujúceho simulateSas, potom každý odvodený príkaz znovu prešiel potvrdením commitSas. Nie je to chyba enginu. Žiadne dopisovanie zdravia ani výsledku boja do kampane.

[Home Office](routes-0.json) · [Pracovný deň](routes-1.json) · [Nadčasy](routes-2.json). Každý záznam obsahuje verziu, seed, zmluvu, prvú záchranu, spôsob získania línie, dosah a udalosti. Stĺpce sú fáza, pokus od nuly, poradové číslo potvrdenia, platnosť a vydané ID. Tiché kroky v rovnakej fáze sú vynechané, poradové čísla zostávajú pôvodné. Cancel a stale nemenia revíziu. Room a room2 majú po rozvetvení zhodné poradové číslo v dvoch kópiách.

- Inbox kontroluje prijatie aj odmietnutie, zamknutie odhodenia po karte, incident, spam a 3a. Zverejnené sú iba dôsledky viditeľných volieb.
- Dashboard mal priame zásahy aj jeden a dva rozbité kryštály. Skutočná remíza odrazom používa vstup z test-dashboard-path.mjs. Prehra a zaplatená výhra sú oddelené.
- Query potvrdil odloženú kartu aj po obnove a prerušenie liečenia. SAS potvrdil nositeľa makra, obmenu 6a, prehru aj výhru bez novej bežnej odmeny.
- Testy opakovane obnovujú knihu vrátane kurzora medzi vetami. Každý z 5 044 krokov sa druhýkrát predkladá ako tá istá revízia. Overili sme aj poruchu hlavného zápisu. Kontrolované hovory majú prítomných hovoriacich, pri filmovej skupine platí B+.
- Na Hydre sa po potvrdení odovzdáva úvod aj reálne akcie do klienta BD42. Jeho časovanie zostáva v réžii BD. Kontrola MP52 použila export a import profilu v2. Plné trvalé uloženie klienta tu neprebehlo.

## 2. Izolované vstupy a modely

- Izolovaný DISTINCT používa queryRules s pripravenou rukou. Reťazový blesk má tri zásahy v jednej akcii, ďalšia karta rovnakej postavy vlastníka nepridá. Overený aj odlišný vlastník. Testované ceny kariet a výnimku ulti pri SAS pokrýva aj pôvodná sada test-sas-combat. Samostatný vstup overuje formuláciu prirážky.
- Kolízia emócie, oznamu, odmeny a výučby je riadená testovými príznakmi nad živým vstupom Hydry. Zásah B+ nemení stav. Chýbajúci film má textovú náhradu a možnosť preskočiť. Knižnica tipov bola navyše skúšaná s dvoma, jednou a nulou vhodných položiek.
- Remíza SAS je modelová. Skutočný prípad remízy bol na Dashboarde. Kladný prípad ALL-07 je zámerne za hranicou B06. Záporné prípady používajú aj opakovanú záchranu. Reakcie na konkrétne osobné voľby sú skúšané ako kombinácie stavov aj na reálnych vstupoch do C2. Profil s už vlastneným dokumentom je izolovaný vstup.

## 3. Čítanie a prerušenia

[Ukážky textov](examples5.json) obsahujú skutočne vybrané vety v poradí čítania. Sample je priamy prechod na Pracovnom dni s Elixir. Failure.reading používa spoločný úvod, potom úmyselne ukončuje ťahy pri Dashboarde až do porážky a potvrdí návrat. Po návrate sa IN-1 nespustí druhýkrát.

| Priebeh | Povinná os | Voliteľné | Príbehové bloky / okná | Automatické vysvetlenia | 120 slov/min | 180 slov/min | 240 slov/min |
|---|---:|---:|---:|---:|---:|---:|---:|
| Priamo po room2 | 1 111 | 427 | 27 / 19 | 31 | 12:49 | 8:33 | 6:25 |
| Prehra a návrat do room | 593 | 243 | 17 / 13 | 22 | 6:58 | 4:39 | 3:29 |

Čas je odhad minút a sekúnd pre všetky prečítané texty ukážky. Priamy priechod má 336 slov vysvetlení, 82 slov v šiestich vybraných rozhovoroch a deväť slov zápisu. Pri prehre je to 211 a 32 slov. Osobitne existuje dvadsaťslovné upozornenie enginu pred návratom, približne sedem sekúnd navyše pri 180 slovách za minútu. Rátame slová a číslice cez words z pace.mjs. Prerušenie znamená samostatné okno príbehu alebo jednu automatickú nápovedu v ťahu. Pre priame čítanie ide najviac o 19 + 31, pri prehre 13 + 22. Niekoľko blokov v jednom okne ide hneď za sebou. Výklad sa dá vypnúť a príbeh preskočiť. Zahŕňame len krátky textový náhradný vstup 01. Nerátame plnú dĺžku filmov, reč BD, tipy, prehliadanie celého katalógu, čas volieb ani súboje. Toto nie je dĺžka kampane.
