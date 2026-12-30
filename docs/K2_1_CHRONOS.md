# K2.1 · Chronos

**Aktualizácia K2.12.** Schválený [Požičaný čas](K2_11_POZICANY_CAS.md) nahrádza Náhodnú vzorku v slote `chrono-posun`. Animácia [A3.2](A3_2_POZICANY_CAS.md) je schválená. Animácia [A3.3 · Súčet hodnôt](A3_3_SUCET_HODNOT.md) je schválená. Animácia [A3.4 · Časová ozvena](A3_4_CASOVA_OZVENA.md) je schválená. Používateľ schválil [A3.5 · Veľká uzávierka](A3_5_VELKA_UZAVIERKA.md). [Kontrola sady a zostáv](A3_5B_ZOSTAVY.md) prešla v ukážkach. Schválená [Časová ozvena](K2_12D_LADENIE.md) nahrádza odmenu Maticový súčin. V ukážke stojí 2 energie a pridáva k útoku 8 alebo 10 najviac 5 z priameho útoku poslednej karty v tomto ťahu. Texty a obrázok nižšie dokumentujú pôvodnú verziu K2.1.

29. 12. 2026 · **Schválená sada Chronosa** vrátane Maticového súčinu 2 × 8 → 2 × 9. Šablóna je východiskom ďalších sád. Animácie A3 a integrácia zostávajú samostatné kroky. Používateľ schválil **obnovu polovice stratených HP po vyhratom boji**. Platí postup z K1.6 pre každého hrdinu zvlášť, vrátane padlých, so zaokrúhlením dopĺňanej hodnoty nahor. Aegis na 27 zo 48 získa 11 a pokračuje s 38 HP. Plne zdravý hrdina nič nezíska. Obnovu vykonať raz pri prechode medzi bojmi. Samostatný tréning už takto počíta vstupné HP, produkčný klient a uloženia zostávajú nedotknuté.

![Tri štartovné karty, odmenová karta a ich vylepšenia](visuals/chronos-k21-board.webp)

## Čím sa hrá odlišne

Chronos rozhoduje o poslednej energii. Jeho pasívka Presný súčet pridá jeden samostatný priamy zásah za 1, ak vlastnou bežnou kartou minie poslednú energiu. Platí aj pri doberaní. Pri Nadčase B tým zmení útok na plošný. Pri Poslednom podpise preberá značku aj vtedy, ak kartu použil iba na dobranie. Náhľad musí ukázať tento dôsledok pred potvrdením.

Držíme tri štartovné miesta, jednu odmenu a jednu kombináciu viazanú na stav bossa. Sila karty sa zobrazuje bez pasívky, odplaty a straty na štíte. Očakávaný výsledok sa prepočíta z aktuálneho stavu. Zo štyroch návrhov sa v jednom balíku nachádzajú najviac tri.

| Pôvodné ID | Karta a úloha | Získanie | Cena | Cieľ | Základ → II |
|---|---|---|---:|---|---|
| `chrono-rez` | Absolútna hodnota · lacný zásah | štart | 1 | boss | 8 → 10 |
| `chrono-posun` | Náhodná vzorka · výber možností | štart | 1 | vlastná ruka bez voľby cieľa | 2 → 3 karty |
| `chrono-prepocet` | Súčet hodnôt · okamžité odpálenie | štart | 2 | boss | 10 → 12 priamo, horenie bez zmeny |
| `chrono-uzavierka` | Maticový súčin · silný dvojúder | NEW po výhre | 3 | boss | 2 × 8 → 2 × 9 |

### Rozhodnutia o jednotlivých kartách

1. **Absolútna hodnota.** Ponechať ľahko zapamätateľný samostatný útok. Zjednotiť hodnotu s K1.5 na pevných 8. Najprv štít, potom HP. Vlastný symbol |−x| zostane správny aj pri vylepšení. Náhľad s poslednou energiou proti štítu 5 ukáže stratu 5 štítu a 4 HP.
2. **Náhodná vzorka.** Ponechať cenu 1 a dve dobrané karty. Najskôr uvoľni miesto zahraním, potom ťahaj po jednej do limitu sedem. Po vyčerpaní balíka zamiešaj odklad. Samotná Vzorka sa odloží až po doberaní. Ak nie je čo doberať, ukáž nulu. Pri siedmich kartách pred zahraním potiahne len jednu aj na II. Náhľad nesmie odkryť budúce karty. Karta pomáha hľadať obranu aj za cenu energie.
3. **Súčet hodnôt.** Ponechať živý názov a ID. Namiesto druhého obyčajného úderu prevziať mechaniku pracovnej Predčasnej uzávierky z K1.5. Nevznikne ďalšia karta. Najprv 10 cez štít v bežnom poradí, potom spotrebuj všetky dávky horenia naraz priamo do HP. Ak ešte v tomto ťahu nepôsobilo Žeravé jadro živej Ember, pripočítaj k horeniu 1 iba raz. Napokon vyhodnoť Presný súčet. Samostatne funguje aj v zostave bez Ember. Možné zdroje sú Prehriatie, Iskra, Kolaps serverovne alebo pretrvávajúce dávky. Pri zostave s Elixir je výhodné použiť Katalyzátor pred spotrebovaním ohňa.
4. **Maticový súčin.** Zachovať cenu 3, nahradiť jeden silný zásah dvojicou samostatných. Štít zostávajúci po prvom zásahu platí pre druhý. Pri 11 štítu sa v základe odstráni 8 a potom 3, do HP prejde 5. Presný súčet sa spustí najviac raz. Tretia energia často znamená voľbu medzi ďalšou obranou a ukončením boja. Po výhre NEW zamení hráčom vybranú Chronosovu kartu. II je samostatné neskoršie vylepšenie už získanej karty. V jednom výbere odmeny sa nepridelia obe úrovne. Simulátor testuje II aj v izolácii, postup ďalšou mapou zatiaľ chýba.

Všetky štyri účinky sa vyhodnotia pri zahraní. Nepridávajú nový pretrvávajúci stav. Oheň spotrebovaný kartou Súčet hodnôt sa na konci ťahu nepočíta znova. Ultimátna schopnosť Veľká uzávierka zostáva mimo balíka. Má vlastné pravidlo 14 + 4 za každého ďalšieho hrdinu, ktorý už v tomto ťahu zahral kartu. Stojí 2 pri nabití 6 a nespúšťa Presný súčet.

## Námety animácií pre A3

Východiskom sú schválené A1 a A2. Nepridávať časové motívy. Obe dlane, prívesok, vlasy a postoj sa kontrolujú v každej póze. Nasledujúce časy sú návrhy od potvrdenia karty. Výsledok sa vypočíta raz. Efekt zobrazuje zásahy postupne a pri obmedzenom pohybe sa zobrazí iba kontakt a výsledok.

| ID animácie | Návrh pohybu, kontakt a návrat | Viditeľné II |
|---|---|---|
| `chronos-absolute` | Medzi dlaňami sa vzpriamia dve kryštálové čiary. Zovrú mínus, vodorovný lúč zasiahne hruď bossa v 0,38 s. Dlane sa rozídu do pokoja v 0,70 s. | Za každou čiarou pribudne krátka fazeta, výsledkom je naďalej jeden zásah. |
| `chronos-sample` | Chronos roztvorí prsty smerom k balíku. Uzly vyberú karty a rub každej letí z balíka na skutočné voľné miesto v ruke po 0,14 s. Prvý kontakt v 0,29 s, posledný najneskôr v 0,57 s. Zápästia klesnú do 0,76 s. | Tretia dráha iba pri reálne dobranej tretej karte. Žiadny zásah bossa okrem prípadnej pasívky. |
| `chronos-sum` | Dlane zložia Σ podľa A1. Znak zasiahne bossa v 0,47 s. Ohnivé dávky na bossovi sa vtiahnu do jeho stredu a v 0,66 s zhasnú naraz. Bez ohňa sa táto časť preskočí. Návrat do 0,94 s. | Druhá obrysová Σ sa tesne pred zásahom spojí s prvou. Počet dávok určuje stav bossa. |
| `chronos-matrix` | Z každej ruky sa odvinie jedna mriežka. Na cieľ dopadnú z dvoch strán v 0,46 a 0,72 s. Medzi dopadmi ukázať zvyšok štítu. Pri druhom pohybe sa trup mierne vráti, pokoj do 1,06 s. | Pred každým dopadom sa rozsvietia obe diagonály matice. Počet zásahov ostáva dva. |

Pri pasívke sa navyše ukáže krátke samostatné +1. Mimo boja netreba čítať popis interakcií. Krátke texty kariet a rozvinutý náhľad majú mať rovnaký zdroj údajov.

## Interné overenie

[Pravidlá a katalóg](simulations/k21-cards.mjs) · [Testy](simulations/k21-check.mjs) · [Merania](simulations/k21-study.mjs) · [Rozloženie kariet](simulations/k21-board.mjs)

V teste hrá rovnaký algoritmus najprv Hydru a potom Keepera so 136 HP a Posledným podpisom. Obnova polovice straty a päť kariet sú pevné. Pre každý postup a zostavu boli použité rovnaké čísla rozdaní. Porovnanie zahŕňa základ bez odmeny, tri vylepšenia a deväť kombinácií miesta výmeny s rôznymi silami dvojúderu. Hlavná séria má 300 rozdaní, kontrolná ďalších 150. Spolu sa preverili tri zostavy s Chronosom, tri postupy a 120 riadkov výsledkov v každej sérii vrátane Hydry.

Pri pôvodnej trojici po výmene Vzorky za Maticový súčin vyšli tieto percentá výhier proti Keeperovi. Útočný postup ignoruje obranu v oboch bojoch. Plánovanie porovnáva poradia dostupné v rámci ťahu podľa K1.6.

| Dva zásahy | Len útok | Po jednej karte | Plánovanie | Len útok, kontrola |
|---|---:|---:|---:|---:|
| 2 × 7 | 0 % | 73,3 % | 100 % | 0 % |
| 2 × 8 | 7,3 % | 89,0 % | 100 % | 8,7 % |
| 2 × 9 | 53,0 % | 96,0 % | 100 % | 50,7 % |

Schválená sila je 2 × 8 pri získaní. Hodnota 2 × 9 z K1.5 patrí do II. Pri 2 × 7 po výmene Absolútnej hodnoty v zostave bez Aegis vyhralo plánovanie len 45 % z 300, pri 2 × 8 to bolo 60 %. Riziko zlej výmeny ostáva. Pred výmenou vždy ukázať obe karty aj cenu. Výsledky simulátora nepredpovedajú úspešnosť ľudí.

360 kontrol porovnalo náhľad a zahranie pre základ, II, poslednú energiu, päť rôznych štítov a všetky prípustné Chronosove výmeny v troch tímoch. Navyše prešli kombinácie s ohňom, zmena držiteľa, strop ruky, prázdny balík, opätovné zamiešanie, obnova padlých, ulti a väzba ID na pôvodný katalóg. Pri 4 energiách odoberie Prehriatie → Súčet hodnôt 20 HP. Opačné poradie odoberie do útoku bossa 15 HP a ponechá jednu dávku. Pôvodných 120 testov hry prešlo. Kontrolovaný bol aj zmenšený náhľad grafiky. Telefón a bojové animácie neboli súčasťou skúšky.

### Stav a pôvod

| Karta | Návrh a vlastná ilustrácia | Interná skúška | Vizuálne schválenie | Animácia A3 | Integrácia |
|---|---|---|---|---|---|
| Absolútna hodnota | pripravené | prešla | schválené | [schválené](A3_1_R2.md) | [v15.0](PWA_V15.md) |
| Požičaný čas | pripravené | prešla | schválené | [schválené](A3_2_POZICANY_CAS.md) | [v15.0](PWA_V15.md) |
| Súčet hodnôt | pripravené | prešla | schválené | [schválené](A3_3_SUCET_HODNOT.md) | [v15.0](PWA_V15.md) |
| Časová ozvena | pripravené | prešla | schválené | [schválené](A3_4_CASOVA_OZVENA.md) | [v15.0](PWA_V15.md) |

Všetky ID, ceny, ciele, príznak štartovnej karty a väzby na ilustrácie rešpektujú existujúci katalóg. V simulácii sa používajú krátke kľúče a, r, u, B. Nesmú sa ukladať ako nové ID. Pri neskoršom prenose zohľadniť verziu pravidiel rozbehnutého súboja a prehrávania. Archívne výsledky sa nesmú spätne prepočítať. K1.5 až K1.6.1 majú nezmenené predvolené hodnoty.

[Štyri ilustrácie](visuals/chronos-k21.webp) sú pôvodný generovaný návrh pre projekt podľa bojiska R2.1, bez importu cudzích assetov. WebP má 1536 × 1024 px. Poradie zľava doprava po riadkoch zodpovedá tabuľke kariet. Grafika okrajov, ceny, typografia, účinky a postup na II sa vykresľujú kódom mimo ilustrácií. Zdrojový atlas PNG má SHA-256 `f399bed787faff77ce2a8e882083d991ffcc189c1330fff8c1c845bca9fe6682`. Konverzia na WebP cez FFmpeg, kvalita 96, bez zmeny rozmeru. Žiadna zmena schváleného bojiska, audia ani herného klienta.

### Reprodukcia z koreňa repozitára

```sh
cd docs/simulations
node k15-check.mjs
node k16-check.mjs
node k161-check.mjs
node k21-check.mjs
node k21-study.mjs 300 0
node k21-study.mjs 150 30000
```

Voliteľné vykreslenie cez `node k21-board.mjs` používa @napi-rs/canvas a systémové písma Liberation Serif a Noto Sans. Súbor s výsledným návrhom je uložený vyššie. Ďalšia samostatná sada je Aegis.
