# MP25–37 · Výsledky integračnej zostavy

1. januára 2027 · Linux, Node v24.24.0, izolovaná pracovná kópia. Presné zdroje, spôsob získania a príkazy sú v HANDOFF_3.md. Rozsah kontrol definuje run3.sh.

## Overené

| Kontrola | Výsledok | Druh dôkazu |
|---|---|---|
| Pripnuté zdroje | 198 zhodných Git blobov | Kontrola identity súborov |
| Testy dodávateľov | 119 prešlo, 0 zlyhalo | Path v21, B11.1, D5 hranice a odmeny, BD18, KS20, C2 a tipy |
| Vlastné a regresné testy | 127 prešlo, 0 zlyhalo | Vrátane 60 podtestov úspechov a pôvodných testov profilu. Počty podľa Node test runnera |
| Mapa | 10 hrdinov, 15 bossov, 40 kariet, 85 receptov, A/B, 60 úspechov, 15 dokumentov, 276 ID scén a variantov, 1 255 dialógových skupín, 1 393 replík | Porovnanie zdrojov a kontrola jedinečnosti, nie hodnotenie kvality textu |
| Tipy | 100 herných a 100 pracovných | Reálna banka, oddelený testovací zdroj náhody |
| Prerušenia | 28 kombinácií, 171 bodov KS a C2, samostatne rez medzi replikami BD18 | Porovnanie s neprerušeným stavom. Doručené efekty sa pri obnove neopakujú |
| Prenos | Tri kampane, úplný aj čiastočný prenos, čakajúce udalosti, konflikt, neúplná záloha, chybná verzia a prerušený zápis | Izolované pamäťové úložiská |
| Koniec | Bez dokumentov, neskorší pôvod Architekta, 60. úspech, štyri bonusy, návrat z náhľadu aj potvrdenia, nová hra | KS20 a skutočný profilový reduktor. Pre úplných 60 úspechov pripravené vstupy |

## Dva súboje klienta

client3.test.mjs používa priamo context, action, Path.saveTurn, writeSave, readSave a retryRun na rozdaní 47. Bez vykresľovania. Hráč porazil Hydru vo všetkých 21 kombináciách prvej záchrany a zmluvy. Následne prešlo 30 víťazných trás proti Keeperovi so všetkými dostupnými tímami. keeper3.jsonl obsahuje iba povolené vstupné akcie a zvolenú odmenu. Našli sa prehľadávaním legálnych ťahov a prehrali sa v pôvodnom engine.

Porovnalo sa 1 822 párov akcií so zapojeným a vypnutým spracovaním BD, tipov a obnovy. Každý pár mal rovnaký serializovaný stav vrátane RNG, energie, životov, ruky a balíka. Zaznamenaných bolo 195 prechodov na nulové HP, 51 prehier a skutočná remíza 0/0 na Pracovnom dni. Remíza sa nekonštruovala na ostatných zmluvách. Na dosiahnutých obrazovkách odmien prešlo 933 volieb vrátane 450 výmen s každým ponúkaným cieľom. Nešlo o kartézsky súčin všetkých prvých odmien s celým druhým bojom. Samostatne sa overil spoločný zápis jednej živej akcie s KS/1 a bd-live-2.

Home Office 90/85, Pracovný deň 100/100, Nadčasy 103/105. Hodnoty sú percentá HP a sily podľa B11.1. Pravidlá sú načítané z pripnutého zdroja.

## D5 cez celú kampaň

Štyri dávky po 84 behov podľa b10-run.mjs. Dve stratégie steady a rotate, posuny 40000 a 60000, sedem prvých záchran, 24 behov na dvojicu stratégie a záchrany. Základný scenár D5, bez úpravy matematiky. Tri obťažnosti klienta sa na tento výsledok nevzťahujú.

- 336 ukončených kampaní, 5 040 výhier, 776 prehier a jeden limit. Detail v campaigns3.json.
- 2 352 potvrdených záchran, 1 344 prechodov C2, 3 360 vylepšení, 672 zmien vetvy, 672 rezervných kariet a 959 aktivácií príbehovej schopnosti.
- 426 výberov podpory. Pozorovaných 178 prerušení a 361 zásahov protokolu. V 32 prípadoch nastali oba druhy. Zo zásahov 134 ukončilo pokus. KS20 dostal spolu 268 prvých oprávnených reakcií.
- Základný výstup a ďalšie dve spustenia s pozorovaním mali rovnaké štyri SHA-256 v d5-3.sha256. observe3.mjs používa lokálny Node Inspector na pripnutých riadkoch. Získava salt, voľbu podpory a časovú následnosť. Nemení zdroj ani stav súboja.
- Každá trasa preveruje poradie bossov, tím, povinné hrdinky, stav pokusov, skutočné príkazy KS a C2, legálnosť odmien v mastery, nové otvorenie BD a tipy, profilové potvrdenia a koniec. Pre jednu celú trasu audit3.test.mjs navyše prechádza každý príkaz cez ON/1 s duplicitným doručením, frontom, exportom a obnovou. Pri vstupe do C2 dodáva výbavu z pripraveného prechodu.
- Kritická sekvencia je overená na steady 40001 a 40002 s Elixir. Vyskúšané bolo použitie aj vynechanie schopnosti, zmena tímu, C2 rozhovor, čítanie s kurzorom, dokument, vetva, zmluva, návrat a starší checkpoint. Zmena zmluvy v C2 je test kontinuity. Neprepočítava už zaznamenaný súboj D5.

## Limity dôkazov

D5 dodal výsledky, KS20 a C2 prijali odvodené povely. Reprodukcia nie je pätnásť živých súbojov klienta. Pri schopnosti je známy jej aktér, pri dverách je zoznam nedostupných pripravený. Prázdne zoznamy akcií sa nepoužili na udelenie úspechu za nevyužitie ulti. Denné výzvy, špeciálne výzvy, Uzávierka a dosiahnutie 60 úspechov sa skúšali na úrovni pravidiel s pripravenými výsledkami. Zostava nemeria bojový balans.

## Dlhý spoločný profil

longevity3.json obsahuje samostatné meranie. Pripravená séria 40 kampaní, 400 návštev Archívu, z toho 200 opakovaní CH-02. História narástla z 27 na 1 080 udalostí. Pri poslednej vzorke mal profil 710 741 B, úplný export 857 449 B a overená gzip kópia 14 706 B. Zápis s kontrolným rozbalením 322,04 ms, čítanie s rekonštrukciou 313,48 ms, heap 77 984 968 B, maximum RSS procesu 234 008 KiB. Údaje sú jednotlivé vzorky procesu Node v pamäti. Pri opakovaní sa časy menia. Opakovanie obsahu priaznivo ovplyvňuje kompresiu. Neodstraňujú sa potvrdenia ani kľúče odmien. Overená zhoda celého koreňa, odmietnutie skráteného gzip a zachovanie predchádzajúceho zápisu pri chybe.

Reálny prehliadač nebol dostupný. Chýbal program Chromium, Playwright nenašiel ani Firefox a WebKit. browser3.py skončil kódom 77. Prešli pamäťové testy a náhrada transakčného rozhrania. Reálne IndexedDB, kvóta zariadenia a správanie pri zatvorení stránky ostávajú otvorené.
