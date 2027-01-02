# KS33 · Regresia výučby

Node.js 24.24.0, samostatné moduly. Syntax všetkých 36 súborov MJS v priečinku prešla. Spoločná sada 44/44, z toho 30 pôvodných a 14 nových. Nula preskočených, zrušených alebo neúspešných. Samostatná kontrola zdrojov prešla vrátane MP24 a BD18. V pracovnom prostredí bol priečinok KS lokálny a vstupy iných modulov sa načítali do pamäte z GitHubu podľa SHA. V plnom checkoute sa dá z koreňa zopakovať rovnaká kontrola takto.

```sh
set -eu
d=docs/content/kitchen-story
for file in "$d"/*.mjs; do node --check "$file"; done
node --test "$d"/*.test.mjs
node "$d/check-sources.mjs"
node --input-type=module -e "import {time} from './$d/learning-time.mjs'; console.log(time)"
```

Na porovnanie s oboma odovzdanými vetvami pridaj cesty k ich pracovným kópiám na SHA z [odovzdania](HANDOFF_3.md). Bez nich sa v samostatnej kontrole overí mapovanie štyroch identít so skúšobnými menami a odtlačok referenčného katalógu. S nimi sa porovnajú aj poradia kariet s profilom a použijú sa názvy schopností z BD18.

```sh
node "$d/check-sources.mjs" "$MP/docs/content/meta-progression/catalog.mjs" "$BD/docs/content/combat-dialogues/story.mjs"
```

| Skúška | Výsledok |
|---|---|
| Mapa a príručka | 110 rôznych hesiel, 20 kapitol, bez cyklov predpokladov. Vyhľadávanie a súvisiace odkazy len zo sprístupnených tém. |
| Trasy | 7 prvých záchran × 3 zmluvy × 15 vstupov = 315 kombinácií. Kontrola počtu a identity postáv, neprístupných schopností a obnovenia. Zmluvy z C2 bez zmeny matematiky. |
| Karty | 630 projekcií pre I a II pri skúšobnom vlastníctve. 40 kariet, 80 vetiev, 10 pasívok a 10 ulti. Všetky náklady, zdrojové popisy, dlh a podmienky ponuky. Odmietnutá záporná cena, chybná hodnota a neznáma karta. |
| Objavy | 85 zhôd s MP24 podľa ID, názvu a kariet. Každý skrátený postup zamietnutý. Pri všetkých desiatich tajných aj opačné poradie, iný ťah, náhľad, nepotvrdenie, neplatná refundácia a opakovaný zápis. Bez mien či celých postupností tajných trojíc v heslách a tipoch. |
| Bossovia | 15 prvých kontaktov, predčasné fázy zablokované, príbeh až po výhre a uzavretí kapitoly. Všetkých 75 rád má samostatný dôvod. Nepotvrdená situácia sa neinterpretuje ako chyba hráča. |
| Učenie | Prvá a opakovaná kampaň, vypnutie, C2, preskočenie, obnovenie aktívneho textu, cudzí run, starý paket, zmena okna, priorita scény a hlasu, jedna pripomienka pri 100 opakovaniach problému. |
| Tipy | Pôvodných 100 + 100, doplnok 50 + 50. 175 výberov v úvode a 150 pri úplnom odomknutí. Dve položky, obnova bez nového žrebovania, bez predčasných postáv a bez opakovania do vyčerpania celej dostupnej sady pri plnom odomknutí. |

Kontrolný odtlačok v check-sources.mjs zahŕňa projekciu B1 až B3, vetvy, pravidlá receptov a pôvodné tipy. Zmena zdroja má vyvolať redakčnú kontrolu pred aktualizáciou odtlačku. Nie je to dôkaz matematickej správnosti samotného enginu.

## Čas čítania

Odhad v sekundách pri rovnomernej rýchlosti. Počítajú sa slová zobrazených textov oddelené medzerami. Ide o samostatné scenáre, riadky sa nesčítavajú. Zoznam konkrétnych ID a výpočet sú v [learning-time.mjs](learning-time.mjs).

| Scenár | Texty | Slová | 120 slov/min | 180 slov/min | 240 slov/min |
|---|---:|---:|---:|---:|---:|
| Povinné čítanie navyše | 0 | 0 | 0 | 0 | 0 |
| Výber pre úvod a Hydru | 10 | 68 | 34 | 23 | 17 |
| Príklad naprieč kampaňou vrátane úvodu | 33 | 241 | 121 | 80 | 60 |
| Všetky krátke heslá | 110 | 760 | 380 | 253 | 190 |
| Všetky rozšírenia | 110 | 1 485 | 743 | 495 | 371 |
| Šesť textov pripomienok | 6 | 62 | 31 | 21 | 16 |

Výber 33 hesiel je model čítania, nie predpoveď, koľko výziev hráč uvidí. Desať úvodných textov sa pri krátkom boji nemusí zmestiť. Zvyšok zostáva dostupný podľa pozorovaní. Pri strednom tempe predstavuje 80 sekúnd asi 0,5 % z 262 minút modelu D5. D5 už zahŕňa 57,5 minúty mimo boja. Čas nezdvojuj automatickým pripočítaním. Príbeh KS20, vzájomné prekrývanie čítania s hraním, dobrovoľné listovanie v kartách, tipy počas načítania a čas na výber tu nemeriame. Skutočný vplyv na cieľ 4–6 hodín musí ukázať hráčsky test.
