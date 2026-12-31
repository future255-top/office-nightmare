# B8.2b · Odovzdanie využitia kariet a ulti na Hydre

**U1 až U3 sú pripravené na kontrolu hlavným agentom.** Na vetve [b8-card-usage](https://github.com/future255-top/office-nightmare/tree/b8-card-usage) patrí k odovzdaniu celý priečinok `docs/simulations/b8-card-usage/`. Výsledky sa týkajú šiestich simulovaných stratégií na úvodnom bossovi. B8.1 a B8.2 zostávajú otvorené.

## Dve opakované odlišnosti

V pôvodnej vzorke sme pri každej karte porovnali najvyšší a najnižší podiel ťahov so zahraním z ťahov s príležitosťou. Vybrali sme dve najväčšie rozpätia. Pre druhú vzorku sme zachovali karty aj dvojice stratégií. Rozdiely počítame pred zaokrúhlením. Pri zhodnej miere rozhoduje poradie [players](../b8/run.mjs), pri zhodnom rozpätí stabilné ID karty z [B2](../b2-cards.mjs). Karty bez dvoch merateľných podielov alebo bez rozdielu sa do výberu nezaradia.

| Rozdania | Karta | Častejšie zahranie | Zriedkavejšie zahranie | Rozdiel v percentuálnych bodoch |
|---|---|---|---|---:|
| 1–100 | Záložná kópia | Obranca · 69,2 % | Expert · 13,3 % | 55,8 |
| 1–100 | Požičaný čas | Skúsený · 71,7 % | Priemerný · 20,2 % | 51,5 |
| 10 001–10 200 | Záložná kópia | Obranca · 70,5 % | Expert · 16,2 % | 54,3 |
| 10 001–10 200 | Požičaný čas | Skúsený · 73,8 % | Priemerný · 24,4 % | 49,4 |

Na oboch vzorkách vyhrali všetky stratégie každý súboj. V novom meraní preto nevieme odlíšiť stratégie podľa úspešnosti. Rozdiely vo využití kariet sú opisné. Počet príležitostí závisí aj od dĺžky boja a predchádzajúcich volieb.

### Reprodukovateľné rozhodnutia

Všetky príklady ukazujú **1. rozhodnutie v 1. ťahu so 4 energiami**. V každej vzorke ide o najnižšie číslo rozdania, kde pri rovnakej ruke prvá stratégia zvolila sledovanú kartu hneď a druhá ju mohla zahrať, ale vynechala ju počas celého ťahu. Poradie ruky a kľúče zodpovedajú záznamu B7. Druhá položka akcie je vo všetkých ukážkach 0. Tieto karty nevyžadujú výber spojenca.

| Rozdanie | Ruka | Prvá stratégia a voľba | Druhá stratégia a voľba |
|---:|---|---|---|
| 14 | `p u a g w` | Obranca · `g` Záložná kópia | Expert · `p` Tepelná poistka |
| 10 001 | `p a h g w` | Obranca · `g` Záložná kópia | Expert · `p` Tepelná poistka |
| 20 | `d r v g h` | Skúsený · `r` Požičaný čas | Priemerný · `d` Úder štítom |
| 10 039 | `u r w d p` | Skúsený · `r` Požičaný čas | Priemerný · `u` Súčet hodnôt |

Príklady sú vybrané na vysvetlenie rozdielu. Frekvenciu opisujú tabuľky za všetky rozdania. Na druhej vzorke využil Požičaný čas obranca ešte zriedkavejšie než priemerný hráč. Pôvodná porovnávaná dvojica sa tým nemení.

## Pokrytie a kontrola D3

| Rozdania | Časti po 7 | Boje | Výhry / prehry / remízy | Karty | Ulti | Konce ťahov | Rozhodnutia |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1–100 | 15 | 600 | 600 / 0 / 0 | 9 858 | 500 | 2 943 | 13 301 |
| 10 001–10 200 | 29 | 1 200 | 1 200 / 0 / 0 | 19 900 | 1 000 | 5 955 | 26 855 |

V oboch prípadoch sa zhodujú rozsah, počty bojov aj výsledky každej stratégie s [D3](../b8-batches/summary.mjs). Bez nedokončených behov. D3 číta rovnaké overené súbory D2 a počíta výsledky samostatne. Šesť kontrol z U2 má vlastných 36 bojov a 889 rozhodnutí. Do tabuliek sa nepripočítavajú.

### Karty na rozdaniach 1–100

Každá bunka uvádza ťahy so zahraním / ťahy s možnosťou zahrať a podiel. Kartu počítame najviac raz za ťah aj pri viacerých cieľoch. Bez príležitosti by bol podiel `null`. V týchto vzorkách sa pre každú kartu počet ťahov v ruke rovnal počtu ťahov s príležitosťou a počet použití počtu ťahov so zahraním. Podrobné počty ostávajú vo výstupe oddelené.

| Kľúč a karta | Začiatočník | Útočník | Obranca | Priemerný | Skúsený | Expert |
|---|---:|---:|---:|---:|---:|---:|
| `a` Absolútna hodnota | 292/418 · 69,9 % | 263/304 · 86,5 % | 271/378 · 71,7 % | 269/324 · 83,0 % | 215/259 · 83,0 % | 223/245 · 91,0 % |
| `r` Požičaný čas | 293/423 · 69,3 % | 94/295 · 31,9 % | 78/380 · 20,5 % | 66/326 · 20,2 % | 185/258 · 71,7 % | 124/239 · 51,9 % |
| `u` Súčet hodnôt | 249/441 · 56,5 % | 283/302 · 93,7 % | 271/392 · 69,1 % | 308/331 · 93,1 % | 209/263 · 79,5 % | 207/247 · 83,8 % |
| `v` Validácia dát | 299/423 · 70,7 % | 103/295 · 34,9 % | 253/368 · 68,8 % | 169/322 · 52,5 % | 139/265 · 52,5 % | 121/244 · 49,6 % |
| `d` Úder štítom | 283/431 · 65,7 % | 219/296 · 74,0 % | 239/372 · 64,2 % | 217/320 · 67,8 % | 183/254 · 72,0 % | 154/243 · 63,4 % |
| `g` Záložná kópia | 251/426 · 58,9 % | 70/296 · 23,6 % | 258/373 · 69,2 % | 137/321 · 42,7 % | 66/255 · 25,9 % | 32/240 · 13,3 % |
| `w` Chybná formula | 292/420 · 69,5 % | 110/283 · 38,9 % | 258/372 · 69,4 % | 132/314 · 42,0 % | 96/261 · 36,8 % | 61/245 · 24,9 % |
| `h` Prehriatie | 246/415 · 59,3 % | 72/296 · 24,3 % | 62/373 · 16,6 % | 48/315 · 15,2 % | 100/259 · 38,6 % | 123/247 · 49,8 % |
| `p` Tepelná poistka | 289/433 · 66,7 % | 216/303 · 71,3 % | 171/377 · 45,4 % | 175/332 · 52,7 % | 164/261 · 62,8 % | 150/250 · 60,0 % |

### Karty na rozdaniach 10 001–10 200

| Kľúč a karta | Začiatočník | Útočník | Obranca | Priemerný | Skúsený | Expert |
|---|---:|---:|---:|---:|---:|---:|
| `a` Absolútna hodnota | 586/846 · 69,3 % | 520/620 · 83,9 % | 552/771 · 71,6 % | 563/665 · 84,7 % | 444/513 · 86,5 % | 443/485 · 91,3 % |
| `r` Požičaný čas | 541/845 · 64,0 % | 218/630 · 34,6 % | 158/764 · 20,7 % | 161/660 · 24,4 % | 380/515 · 73,8 % | 258/495 · 52,1 % |
| `u` Súčet hodnôt | 482/839 · 57,4 % | 585/622 · 94,1 % | 536/772 · 69,4 % | 607/665 · 91,3 % | 414/519 · 79,8 % | 404/493 · 81,9 % |
| `v` Validácia dát | 569/826 · 68,9 % | 234/615 · 38,0 % | 504/764 · 66,0 % | 313/659 · 47,5 % | 244/532 · 45,9 % | 218/497 · 43,9 % |
| `d` Úder štítom | 600/836 · 71,8 % | 473/629 · 75,2 % | 470/765 · 61,4 % | 461/665 · 69,3 % | 361/524 · 68,9 % | 334/491 · 68,0 % |
| `g` Záložná kópia | 470/839 · 56,0 % | 173/620 · 27,9 % | 535/759 · 70,5 % | 303/645 · 47,0 % | 130/522 · 24,9 % | 81/501 · 16,2 % |
| `w` Chybná formula | 569/834 · 68,2 % | 247/632 · 39,1 % | 516/773 · 66,8 % | 278/665 · 41,8 % | 187/510 · 36,7 % | 124/495 · 25,1 % |
| `h` Prehriatie | 487/824 · 59,1 % | 160/616 · 26,0 % | 119/764 · 15,6 % | 109/647 · 16,8 % | 204/520 · 39,2 % | 243/496 · 49,0 % |
| `p` Tepelná poistka | 581/826 · 70,3 % | 413/616 · 67,0 % | 341/768 · 44,4 % | 352/654 · 53,8 % | 343/510 · 67,3 % | 302/492 · 61,4 % |

### Ulti a Validácia dát

Poradie v trojiciach je **Aegis / Chronos / Ember**. Príležitosti sú počty ťahov pre každého vlastníka osobitne, v rámci stratégie boli rovnaké. Každý vlastník mal príležitosť aspoň raz v každom boji. Nabitie je spoločné a v boji sa dá použiť len jedna ulti.

| Stratégia | Ťahy s príležitosťou 1–100 | Ulti 1–100 | Ciele Validácie 1–100 | Ťahy s príležitosťou 10 001–10 200 | Ulti 10 001–10 200 | Ciele Validácie 10 001–10 200 |
|---|---:|---:|---:|---:|---:|---:|
| Začiatočník | 656 | 0 / 0 / 0 | 299 / 0 / 0 | 1287 | 0 / 0 / 0 | 569 / 0 / 0 |
| Útočník | 107 | 0 / 100 / 0 | 103 / 0 / 0 | 216 | 0 / 200 / 0 | 234 / 0 / 0 |
| Obranca | 114 | 69 / 31 / 0 | 241 / 12 / 0 | 244 | 121 / 79 / 0 | 478 / 26 / 0 |
| Priemerný | 108 | 0 / 100 / 0 | 165 / 4 / 0 | 213 | 0 / 200 / 0 | 310 / 3 / 0 |
| Skúsený | 101 | 37 / 38 / 25 | 139 / 0 / 0 | 202 | 87 / 58 / 55 | 244 / 0 / 0 |
| Expert | 101 | 31 / 19 / 50 | 121 / 0 / 0 | 202 | 68 / 26 / 106 | 218 / 0 / 0 |

Začiatočník uprednostňuje prvú hrateľnú kartu pred ulti. Ani v jednej vzorke ulti nepoužil. Ostatné stratégie ju použili v každom boji. Skúška nemenila počet povolených ulti, cenu ani nabíjanie.

### Posledné rozhodnutie

Pri 506 z 522 víťazstiev ukončených kartou v prvej vzorke a 1 028 z 1 055 v druhej bola pred dorazením hrateľná aj iná karta. Iný cieľ tej istej karty sa nepočíta. Možnosť zahrať alternatívu nehovorí, či by tiež ukončila boj. Pri 169 a 309 ukončeniach ťahu so zvyšnou energiou už nebola dostupná žiadna karta ani ulti.

## Ako zopakovať meranie

Východisko [a0f48baa763516c75ac9be8410fc1f252b20d8c7](https://github.com/future255-top/office-nightmare/commit/a0f48baa763516c75ac9be8410fc1f252b20d8c7) · [U1](https://github.com/future255-top/office-nightmare/commit/6536406d36202de143e5141f664ac1dbd749bc84) · [U2](https://github.com/future255-top/office-nightmare/commit/b844d221ffc4984bfe895ec1b396a519e95379a1) · [Záloha pred U3](https://github.com/future255-top/office-nightmare/tree/backup/b8-card-usage-before-u3-b844d221)

Použi SHA z odovzdávacej správy. Ide o commit, ktorý pridal tento súbor. Over cez GitHub koniec vetvy a v čistej kópii tejto revízie porovnaj oba výpisy SHA. Rozdiel od východiska musí zostať v pridelenom priečinku.

```bash
git rev-parse HEAD
git log -1 --diff-filter=A --format=%H -- docs/simulations/b8-card-usage/ODOVZDANIE.md
git diff --name-only a0f48baa763516c75ac9be8410fc1f252b20d8c7 HEAD
```

Bash, Node.js 24.24.0, z koreňa repozitára. Pravidlá `B7.1a/hydra/v21/1`, záchrana `elixir`, formát `B8/D2/1`. Začiatočník a útočník používajú `B8.1a/1`, obranca a priemerný hráč `B8.1b/1`, skúsený hráč a expert `B8.1c/1`.

```bash
export B4_MODELS=docs/simulations/b4/v21
ref_dir=$(mktemp -d)
new_dir=$(mktemp -d)
node docs/simulations/b8-card-usage/compare-samples.mjs "$ref_dir" "$new_dir"
```

Na obnovu zopakuj posledný príkaz so zachovanými priečinkami. [Porovnanie](compare-samples.mjs) používa dve samostatné merania `hydra-u2` a `hydra-u3`. V JSON sú vetvy `reference` a `independent`. Každá obsahuje plán, súhrn využitia, výsledok kontroly D3, ukážky rozhodnutí a počty dorazení kartou. Veľké výpisy aj pozície nechaj mimo zdrojov. [Obmedzenia obnovy D2](../b8-batches/ODOVZDANIE.md) platia aj tu.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-card-usage/*.test.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage}/*.test.mjs
node v2/campaign/test.mjs
```

Miestne testy **19/19**, spoločné **542/542** vrátane miestnych. Oba audity B8 a kampaň vrátane Q0.1 a Q0.2 prešli. Počty platia na odovzdanej vetve pred integráciou. [Podrobný záznam](PROGRESS_2.0.md).

## Čo overiť v B9

- **Záložná kópia.** Na rovnakých rozdaniach porovnať jej ponechanie a výmenu za Zastupovanie. Držať rovnakú zostavu, odmenu a stratégiu. Oddeliť plošné útoky od zásahov jedného cieľa a sledovať odvrátenú škodu, vyradenia a HP pred obnovou.
- **Požičaný čas.** Pri porovnaní s Časovou ozvenou odlíšiť ťahy, v ktorých získaná energia umožní ďalšie zahranie, od ťahov bez využitia bonusu. Započítať dlh energie a osobitne označiť boje, ktoré skončili ešte pred ďalším ťahom.
- **Ulti.** Pri meraní rozlíšiť okamih nabitia, dostatok energie, dostupné bežné karty a poradie volieb. Porovnať pri nezmenenom limite stratégiu začiatočníka s variantom, ktorý po nabití uprednostní ulti. Pravidlá a počet ulti posúdiť až po širších výpočtoch.

Ide o návrhy na ďalšie merania. Nie sú súčasťou U3. Nízke využitie samo osebe nepreukazuje slabú kartu. Vzorky majú rozdielne čísla rozdaní, no používajú rovnaký simulátor, zostavu a jediného bossa. Výsledky nepredpovedajú voľby ľudí ani priebeh celej kampane. Bez zásahu do hry, balansu, ostatných modulov, zlúčenia alebo nasadenia.
