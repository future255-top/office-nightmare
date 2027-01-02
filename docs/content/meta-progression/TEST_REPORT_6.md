# Skúšky MP67–MP79

2. januára 2027, Linux, Node 24.24.0, Python 3.12 a Bash. Iba izolované skúšobné pozície. Referencie sú samostatné korene repozitára len na čítanie. [Manifest](pins6.json) overuje Git identifikátory 240 súborov jadra, 140 BD a 98 KS. To je výber závislostí, nie úplný obsah repozitára.

| Rozsah | Pripnutý commit |
|---|---|
| B11.12c | f795b2eeb784fd656679a77e83feb14f14278df1 |
| BD55 | 60870bee90af2542062d8fceb50fe6fac75c6398 |
| KS60 | 794b0d9ac511cc5da30bfb07bd2a813938a962b8 |
| MP66 a záloha | 29f16424ea208f09081177fea7ca3366a715d98f |
| Pôvodný run5, B11.11a | c6bd011be48d781e6c62a2b661a81a288692c8c8 |
| Pôvodný run5, BD42 | 5721890501a9951bd4156a5e78f2819127b8a3e5 |
| Pôvodný run5, KS47 | 152eb3c304656f6c4e713eedc37ee05de511c69c |
| MP52, B11.6a / BD29 / KS33 | d8b87ad0c7073d55166387aa1cd4c12b87b10a69 / 3e47353d673adac900126a2bd5fc2f657616993c / 57e4efeaa5df45b56d5ceb430837ef59775d8742 |

## Spustenie

Z koreňa čistého pracovného stromu s objektmi pre MP52. Každú premennú nastaviť na absolútnu cestu ku koreňu príslušnej kópie. Štvrtý parameter označuje buď klon s objektmi podľa pins4.json, alebo overený priečinok .inputs s mp4 a series4.

```bash
bash docs/content/meta-progression/run6.sh "$B1112C" "$BD55" "$KS60" "$MP52_INPUTS"
```

[run6.sh](run6.sh) skopíruje moduly do nového dočasného priečinka, vytvorí nové dáta trás, skontroluje SHA a všetkých osem súčtov D5 a po behu odstráni vlastnú pracovnú kópiu. Na opakovanie meraní pred príkaz pridať ON_BENCH=1. Na reálny IndexedDB treba Playwright s Chromium. Cestu k vlastnej binárke možno dodať cez ON_CHROMIUM. Kód 77 znamená vynechanie, nie úspech.

Historické testy sa spúšťajú samostatne na pôvodných pinoch. Pôvodný run5 v čistej kópii najprv skončil s ENOENT v client3.test.mjs. V kópii chýbalo keeper3.jsonl. Oprava kopíruje aj jsonl. Obsah a očakávania testov ostali zachované. Pre tento beh sa staré vstupy získali podľa Git identifikátorov, skontrolovali cez prepare4.py a štyri série po 84 kampaní sa vygenerovali cez bash d5-4.sh. Obe sady používali validovanú cestu MP52_INPUTS. Vetva načítania historických objektov z lokálneho klonu nebola potrebná.

```bash
bash docs/content/meta-progression/run5.sh "$B1111A" "$BD42" "$KS47" "$GIT_CLONE" "$MP52_INPUTS"
```

## Počty

- Čistá sada MP79 používa samostatné testy súborov v2/campaign/test*.mjs, vlastné staršie testy vrátane meta.test.mjs a reliability.test.mjs a sady *5.test.mjs a *6.test.mjs.
- Historický beh run5 na pôvodných pinoch zahŕňa 206 referenčných testov MP52, 158 vlastných starších testov, 190 testov B11.11a a 31 vlastných MP66. Prešlo 585, zlyhaní 0, vynechaní Node 0. Tieto počty sa s novou regresiou nesčítavajú, pretože viaceré scenáre sa opakujú.
- Browser3 a browser5 z historickej regresie a browser6 z nového balíka boli vynechané s kódom 77. Overená bola iba pamäťová náhrada. Sady Node neobsahujú tieto tri skripty.

| Záverečný beh run6 | Prešlo | Zlyhalo | Vynechané |
|---|---:|---:|---:|
| B11.12c, kampaň | 200 | 0 | 0 |
| Vlastná regresia do MP52 | 158 | 0 | 0 |
| Vlastná sada MP66 | 31 | 0 | 0 |
| Nová sada vrátane skutočnej remízy | 24 | 0 | 0 |
| **Spolu Node.js** | **413** | **0** | **0** |
| Samostatný browser6.py | 0 | 0 | 1 |

Počítaný je iba posledný úplný beh. Záťažové iterácie, spoločné trasy, ukážka, kontrola platformy a porovnanie 336 starších pokusov nie sú pripočítané k testom Node.

Okrem počítaných testov prešiel príklad z INTEGRATION_6.md a úplný prenos spoločnej pozície BD55 a KS60 po návštevu room2. Samostatný príklad klienta na skutočnom telefóne sa nespúšťal.

## Dôkazy a hranice

- **Skutočné kroky Path.** Referenčná záchrana Elixir a seed 47. Tri zmluvy. Pôvodných 137, 185 a 174 krokov MP66, spolu 496, ostalo zhodných s routes5.json. Cez starý ledger aj nový engine sa vygeneroval bajtovo zhodný vzor room20.json. V každej druhej kuchynke bolo deväť hrdinov, 84 tímov a štyri vylepšenia.
- **B07.** V [route6.mjs](route6.mjs) sa porovnával celý Path a celý currentMeeting po obnove cez JSON s nezávislou vetvou priameho hrania. Po vstupe a následných akciách bolo 41, 42 a 33 kontrol, z toho spolu 22 zásahov bossa. Na každej trase sa objavili obe obmeny 7a aj 7b a obe fázy. Po každom boji ešte samostatná kontrola výberu, siedmej záchrany Nox a desiatich hrdinov. Nadčasy odomkli Volt-3. Na oddelených kópiách boli otestované všetky ponuky v počtoch 12, 14 a 12.
- **Ďalšie legálne vstupy.** Náhradnú výhru bez Chronosa našiel simulateMeeting a príkazy znovu vykonal Path. Pri odloženej kombinácii 8 boli porovnané snímky po zásahu vrátane preneseného štítu. [Reálna remíza](draw6.test.mjs) používa na Nadčasoch Aegis, Volt a Nexus. Po 42 príkazoch s posledným odrazom sa interne pridá draw. Rovnaká ruka, pokus 0, bez siedmej záchrany a bez nároku. Oddelený modelový test attemptLog používa umelý výsledok na kontrolu hranice. Manuálne draw je zamietnuté.
- **Vlastníci obsahu.** Na B03–B06 sú to skutočné BD55 a KS60. Spoločne sa kontrolovalo 133, 181 a 170 bojových príkazov vrátane otvorení B04–B06. Samostatne aj vstup B03 cez opening4, kuchynky, odmeny a čítanie. Na každej trase tri vydané ponuky, dve potvrdené, jedna prerušená. Je to cielená skúška protokolu. Žiadny údaj o fyzickom prečítaní. Od B07 sa nespúšťa nepodporovaná reč ani výučba.
- **Prenos.** [Malé vzorky](samples6.json) identifikujú anonymné vstupy vytvorené cez route5 a route6. Nepotrebujú celé cudzie zdrojové súbory v repozitári MP. Pre každú generáciu boli overené full, profile, campaigns a slot. Pri chybe navyše overenie nezmeneného pôvodného koreňa. Reorganizácia vlastností objektu bola vyskúšaná pri health, owned a equipped so správnym kontrolným súčtom. Ochrana poradia polí zostala zapnutá. Import zámerne neakceptuje ľubovoľný prepis textu uloženého príkazu.
- **Riadené poruchy, model ON/1.** [stress6.mjs](stress6.mjs) a [výsledky](faults6.json). Seed 6072027. Desať operácií po 1 000, každá po 200 v bodoch read, before, checked, staged, after. Z 10 000 porúch išlo 50 cez celý príkaz a 9 950 cez zápis rovnakého už pripraveného koreňa. Kontroloval sa celý starý alebo celý nový koreň vrátane všetkých slotov, časov, frontov a dokladov. Pri prvom prípade každého bodu aj obnovenie, neskorý príkaz a dve doručenia. Ďalších 100 párov rôznych ponúk cez skutočný ledger a pamäťové CAS. Žiadny protipríklad. Pri chybe je vo výsledku seed, názov, bod a index na reprodukciu.
- **Skutočné úložisko.** Lokálny /usr/bin/chromium odkazoval na chýbajúci /usr/lib/chromium/chromium. Playwright nemal zostavu chromium_headless_shell-1234. Pokus stiahnuť Chrome Headless Shell 151.0.7922.34 skončil HTTP 403. WebKitGTK MiniBrowser nemal displej. Žiadna verzia prehliadača sa teda reálne nespustila. [browser6.py](browser6.py) potrebuje len izolovaný kontext a lokálne zachytené požiadavky cez browser5. Používa dve karty, jednorazový názov on-mp76 s UUID, prerušenie po put, súbeh dvoch odmien, opätovné otvorenie, návrat, zablokovanú zmenu verzie a zastarané spojenie. Výpočet príkazu pripravuje [idb6.mjs](idb6.mjs) cez Node z presnej snímky. Samotné transakcie má vykonať prehliadač. Pri čistení sa odstraňuje len testovacia databáza. Náhrada mobile6.test.mjs používa simulovaný adaptér a nemeria zariadenie.

## Porovnanie agentov

[trace6.jsonl](trace6.jsonl) má 155 záznamov v siedmich prípadoch na každej zmluve. Ide o samostatné kampane v izolovaných databázach. Spoločný testovací run trial sa nepoužíva na spájanie týchto databáz. Owner MP označuje vrstvu, ktorá kontrolný bod zapísala. Step začína od 1 v každom scenári. Pri skrátenej stope opakovania a novej výhry je medzera za vynechané medzikroky. Pri vetvení ide o oddelené kópie. Neúspešné potvrdenie môže niesť pôvodné ID, nevytvára nový zápis.

| Prípad | Skutočný zdroj |
|---|---|
| inbox-open | Potvrdenie Path a opening4, KS 05a a prvá snímka BD55 |
| pause-05b-K2 | free3, Journal.answer a resume v KS60 s výpadkom pamäťového zápisu |
| fork-free6 | Náhľad so zrušením, samostatný návrat do room a oddelený vstup do room2 |
| b07-win | Referenčné meetingLines v priamom Path a po každej obnove ON/1 |
| b07-retry | Ukončovanie ťahov až po prehru, potom nová zostava a pomoc energiou |
| b07-return | Návrat po výbere a opakovaný pokus použiť už spotrebovaný náhľad |
| b07-rewin | Rovnaká trojica a opätovná výhra, automatické obnovenie pôvodnej odmeny |

[Merania](PERFORMANCE_6.md) · [Prevzatie](INTEGRATION_6.md) · [Stav blokov](HANDOFF_6.md)
