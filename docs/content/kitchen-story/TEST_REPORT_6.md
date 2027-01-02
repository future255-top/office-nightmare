# Kontroly KS61–KS72 · 2. januára 2027

Linux, Node.js 24.24.0, moduly ES. Nie sú potrebné balíky npm. Oddelené korene zdrojov iba na čítanie. Príkazy sa spúšťajú z docs/content/kitchen-story/ v čistej kópii. Žiadne úpravy referencií ani siete pri skúške.

| Vstup | SHA |
|---|---|
| v2-3d B11.12c | `f795b2eeb784fd656679a77e83feb14f14278df1` |
| content-combat-dialogues BD55 | `60870bee90af2542062d8fceb50fe6fac75c6398` |
| content-meta-progression MP66 | `29f16424ea208f09081177fea7ca3366a715d98f` |
| content-kitchen-story KS60 | `794b0d9ac511cc5da30bfb07bd2a813938a962b8` |

```bash
node check6.mjs /cesta/B11 /cesta/BD55 /cesta/MP66
```

[Kontrolný príkaz](check6.mjs) kontroluje syntax, odkazy, node:test, zdroje, referenčné skúšky kampane, platformový prechod, spoločné čítanie, maticu, trasu aj ukážky. Vlastné skúšky sa dajú reprodukovať osobitne po nastavení ciest.

```bash
export KS_MAIN=/cesta/B11 KS_BD=/cesta/BD55 KS_MP=/cesta/MP66
node --test verify-meeting6.mjs verify-channels6.mjs verify-editor6.mjs
node joint6.mjs
node route6.mjs 1 0
node route6.mjs 1 6
node matrix6.mjs
node demo6.mjs
```

## Regresia

| Skupina | Prešlo | Zlyhalo | Vynechané |
|---|---:|---:|---:|
| KS1–KS60 | 79 | 0 | 0 |
| KS61–KS72 | 14 | 0 | 0 |
| v2/campaign/test*.mjs | 200 | 0 | 0 |
| Spolu node:test | 293 | 0 | 0 |

Z čistej kópie prešlo 93 kontrol syntaxe, 3/3 prechody check-platform s náhradami závislostí prehliadača, 21/21 trás s presným porovnaním a 58/58 kontrolných bodov. Žiadny zrušený test.

Trasy, jednotlivé príkazy, prečítané vety a kombinácie nie sú pripočítané k počtu testov Node. Testy pôvodného enginu zahŕňajú aj 336 porovnaní B07 s D5, testy vstupu 84 tímov na každej zmluve a priebeh poslednej odmeny. Kontrola pôvodných zdrojov pokrýva 630 zostáv, 80 vetiev, 85 kombinácií a 300 tipov. Nepoužívame referenčné údaje z výsledkov inej verzie ako náhradný priebeh.

## Reálne trasy jadra

[Výsledky](routes6.json) z [matice](matrix6.mjs) a [prehrávača](route6.mjs). Každý riadok začína v KS60 s rovnakou prvou voľbou, zmluvou a seedom 47. Porovnanie zachováva všetky pôvodné súbory routes-0 až routes-2 a examples5. Demo5 dostalo voliteľný callback. Kontrola rovnakých prvých 30 fáz po free6 vrátane má teraz koncovú značku room2, keďže za ňou pribudli ďalšie fázy. Pôvodný údaj version v záznamoch označuje porovnávaciu vzorku, celá nová skúška beží na B11.12c.

| Zmluva | room2 | meetingOpening | meeting | free7 | meetingDone | späť room2 | priame kroky po odchode vrátane tímu a voľby | položky ponuky |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home Office | 7 | 7 | 7 | 7 | 7 | 7 | 289 | 108 |
| Pracovný deň | 7 | 7 | 7 | 7 | 7 | 7 | 308 | 110 |
| Nadčasy | 7 | 7 | 7 | 7 | 7 | 7 | 359 | 90 |

Po 5 044 potvrdeniach do free6 nasledoval v každej trase vstup do room2. Deväť ľudí, 84 tímov a štyri odmeny. Všetkých 956 priamych krokov od prípravy porady po potvrdenie odmeny prešlo cez Path. Vedľajšie kópie a následné návraty sa do tohto čísla nezapočítali. Pri Elixir boli použité pôvodné meetingLines. Pre 18 ďalších priechodov sa vyhľadala víťazná línia v povolených zostavách cez simulateMeeting a prehrala príkaz po príkaze. Pri prvej Nox nebola Nexus pred poradou dostupná. Nové zloženie sa potvrdilo aj pri dvoch odlišných trasách SAS z KS60. Nejde o meranie úspešnosti hráčov.

Po výhre bolo v každom priechode sedem rôznych zachránených a desať prítomných. Trikrát sa ako posledná vrátila Nexus a osemnásťkrát Nox. Pri každej trase sa počas ALL-07 obnovila pozícia 2 od nuly. Tri trasy s prvou záchranou Elixir majú aj oddelené skúšky II, III-A, III-B, porážky, zmeny trojice, nového pokusu, zlyhania hlavného zápisu pred výhrou, návratu pred aj po voľbe a odmietnutia starého potvrdenia. Rovnaká výhra obnoví pôvodnú III-B automaticky. V ďalšej kópii zmena zmluvy a tím bez vlastníka pôvodnej III-A vedú k novej ponuke na tom istom mieste. Po zaplatení zostáva päť nárokov. Priamy súčet 308 možností zahŕňa 132 vetiev III, ide o výskyty v ponukách, opakovania medzi zostavami sú zahrnuté.

Prvý pokus o skúšku návratu s `node route6.mjs 0 6` ukázal chybu pomocného volania. Test posielal medzi db a ticket navyše p. Opravené v nástroji a preverené znova na celej matici. V jadre nebolo potrebné nič meniť. Žiadna nedosiahnutá trasa.

## Spoločný záznam a hranice dôkazu

[trace6.jsonl](trace6.jsonl) obsahuje 58 kontrolných bodov. Pole step je poradie príkazov kontrolného scenára od 1 v rámci caseId a difficulty, nie číslo ťahu. Samostatné akcie boja medzi kontrolami sú v prehrávači. Slot 1 a mená priechodov vytvoril testovací hostiteľ. Pri B03–B06 sú revision a eventId odvodené z potvrdení MP66. Pri B07 je revision lokálne číslo potvrdenia KS, bez ID externého zapisovača. Chýbajúci pokus je null. Záznam nevstupuje do uloženia.

| Prípad | Skutočný zdroj a výsledok |
|---|---|
| inbox-open | [Spoločný beh](joint6.mjs) s otvorením MP66, skutočný vstup do Inboxu, BD55 mlčí, 05a iba vo fronte |
| pause-05b-K2 | Vo free3 potvrdenie revízie 112, spoločná kópia v pamäti, odmietnutá iná revízia, obnova na druhej vete, až následne dočítané |
| fork-free6 | Dve kópie rovnakého koreňa MP66. Potvrdený vstup alebo návrat, vždy druhý príkaz zamietnutý ako starý |
| b07-win | Pôvodné meetingLines, umelé zlyhanie zápisu na skutočnom príkaze, úspešné zopakovanie po nezmenenom stave a jedna odmena |
| b07-retry | Ukončovanie ťahov do prehry, nová trojica a pomoc s energiou |
| b07-return | Samostatný návrat pred voľbou. Návrat po nej je aj v b07-win a b07-rewin |
| b07-rewin | Potvrdená III-B, návrat, opätovná výhra bez ponuky. Samostatná nezlučiteľná zostava a nová zmluva sú kontrolované v rovnakom skripte |

Spoločná skúška na Pracovnom dni s Elixir overila 38, 46, 45 a 53 paketov v poradí B03 až B06. Z toho pri 16, 15, 14 a 24 kolíziách dostala reč nulový priestor. Overených bolo 182 vstupov BD55 a 69 blokovaní. Skutočné moduly MP66 a BD55, jadro B11.12c, pamäťové úložisko a serializácia KS. Prerušenie je model reštartu cez serializáciu, nie násilné ukončenie procesu. Čítanie a príjem hlášky nie sú totožné s doručením príkazu.

Modelové hranice zahŕňajú remízu B07, poradie kariet pri cielenej skúške 7a a 7b so skutočným avízom jadra, syntetický katalóg 40 kariet, zámerne poškodené žurnály, súbeh potvrdení nad tou istou pozíciou, prepínače kanálov a pripravenosť 12.1a. Žiadne použitie nevydaných BD alebo MP vstupov pre B07. Úplná história sa overuje cez Path a dôveryhodný hostiteľský profil. Klient, skutočná trvalá transakcia, otvorené karty prehliadača, telefón, film a B08 sú mimo skúšky.

## Redakcia a tempo

[Ukážka](demo6.mjs) vypíše ucelené texty dvoch priechodov na Pracovnom dni, skrátenú cestu a návrat po III-B. Pôvodný úsek zodpovedá KS60 vrátane rovnakých šiestich dobrovoľných rozhovorov a jednej poznámky. Meranie v pace.mjs počíta slová a číslice. Čas každého riadka je zaokrúhlený osobitne, bez súboja, voľby, filmov a hlasov. Slová vľavo sú príbehové, vpravo voliteľné. Prerušenia predstavujú počet príbehových okien a automatických vysvetlení pri plnom čítaní.

| Prvá → posledná | Rozsah | Slová | Okná + rady | 120 slov/min | 180 slov/min | 240 slov/min |
|---|---|---:|---:|---:|---:|---:|
| Elixir → Nox | KS60 | 1 111 + 427 | 19 + 31 | 12:49 | 8:33 | 6:25 |
| Elixir → Nox | Prírastok B07 | 186 + 73 | 2 + 5 | 2:10 | 1:26 | 1:05 |
| Elixir → Nox | Po odmenu | 1 297 + 500 | 21 + 36 | 14:59 | 9:59 | 7:29 |
| Nox → Nexus | KS60 | 1 097 + 427 | 19 + 31 | 12:42 | 8:28 | 6:21 |
| Nox → Nexus | Prírastok B07 | 188 + 62 | 2 + 4 | 2:05 | 1:23 | 1:03 |
| Nox → Nexus | Po odmenu | 1 285 + 489 | 21 + 35 | 14:47 | 9:51 | 7:24 |
| Elixir → Nox | Opäť po návrate III-B | 141 + 0 | 1 + 0 | 1:11 | 0:47 | 0:35 |

Pri prvej Elixir nasleduje po odchode 11a, hlasovanie, 7a, námietka, 7b, 11b, Z07, ALL-07 a výklad odmeny. Pri prvej Nox neprišla výučba 7b, posledná bola Z06. Prvá rada čaká na uzavretie 11a. Po výhre sú tri príbehové časti v jednom okne a až potom prichádza vysvetlenie výberu. Nula duplicitných ID v oboch ukážkach, najviac jedna automatická rada v okne. V opakovanom režime so známymi témami a výslovným preskočením príbehu nie sú potrebné čítané slová. Hráč stále uzatvára príbehové časti a potvrdzuje odmenu. Po návrate po III-B zostáva pri ďalšom víťazstve iba výsledkový príbeh, bez opakovania úvodu a výučby. Ponuku novej špecializácie nahradí obnova pôvodnej voľby v jadre.

Najdlhšia veta v ukážkach má 132 znakov. Overené rozdelenie cez pages na úseky s najviac 96 znakmi. Rozdelenie na telefóne a pri zväčšenom písme treba zmerať v klientovi.
