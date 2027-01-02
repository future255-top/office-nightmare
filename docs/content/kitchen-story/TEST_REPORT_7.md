# Skúšky a čas čítania KS73–84

2. januára 2027 · Samostatné čítanie nad B11.14e. Sady sa spúšťali po častiach, dlhé kontroly aj súbežne. Čísla nepočítajú opakovaný beh tej istej kontroly po oprave ako ďalší test.

| Sada | Úspešné | Neúspešné | Vynechané |
|---|---:|---:|---:|
| Pôvodný KS72 s pôvodnými závislosťami | 93 | 0 | 0 |
| Kampaň B11.12c s pôvodnými závislosťami | 200 | 0 | 0 |
| Kampaň B11.14e | 225 | 0 | 0 |
| [Nová logika](verify7.mjs) a [redakcia, hranice, inventár](editor7.mjs) | 15 | 0 | 0 |
| Samostatné trasy B01–B09, každá aj s návratom | 21 | 0 | 0 |
| Spoločná skúška B07 s KS72, MP79 a BD67 na troch zmluvách | 3 | 0 | 0 |
| B07 navyše s adaptérom legacy7 na Pracovnom dni | 1 | 0 | 0 |
| Ukážky nad zachyteným obsahom | 4 | 0 | 0 |

Pôvodný beh navyše overil 93 zdrojových súborov, maticu KS72 21/21, 58 pôvodných bodov, ukážku a platformové náhrady. Bez zlyhania pôvodného stavu. Aktuálny `check-platform.mjs` použil náhrady rozhraní Node na všetkých troch zmluvách vrátane deviatej výhry a návratov. Aj samostatný `check-slot-story.mjs` prešiel cez B01–B07, ALL-07, III-B, export a room2.

## Čo sa opravilo

Prvý beh novej kontroly troch referenčných trás zlyhal pri prísnom porovnaní denníka po importe. Kotva KS72 niesla v nepovinných poliach `heard`, `mute`, `changed` hodnotu undefined. JSON ich vynechal. Zopakovať sa to dá vytvorením kotvy pred B07 s týmito prázdnymi poľami a porovnaním kópie po prevode cez JSON. V [join7.mjs](join7.mjs) sa pri prechode z B07 uloží explicitné null. Pôvodné podmienky hlbokej zhody zostali. Opakované tri behy 3/3 vrátane importu a nová regresia samotnej kotvy prešli. Alternatívne trasy overujú návrat, prísny import celej pozície je navyše na referenčných trasách.

Počas prípravy odovzdania prvá kontrola odkazov na čistej kópii správne zastavila beh pred testami, pretože ešte chýbal tento report. Po doplnení súborov prešla kontrola z novej čistej kópie bez výnimiek vrátane všetkých 15 testov, 4 ukážok a 180 bodov.

## Dôkaz priechodu

[Trasy](routes7.json) majú samostatný riadok pre každú kombináciu, najďalej dosiahnutú fázu, dôvod zastavenia, výbery tímov v poradí 7/8/9, počty bojových príkazov a skutočnú rezervu. Všetkých 21 končí na hranici `auditorDone` a overuje osobitný návrat do room2. Z prvých šiestich bojov je 5 044 potvrdených krokov cez route5, z priamych bojov 7–9 ďalších 3 735 bojových príkazov bez odbočiek, výberov a odmien. Žiadny pripravený stav nenahrádza výhru. Na matici sa denník začína pri free6, odtiaľ cez druhú kuchynku. Skutočná spolupráca úložiska a troch balíkov sa overuje samostatne cez [joint7.mjs](joint7.mjs).

| Seed 47, Elixir | B07 a výber | B08 a výber | B09 a rezerva | Bojové príkazy 7/8/9 |
|---|---|---|---|---|
| Home Office | Chronos, Elixir, Nexus · a-B | Chronos, Elixir, Nox · r-A | Aegis, Elixir, Hex · Volt-0 | 40 / 25 / 43 |
| Pracovný deň | Chronos, Ember, Nexus · h-B | Aegis, Ember, Elixir · v-A | Oracle, Hex, Volt · Nox-0 | 41 / 152 / 28 |
| Nadčasy | Chronos, Volt, Nexus · a-B | Chronos, Aegis, Aurora · r-II | Ember, Elixir, Hex · Nox-0 | 32 / 58 / 46 |

Východiskové víťazné príkazy sú meetingLines, firewallLines a auditorLines. Na ďalších 18 trasách sa mení prvá záchrana aj výber zostavy. Bojové modely jadra našli vstupy pre priemernú stratégiu. Každý následne prijal Path. Všetkých 18 vybralo a-A. Počty 38/45/45, 41/56/30 a 51/202/37 v poradí zmlúv v tabuľke dokazujú rozdiel proti referencii. Počty príkazov sú závislé od tímu a stratégie. Nie sú meraním dĺžky hry pre ľudí.

[180 udalostí](trace7.jsonl) používa polia trace6. `step` začína po free6, `revision` je miestne číslo potvrdenia KS vrátane predchádzajúcich krokov, `branch` obsahuje siedmu voľbu a `result` konkrétny výsledok vrátane ôsmej voľby. Každá `routeId` má vlastné poradie. Na porovnanie s BD a MP použi verziu, seed, zmluvu, prvú záchranu, zostavu, výber, odbočku a caseId. Identifikátory a revízie nie sú spoločné hodiny.

- 21 ručných ponúk B08 a 21 potvrdení, 21 otvorení B09, 9 prijatých námietok, 21 výhier s overenou rezervou. Zvyšných 12 priechodov nepoužilo námietku. Avízo samo ju nezaznamená.
- Na každej zmluve samostatné kópie potvrdeného stavu pre `retry8` a `retry9` s prehrou, iným tímom a pomocou energy. Celkom 24 návratov, z toho tri po ôsmej výhre, aj tri opakované priechody B07–B08 s obnovením oboch nárokov. Pri zlyhaní zápisu a opakovanom potvrdení je šesť záporných kontrol s committed=false a bez posunu revízie.
- Pri B07 spoločný beh zahŕňa 41, 126 a 33 krokov s BD67 v poradí zmlúv. Odmlčanie v 6, 15 a 5 oknách. Prostredný beh zahŕňa dve odbočky, automatickú h-B a pri zmene tímu na Chronos, Aegis, Elixir inú oprávnenú voľbu. Po zapojení legacy7 má tú istú bilanciu. MP79 potvrdzuje príkazy v pamäti. Rozhodovanie BD67 na B07 je volané osobitne po potvrdení, nie ako nový zápis do MP.
- Pripravené hranice sú 84 kombinácií pre Hex (7 poradí × 3 pozície × vyradenie áno/nie × vylepšená rezerva áno/nie) nad auditorRoster a auditorLoadout. Predpripravené sú tiež vstupy pre remízu, prerušenie opravy, blokovanie reči a každé miesto prerušenia štyroch scén. Na reálnych pozíciách sa používajú potvrdené udalosti. Remízu sme v priamych trasách nepozorovali.
- B08 a B09 nemajú spoločný produkčný zápis MP ani prehrávanie BD. Overené sú Path, izolovaný denník a priorita reči. Chýba klient, zariadenie a súbeh dvoch kariet prehliadača.

## Redakcia a čas pri 180 slovách za minútu

Bez filmov, odozvy, boja a času rozhodovania. Jedno slovo tvorí skupina písmen alebo číslic vrátane vnútorného spojovníka. Meranie v [matrix7.mjs](matrix7.mjs) oddeľuje automaticky prečítané poučky od všetkých odomknutých hesiel. Do voliteľného súčtu zvoľ jeden stĺpec, aby sa jedna poučka nerátala dvakrát.

| Prvá záchrana Elixir | Štyri dejové scény | Automatické poučky | Všetky unikátne heslá | Opakovanie po návrate cez B08 |
|---|---:|---:|---:|---:|
| Home Office | 219 slov / 73 s | 172 / 57 s | 241 / 80 s | 30 / 10 s |
| Pracovný deň | 219 / 73 s | 229 / 76 s | 246 / 82 s | 0 / 0 s |
| Nadčasy | 219 / 73 s | 198 / 66 s | 252 / 84 s | 15 / 5 s |

Pri čítaní celej povinnej osi s avízom Hex (13), stavmi ručnej odmeny (5 + 3), jedným vybraným náhľadom (30) a rezervou (11) ide o 281 slov, asi 94 sekúnd. Samotné scény sa dajú preskočiť, časovač čítanie nevynucuje. Na všetkých 21 trasách pridá čítanie všetkých dostupných hesiel 196 až 252 slov, približne 65 až 84 sekúnd. Na opakovanom úseku po B08 nepribudne dejová scéna. Stĺpec opakovania ráta skôr neprečítané poučky, navyše možno prečítať avízo a správu o obnovenej odmene (19 slov, asi 6 sekúnd). Opätovný celý audit sa v tejto odbočke neprehráva.

Schválené repliky 13a a 13b sú programovo porovnané s 8A vrátane hovoriacich a poradia. Konkrétny kalendárny dátum pri bráne nie je doložený, text zachováva poradie oboch dátumov. Vopred sa neuvádza druhý výpis, budúci útok ani recept kombinácie. Dlhá referenčná trasa na Pracovnom dni môže obsahovať viac odlišných poučiek. Vypnutá výučba ponecháva heslá k dispozícii.

## Reprodukcia

Linux, Node.js 24.24.0, bez npm. Použi čisté nezávislé pracovné kópie rovnakého repozitára. Každý argument označuje koreň s príslušnou revíziou. Testy nevyžadujú sieť. Spusť z `docs/content/kitchen-story/` na konci balíka 7.

| Argument | Revízia |
|---|---|
| B11.14e | `ceacac8410bd3392b98ac07d5c07d1070250ebfa` |
| BD67 | `72c55b8f6083df3ab83e7b2b809fb8980f6ca508` |
| MP79 | `eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437` |
| KS72 | `f2fce0326636c10d2b4ed202c78b4548b08fb24c` |
| B11.12c | `f795b2eeb784fd656679a77e83feb14f14278df1` |
| BD55 | `60870bee90af2542062d8fceb50fe6fac75c6398` |
| MP66 | `29f16424ea208f09081177fea7ca3366a715d98f` |

```bash
node check7.mjs /src/B11.14e /src/BD67 /src/MP79 /src/KS72 /src/B11.12c /src/BD55 /src/MP66
```

[Spúšťač](check7.mjs) skladá jednotlivé kontroly do jedného behu. Štyri prvé argumenty stačia na aktuálnu sadu. Posledné tri pridávajú pôvodný `check6.mjs` priamo z KS72. Voľba `--quick` overí syntax, odkazy, 15 testov a ukážky. Jednotlivé prípady alebo nové kompatibilné revízie overíš aj samostatne.

```bash
export KS_MAIN=/src/B11.14e KS_BD=/src/BD67 KS_MP=/src/MP79 KS_72=/src/KS72
node joint7.mjs 1 --wrapped
node route7.mjs 1 0
node matrix7.mjs
node demo7.mjs short
node demo7.mjs full
node demo7.mjs resume
node demo7.mjs back
```

Index zmluvy je 0 až 2. Druhý index trasy označuje prvú záchranu v poradí Elixir, Oracle, Hex, Aurora, Volt, Nexus, Nox. Pri výmene kontrolných stromov nechaj pôvodné očakávania. Rozdiel vyšetri pred zmenou referencie.
