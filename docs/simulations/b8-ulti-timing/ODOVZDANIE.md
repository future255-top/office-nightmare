# B8.2c · Načasovanie ulti na Hydre · Odovzdanie T1 až T3

**V 449 z 500 bojov v pôvodnej vzorke (89,8 %) a v 906 z 1 000 v novej vzorke (90,6 %) mal tím po prvej ulti priestor na ďalšiu.** Rozdiel medzi vzorkami je 0,8 percentuálneho bodu. V oboch vzorkách mal túto možnosť najčastejšie obranca (100 %) a najmenej často expert (72 % a 72,5 %). Začiatočník prvú ulti nikdy nepoužil, preto nemá podiel pre druhú.

Výpočet zachováva všetky pôvodné akcie, náklady a výsledky. Druhá ulti sa nezahrala ani raz. Príležitosť mohla prísť aj tesne pred kartou, ktorá ukončila boj. Jej výmena za ulti by zmenila ďalší priebeh. Výsledky preto nehovoria, koľko hráčov by ju využilo ani ako by sa zmenila výhra.

## Rozsah a kontrolné súčty

Vetva [b8-ulti-timing](https://github.com/future255-top/office-nightmare/tree/b8-ulti-timing) · [zadanie a východisko 5e38a738](https://github.com/future255-top/office-nightmare/commit/5e38a738921820a684f6ee64a78ce2dc7a4945be) · [technický záznam](PROGRESS_2.0.md). Na prevzatie patrí iba `docs/simulations/b8-ulti-timing/`. B8.1 a B8.2 zostávajú otvorené.

[Porovnanie T3](compare-timing.mjs) používa zostavu Aegis, Chronos a Ember, záchranu `elixir`, pravidlá `B7.1a/hydra/v21/1` a D2 vo formáte `B8/D2/1`. Zhodné rozdanie hrá vždy šestica pôvodných stratégií B8. R označuje referenciu 1–100 a N novú vzorku 10 001–10 200. R má 100 a N 200 bojov na stratégiu. Kontrolné behy sa nepripočítavajú. Ak sa číslo kontrolného rozdania nachádza vo vzorke, započíta sa raz na stratégiu ako súčasť jej rozsahu.

| Vzorka | Dávky | Boje | Rozhodnutia | Karty | Prvé ulti | Konce ťahu | Ďalšie 6/6 | Ďalšia možnosť |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| R | 15 | 600 | 13 301 | 9 858 | 500 | 2 943 | 482 / 500 | 449 / 500 |
| N | 29 | 1 200 | 26 855 | 19 900 | 1 000 | 5 955 | 959 / 1 000 | 906 / 1 000 |

Súčty sa zhodujú s [U2 a U3](../b8-card-usage/ODOVZDANIE.md). Kontrola na tých istých záznamoch porovnáva aj verzie stratégií, počty bojov, ťahov, akcií, koncov ťahu, výsledky a použitia podľa hrdinu. Všetkých 1 800 bojov sa skončilo víťazstvom bez vyradenia hrdinu.

## T1 · Od prvej možnosti po použitie

Prvých päť čísel v riadku sú počty bojov v navzájom sa vylučujúcich kategóriách. „Bez možnosti“ znamená plný náboj bez ďalšej príležitosti. „Nevyužitá“ znamená aspoň jednu príležitosť bez použitia v celom boji. Tri dostupné ulti pri jednom rozhodnutí znamenajú jednu tímovú možnosť.

Posledné tri stĺpce sú mediány iba z bojov s použitím vrátane okamžitého použitia s nulovým odkladom. Odklad je rozdiel indexov rozhodnutí vrátane `end` alebo čísel ťahov. Zostávajúce ťahy sú posledný ťah mínus ťah použitia. Pomlčka predstavuje `null`.

| Vzorka a stratégia | Nenabitá | Bez možnosti | Nevyužitá | Ihneď | Neskôr | Odklad v rozhodnutiach | Odklad v ťahoch | Zostalo ťahov |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| R · Začiatočník | 0 | 0 | 100 | 0 | 0 | — | — | — |
| R · Útočník | 0 | 0 | 0 | 91 | 9 | 0 | 0 | 3 |
| R · Obranca | 0 | 0 | 0 | 84 | 16 | 0 | 0 | 4 |
| R · Priemerný | 0 | 0 | 0 | 92 | 8 | 0 | 0 | 3 |
| R · Skúsený | 0 | 0 | 0 | 42 | 58 | 1 | 0 | 3 |
| R · Expert | 0 | 0 | 0 | 54 | 46 | 0 | 0 | 2 |
| N · Začiatočník | 0 | 0 | 200 | 0 | 0 | — | — | — |
| N · Útočník | 0 | 0 | 0 | 181 | 19 | 0 | 0 | 4 |
| N · Obranca | 0 | 0 | 0 | 152 | 48 | 0 | 0 | 4 |
| N · Priemerný | 0 | 0 | 0 | 187 | 13 | 0 | 0 | 4 |
| N · Skúsený | 0 | 0 | 0 | 94 | 106 | 1 | 0 | 3 |
| N · Expert | 0 | 0 | 0 | 116 | 84 | 0 | 0 | 2 |

V oboch vzorkách mala každá stratégia pri prvej možnosti aj hrateľnú bežnú kartu. Medián čakania od nabitia po prvú možnosť bol pri každej stratégii 0 rozhodnutí a 0 ťahov. Čakanie od stavu **po** akcii po stav **pred** nasledujúcou voľbou je nulové. Naproti tomu skúsená stratégia po získaní možnosti odložila použitie v 58 zo 100 a 106 z 200 prípadov.

### Kedy a za koho tím použil ulti

Každá dvojica čísel uvádza počty v dvoch ťahoch označených v hlavičke. Prvé nabitie nastalo v 1. alebo 2. ťahu. Prvá možnosť aj všetky skutočné použitia pripadli na 2. alebo 3. ťah. Pri hrdinoch ide o počty použití ich ulti.

| Vzorka a stratégia | Nabitie 1. / 2. | Možnosť 2. / 3. | Aegis 2. / 3. | Chronos 2. / 3. | Ember 2. / 3. | Použitie spolu 2. / 3. |
|---|---:|---:|---:|---:|---:|---:|
| R · Začiatočník | 27 / 73 | 90 / 10 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| R · Útočník | 20 / 80 | 87 / 13 | 0 / 0 | 80 / 20 | 0 / 0 | 80 / 20 |
| R · Obranca | 11 / 89 | 85 / 15 | 69 / 0 | 2 / 29 | 0 / 0 | 71 / 29 |
| R · Priemerný | 14 / 86 | 77 / 23 | 0 / 0 | 69 / 31 | 0 / 0 | 69 / 31 |
| R · Skúsený | 40 / 60 | 100 / 0 | 37 / 0 | 37 / 1 | 25 / 0 | 99 / 1 |
| R · Expert | 36 / 64 | 100 / 0 | 31 / 0 | 19 / 0 | 49 / 1 | 99 / 1 |
| N · Začiatočník | 53 / 147 | 184 / 16 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| N · Útočník | 38 / 162 | 188 / 12 | 0 / 0 | 172 / 28 | 0 / 0 | 172 / 28 |
| N · Obranca | 18 / 182 | 169 / 31 | 121 / 0 | 4 / 75 | 0 / 0 | 125 / 75 |
| N · Priemerný | 24 / 176 | 170 / 30 | 0 / 0 | 157 / 43 | 0 / 0 | 157 / 43 |
| N · Skúsený | 88 / 112 | 199 / 1 | 87 / 0 | 57 / 1 | 53 / 2 | 197 / 3 |
| N · Expert | 80 / 120 | 200 / 0 | 68 / 0 | 26 / 0 | 104 / 2 | 198 / 2 |

## T2 · Priestor na ďalšiu ulti

Po prvej ulti [samostatné počítadlo](timing.mjs) sčíta cenu neskorších bežných kariet podľa B3 zo stavu pred zahraním. Po dosiahnutí limitu musí nasledovať skutočné rozhodnutie s dostatkom energie, živou Hydrou a aspoň jedným oprávneným hrdinom. Kontrolná kópia stavu sa nikdy nevráti do boja.

Menovateľom oboch percent je počet bojov s prvou ulti. Pri nule uvádzame počet 0 a podiel — (`null`). „Na konci“ znamená dosiahnutie limitu až poslednou akciou. „Bez energie“ sú ostatné nabitia bez použiteľnej príležitosti v týchto vzorkách. Posledný stĺpec rozdeľuje prvé ďalšie možnosti podľa ťahu.

| Vzorka a stratégia | Prvá ulti | Ďalšie 6/6 | Ďalšia možnosť | Na konci | Bez energie | Možnosť 4. / 5. |
|---|---:|---:|---:|---:|---:|---:|
| R · Začiatočník | 0 | 0 (—) | 0 (—) | 0 | 0 | 0 / 0 |
| R · Útočník | 100 | 98 (98 %) | 93 (93 %) | 3 | 2 | 75 / 18 |
| R · Obranca | 100 | 100 (100 %) | 100 (100 %) | 0 | 0 | 55 / 45 |
| R · Priemerný | 100 | 98 (98 %) | 97 (97 %) | 0 | 1 | 63 / 34 |
| R · Skúsený | 100 | 96 (96 %) | 87 (87 %) | 7 | 2 | 85 / 2 |
| R · Expert | 100 | 90 (90 %) | 72 (72 %) | 16 | 2 | 64 / 8 |
| N · Začiatočník | 0 | 0 (—) | 0 (—) | 0 | 0 | 0 / 0 |
| N · Útočník | 200 | 197 (98,5 %) | 189 (94,5 %) | 7 | 1 | 155 / 34 |
| N · Obranca | 200 | 200 (100 %) | 200 (100 %) | 0 | 0 | 100 / 100 |
| N · Priemerný | 200 | 199 (99,5 %) | 198 (99 %) | 1 | 0 | 142 / 56 |
| N · Skúsený | 200 | 186 (93 %) | 174 (87 %) | 9 | 3 | 171 / 3 |
| N · Expert | 200 | 177 (88,5 %) | 145 (72,5 %) | 21 | 11 | 141 / 4 |

Z 1 500 bojov s prvou ulti chýbalo v 59 ďalšie nabitie. V 64 sa náboj naplnil až pri poslednej akcii a v 22 už nezostalo rozhodnutie s dosť vysokou energiou. Zvyšných 1 355 bojov poskytlo aspoň jednu ďalšiu možnosť.

### Príklady a hranice merania

- **Expert 47** použil `!2` za Ember v 2. ťahu. Po akcii 14 mal odhad 6/6 a 1 energiu. Pred rozhodnutím 17 v 5. ťahu mal 4 energie a v pôvodnom boji zahral `r`. Začiatočník na tom istom rozdaní nevyužil ani jednu z 15 tímových príležitostí.
- **Expert 13** naplnil ďalší náboj až kartou `a` pri dorazení Hydry. Zostali 2 energie, ale boj už skončil. **Expert 10 001** dosiahol limit po akcii 13. Pred poslednou akciou 14 mal 2 energie a všetkých hrdinov nažive. V pôvodnom boji zvíťazil kartou `u`.
- Vo vzorkách chýbali prehry, remízy, vyradení hrdinovia, nenabitie prvej ulti aj prvé nabitie bez príležitosti. Nevyskytla sa ani prvá možnosť bez hrateľnej bežnej karty. Niektoré z týchto situácií pokrývajú [kontrolné testy T1](timing.test.mjs) a [T2](recharge.test.mjs) mimo oboch súhrnov.
- Ide o šesť deterministických stratégií na Hydre s jednou zostavou. Výsledok sa nedá preniesť na správanie ľudí, ďalších bossov alebo celú kampaň. Varianty A až E, ďalšie stratégie, výučba a balans čakajú na [spoločnú diskusiu B8.5](../../BALANS_2.0.md#počet-ulti-v-boji) po výpočtoch kampane.

## Reprodukcia a kontrola pred prevzatím

Z koreňa vetvy v Bash na Node.js 24.24.0. Vytvor dva samostatné pracovné priečinky mimo repozitára. Každá dávka obsahuje najviac sedem rozdaní. Výstup JSON obsahuje `reference` a `independent`, v každom plány, súčty, rozdelenia, mediány a podiely bez zaokrúhľovania.

```bash
set -e
export B4_MODELS=docs/simulations/b4/v21
work=$(mktemp -d)
mkdir "$work/reference" "$work/independent"
node docs/simulations/b8-ulti-timing/compare-timing.mjs "$work/reference" "$work/independent" > "$work/timing.json"
```

Na obnovu zopakuj iba príkaz `node` s pôvodnými priečinkami. [D2](../b8-batches/ODOVZDANIE.md) overí uložené časti a doplní chýbajúce. Identifikátory sú `hydra-t3-reference` a `hydra-t3-independent`. Funkcia `readTiming` slúži na prísne čítanie bez dopočítania. Pri porušení identity alebo kontrolného súčtu sa obnova zastaví. Nepoužívaj priečinky z U2/U3.

Pre [kontrolu T3](compare-timing.test.mjs) a úplnú regresiu spusti nasledujúce príkazy.

```bash
set -e
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-ulti-timing/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage,8-ulti-timing}/*.test.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node docs/simulations/b8-card-usage-audit.mjs
node v2/campaign/test.mjs
```

Overené na odovzdávanej vetve pred integráciou. Miestne **25/25**, spoločné **582/582** vrátane miestnych, tri audity B8 a kampaň vrátane Q0.1 a Q0.2 prešli. Hlavný agent má nezávisle overiť rozsah a výsledky na svojej aktuálnej základni. Bez zmeny balansu, zlúčenia alebo nasadenia.
