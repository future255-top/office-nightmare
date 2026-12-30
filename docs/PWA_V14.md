# Office Nightmares · PWA v14

## 2026-12-30 – A3.5e · Nezávislé zobrazenie súboja vo v14.2

Pri hlásení „Bojisko sa nevykreslilo“ po prológu sa hra automaticky prepne na obrázky hrdinov, bossa a kariet. Tento režim funguje bez Canvas, používa rovnaké pravidlá a uložený postup v14. Kúzla majú jednoduchšie efekty. Plné efekty sa dajú znova zapnúť cez pauzu medzi akciami.

- `/hra-142.html` otvorí menu s plnými animáciami a automatickým prepnutím pri chybe obrazu.
- `/boj-142.html` otvorí súboj priamo v obrazovom režime. Obnoví rozhratú pozíciu alebo spustí Hydru.
- `/hra-142.html?basic=1` ponechá menu aj prológ a vynúti obrazový režim súboja.

Pred úpravou vznikla lokálna záloha zdrojov a vydania v14.1 z revízie `962b02c90d0a`. Vydanie `v14.2-fb127bb3d73c89` obsahuje 145 položiek v zozname pre offline režim. Príprava obrázkov sa vykoná pri zostavení hry. Hra pri štarte načíta hotové textúry a súčasne nespúšťa pôvodné vykresľovanie.

Prešlo 127 automatických testov, 2 304 kontrol časovania, 1 200 kontrol obrazového režimu a 173 780 prechodov súboja. V prehliadači sme overili bežný štart, priamy vstup a vynútené zlyhanie kontroly prvého obrazu. Príčina na fyzickom telefóne zostáva nepotvrdená.

Test v prehliadači simuloval čierne pixely pri čítaní plátna po prechode z prológu. Po automatickom prepnutí bolo vidieť Hydru, trojicu hrdinov a päť kariet. Útok zmenil HP bossa. Pri prepínaní režimov vo štvrtom ťahu zostali HP, štít a karty zhodné. Kontroly v `node live/check-images.mjs` zahŕňajú odmeny aj druhého bossa.


## 2026-12-30 – A3.5d · Vstup do boja po prológu vo v14.1

Súkromná PWA v14.1 upravuje prechod **Nová hra → prológ č. 2 → Do boja**. Menu vytvorí iba jeden prológ. Hra spustí bojovú hudbu a zapíše novú pozíciu po kontrole obrazu. Pri chybe prenosu použije bežné plátno, pri chýbajúcej grafike ponúkne opakovanie. Profil v14 a pravidlá boja ostávajú zachované.

Pred zmenami vznikla lokálna záloha zdroja a vydania v14. Východisko GitHub `b4fb8fc465b51fbf27732651861bb9595db75e2b`, zdroj Sites `45f4958db5a12d7adf431b16cb69365dd362510d`. Aktualizácia Sites `06005b695bce06e5b41032cdf6d3a57d76db3009`. Identifikátor zostavenia `v14.1-b039431739babe`, overených 138 položiek. Starú verziu a jej súbory zachovať pre otvorené karty. Pri novej inštalácii sa do vyrovnávacej pamäte ukladajú aj navigácie do vloženého prológu a oba nové vstupy.

- `/hra-141.html` otvorí rovnaké menu aj pri aktívnej cache v14. `/boj.html` obíde prológ a použije kompatibilný režim. Pri rozhranej kampani načíta posledný stav. Bez pozície začne súboj a pri ukončenej kampani bez čakajúcej odmeny otvorí dočasný súboj. `?classic=1` ostáva dostupné.
- Spustenie preberá hlavná stránka až po dokončení kliknutia v prológu. Prvá snímka sa overí aj na prvku stránky. Pri neúspechu sa použije nové plátno. Túto kontrolu neopakovať v každej snímke. Obrázky majú časový limit. Atlas kariet má 2240 × 2364 namiesto 1120 × 4728 a výrezy vznikajú až pri zobrazení konkrétnej karty.
- Pri vývoji v Chrome prešiel celý prológ s Nox aj preskočenie dialógov s Elixir. V oboch prípadoch sa po útoku zmenilo HP Hydry z 80 na 72 a energia zo 4 na 3. Pokračovanie a priamy vstup zachovali 72 HP. V izolovanom teste s chýbajúcim obrázkom sa zobrazila možnosť opakovania a pôvodná Nox zostala uložená. Vynútená chyba po odovzdaní plátna v testovacej kópii viedla k automatickému zobrazeniu boja s 72 HP. Diagnostické kópie neboli nasadené.
- Porovnanie v jednom prostredí Chrome pri 1120 × 630 dalo pôvodnej v14 priemer 55 FPS, variantom priameho vykresľovania 28 až 35 FPS a finálnemu rýchlemu režimu 56 FPS. V ňom 95 % snímok trvalo do 17 ms, 12 z 1 355 presiahlo 50 ms. Ide o intervaly requestAnimationFrame. Zariadenie používateľa môže dosiahnuť iný výsledok. Celá obrazovka v testovacom prehliadači nebola dostupná. Inštalácia a režim bez siete na zariadení ešte čakajú na overenie.

Prešlo 126 automatických testov, 2 304 kontrol časovania a 173 780 prechodov v 46 278 stavoch vrátane kontroly vzoriek animácií a odmien. V náhľade Chrome pri 853 × 393 prešiel prológ, výber a útok na Hydru. Priemer v samostatnom teste rýchleho režimu bol 56 FPS pri 1120 × 630. Pôvodný výpadok z telefónu sa v náhľade priamo nezopakoval. Zostáva overenie na fyzickom Androide.

## Predchádzajúce vydanie v14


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
