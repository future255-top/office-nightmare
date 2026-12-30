# Office Nightmares · PWA v14

30. 12. 2026 · Vetva `v2-3d` · Súkromný web pre Chrome. Nasadenie úspešné, prístup ostal obmedzený na majiteľa. Pôvodný zdroj Sites `db39c5ac65f8904635feacc09606354693963101`, nový `45f4958db5a12d7adf431b16cb69365dd362510d`. Východisko GitHub `c0d55386c700ee89aa3b11638a84bc462ce1d760`. Overená lokálna záloha pred úpravou. Úplná verzia s hudbou zostáva v súkromnom zdroji Sites. Verejný GitHub neobsahuje súkromné audio ani históriu hrania.

## Pravidlá

**Pravidlo pre celú hru.** Poradie kariet a kombinácie hrdinov môžu meniť účinok. Každé kúzlo vrátane ulti musí fungovať samostatne pri ľubovoľnej zostave aj pri páde spojenca. Efekt vychádza z vlastnej animovanej pózy, prostredia alebo skutočného cieľa. Pre bonus sa odovzdá číselná úroveň. Nezlučovať samostatné kúzla spojencov, nepožičiavať si ich farebné lúče, gestá či grafiku. Cielenú podporu viazať na aktuálneho príjemcu. Zdroj, gesto a odozvu prispôsobiť postave a fyzike konkrétnej karty. Toto pravidlo nahrádza staršie pokyny o prepájaní kúziel v A3.5b.

Pri Veľkej uzávierke má hodnota 14 základné hodiny. Pri 18 pribudne prstenec a pri 22 aj vonkajšie kryštály a silnejší dopad. Všetky stupne čerpajú úlomky z okolia do oboch dlaní. Vstupy iných hrdinov sa započítavajú len raz za ťah. Staršie ukážky s lúčmi sú archív. Pri zmene zostavy treba overiť aktuálnu polohu dlane a cieľa.

## Rozsah

- Nová hra spúšťa existujúci prológ č. 2. Súboj otvorí priamo boj alebo obnoví postup. Vstup `?boj=1` otvorí rovnaký režim. Uloženie `office-nightmares:14:campaign` je oddelené od v13. Test FPS alebo `?test=fps` spustí riadenú sekvenciu vrátane druhého nepriateľa. Bez zápisu do kampane. Nie je to prehrávanie videa.
- Zachovaná originálna grafika R2.1 a R2.2. A0–A2 sa používajú pre živú úvodnú trojicu a Hydru. Chronos má Absolútnu hodnotu R2, Požičaný čas, Súčet hodnôt, Časovú ozvenu a Veľkú uzávierku. Časovú ozvenu možno získať výmenou po Hydre. Pri podpore svietia kruhy pod postavami.
- Pravidlá K1–K2.12d pre úvodnú trojicu, energia, päť kariet, odmeny NEW a II, jeden spoločný výber ulti za boj, obnova po víťazstve, zranenia a núdzová pomoc. Deadline Keeper má 136 HP a Posledný podpis. Elixir zostáva zamknutá. Zatiaľ sa dajú prejsť dva súboje. Kuchynky sú na mape až po treťom, šiestom a deviatom bossovi.
- Vizuál Keepera je dočasné zobrazenie s ciferníkom. Aegis a Ember majú svoje pasívne pohyby a spoločné dočasné efekty kategórií kúziel. Samostatné útoky A3 pre ne ešte neboli schválené. Zvukové efekty nových kúziel sa nepridávali. Pri jednom návrate do menu v náhľade prehliadač hlásil nedostupnú hudbu. Pôvodná súkromná stopa je prítomná.

## Zostavenie a kontrola

Použiť Node 24, `npm ci` vo v2 a dostupné `@napi-rs/canvas` 0.1.100, Liberation Serif a Noto Sans. Doplniť autorizované privátne súbory hudby a prológu z pôvodnej verzie a zachovať pôvodný manifest s ikonami v cieľovom priečinku. Z v2 spustiť nasledujúce príkazy.

```sh
node live/build.mjs /cesta/k/sukromnej/PWA/dist
node live/check.mjs /cesta/k/sukromnej/PWA/dist
node live/tiers.mjs
npm test
```

Zostavenie používa Vite a vrstvu pre webové plátno, preberá pravidlá a animácie z docs/simulations a v2/lab. Vstupy grafiky pochádzajú z docs/visuals a v2/lab/a01. Build prepočíta obrázky kariet, zbalí ich do atlasu a aktualizuje zoznam pre service worker. Vydanie `v14-c92fc66685e1c0` má 136 lokálnych položiek. Po aktualizácii zavrieť všetky karty a okno aplikácie, potom znova otvoriť.

## Výsledky

- Prešlo 120 pôvodných testov klienta, 173 780 kontrol prechodov v 46 278 stavoch, vykreslenie vzoriek akcií a odmien a 2 304 porovnaní póz pri zmenených identitách. Posledné porovnania používajú kresbu úvodnej trojice. Ide o kontrolu nezávislosti od identít. Testy pôvodného A3.5 a A3.5b tiež prešli.
- Náhľad Chrome, 1120 × 630, 14 akcií s prepnutím scény, merané intervaly requestAnimationFrame. Súvislý beh 56 FPS, 95 % do 17 ms, 13 z 1 373 nad 50 ms. Najdlhšie intervaly pri piatich schopnostiach v uvedenom poradí boli 67, 100, 67, 100 a 117 ms. Iný beh počas snímania obrazovky dosiahol 35 FPS s maximom pri Absolútnej hodnote 1 017 ms. Výsledky ovplyvňuje testovacie prostredie. Prvé diagnostické verzie s priebežným prepisovaním prvku stránky sa dostali aj na 1–2 FPS. Vo finálnom zostavení sa hodnota kreslí priamo do plátna.
- Ručný výber karty a Hydry znížil HP z 80 na 72. Po teste výkonu, obnovení stránky a pokračovaní zostalo 72. Na fyzickom Androide, po inštalácii a bez pripojenia meranie ešte neprebehlo.
