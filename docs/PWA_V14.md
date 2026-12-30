# Office Nightmares · PWA v14

Aktuálny súkromný playtest je [v15.0](PWA_V15.md). Nižšie je história v14.

## 2026-12-30 – A3.5h · Mierenie ulti a čitateľnosť bojiska vo v14.5

Útočnú ulti Chronosa a Ember potvrdíš ťuknutím na bossa. Pri ochrane Aegis ťukni na živého spojenca. Bočné tlačidlo nahradil pokyn k cieľu. Karty, mená, lišty a čísla zásahov sa v hlavnom režime kreslia oddelene od pohyblivej scény. Hra pri načítaní pripraví efekty z úvodnej ruky a po skrytí zastaví hodiny súboja. Cena ulti, priebeh ťahu, profil v14 a plné animácie zostali zachované.

### Ovládanie

- `/hra-145.html` otvorí menu s možnosťou pokračovať. `/boj-145.html` otvorí súboj. `?still=1` ponechá medzi akciami statický obraz. `?test=fps` spustí samostatnú skúšku bez zápisu do kampane.
- Pri plnom nabití 6/6 a aspoň dvoch energiách otvor ULTI, zvoľ hrdinu a ťukni na označený cieľ. Veľká uzávierka a Kolaps serverovne mieria na bossa, Nedobytný archív chráni živý tím. Náhľad po ťahu zostáva. Pred zoslaním možno zmeniť výber alebo použiť Späť.
- Kliknutie na neplatný cieľ ani na bývalé tlačidlo nepotvrdí ulti. Hra pred potvrdením skontroluje hrdinu, nabitie aj energiu. Jedna ulti za súboj stojí dve energie.

### Ostrosť a plynulosť

- Východiskové vykresľovanie používa pôvodnú šírku pohyblivej scény 960 až 1 120 bodov. Samostatná vrstva rozhrania sa pri vstupe do boja prispôsobí hustote displeja do šírky 2 304 bodov. Pri zásahu sa prekreslí len zmenená časť. Čísla zásahov a prúdy energie majú vlastné menšie plochy.
- Nové atlasy obsahujú pôvodné obrázky, kovové rámy a značky. Cena, názov, efekt a postup vylepšenia sa dopĺňajú z údajov kariet až na displeji. Režim bez Canvas používa rovnaké texty vo formáte SVG. Vo vyrovnávacej pamäti nového vydania nie sú staršie atlasy s vloženým písmom.
- Hra skúsi dekódovať grafiku pred vstupom. Na malom neviditeľnom plátne pripraví vybrané efekty z prvej ruky. Po 24 ms už nezačne pripravovať ďalší typ. Skúšobné akcie pracujú s kópiou stavu, nič sa neukladá. Po skrytí stránky sa časovač zastaví a prvá snímka po návrate nepoužije interval strávený mimo hry.
- Ukazovateľ v súboji počíta krátky priemer za približne 730 ms a najdlhší interval v danom okne. Pri náhradnom časovači sú uvedené kroky animácie za sekundu. Systémové prekrytie nemusí hru skryť. Dve snímky z v14.4 so 14 a 55 FPS nestačia na určenie príčiny spomalenia.

### Overenie

- V Chrome prešli tri výbery ulti pri živých efektoch a tri pri animovaných snímkach. Po dvojitom dotyku zostali dve energie. Hydra mala po Chronosovi 66 HP, po Ember 68 HP, pri ochrane Aegis získal každý hrdina štít 8. Pri rýchlom zahraní dvoch bežných kariet zostalo Hydre 69 HP. Pri simulovanom skrytí stránky na 1,85 s zostali Hydre 72 HP a hráčovi tri energie. Ďalšia karta v poradí sa odohrala 1,22 s po návrate a spotrebovala presne jednu energiu. Kontrola používala samostatný skúšobný profil.
- Pri rovnakom teste dvoch bossov v Chrome s oknom 1 260 × 709 dosiahli v14.4 aj v14.5 priemer 29 krokov animácie za sekundu a 95 % intervalov do 35 ms. Nad 50 ms trvalo 16 zo 708 intervalov vo v14.4 a 9 zo 712 vo v14.5. Ide o jedno porovnanie s časovačom v testovacom prehliadači. Skutočné FPS na telefóne sa môžu líšiť.
- Prešlo 148 testov, 173 780 prechodov v 46 278 stavoch, 1 200 kontrol obrazového režimu, 2 304 kontrol časovania, 14 976 skúšobných zoslaní a 722 pokojových snímok. Kontrola pri 1 920 × 1 080 overila nezmenenú ruku pri zásahu, vyčistenie efektov, hlásenie o chýbajúcej energii a zhodu stavu pred prípravou a po nej pri 18 rozdaniach.
- Záloha kódu je na vetve `backup/v2-before-ulti-hud-144-e33384ac`. Súkromný archív pred úpravou obsahuje aj grafiku, zvuk a prológ z revízie `ce180b50eb44`. Súkromné vydanie č. 8 z revízie `89ec6b3ea5bc` má identifikátor `v14.5-f28659b4778190`. V simulácii bez siete bolo dostupných všetkých 193 položiek vrátane 42 súborov kúziel. Verejný playtest 1.x sa nemenil.

## 2026-12-30 – A3.5g · Prvé ťuknutie a stabilita bojiska vo v14.4

Počas animácie možno jedným ťuknutím vybrať ďalšiu viditeľnú kartu. Po označení platného cieľa počká jedno kúzlo v poradí. Pri spustení sa znovu skontroluje karta, energia a cieľ. Malý posun prsta nemení kartu a následný klik prehliadača nezruší výber. Hra pripravuje obraz mimo viditeľného plátna a v pokoji aktualizuje len časť s pohybom. Plné kúzla, pravidlá a uloženie v14 zostali zachované.

### Ovládanie a zobrazenie

- `/hra-144.html` otvorí menu a `/boj-144.html` otvorí súboj. Obe adresy používajú pôvodný profil v14. Označenie **V poradí** znamená, že je vybraná aj karta, aj cieľ. Výber sa dá zrušiť ťuknutím na tú istú kartu alebo nahradiť inou. Samotný výber karty nič nespotrebuje. Do uloženia sa zapisuje iba vykonaná akcia.
- Východiskové vykresľovanie používa dve nepriehľadné plátna. Pri zmene veľkosti okna sa upraví mierka cez CSS. Rozmery kresliacej plochy zostanú počas boja rovnaké. Po zlyhaní sa skúšajú pôvodné živé režimy a napokon animované snímky. Vstupy `?direct=1` a `?basic=1` ostávajú dostupné.
- `/boj-144.html?still=1` zastaví nepretržité prekresľovanie počas čakania na ťah. Dotyky, výber cieľa a plné animácie kúziel ostanú aktívne. Voľba sa neukladá do kampane.
- Pri veľmi pomalej odozve `requestAnimationFrame` môže viditeľný súboj použiť časovač. Prvý z oboch zdrojov zruší druhý. Pauza a skrytá karta neposúvajú čas kúzla. Pri zapojení časovača uvádza test rýchlosť aktualizácie hry v krokoch za sekundu.

### Kontroly

- Pri dvoch rýchlo potvrdených kartách za sebou zostala v simulácii dotykov vo v14.3 Hydra na 72 HP s tromi bodmi energie. Vo v14.4 prešli oba útoky a stav sa zmenil z 80 na 72 a potom na 69 HP. Energia postupne klesla zo 4 na 3 a na 2. Kontrola používala samostatné skúšobné uloženie.
- Kontrola `live/check-idle.mjs` zachytila 361 snímok jedného cyklu pri každom z dvoch bossov. Horná a dolná časť rozhrania zostali stabilné a pohyb postáv pokračoval. Pri rozlíšení 853 × 393 v Chrome sa za 12 sekúnd zozbieralo 170 vzoriek so 169 zmenami obrazu. Vzorky neukázali žiadny čierny ani svetlý záblesk. Počas testu sa dvakrát zmenila šírka okna, vnútorný rozmer plátna zostal stabilný. Celoplošný výpadok na fyzickom telefóne nebol v tomto prostredí overiteľný.
- Prešlo 142 testov, 173 780 prechodov v 46 278 stavoch, 1 200 kontrol obrazového režimu, 2 304 kontrol časovania a kontrola 14 976 zoslaní. Všetkých 191 položiek vydania prešlo kontrolou dostupnosti v simulovanej offline pamäti. Pôvodná grafika, zvuk, prológ aj 42 súborov kúziel zostali bezo zmeny.
- Záloha pôvodného kódu je na vetve `backup/v2-before-tap-fix-143-64581554`. Archív súkromných súborov pred úpravou pochádza z revízie `5167c438c541`. Súkromné vydanie č. 7 z revízie `ce180b50eb44` má identifikátor `v14.4-16049e0ee99717`. Verejný playtest 1.x sa nemenil.

## 2026-12-30 – A3.5f · Oprava animácií kúziel v PWA v14.3

Súkromná PWA v14.3 znovu používa živé efekty aj pri priamom vstupe do súboja. Pri chybe prenosu vyskúša nové bežné plátno. Ak zlyhá aj to, prehrá priehľadné snímky kúziel z bojových animácií. Absolútnej hodnote sa vrátil znak |−x|, výstrel a pasívny zásah. V pauze medzi akciami možno zapnúť animácie aj pri systémovom obmedzení pohybu. Pravidlá, profil v14, prológ a zvuky ostali zachované.

### Vstupy a ovládanie

- `/hra-143.html` otvorí menu. **Nová hra** spustí prológ č. 2, **Pokračovať** zachová postup.
- `/boj-143.html` otvorí rozhraný súboj alebo prvý boj. Aj staršie priame odkazy po aktualizácii používajú automatický výber vykresľovania.
- `?direct=1` preskočí prenos na OffscreenCanvas. `?basic=1` vyžiada snímky bez plátna. Na meranie bez zápisu do kampane slúžia `?test=fps` a `?test=fps&basic=1`.
- **Pauza** medzi akciami ponúka prepínanie medzi živými efektmi a animovanými snímkami. Pri označení **Bez pohybu** slúži tlačidlo **Zapnúť animácie**. Hra si voľbu pamätá oddelene od kampane.
- Ak stará aplikácia stále ukazuje v14.2, zavrieť jej okno aj otvorené karty hry a znovu otvoriť novú adresu online. Uloženie sa nemusí mazať.

### Zobrazenie a rozsah

- Pri zlyhaní prenosu sa hra pokúsi o plné vykreslenie na novom plátne. Pri výpadku grafiky uprostred ťahu sa mení iba zobrazenie. Karta sa nevyhodnotí znova.
- Zostavenie pripraví 35 priehľadných sekvencií z rovnakých póz a efektov ako živý boj. Hra si vyžiada iba potrebné vrstvy pre práve zosielané kúzlo a počas ich načítania podrží čas akcie. Časovač prehrávania je zarovnaný na 24 snímok za sekundu. Vyhýba sa spomaleniu pri zriedkavých volaniach requestAnimationFrame na statickej stránke.
- V režime snímok sú prostredie a boss jednoduchšie. Pri útoku bossa alebo nedostupnom súbore kúzla ostáva náhradný efekt. Aegis a Ember využívajú svoje doterajšie pohyby a efekty vrátane správneho príjemcu štítu. Samostatné nové animácie A3 týchto dvoch hrdinov zostávajú v pláne.

### Vydanie a výsledky

- Záloha v14.2 je na vetve `backup/v2-before-spell-fix-142-8294f889`. Pred zmenou vznikol aj archív súkromných zdrojov vrátane grafiky a audia z revízie `63c556158889`.
- Súkromné vydanie č. 6 z revízie `5167c438c541` má identifikátor `v14.3-19a5ab8feaee7f`. Kontrola obsahu a simulácia inštalácie a čítania bez siete prešli pre 189 položiek vrátane 42 súborov kúziel. Prístup má iba vlastník. Verejný playtest 1.x sa nemenil.
- Prešlo 134 testov, 173 780 prechodov v 46 278 stavoch, 1 200 kontrol obrazového režimu, 2 304 kontrol časovania a kontrolné skripty A3.1 R2 až A3.5. Opakované zostavenie overilo zhodu 42 súborov, výrezy 1 331 snímok a výber vrstiev pri 14 976 zoslaniach.
- Chrome v náhľade 853 × 393 prešiel z Novej hry cez prológ, výber Nox a Do boja aj pri simulácii čierneho výstupu oboch plátien. Požičaný čas zmenil energiu zo 4 na 5 a nastavil dlh na ďalší ťah. Pri samostatnom výpadku prenosu fungovalo priame plátno.
- V poslednom meraní v Chrome pri 1120 × 630 dosiahla živá verzia priemer 48 FPS. 95 % intervalov bolo do 33 ms, najdlhší z piatich sledovaných bol 283 ms pri ulti. Záložný prehrávač dosiahol 24 krokov/s a 95 % intervalov do 44 ms. Ide o kroky prehrávača, fyzická obnovovacia frekvencia displeja sa nemerala. Fyzický Android a spustenie nainštalovanej aplikácie bez siete zostávajú neoverené.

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
node live/check-images.mjs
node live/check-hud.mjs /cesta/k/sukromnej/PWA/dist
node live/check-idle.mjs /cesta/k/sukromnej/PWA/dist
node live/check-spells.mjs /cesta/k/sukromnej/PWA/dist
npm test
```

Zostavenie používa Vite a vrstvu pre webové plátno, preberá pravidlá a animácie z docs/simulations a v2/lab. Vstupy grafiky pochádzajú z docs/visuals a v2/lab/a01. Build prepočíta obrázky kariet, zbalí ich do atlasu a aktualizuje zoznam pre service worker. Vydanie `v14-c92fc66685e1c0` má 136 lokálnych položiek. Po aktualizácii zavrieť všetky karty a okno aplikácie, potom znova otvoriť.

## Výsledky

- Prešlo 120 pôvodných testov klienta, 173 780 kontrol prechodov v 46 278 stavoch, vykreslenie vzoriek akcií a odmien a 2 304 porovnaní póz pri zmenených identitách. Posledné porovnania používajú kresbu úvodnej trojice. Ide o kontrolu nezávislosti od identít. Testy pôvodného A3.5 a A3.5b tiež prešli.
- Náhľad Chrome, 1120 × 630, 14 akcií s prepnutím scény, merané intervaly requestAnimationFrame. Súvislý beh 56 FPS, 95 % do 17 ms, 13 z 1 373 nad 50 ms. Najdlhšie intervaly pri piatich schopnostiach v uvedenom poradí boli 67, 100, 67, 100 a 117 ms. Iný beh počas snímania obrazovky dosiahol 35 FPS s maximom pri Absolútnej hodnote 1 017 ms. Výsledky ovplyvňuje testovacie prostredie. Prvé diagnostické verzie s priebežným prepisovaním prvku stránky sa dostali aj na 1–2 FPS. Vo finálnom zostavení sa hodnota kreslí priamo do plátna.
- Ručný výber karty a Hydry znížil HP z 80 na 72. Po teste výkonu, obnovení stránky a pokračovaní zostalo 72. Na fyzickom Androide, po inštalácii a bez pripojenia meranie ešte neprebehlo.
