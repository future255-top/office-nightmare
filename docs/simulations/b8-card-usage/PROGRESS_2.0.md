# B8.2b · Overenie využitia kariet a ulti

## 31. 12. 2026 · U3 · Nezávislá vzorka a odovzdanie

Vstup [b844d221ffc4984bfe895ec1b396a519e95379a1](https://github.com/future255-top/office-nightmare/commit/b844d221ffc4984bfe895ec1b396a519e95379a1) a [záloha pred úpravou](https://github.com/future255-top/office-nightmare/tree/backup/b8-card-usage-before-u3-b844d221) mali zhodné SHA. S touto revíziou sa zhodovalo všetkých 250 súborov samostatnej pracovnej kópie pre testy. [Odovzdanie](ODOVZDANIE.md) obsahuje postup, verzie, úplné tabuľky využitia za obe vzorky, obmedzenia a návrhy pre B9.

### Postup a kontroly

- [U3](compare-samples.mjs) spracúva dve oddelené merania po siedmich rozdaniach. Z prvej vzorky sa pred spracovaním druhej vyberú dve karty s najväčším rozdielom využitia a zodpovedajúce dvojice stratégií. Poradie pri zhode určujú stabilné ID kariet a poradie stratégií B8. Záporný výsledok na druhej vzorke by nezmenil výber.
- [U2](batch-usage.mjs) spočíta možnosti a použitia. D3 samostatne zhrnie časti načítané cez D2. Odlišné pravidlá, záchrana, stratégie, verzie, počty bojov, výhry, prehry, remízy či nedokončené prípady zastavia výstup. V reálnych vzorkách boli iba výhry. [Testy](compare-samples.test.mjs) zahŕňajú aj syntetické odchýlky s rovnakým počtom bojov a zmeneným výsledkom.
- Prvá vzorka sa presne zhodovala s uloženým výstupom kontroly U2. Pri opakovanom načítaní oboch meraní bol celý výpis bajtovo zhodný. Nezávislý prepočet v Pythone z dočasných záznamov overil čísla rozdaní, výsledky a počty použití všetkých 13 kľúčov pri každej stratégii v oboch vzorkách.
- Štyri príklady prvého rozhodnutia sa zopakovali priamym volaním B8 a prehratím cez B7. Rovnaké ruky v pároch umožňujú ukázať rozdiel voľby. Samy osebe nevysvetľujú celý výsledok boja.

| Kontrola | Výsledok |
|---|---|
| 1–100 | 15 častí, 600 bojov, 13 301 rozhodnutí, zhoda s D3 |
| 10 001–10 200 | 29 častí, 1 200 bojov, 26 855 rozhodnutí, zhoda s D3 |
| U1 + U2 + U3 | 19/19, z toho 4 nové |
| Oba audity pôvodného B8 | 36 kontrolných a 600 samostatných bojov, 1 500 párov, 315 zhôd dĺžky a HP kratšieho boja 371 / 29 / 785 |
| Spoločná sada vrátane miestnych testov | 542/542 bez preskočených testov |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

### Interpretácia

Oproti expertovi využíval obranca Záložnú kópiu na oboch vzorkách častejšie. Rozdiel sa zmenil z 55,8 na 54,3 percentuálneho bodu. Pri Požičanom čase rozdiel medzi skúseným a priemerným hráčom klesol z 51,5 na 49,4 bodu. V novej vzorke ho obranca využíval menej často než priemerný hráč.

V 506 z 522 a v 1 028 z 1 055 bojov ukončených kartou bolo ešte možné zvoliť inú kartu. Sledovala sa iba dostupnosť bez simulácie alternatívnej voľby. Nižší podiel použití preto nemožno automaticky pripísať sile karty. Obmedzenia a otázky pre ďalšie merania sú v [odovzdaní](ODOVZDANIE.md).

## 31. 12. 2026 · U2 · Šesť stratégií na rovnakých rozdaniach

Vstup [6536406d36202de143e5141f664ac1dbd749bc84](https://github.com/future255-top/office-nightmare/commit/6536406d36202de143e5141f664ac1dbd749bc84) a [záloha pred úpravou](https://github.com/future255-top/office-nightmare/tree/backup/b8-card-usage-before-u2-6536406d) mali zhodné SHA. Všetkých 248 súborov samostatnej pracovnej kópie pre testy sa zhodovalo so vstupom. [Výpočet](batch-usage.mjs) používa B7.1a/hydra/v21/1 so záchranou `elixir`, pôvodné verzie stratégií B8.1a/1 až B8.1c/1 a overené časti D2.

### Rozdania 1–100

Každá stratégia vyhrala 100 súbojov, bez prehry a remízy. Vzorka obsahuje 600 bojov a 13 301 rozhodnutí. Z nich bolo 9 858 zahraní kariet, 500 ulti a 2 943 ukončení ťahu. Posledné tri stĺpce rozdeľujú ukončenia podľa energie a možnosti vykonať ďalšiu akciu.

| Stratégia | Ťahy | Rozhodnutia | Karty | Ulti | Konce | Bez energie | Energia bez možnosti | Energia s možnosťou |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Začiatočník | 766 | 3184 | 2494 | 0 | 690 | 602 | 88 | 0 |
| Útočník | 534 | 1977 | 1430 | 100 | 447 | 416 | 31 | 0 |
| Obranca | 677 | 2554 | 1861 | 100 | 593 | 579 | 14 | 0 |
| Priemerný | 581 | 2109 | 1521 | 100 | 488 | 467 | 21 | 0 |
| Skúsený | 467 | 1833 | 1357 | 100 | 376 | 361 | 15 | 0 |
| Expert | 440 | 1644 | 1195 | 100 | 349 | 349 | 0 | 0 |

V 169 prípadoch ostala energia, no chýbala hrateľná karta aj dostupná ulti. Po smrteľnej akcii sa ďalší koniec ťahu nepridáva.

### Karty

Bunka uvádza počet ťahov so zahraním / počet ťahov s príležitosťou a podiel v percentách. Pri všetkých kartách v tejto dávke sa počet ťahov s kartou v ruke rovnal počtu ťahov s príležitosťou. Aj počet použití sa rovnal počtu ťahov so zahraním. Výstup naďalej uchováva všetky štyri ukazovatele samostatne. Karta mohla počas ťahu stratiť dostupnosť.

| Karta | Začiatočník | Útočník | Obranca | Priemerný | Skúsený | Expert |
|---|---:|---:|---:|---:|---:|---:|
| Absolútna hodnota | 292/418 · 69,9 % | 263/304 · 86,5 % | 271/378 · 71,7 % | 269/324 · 83,0 % | 215/259 · 83,0 % | 223/245 · 91,0 % |
| Požičaný čas | 293/423 · 69,3 % | 94/295 · 31,9 % | 78/380 · 20,5 % | 66/326 · 20,2 % | 185/258 · 71,7 % | 124/239 · 51,9 % |
| Súčet hodnôt | 249/441 · 56,5 % | 283/302 · 93,7 % | 271/392 · 69,1 % | 308/331 · 93,1 % | 209/263 · 79,5 % | 207/247 · 83,8 % |
| Validácia dát | 299/423 · 70,7 % | 103/295 · 34,9 % | 253/368 · 68,8 % | 169/322 · 52,5 % | 139/265 · 52,5 % | 121/244 · 49,6 % |
| Úder štítom | 283/431 · 65,7 % | 219/296 · 74,0 % | 239/372 · 64,2 % | 217/320 · 67,8 % | 183/254 · 72,0 % | 154/243 · 63,4 % |
| Záložná kópia | 251/426 · 58,9 % | 70/296 · 23,6 % | 258/373 · 69,2 % | 137/321 · 42,7 % | 66/255 · 25,9 % | 32/240 · 13,3 % |
| Chybná formula | 292/420 · 69,5 % | 110/283 · 38,9 % | 258/372 · 69,4 % | 132/314 · 42,0 % | 96/261 · 36,8 % | 61/245 · 24,9 % |
| Prehriatie | 246/415 · 59,3 % | 72/296 · 24,3 % | 62/373 · 16,6 % | 48/315 · 15,2 % | 100/259 · 38,6 % | 123/247 · 49,8 % |
| Tepelná poistka | 289/433 · 66,7 % | 216/303 · 71,3 % | 171/377 · 45,4 % | 175/332 · 52,7 % | 164/261 · 62,8 % | 150/250 · 60,0 % |

### Ulti a príjemcovia Validácie dát

Každý vlastník ulti mal aspoň jednu príležitosť vo všetkých 100 bojoch každej stratégie. V rámci jednej stratégie sa počet ťahov s príležitosťou zhodoval pre všetkých troch hrdinov. Druhý stĺpec platí pre každého osobitne. Ďalšie tri stĺpce uvádzajú použitia ulti a ich podiel z ťahov s príležitosťou. Pri zdieľanom nabití možno použiť jednu ulti za celý boj. Posledný stĺpec uvádza počty zahraní Validácie dát na Aegis / Chronosa / Ember.

| Stratégia | Ťahy s príležitosťou | Aegis | Chronos | Ember | Ciele Validácie dát |
|---|---:|---:|---:|---:|---:|
| Začiatočník | 656 | 0 · 0,0 % | 0 · 0,0 % | 0 · 0,0 % | 299 / 0 / 0 |
| Útočník | 107 | 0 · 0,0 % | 100 · 93,5 % | 0 · 0,0 % | 103 / 0 / 0 |
| Obranca | 114 | 69 · 60,5 % | 31 · 27,2 % | 0 · 0,0 % | 241 / 12 / 0 |
| Priemerný | 108 | 0 · 0,0 % | 100 · 92,6 % | 0 · 0,0 % | 165 / 4 / 0 |
| Skúsený | 101 | 37 · 36,6 % | 38 · 37,6 % | 25 · 24,8 % | 139 / 0 / 0 |
| Expert | 101 | 31 · 30,7 % | 19 · 18,8 % | 50 · 49,5 % | 121 / 0 / 0 |

Začiatočník mohol zvoliť ulti v 1 614 rozhodnutiach rozložených do 656 ťahov. Pri každom z nich bola dostupná bežná karta. Všetkých 1 614 volieb sa zhodovalo s prvou ponúknutou kartou podľa [poradia B8](../b8/strategies.mjs). Tri súčasne dostupné ulti neznamenajú tri samostatné rozhodnutia.

### Oddelené kontroly a overenie

- `controlUsage()` samostatne prehrá rozdania 1, 7, 47, 104, 1027 a 1028. V 36 bojoch bolo 662 zahraní kariet, 30 ulti a 197 ukončení, spolu 889 rozhodnutí. Rozdania 1, 7 a 47 sa v hlavnej stovke počítajú len po jednom.
- `readUsage(config, order)` vyžaduje uložené časti. `resumeUsage(config, {reverse})` smie cez [openMeasurement](../b8-batches/checkpoints.mjs) dopočítať chýbajúce. [checkCoverage](../b8-batches/batches.mjs) kontroluje celé pokrytie. Poškodená časť zastaví oba režimy. Každý prechod buduje súčty od nuly, drží len jednu časť a počítadlá.
- `usageRate` delí súčet ťahov so zahraním súčtom ťahov s príležitosťou. Pri ulti sa vďaka limitu jednej ulti počet ťahov s použitím rovná počtu použití. Bez príležitosti je výsledok `null`, pri nevyužitej príležitosti je 0. Podiel sa zaokrúhľuje iba pri zobrazení.
- Nezávislé sčítanie kľúčov priamo z `record.moves` kontroluje pri každej stratégii deväť kariet, tri ulti podľa pozícií a `end`. Počty súhlasili pre obe vzorky. Druhá kontrola v Pythone prečítala 15 uložených častí hlavnej dávky a potvrdila všetkých 78 súčtov. Opakovaný výpis po obnove bol bajtovo zhodný.
- [Testy](batch-usage.test.mjs) porovnali celý výsledok pre časti po 7 a 37 v oboch smeroch, po prerušení, po obnove aj pri opakovanom načítaní. Posledné časti boli 99–100 a 75–100. Skúšky odmietli medzeru, duplicitu, prekrytie, nesprávny rozsah, inú identitu a poškodený obsah. Samostatná syntetická prehra preverila aj nulový menovateľ. V hlavnej dávke sa remíza nevyskytla.

### Reprodukcia

Z koreňa repozitára v Bash s Node.js 24.24.0. Príkaz vypíše JSON so samostatnými poľami `checks` a `batch`. Nové meranie používa vlastný dočasný priečinok mimo zdrojov. Pri obnove zopakuj posledný príkaz s pôvodným priečinkom.

```bash
export B4_MODELS=docs/simulations/b4/v21
dir=$(mktemp -d)
node docs/simulations/b8-card-usage/batch-usage.mjs "$dir"
```

| Kontrola podľa [zadania](README.md) | Výsledok |
|---|---|
| U1 a U2 | 15/15, z toho 4 nové |
| Oba audity B8 | 36 kontrolných a 600 samostatných bojov, 1 500 párov, 315 zhôd dĺžky a HP kratšieho boja 371 / 29 / 785 |
| Spoločná sada vrátane miestnych testov | 538/538 bez preskočených testov |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

Výsledky opisujú šesť modelových stratégií na Hydre. Samostatné meranie na rozdaniach 10 001–10 200, kontrola proti D3 a odovzdanie nasledujú v [U3](BACKLOG.md).

## 31. 12. 2026 · U1 · Rozhodnutia v jednom boji

Pri štarte vetvy `b8-card-usage` obsahoval pridelený priečinok iba [zadanie](README.md). Vstup [a0f48baa763516c75ac9be8410fc1f252b20d8c7](https://github.com/future255-top/office-nightmare/commit/a0f48baa763516c75ac9be8410fc1f252b20d8c7) a [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-card-usage-before-u1-a0f48baa) mali pred úpravou rovnaké SHA. Všetkých 242 súborov samostatnej pracovnej kópie pre testy sa zhodovalo s touto revíziou.

### Ako čítať počty

[analyzeUsage(record)](usage.mjs) prijíma úplný záznam Hydry. [replayHydra](../b7-hydra.mjs) overí priebeh. Neplatný záznam alebo pokračujúci boj analýza odmietne. Pred každou akciou vrátane `end` sa stav sprístupní cez [observe](../b8/run.mjs) a ponuka cez [legalMoves](../b8/strategies.mjs). Funkcia nevyberá akcie a nečíta skúšobné plány. Voliteľné `{details: true}` pridá pole `trace` s číslom rozhodnutia od 1, ťahom, energiou, nabitím, rukou, možnosťami a skutočnou voľbou.

- `handTurns` počíta ťahy s kartou v ruke. `opportunityTurns` počíta ťahy s aspoň jednou platnou možnosťou zahrať ju. `playedTurns` počíta ťahy so zahraním. Každý ukazovateľ počíta konkrétne [ID karty B2](../b2-cards.mjs) raz za ťah aj pri viacerých cieľoch či obnovenej dostupnosti. `uses` počíta každé zahranie.
- Pri Validácii dát sa `validationTargets` zvyšuje iba pre vybraného hrdinu. Cieľ určuje druhá položka akcie. Pri ulti určuje vlastníka pozícia v kľúči `!0`, `!1` alebo `!2` podľa tímu v danom okamihu.
- Podľa [B3](../b3-abilities.mjs) sa družine spoločne nabíja šesť bodov podľa zaplatenej energie. Na ulti treba plné nabitie, živého vlastníka a aspoň dva body energie. Prvé použitie minie dve energie, vynuluje nabitie a uzavrie možnosť ďalšej ulti pre celý tím v danom boji. Každý vlastník má samostatné `opportunityFights` (0 alebo 1), `opportunityTurns` a `uses`. Príležitosť viacerých hrdinov v tom istom boji je bežná.
- `ends.total` zahŕňa len skutočné ukončenia ťahu. Delí sa na `noEnergy`, `withEnergyAndMove` a `withEnergyNoMove`. Pri zvyšnej energii sa zohľadňujú aj ulti. Dorazenie Hydry kartou nepridá ďalšie rozhodnutie.

### Expert na rozdaní 47

Pravidlá `B7.1a/hydra/v21/1`, expert `B8.1c/1`, záchrana `elixir`. Výhra v 6. ťahu. Aegis, Chronos a Ember mali pred obnovou 33, 21 a 17 HP. Zo 22 rozhodnutí bolo 16 zahraní kariet, jedna ulti Ember a päť ukončení s nulovou energiou.

| Karta | Ťahy v ruke | Ťahy s príležitosťou | Ťahy so zahraním | Použitia |
|---|---:|---:|---:|---:|
| Absolútna hodnota | 3 | 3 | 3 | 3 |
| Požičaný čas | 3 | 3 | 1 | 1 |
| Súčet hodnôt | 4 | 4 | 3 | 3 |
| Validácia dát | 3 | 3 | 2 | 2 |
| Úder štítom | 3 | 3 | 0 | 0 |
| Záložná kópia | 3 | 3 | 1 | 1 |
| Chybná formula | 4 | 4 | 2 | 2 |
| Prehriatie | 3 | 3 | 2 | 2 |
| Tepelná poistka | 4 | 4 | 2 | 2 |

V 2. ťahu mala Validácia dát tri ciele a jednu príležitosť. Obe zahrania v 2. a 4. ťahu mierili na Aegis. Pred 7. rozhodnutím ostali na ruke `h d u`, dve energie a šesť bodov nabitia. Každý z trojice mal príležitosť v jednom boji a jednom ťahu. Expert vybral `!2` pre Ember. V 5. ťahu zvýšil Požičaný čas energiu zo 4 na 5. Posledná karta Súčet hodnôt ukončila boj okamžite.

V osobitnej skúške na rozdaní 2 zostala po poradí `g r w a` jedna energia a nehrateľné Prehriatie. Pri poradí `g w r h` bolo Prehriatie dostupné, potom nehrateľné a po Požičanom čase znovu dostupné. Započítala sa jediná príležitosť za prvý ťah.

### Reprodukcia a regresie

Z koreňa repozitára v Bash s Node.js 24.24.0 spusti overený príklad.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --input-type=module - <<'JS'
import {players, runFight} from './docs/simulations/b8/run.mjs'
import {analyzeUsage} from './docs/simulations/b8-card-usage/usage.mjs'
const expert = players.find(p => p.id === 'expert')
const {record} = runFight(47, expert)
const u = analyzeUsage(record, {details: true})
console.log(u.decisions, u.cardUses, u.ultimateUses, u.ends, u.life)
console.log(u.cards['aegis-validacia'], u.validationTargets)
console.log(u.trace[6])
JS
```

[Predpísané príkazy](README.md) boli spustené s rovnakým nastavením `B4_MODELS`.

| Kontrola | Výsledok |
|---|---|
| [U1](usage.test.mjs) | 11/11 |
| Pôvodný audit B8 | 36 kontrolných bojov a 889 akcií, samostatne 600 bojov a 13 301 akcií |
| Audit dávok | Rovnaké súčty, 15 častí, z toho 4 obnovené a 11 dopočítaných |
| Spoločná sada vrátane U1 | 534/534 bez preskočených testov |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

Audity preverujú pôvodný simulátor. Porovnanie využitia kariet na celých dávkach a kontrola metadát cez D2 nasledujú v [U2](BACKLOG.md). Jeden boj nestačí na hodnotenie sily kariet alebo správania ľudí.
