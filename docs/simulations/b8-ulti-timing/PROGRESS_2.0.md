# B8.2c · Technický záznam

## 31. 12. 2026 · T1 · Prvá skutočná príležitosť

Vetva `b8-ulti-timing` · [východiskové SHA 5e38a738921820a684f6ee64a78ce2dc7a4945be](https://github.com/future255-top/office-nightmare/commit/5e38a738921820a684f6ee64a78ce2dc7a4945be) · [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-ulti-timing-before-t1-5e38a738)

### Meranie jedného boja

[analyzeTiming(record)](timing.mjs) prijíma úplný záznam [B7](../b7-hydra.mjs) s poľami `rules`, `seed`, `rescue`, `moves`. [U1](../b8-card-usage/usage.mjs) s detailmi overí aj ukončenie boja a poskytne viditeľné možnosti. Zo samostatného prehratia B7 čítame stav pred každou voľbou a po nej. Zoznam oprávnených hrdinov podľa [canUseUltimate](../b3-abilities.mjs) sa musí pri každom rozhodnutí zhodovať s U1. Funkcia nevyberá ťahy a nemení záznam.

- `charged` je stav **po** prvej akcii s plným nábojom podľa `limits.charge`. `firstOpportunity` a `used` zachytávajú stav **pred** rozhodnutím. Každý okamih nesie poradové číslo od 1 vrátane `end`, ťah, energiu, náboj, oprávnených hrdinov a zvolenú akciu. `cardAvailable` označuje aspoň jednu hrateľnú bežnú kartu. `owner` je vlastník skutočne použitej ulti podľa stavu B3 po akcii.
- `opportunities` počíta rozhodnutia aspoň s jednou ulti, `opportunityTurns` rôzne ťahy s možnosťou. Tri dostupné ulti znamenajú jednu tímovú príležitosť. Po poslednej akcii sa nevytvára ďalšie rozhodnutie.
- `wait.decisions` počíta iba rozhodnutia medzi nabitím a prvou možnosťou. Akcia 6 a možnosť pred rozhodnutím 7 dávajú nulu. `delay.decisions` je index použitia mínus index prvej možnosti. Obe hodnoty `turns` sú rozdiely príslušných ťahov. `remainingTurns` je posledný ťah mínus ťah použitia. Chýbajúci okamih a závislé intervaly sú `null`.
- Kategórie sú `uncharged` (bez nabitia), `noOpportunity` (nabitie bez príležitosti), `unused` (príležitosť bez použitia), `immediate` (pri prvej možnosti) a `delayed` (neskôr).

### Overenie na rozdaní 47

Všetky tri stratégie v tabuľke vyhrali. Čísla akcií patria iba do príslušného záznamu.

| Stratégia | Nabitie po akcii | Prvá možnosť pred akciou | Použitie | Príležitosti / ťahy s možnosťou | Odklad v rozhodnutiach / ťahoch | Zostávajúce ťahy | Akcie / ťahy spolu |
|---|---:|---:|---|---:|---:|---:|---:|
| Expert | 6 | 7 | 7 · Ember | 1 / 1 | 0 / 0 | 4 | 22 / 6 |
| Začiatočník | 6 | 7 | žiadne | 15 / 7 | — | — | 30 / 8 |
| Skúsený | 4 | 6 | 8 · Chronos | 3 / 1 | 2 / 0 | 2 | 19 / 4 |

Skúsený mal po akcii 4 nulovú energiu. Rozhodnutie 5 bolo `end`. Od prvej možnosti potom zahral `v` a `r`, až následne `!1` v tom istom ťahu. Samotné nabitie a dobrovoľný odklad sú preto oddelené.

```bash
node --input-type=module <<'JS'
import {players, runFight} from './docs/simulations/b8/run.mjs'
import {analyzeTiming} from './docs/simulations/b8-ulti-timing/timing.mjs'
for (const p of players) console.log(p.id, analyzeTiming(runFight(47, p).record))
JS
```

### Kontroly

Z koreňa vetvy v Bash, Node.js 24.24.0, s `B4_MODELS=docs/simulations/b4/v21` podľa [príkazov v zadaní](README.md).

- [Miestne testy](timing.test.mjs) **11/11**, spoločné regresie **568/568** vrátane miestnych. Prešli tri audity B8 (stratégie, dávky, využitie kariet) aj `node v2/campaign/test.mjs` vrátane Q0.1 a Q0.2.
- Priame prehratie cez [v21](../../../v2/live/combat.mjs) porovnalo rozhodujúce okamihy, ponuky tímu, vlastníka, výsledok a dĺžku boja v 36 kontrolných bojoch (889 rozhodnutí) a 5 pripravených prehrách (72 rozhodnutí). V jednom prípade sa tím nabil až s 1 energiou pred smrteľným `end`. V ďalšom mal už iba Chronos dosť energie na ulti a prázdnu ruku.
- Doplnková skúška experta 47 potvrdila zhodné meranie na všetkých siedmich cestách záchrany a odmietnutie všetkých 22 kratších úsekov od začiatku záznamu. Úplný záznam má 22 akcií.

T1 sa týka jediného boja na Hydre. Regresné audity pôvodných dávok nenahrádzajú budúce porovnanie načasovania v T3. Najbližší krok je [T2](BACKLOG.md).

### Postup pri pokračovaní

Overiť koniec vetvy, miestne záznamy a potrebné časti dokumentácie z jedného SHA. Použiť overené nezmenené podklady, vytvoriť a skontrolovať zálohu. Jeden malý podblok na beh, cielené skúšky počas práce, úplné regresie pred odovzdaním. Približne každú minútu stručne oznámiť priebeh a prekážky. Pri otázke „Stav?“ odpovedať a pokračovať. Šetriť výpisy bez znižovania kvality. V jednom commite uložiť kód, testy a štyri miestne záznamy. Overiť rozsah a pôvodné SHA, zapísať s `expected_sha` a `force=false`, skontrolovať obsah na GitHube. Pri pohybe vetvy znova overiť stav a testy.
