# B8 · Dávky simulácií s obnovou po prerušení

**Zadanie pre tretí chat.** [Hydra B8.1a–B8.2a](../../AUDIT_21.md#prevzatie-b8-pre-hydru) prešla kontrolou. Nasleduje príprava na väčšie merania podľa [plánu B8](../../BALANS_2.0.md#overovanie). D1 až D3 sú dielčie kroky pod [B8.1 a B8.2](../../../BACKLOG.md#b8). Obe položky ostávajú otvorené. Východiskom je spoločný commit preberajúci Hydru. Pri vytvorení vetvy je pripravené iba toto zadanie.

## Správa pre tretí chat

```text
Si tretí vývojový agent Office Nightmares 2.0 v future255-top/office-nightmare.
Pracuj iba na vetve b8-batches a iba v docs/simulations/b8-batches/.
Cez GitHub konektor over koniec vetvy a rozpracované zmeny. Z rovnakého SHA
načítaj AGENTS.md, PROGRESS.md, ROADMAP.md, BACKLOG.md a najmä
docs/simulations/b8-batches/README.md. Dodrž pravidlá a miestne záznamy.
Začni iba D1. Ak je overený, pokračuj najbližším otvoreným krokom D2 alebo D3.
Pred zmenami vytvor a over zálohu svojho SHA na GitHube.
Použi pôvodné B8 iba na čítanie. Bez zásahu do B6, B7, stratégií a klienta.
Po každom kroku spusti predpísané testy a aktualizuj miestne PROGRESS.md,
PROGRESS_2.0.md, BACKLOG.md a CHANGELOG.md. Pri D1 ich vytvor.
Pred zápisom over SHA a zoznam súborov. Jeden commit na krok, iba bezpečný
posun s expected_sha a force=false. Pri zmene načítaj novú revíziu a over znova.
Over commit aj súbory na GitHube. Žiadne zlúčenie, nasadenie ani mazanie vetiev.
Približne každú minútu stručný stav. Na konci po slovensky pošli odkaz na
commit, počty skúšok, limity a nasledujúci krok. Po D3 odovzdaj výsledky.
```

## Čo má fungovať

Simulácia môže skončiť uprostred výpočtu. Po obnovení musí mať každé plánované rozdanie jeden výsledok za každú zo šiestich stratégií. Poradie spracovania, veľkosť dávky ani prerušenie nesmú zmeniť čísla. Výsledok musí umožniť spätné prehratie podozrivého prípadu. Všetky vstupy sú syntetické.

- **D1 · Rozdelenie a pokrytie.** Vytvor čisté funkcie pre plán rozdaní, spracovanie jednej časti a kontrolu pokrytia. Použi [players a runPairs](../b8/run.mjs) bez zmeny rozhodnutí alebo miešania kariet. Jednotka práce je celé rozdanie so šiestimi stratégiami, záchrana `elixir`. Rozsah vyžaduje kladné celé čísla, posledný seed najviac 4 294 967 295. Rozdeľ 1–100 po 1, 7, 37, 100 a 101. Porovnaj aj opačné poradie. Plánovanie má fungovať bez vytvorenia zoznamu všetkých súbojov v pamäti. Over chýbajúcu, duplicitnú a prekrývajúcu sa časť, nesprávny rozsah, veľkosť 0 a prekročenie maxima. Pri skutočnom behu over zhodu malého rozdeleného príkladu s jedným `runPairs`. V D1 stačí práca v pamäti.
- **D2 · Obnova.** Každú dokončenú časť ukladaj samostatne do explicitne zvoleného dočasného priečinka mimo zdrojov. Nedokončený zápis nesmie nahradiť dobrý. Použi verziu formátu, verziu pravidiel, zoznam stratégií a ich verzií, záchranu, identitu merania, rozsah a kontrolný súčet obsahu. Over aj skutočné čísla rozdaní, úplnosť stratégií, zhodu ruky, výsledku a prehrateľnosť záznamu cez [replayHydra](../b7-hydra.mjs). Pri obnove vynechaj overené časti. Neúplný výsledok, poškodený súbor ani inú verziu potichu neprijímaj. Ohlás konkrétnu chybu bez prepísania cudzích dát. Prerušenie pred potvrdením i po potvrdení, skrátený JSON, zmenené HP, opakovaný import a nesúlad verzií musia mať testy. Do GitHubu nepatria výsledkové súbory, lokálne pozície ani osobné údaje.
- **D3 · Súhrn a odovzdanie.** Spracúvaj overené časti postupne, v pamäti drž jednu časť a súčty. Priemery počítaj zo súčtov a počtov, medián z rozdelenia dĺžok. Pre každú dvojicu započítaj len spoločné výhry, ostatné vykáž oddelene. Na 1–100 porovnaj celý súhrn s [pôvodným summarize](../b8/compare.mjs) bez detailov, aj po prerušení a obnove. Očakávaj 600 bojov, 15 dvojíc, 1 500 porovnaní, 315 zhôd dĺžky a rozdelenie HP kratšieho boja 371 / 29 / 785. Šesť kontrolných rozdaní drž samostatne. Otestuj aj umelé prípady prehry, remízy a nedokončeného boja. Zmeraj čas a pamäť na samostatnej dávke 10 001–10 200. V `ODOVZDANIE.md` uveď príkazy, verzie, veľkosti častí, výsledky a limity. Veľké výpisy nechaj mimo repozitára.

## Testy a hranice

Node.js 24.24.0, Bash, z koreňa repozitára. Pri vývoji testuj cielene. Pred každým odovzdaním spusti všetky nasledujúce kontroly. Spoločná sada na východiskovom commite má 470 testov vrátane B8, k nim pribudnú vlastné.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-batches/*.test.mjs
node docs/simulations/b8-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches}/*.test.mjs
node v2/campaign/test.mjs
```

Pracuj vo vlastnej kópii. Nepoužívaj skutočné uloženia. Nemeniť pôvodné [B8](../b8/ODOVZDANIE.md), [spoločný audit](../b8-audit.mjs), moduly B1–B7, koreňové dokumenty ani vetvy iných chatov. Pri chybe mimo prideleného priečinka prilož reprodukciu pre hlavný chat. Experimentátor, Keeper, ďalší bossovia, odmeny, zranenia aj kampaň čakajú na spojenie B6 a B7. Bez zmien balansu, grafiky a automatizácií.
