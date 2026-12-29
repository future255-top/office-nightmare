# K2.8 · Súhra kariet, pasívok, ulti a odmien

29. 12. 2026 · [K2.7](K2_7_ODMENY.md) je schválený. Interná kontrola v samostatnom simulátore. Bez nasadenia, zmien v klientovi, zvuku či uložených kampaniach.

**Odporúčanie je ponechať Hydre 80 HP, Keeperovi 136 HP a päť kariet na začiatku ťahu.** Hydru zvládli aj najjednoduchšie testované stratégie. Proti Keeperovi záleží na poradí aj na zložení tímu. Najväčšie riziko je rozdiel medzi zostavou s dvoma ochrannými hrdinami a zostavou bez Aegis. Pred ďalšou úpravou sily bossa treba porovnať tieto zostavy s hráčmi.

## Kedy poradie zachráni hrdinu

Rozdanie 30031, pôvodná trojica, odmena Validácia dát II. Na začiatku šiesteho ťahu má Keeper 48 HP. Aegis má 27, Chronos 21 a Ember 13. Keeper ohlásil Posledný podpis v druhej fáze. Štít v oboch prípadoch dostane Chronos.

| Poradie rovnakých kariet | Držiteľ podpisu | Aegis | Chronos | Ember | Keeper |
|---|---|---:|---:|---:|---:|
| Tepelná poistka → Chybná formula → Validácia dát II → Kontrola duplicít | Aegis | 11 | 21 | 5 | 35 |
| Kontrola duplicít → Validácia dát II → Chybná formula → Tepelná poistka | Ember | 19 | 21 | 0 | 35 |

Formula zníži útok z 11 na 8. Posledný hrajúci dostane navyše 8. Štít 10 vykryje úder na Chronosa a Tepelná poistka spôsobí za úplný blok ďalšie 4 body poškodenia. Rozdiel robí presun silnejšieho zásahu na Aegis. Hráč si tak môže pamätať jedno pravidlo. Pri Podpise nech zakončí ťah hrdina, ktorý zvládne úder.

### Porovnanie na 500 rozdaniach

[Skúška poradia](simulations/k28-order.mjs) prehrá v obrátenom poradí konkrétne ťahy z plánujúcej stratégie. Zachová začiatok ťahu, cenu, karty a zvolené ciele. Vynechá ťahy s doberaním, menej ako dvomi akciami, nedostupnou ulti pri obrátení či predčasným koncom pred použitím všetkých kariet. Porovnáva HP po akcii bossa pred liečením ďalšieho ťahu. Po každom porovnaní sa pokračuje z pôvodnej vetvy.

| Meranie | Hydra | Keeper |
|---|---:|---:|
| Porovnateľné ťahy | 1 589 | 3 402 |
| Zmenilo sa HP aspoň jedného hrdinu alebo bossa | 912 | 2 010 |
| Rozdiel iba 1 HP živého bossa, rovnaké HP tímu | 717 | 995 |
| Zmena HP tímu, rozdiel aspoň 4 HP bossa alebo jeho porážka v jednom poradí | 195 | 1 015 |
| Zmenilo sa, kto z hrdinov prežil | 0 | 132 |
| Boss padol v jednom z poradí | 25 | 61 |

Riadky sa môžu prekrývať. V 126 z 500 súbojov s Keeperom sa našiel aspoň jeden ťah, v ktorom poradie zmenilo prežitie hrdinu. V 107 zo 132 takých ťahov sa presunul Podpis. Výsledok celej alternatívnej vetvy sa z tohto merania nedá odvodiť. Odmenou je vždy Validácia dát II. Ide o konkrétnu stratégiu a porovnanie s obrátenou postupnosťou, nie o všetky možné poradia.

## Náročnosť oboch bojov

[Úplné výsledky CSV](simulations/k28-results.csv) zahŕňajú dve skupiny po 250 rozdaniach, čísla 30001 až 30250 a 50001 až 50250. Štyri postupy hrali Hydru po 500-krát. Pre každý výsledok sa znovu použil rovnaký stav po Hydre pre všetkých 66 povolených volieb odmeny a zostavy plus štyri kontroly bez odmeny. Spolu ide o 2 000 bojov s Hydrou a 140 000 s Keeperom. Opakované vetvy toho istého rozdania nie sú nezávislé hry hráčov.

Všetkých 2 000 pokusov proti Hydre skončilo víťazstvom s tromi živými. Po výhre sa raz doplnila polovica chýbajúcich HP zaokrúhlená nahor. Odlišná hra proti Hydre tak môže aj pri víťazstve zmeniť východiskové šance v druhom súboji.

| Postup s pôvodnou trojicou a Validáciou dát II | Výhry nad Keeperom po Hydre | Z nich s tromi živými | Výhry pri rovnakom štarte 40 / 31 / 27 HP |
|---|---:|---:|---:|
| Prvá dostupná karta, prednosť má dostupná ulti | 26 / 500 | 0 | 62 / 500 |
| Útoky, oheň, doberanie a útočné ulti | 0 / 500 | 0 | 239 / 500 |
| Vyhodnotenie jednej akcie po druhej | 324 / 500 | 67 | 331 / 500 |
| Plánovanie viditeľného ťahu | 499 / 500 | 434 | 500 / 500 |

Posledný stĺpec je [samostatná kontrola](simulations/k28-fixed.mjs) s HP z K2.7 a rovnakými číslami miešaní. Stratégie z [K1.6](simulations/k16-run.mjs) nerozpoznávajú budúce poradie doberania. Plánovanie hodnotí dostupné poradia a ciele v aktuálnom ťahu, nepredstavuje optimálne riešenie celej hry. Čísla neurčujú úspešnosť ľudí.

## Kde môže odmena zavádzať

Nasledujúce porovnania používajú pevnú obnovu z K2.7. Zachránená Elixir nastupuje s 34 HP. Každé číslo je počet výhier z 500 pri rovnakých miešaniach.

| Zostava a voľba | Po jednej akcii | Plánovanie |
|---|---:|---:|
| Aegis, Chronos, Ember · Prehriatie II | 291 | 496 |
| Elixir, Chronos, Ember · Prehriatie II | 149 | 462 |
| Aegis, Elixir, Ember · Prehriatie II | 493 | 500 |
| Elixir, Chronos, Ember · Maticový súčin namiesto Absolútnej hodnoty | 50 | 307 |
| Elixir, Chronos, Ember · Maticový súčin namiesto Náhodnej vzorky | 201 | 472 |
| Elixir, Chronos, Ember · Automatická obnova namiesto Prenosu zostatku | 53 | 412 |
| Elixir, Chronos, Ember · Automatická obnova namiesto Doplnenia hodnôt | 173 | 493 |

- Zachovať zobrazenie pôvodnej ceny pri výmene. Drahý Maticový súčin výmenou za lacný útok môže obmedziť ďalšie akcie. Automatická stratégia tiež hodnotí doberanie inak ako človek.
- Zachovať výstrahu K2.7 pri strate posledného štítu a ochranu posledného útoku. Zo skúšky nevzniká ďalší zákaz výmeny.
- Pri neskoršom testovaní s hráčmi osobitne sledovať, či je zmena cieľa pri Nadčase a Podpise čitateľná a či v zostave bez Aegis ostáva dosť obranných možností. Hodnoty sme nemenili.

## Kontrola pravidiel a opravy v náhľade

- [Dvojice](simulations/k28-pairs.mjs) overujú za cenu do štyroch energií každú dostupnú usporiadanú dvojicu rôznych akcií v testovaných zostavách so všetkými živými cieľmi. Začínajú s plným nabitím, jednou dostupnou ulti, v troch ťahoch Hydry alebo v oboch fázach Keepera. Spolu 77 274 pripravených prípadov vrátane 28 314 s ulti, 338 rozdielnych dvojíc a 698 pri rozlíšení úrovne. Ďalších 2 343 prípadov kontroluje prechod z 5/6 na dostupnú ulti v tom istom ťahu. Tieto pripravené stavy sa do náročnosti nepočítajú.
- [Kontrola odohraných akcií](simulations/k28-check.mjs) prešla 1 608 bojov, 15 684 ťahov a 42 468 použití a náhľadov. Pokrýva 12 základných kariet na I aj II, štyri NEW na I, štyri ulti a všetky štyri pasívky. Druhá úroveň NEW patrí k neskoršej výhre. Kontrola samostatne prepočítava zásahy bossov, výber cieľa, štíty, bloky, horenie, odraz, obnovu a prechod fáz. V 181 prípadoch horenie ukončilo boj pred akciou bossa.
- **Pád hrdinu.** V rozdaní 13 začal siedmy ťah proti Keeperovi po páde Ember so stavom 6, 15 a 0 HP. [Náhľad ruky](simulations/k25-hand.mjs) očakával vždy deväť kariet. Teraz kontroluje presné miesta živých hrdinov, vrátane duplicít a cudzích kariet. Kontrola zachytila 1 300 začiatkov ťahu s dvoma hrdinami a 1 115 s jediným.
- **Úroveň II.** Náhľad pôvodne kreslil základný obrázok aj pri aktívnom vylepšení. Ruka a zväčšenie pri podržaní teraz používajú rovnakú výslednú hodnotu a odznak II ako K2.7. Znovu vytvorených 14 predchádzajúcich kontrolných PNG z K2.5 až K2.7 sa zhoduje po bajtoch. Pôvodný klient nie je súčasťou tejto opravy.

Prešli kontroly K1.5 až K2.8 a všetkých 120 testov klienta. Opakované spustenie vytvorilo zhodné CSV aj výsledky poradia, dvojíc a kontroly s pevnými HP. Mobilné ovládanie a zobrazenie priamo v hre zostávajú na integráciu.

## Ako merania zopakovať

V priečinku s rovnakými závislosťami ako K2.7 vrátane Node.js 24 a @napi-rs/canvas.

```sh
cd docs/simulations
out="$(mktemp -d)"
bash k28-run.sh "$out"
cmp "$out/k28-results.csv" k28-results.csv
node k28-fixed.mjs
node k28-order.mjs
node k28-pairs.mjs
node k28-check.mjs
```

V CSV je každý riadok jednou konfiguráciou. Hodnoty first, rush, greedy a plan zodpovedajú riadkom tabuľky v uvedenom poradí. Pole slot je pôvodná karta. NEW označuje výmenu, II vylepšenie a none kontrolný priechod. win_gain a win_loss označujú preklopenie výsledku oproti rovnakému rozdaniu bez odmeny v tej istej zostave. wins_A a wins_B sú počty výhier v dvoch skupinách po 250. Výstup kontroly s pevnými HP uvádza tím, odmenu, stratégiu, výhry, výhry s tromi živými, výhry v oboch skupinách a medián dĺžky.

Nasleduje A3. Odporúčaný prvý námet je Absolútna hodnota Chronosa vrátane rozlíšenia I a II. Pred prenosom do hry predložiť pohyb na schválenie.
