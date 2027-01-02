# B11.17 · Archivár

## A · Príprava po KPI

Po prevzatí siedmeho vylepšenia je výber trojice voľný. Aurora už nie je povinná. Hrdinovia, ktorí padli proti KPI, vynechajú súboj aj po čiastočnom vyliečení. Náhľad zachová poradie trojice, výber kariet a objavy. Neodhaľuje ruku ani náhodné semeno.

V kampani je to 11. boj. D5 používa pre Archivára pôvodný prúd kariet 12. Počiatočné zdravie bossa je 146 / 162 / 167 podľa zmluvy.

Overenie v Node s modelmi B4 pokrylo tri kampane od začiatku vrátane KPI. V každej bolo dostupných 120 trojíc. Pri všetkých 360 sa zhodovala ruka, zvyšok balíčka aj stav generátora. Pri dvoch vyradených ostáva 56 trojíc. Spolu s regresiou pečatí, D3 a D5 prešlo 17 testov.

## B · Pečate a útoky

Pri aspoň polovici života môže Archivár zapečatiť jednu bežnú kartu každý párny ťah. Pod polovicou môže skúsiť pečať v každom ťahu. Výber vyžaduje riešenie z najviac troch viditeľných kariet bez potreby ďalšieho doberania, ulti alebo vrátenej energie. Riešenie zostáva interné. Hráč vidí cieľ, zostávajúcu hodnotu a zablokovanú kartu. Rovnakú kartu nemožno zamknúť dva ťahy za sebou.

| Cieľ | Prvá fáza | Druhá fáza |
| --- | ---: | ---: |
| Poškodenie života | 12 | 16 |
| Prírastok štítov | 8 | 11 |
| Rôzni zapojení hrdinovia | 2 | 3 |

Nerozbitá pečať dá bossovi na nasledujúci ťah 12 štítu. Tretia rozbitá pečať v jednom pokuse dá raz šiestu kartu a nasledujúci ťah bez pečate. Boss stále útočí. Okrem základného útoku a plošného zásahu pozná tri zvláštne útoky. Rozbitie pečate oslabí 10a alebo odrazí 8 bodov pri 10c. Úplné vykrytie aspoň jedného zásahu pri 10b môže pridať kartu do limitu sedem, ak v balíčku zostáva karta.

### Porovnanie s D5

V D5 je Archivár interne model číslo 10. Po zmene poradia ide o jedenásty súboj. Na zmluve Pracovný deň sa pri 120 trojiciach a dvoch semenách pôvodné poradie výpočtu zhodovalo v 240 súbojoch. V jednom konkrétnom kontrolnom stave pre seed 13 sa však pôvodné riešenie na 16 poškodenia po pridaní štítu 12 prestalo hodiť. Vývojové jadro vyberá pečať až po štíte, protizásahoch a oneskorených účinkoch. V tomto príklade vie hráč namiesto poškodenia získať 11 štítu.

Pre porovnanie je v simulátore voliteľné `trial.settledSeals`. Staré merania ostávajú reprodukovateľné. S opraveným poradím sa zhodovalo 240 z 240 priebehov vrátane zdravia, útokov, presmerovaní, pečatí a výsledku. Počet výhier modelového hráča zostal 236 z 240. Výskyt 10a stúpol zo 186 na 190 súbojov. Toto porovnanie nepredpovedá úspešnosť ľudí v celej kampani.

## C · Výsledok, uloženie a návrat

V [kampani](../v2/campaign/path.mjs) sa voľba zostavy uloží pred prvým rozdaním. Príkazy uložené počas boja určujú stav pečatí, životy aj objavy. Po prehre sa dá vymeniť trojica a vybrať jedna pomoc. Nový pokus začína bez pečatí z predošlého pokusu. Zmena špecializácie je naďalej možná iba v kuchynke. Už pred potvrdením zostavy hra sprístupňuje informáciu, že proti Replikátorovi bude potrebná Nox.

Po výhre sa doplní polovica chýbajúceho zdravia so zohľadnením zmluvy a zranení. Tím si vyberá ôsme vylepšenie. Návrat obnoví stav tretej kuchynky po deviatom boji. Zachová objavy a pamätá si obidve vybrané odmeny. Každá sa obnoví až po príslušnej výhre, pokiaľ je pri aktuálnej zostave stále prípustná. Pri nedokončenom súboji s Archivárom sa vracia iba výhra KPI.

Po každej akcii sa kontroluje aj výsledok kombinácie. V kontrolnom príklade pridal Časový štít k desiatim bodom ďalšie tri. Pri cieli 11 sa pečať hneď rozbila, uvoľnila kartu a započítala sa presne raz. V historickom simulátore zostáva tento výpočet súčasťou voliteľného porovnania so zapnutým `settledSeals`.

### Obnova v novom procese

Pri [troch trasách](../v2/campaign/archivist-lines.mjs) nastúpili Chronos, Aegis a Ember. Prvý proces uložil pozíciu na začiatku šiesteho ťahu po tretej rozbitej pečati. Druhý načítal bonusový ťah, vyhral a vybral odmenu. Tretí overil ôsmu odmenu aj návrat do kuchynky. Na Nadčasoch sa k šiestej karte pridala siedma za úplné vykrytie zásahu 10b.

| Zmluva | Príkazy | Karty po načítaní | Vylepšenie |
| --- | ---: | ---: | --- |
| Home Office | 29 | 6 | u III-A |
| Pracovný deň | 32 | 6 | r II |
| Nadčasy | 38 | 7 | r III-A |

Skúška používa oddelené procesy Node a lokálnu kópiu úložiska. Reálna databáza pre tri kampane, výkon na telefóne a nasadenie do hrateľnej verzie sú samostatné kroky.

### Kontrola ďalšieho rozdania

Po oprave kombinácií sa opäť zhodovalo 240 porovnaní s D5. Na ďalšie meranie sa použili tri pozície po KPI z funkcie [tenthWin](../v2/campaign/archivist-fixtures.mjs) so štartom 47 a prvou dostupnou odmenou. Iba pre boj proti Archivárovi sa semeno kampane zmenilo na 7919. Každú zo 120 trojíc hral raz model beginner a raz average, bez pomoci či výmeny kariet. Bonusový ťah znamená, že sa po tretej pečati naozaj začal ďalší ťah.

| Zmluva | Model | Výhry zo 120 | Medián ťahov | Bonusový ťah |
| --- | --- | ---: | ---: | ---: |
| Home Office | beginner | 120 | 9 | 101 |
| Home Office | average | 120 | 7 | 96 |
| Pracovný deň | beginner | 118 | 10 | 110 |
| Pracovný deň | average | 120 | 8 | 112 |
| Nadčasy | beginner | 119 | 11 | 108 |
| Nadčasy | average | 120 | 8 | 114 |

Modely vyhrali 717 zo 720 súbojov, bonusový ťah zažili 641-krát. Ide o jedno ďalšie semeno pri rovnakom postupe pred vstupom na každej zmluve. Rozdiel jednej výhry medzi zmluvami nehodnotíme ako dôkaz opačného stupňovania. Pri ďalšom ladení overiť, či hráč potrebuje sledovať pečate, alebo ich rozbíja automaticky. V tomto bloku sa nemenili HP, štít za nesplnenú podmienku ani prahy pečatí.
