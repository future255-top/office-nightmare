# K2.5 · Karty na bojisku R2.1

29. 12. 2026 · Používateľ schválil sady [Ember](K2_3_EMBER.md) a [Elixir](K2_4_ELIXIR.md). Spolu so sadami [Chronosa](K2_1_CHRONOS.md) a [Aegis](K2_2_AEGIS.md) je schválených 16 kariet prvých štyroch hrdinov. Používateľ schválil aj rozloženie a pohyb v K2.5 pri prechode na [K2.6](K2_6_ULTI.md). Bez nasadenia.

![Päť štartovných kariet na bojisku R2.1](visuals/k25-battle.webp)

## Čo sa mení pri zahraní

Na začiatku ťahu je v ruke päť kariet. Karta zostáva rovnako široká pri troch aj siedmich kartách. Mení sa okraj a presúvajú sa stredy kariet. Prázdne miesta sa neprenášajú medzi ťahmi. Šírka 144 v súradniciach R2.1, výška v pomere schválenej karty 336 ku 473, medzera 11. Základná poloha stredov je na výške 815 z 941. Rozloženie sa prispôsobuje mierke celej scény.

V ruke je oproti veľkému katalógu zvýraznená cena, názov a účinok. Dlhší text sa prispôsobuje šírke svojho poľa. V námete na podržanie sa nad ľavou časťou scény dočasne objaví väčšia kópia karty. V ukážke je to Náhodná vzorka. Ukážka neobsahuje aktívny poslucháč dotyku.

Pri výbere sa karta vysunie o 20 bodov. Platných spojencov označuje svetlo pri zemi. Pre zvoleného hrdinu sa rozjasní kruh. Po použití sa vedľa ukazovateľa HP objaví hodnota štítu. Karty, na ktoré chýba energia, stmavnú. Hranica bojiska, veľkosť postáv a tlačidlo ukončenia ťahu zostávajú na mieste.

## Ukážkový ťah

[Scéna A2](../v2/lab/a2) s [predlohou R2.1](visuals/bojisko-R2.1.png) a rozdaním číslo 9485 zo simulátora K2. Boss v tomto zábere nedostal poškodenie a jeho útok ešte neprebehol.

| Udalosť | Ruka | Energia | Balík | Odklad | Štít Aegis, Chronos, Ember |
|---|---:|---:|---:|---:|---|
| Začiatok | 5 | 4 | 4 | 0 | 0, 0, 0 |
| Náhodná vzorka doberie Súčet hodnôt a Záložnú kópiu | 6 | 3 | 2 | 1 | 0, 0, 0 |
| Validácia dát na Aegis | 5 | 2 | 2 | 2 | 8, 0, 0 |
| Záložná kópia pre celú trojicu | 4 | 0 | 2 | 3 | 13, 5, 5 |

Pri odchode zahranej karty sa najskôr uvoľní jej miesto. Dobraté karty sa posúvajú so susednými, aby ich pri vstupe neprekrývali. Zväčšenie, výber a časy sú režírovanou ukážkou. Príprava vlastných kúziel patrí do A3.

## Ďalšie rozdania

![Tri, päť a sedem kariet pri rovnakej šírke](visuals/k25-hands.webp)

- Pri Hydre zostali po Validácii a Prehriatí tri karty z úvodného rozdania.
- Prvá ukážka Keepera má zostavu Elixir, Chronos, Ember po záchrane a Automatickú obnovu namiesto Doplnenia hodnôt. Ide o samostatnú situáciu s miešaním 7.
- Ďalší príklad s Keeperom používa odlišnú odmenu, Náhodnú vzorku II. Pri miešaní 21 z piatich zostanú štyri a pribudnú tri nové. Zelené karty patria odomknutej Elixir, v prvom boji sa nevyskytujú.

## Schválené sady vedľa seba

Každý riadok obsahuje tri štartovné karty, za zlatou čiarou odmenu NEW. Pod kartami sú porovnania so stupňom II. Zmena hodnoty sa vzťahuje na zodpovedajúci účinok z dokumentu konkrétneho hrdinu. Dvanásť štartovných kariet je prehľad štyroch sád. Aktívna trojica má deväť kariet.

![Štyria hrdinovia, šestnásť schválených kariet](visuals/k25-cards.webp)

## Technické overenie

- Použité sú existujúce štyri atlasy, vrstvy A2, ich pôvodný podklad a nová kresba rozhrania v samostatných skriptoch. Bez nových externých assetov, zvukov alebo úprav kampane. Náhľady sú konvertované cez FFmpeg na WebP pri kvalite 94 v pôvodnom rozmere.
- Testy pokryli väzby 16 ID, názvy a účinky v zobrazení, rozdelenie 12 + 4, sedem konkrétnych stavov, rozloženia od 0 do 7 kariet a pozície v 360 snímkach. Pri štyroch kontrolných stavoch porovnané pixely bojiska s A2, oblasť HP Aegis a tlačidlo ukončenia ťahu. Samostatné obrázky K2.1 až K2.4 sa po vyčlenení spoločnej kresby zhodujú so schválenými PNG po bajtoch.
- Kontrola v Chromium overila umiestnenie celého náhľadu pri rozmeroch 640 × 360, 740 × 360, 844 × 390, 915 × 412, 1280 × 720, 1920 × 1080 a 2340 × 1080. Pri malom rozmere je druhý riadok drobný, preto je v návrhu zväčšenie. Video trvá 12 sekúnd, má 30 snímok za sekundu a nemá zvuk. Pre formát 4:2:0 je na spodku pridaný jeden riadok. Pri prehratí v Chromium pri 844 × 390 bolo z 360 snímok vynechaných 0. Tieto čísla nepredpovedajú výkon herného klienta.
- Kontroly K1.5 až K2.5 a 120 pôvodných testov klienta prešli. Zostavená hra sa zhoduje s predchádzajúcou kópiou. Zostáva overiť dotyk na fyzickom telefóne, čitateľnosť na zariadení, reálne FPS a napojenie počas integrácie.

## Reprodukcia mimo aktívnej hry

Z koreňa repozitára so závislosťami pre A2, Node.js 24, @napi-rs/canvas, Liberation Serif, Noto Sans a FFmpeg s libx264.

```sh
cd docs/simulations
out="$(mktemp -d)"
node k25-check.mjs
node k25-stills.mjs "$out"
bash k25-film.sh "$out/Karty_v_pohybe_K2_5.mp4"
```

Nasleduje samostatný návrh [K2.6](K2_6_ULTI.md) pre pasívky, nabíjanie a aktiváciu ulti. Zatiaľ nepridávať do klienta.
