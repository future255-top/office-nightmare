# B5 · Odovzdanie ekonomiky Medzičasu

**31. 12. 2026 · Vetva [b5-economy](https://github.com/future255-top/office-nightmare/tree/b5-economy) · 9/9 podblokov v simulátore.** Východisko so zadaním bolo [d365c747c221d41ff3040b954d80713728a5298f](https://github.com/future255-top/office-nightmare/commit/d365c747c221d41ff3040b954d80713728a5298f). Na prevzatie je určený iba priečinok `docs/simulations/b5/`. Hra, živý balans, koreňové dokumenty a nasadenie ostali bez zásahu.

[Zadanie](README.md) · [Merania po jednotlivých krokoch](PROGRESS_2.0.md) · [Otvorené otázky](BACKLOG.md) · [História](CHANGELOG.md)

## Čo prešlo kontrolou

| Časť | Rozsah v simulátore | Príklad |
|---|---|---|
| B5.1 · Odmeny | 3/3 podblokov | Za bežné prvé výhry 1, 2, 4, 5, 7 a 8 vznikne 6 okamžitých ponúk alebo 12 bodov pri úplnom šetrení. Na 120 trojiciach prešlo 900 z 1 080 výmen, zvyšných 180 by odstránilo posledný útok hrdinu. |
| B5.2 · Zdravie | 3/3 podblokov | 590 prípadov regenerácie a 2 520 prípadov zostáv v kuchynke. Na rozdaní 1028 zostáva Chronosovi zo 17 HP pri vstupe 9 alebo 15 podľa dostupnosti náhrady. |
| B5.3 · Po prehre | 3/3 podblokov | 567 porovnaní zmenenej alebo opätovne potvrdenej voľby pred Keeperom. Samostatne 391 porovnaní návratu cez menu a výber výziev s opakovaním v21. |

## Zapojenie do spoločnej simulácie

1. V [rewards.mjs](rewards.mjs) založ jednu kampaň cez `withHealth(createRewards(campaignNo, mode))`. Pre `choice` platí jedna okamžitá voľba. Pre `points` otvor obchod cez `openShop(state, unlock, policy)`, ak chceš nakupovať. Bez obchodu sa body šetria.
2. Prvý ťah dodaj do [beginAttempt](retry.mjs) spolu s ekonomikou a údajmi `{campaignNo, boss, seed, team}`. Trojica obsahuje stabilné ID v poradí bojových slotov. V21 začína v poradí `aegis`, `chronos`, `ember`. Boj vedie simulátor na kópii `result.board`. Pri výmene sa nemení pôvodný kľúč pozície, vybavená karta a úroveň sú v `result.deck`.
3. Použi `stepAttempt(state, {type, ticket}, report)`. Pre `win` dodaj `{life, rescued}` s konečnými HP v poradí slotov a prípadným ID novej posily. Výhra už interne volá `applyBattle`. Do ďalšej zastávky prevezmi `state.economy` bez ďalšieho pripisovania odmeny alebo obnovy. Pri `draw` sa súboj obnoví automaticky. Pri `loss` sa čaká na voľbu.
4. Odmeny pre ďalšiu trojicu zistíš cez `rewardOptions` alebo `kitchenOptions`. Na náhľad a spoločné potvrdenie použi `prepareTeam` s číslom práve porazeného bossa. Pri prechode z Hydry na Keepera nastav na porovnanie s v21 `roster: 'v21'` a ponechaj pôvodné číslo rozdania. Pre model všetkých hrdinov použi `roster: 'model'`.
5. Po prehre používaj posledný vrátený stav a jeho `ticket`. V [retry.mjs](retry.mjs) sú `retry` aj [zmeny zostavy a karty](revision.mjs) cez `reviseAttempt`. Pri zmene modelovej trojice dodá simulátor podľa potreby prvé avízo cez `announce`. Príklady obsahujú [testy zmien](revision.test.mjs).
6. Pre odchod po prehre slúžia akcie `menu`, `challenges`, `select` a `resume`. Pri výbere posuň do B6 iba `result.challenge` s číslom kampane a bossa. Plnenie výziev a jednorazové odmeny vedie B6 samostatne. Po obnove z JSON vráti `readPause(state)` aktuálne možnosti a identifikátor. Návrat obnoví voľbu po prehre. [Príklady návratu](navigation.test.mjs).

Ak akcia vráti `result: null`, skontroluj `reason`. Poškodená snímka s `state: null` vyžaduje posledný platný stav. Pri zamietnutí sa nesmie automaticky vytvoriť nová kampaň.

## Čo zostáva otvorené

- **Ceny sú pracovné.** II stojí 1 bod, III a výmena karty po 2. Odomknutie III sa porovnáva cez `open`, `dashboard` a `after-dashboard`. [Pravidlá šetrenia](eligibility.mjs) sú `origin`, `latest` a `veteran`. Pri neskorej posile môže byť rozdiel medzi 2 a 12 dostupnými bodmi. Konečný výber potrebuje meranie náročnosti.
- **Kuchynka po 3., 6. a 9. výhre.** Schválený základ je liečenie alebo vylepšenie karty. V simulátore ide o oddych celej odomknutej družiny alebo jednu oprávnenú II. Body sa v tejto zastávke zachovajú. Po prehre možno presunúť II na inú oprávnenú kartu. Zmena druhu voľby, ďalší obsah a míňanie úspor v kuchynke sú otvorené.
- **Hranice výsledkov.** V21 je referencia pre Hydru a Keepera. Pri ďalších bossoch sú prvé ťahy a výsledky dodané umelo. Chýba spoločné meranie s ďalšími modelmi, reálne plnenie výziev a overenie hráčskeho rozhrania. B5 neurčuje finálny balans.

## Kontrola pred prevzatím

Over koniec vetvy a porovnaj ho s odovzdaným SHA. Skontroluj všetky cesty od východiska. Na tejto vetve v Node.js v24.24.0 prešlo 98/98 testov B5, 91/91 testov B1 až B4 a 189/189 v spoločnom behu. Kampaň v21 prešla vrátane Q0.1 a Q0.2.

```sh
git diff --name-status d365c747c221d41ff3040b954d80713728a5298f HEAD
node --test docs/simulations/b5/*.test.mjs
node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b5/*.test.mjs
node v2/campaign/test.mjs
```

Príkaz na porovnanie spúšťaj na overenom konci `b5-economy`. Na spoločnom pracovnom stave zopakuj testy aj s novšími skúškami ostatných blokov. Ich výsledky nie sú zahrnuté v počte 189. Hlavný chat po kontrole rozhodne o prevzatí a aktualizuje spoločné záznamy.
