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
