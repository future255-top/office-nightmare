# B8.2b · Overenie využitia kariet a ulti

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
