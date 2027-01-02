# MP51–MP52 · Regresia B11.6a, BD29 a KS33

**Prešlo 206 testov pripnutých modulov a 158 testov integračnej zostavy. Zlyhania v Node 0, preskočené v Node 0.** Samostatná prehliadačová skúška skončila kódom 77. Nespustila sa pre chýbajúci Chromium. Do 364 testov ju nepočítame.

## Reprodukcia

Linux, Bash, sha256sum, Python 3, Git, Node 24.24.0 s node:module.registerHooks a lokálnym Inspectorom. V úplnej pracovnej kópii na vetve content-meta-progression musia byť dostupné aj tri objekty commitov v [pins4.json](pins4.json). Pri plytkej kópii doplniť objekty cez git fetch bez prepínania vetiev. Z koreňa repozitára stačí tento postup.

```bash
cd docs/content/meta-progression
bash run4.sh
```

1. prepare4.py prečíta z Git presne určené objekty, overí identifikátory blobov aj pri opakovaní a nastaví práva na čítanie. Umiestni ich do ignorovaného .inputs/mp4. Pri rozdielnom obsahu skončí chybou. Možno mu najprv odovzdať cestu k inému lokálnemu klonu obsahujúcemu rovnaké SHA.
2. d5-4.sh spustí štyri série po 84 kampaní. Súbory D5 a pozorovania ostanú v .inputs/series4. Osem kontrolných súčtov musí sedieť s [d5-4.sha256](d5-4.sha256). Po prvom vygenerovaní možno použiť `bash run4.sh --cached`. Vtedy sa vynechá iba generovanie sérií.
3. Nasledujú kontroly zdrojov, odmien, receptov, testy dodávateľov a vlastné testy. regression4.mjs presmeruje odkazy starších testov na aktuálne piny. Názvy starších prípadov s BD18 alebo B11.1 sú historické. Testujú staršie vstupné rozhranie na nových objektoch. Pôvodné priečinky mp3 ani mp2 nie sú potrebné.
4. campaigns3.mjs v režime ON_MP4 porovná agregáty s [campaigns4.json](campaigns4.json). faults4.mjs overí [maticu porúch](faults4.json), bench4.mjs zopakuje meranie. Časy sa porovnávajú informatívne. Žiadny krok run4.sh neprepisuje očakávania.
5. Pre samostatnú povinnú kontrolu prehliadača použiť `python3 browser3.py` s Python Playwright a jeho Chromium alebo s ON_CHROMIUM ukazujúcim na lokálnu binárku. Vyžadovať výstup PASS a kód 0. Skript zachytáva iba lokálny pôvod, blokuje cudzie požiadavky i service workers, používa nový kontext bez prihlásenia. Celkový skript pri nedostupnom prehliadači hlási UNVERIFIED a dokončí ostatné testy.

Vykonané tu v dvoch krokoch. Vstupy boli načítané z pripnutých objektov GitHubu, overené a série vygenerované cez bash d5-4.sh. Následne prešiel celý bash run4.sh --cached aj v oddelenej kópii iba s vlastnými súbormi, overenými vstupmi mp4 a series4. Overená bola kontrola objektov pred aj po teste. Cesta na prvé čítanie z lokálneho klonu cez git show sa v tomto prostredí s konektorom samostatne neskúšala.

## Pokrytie

| Blok a zdroj | Dôkaz a výsledok |
|---|---|
| MP38, audit3 a audit4 | B1–B3, 630 zostáv, 80 vetiev, 85 kombinácií, 300 tipov. Kontrolované snímky pre 85 interných receptov, osobitne staré a nové rozhranie BD. |
| MP39, schema4 | Path.startCampaign na troch zmluvách, D5, V3, prevzaté objavy 1 a 46 aj campaignNo 2 → 3. Staré ON/1 bez rozšírenia ostáva čitateľné. |
| MP40, decisions4 | 176 akcií skutočného jadra Hydry a Keepera. Po každej akcii obnovený koreň z JSON a načítanie cez Path oproti neprerušenému boju. Celý Path vrátane životov, štítov, energie, dlhu, ulti, ohňa, kariet, RNG, kombinácií, fázy a účinkov sa zhodoval. Hex, seed 3, g p a v end aktivuje aj odložený účinok a tajnú 46. |
| MP41, retry4 | 30 prehier v engine, pomoc hp, card aj energy, tri čítania po návrate, päť výmen aj ponechanie. 30 pripravených remíz a jedna prirodzená pri Keeperovi, Pracovný deň, Elixir, seed 47, odmena a. Obnovený vstup bez ďalšej výmeny alebo pomoci. |
| MP42 a MP51, rewards4 a guard4 | Konfliktný, neskorý aj duplicitný príkaz, pozmenený doklad v prepočítanej obálke, bezpečné návraty. V zostave s Elixir sa po druhej účasti odomkli B a C. Aegis aj Elixir mali po jednej výhre. Makro C na II ostalo uložené aj neaktívne. |
| MP43, slots4 | Tri živé sloty striedané počas oboch bojov, rôzne tímy, RNG a zmluvy, pokusy 0/1/2. Po odstránení druhého ostali prvý a tretí zhodné aj po importe. Profil eviduje jediný ACH-01. |
| MP44, study4 | Dva skutočné súboje, vlastné revízie tutoriálu a BD, jedna návšteva príručky, obnovené objavy, dve vydané repliky bez opakovania. Skriptované KS/1 a C2 overujú aj bridge3, critical3 a interrupt3. |
| MP45, meta | Pre každý ACH-01 až ACH-60 pozitívny, negatívny, prahový prípad, duplicita, obnova a import. Sú to kontroly v 60 podtestoch. Pripravená história zahŕňa 15 dokumentov a 9 odmien. Po titulkoch prechod 59 → 60, jedno RWD-60 a opätovné prehratie bez ďalšej odmeny. |
| MP46, imports4 a devices3 | Profil, jednotlivé sloty, všetky kampane a celok. Verzia profilu 1, tri podoby pôvodného Path v21. Neplatný JSON, novšia verzia, zmena RNG, neúplnosť, rozpor histórií, prerušenie a opakovanie. Pri odmietnutí sa pôvodný koreň zachoval. |
| MP47, mobile4 a faults3 | Náhradné transakcie v pamäti, abort, kvóta, obnovenie, dve relácie, konflikt. Samostatný browser3.py pre reload, zatvorenie počas aktívneho zápisu, dve stránky, chybu klonovania, poškodený vstup, kvótu cez CDP a verziu databázy zostáva neoverený. |
| MP48, bench4 | 40 simulovaných kampaní, 200 ďalších súbojov, 880 zápisov. [Merania](PERFORMANCE_4.md) porovnávajú plnú obálku, profil, prírastky a gzip mimo rozhodovania. |
| MP49, faults4 | 10 operácií × 5 bodov × 200 opakovaní = 10 000 kontrolovaných zlyhaní. Čítanie, pred CAS, po kontrole, pripravená kópia a po zápise. Karta, záchrana, odmena, výmena, doručenie, návrat C2, scéna, rozhovor, ťah a import. Navyše 100 súbehov s jedným úspešným zápisom. |
| MP50, inbox4 | Sedem trás × tri zmluvy × desať zostáv. Všetkých 210 vstupov skontrolovaných cez Path aj obnovený koreň, 21 z nich aj prenosnou obálkou. Ďalšie 4 s poranenou Aegis a vyradenou Elixir. Vždy sa zhodovalo celé prvé rozdanie, RNG, poradie tímu, HP aj aktívne karty. |
| MP51–52 | V čistej zostave obe sady bez chýb. Ukážka z INTEGRATION_4.md spustená osobitne vrátane duplikátu a importu na nové zariadenie v pamäti. |

## Oddelené výsledky simulátora

D5 použil steady a rotate, po 24 behov pre každú zo siedmich trás na stratégiu. Všetkých 336 behov ukončilo 15 kapitol. V 5 817 pokusoch bolo 5 040 výhier, 776 prehier a jeden limit. Kontroly prešli pri 3 360 vylepšeniach, 672 zmenách vetvy, 672 rezervných odmenách a 426 výberoch podpory. Pozorovaných bolo 178 prerušení, 361 zásahov protokolu a 268 príbehových reakcií.

D5 používa svoj vlastný režim a nedokladá dohranie troch obťažností v klientovi. Pozorovanie podpory a poradia protokolov poskytol Node Inspector. Údaje o dostupnosti pri dverách, zoznam živých pri schopnosti, hraničné prípady C2 a úplné dôkazy úspechov využívajú pripravené vstupy. Zlyhania sú opakovania definovaných bodov nad pamäťovými dátami. Výsledky nevypovedajú o fyzickom úložisku, výkone telefónu ani o vyvážení ďalších súbojov.
