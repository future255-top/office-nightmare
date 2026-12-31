# B8.2c · Technický záznam

## 31. 12. 2026 · T3 · Obe vzorky a odovzdanie

Vetva `b8-ulti-timing` · [východiskové SHA fa82537dc2f5f5d307737ba24d1b44ae4a78523f](https://github.com/future255-top/office-nightmare/commit/fa82537dc2f5f5d307737ba24d1b44ae4a78523f) · [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-ulti-timing-before-t3-fa82537d) · [výsledky a príkazy](ODOVZDANIE.md)

[compareTiming](compare-timing.mjs) používa dve oddelené merania. [U2](../b8-card-usage/batch-usage.mjs) cez D2 obnoví časti, dopočíta chýbajúce boje a vytvorí kontrolné súčty využitia. `readTiming` načíta po jednej overenej časti, skontroluje pokrytie D1 a odovzdá pôvodné záznamy funkcii [analyzeTiming](timing.mjs). Žiadna stratégia počas analýzy nevyberá ťah znova. `checkUsage` porovná herné súčty aj výsledky po stratégiách. Pred vrátením oboch vzoriek sa preveria aj publikované súčty B8.2b.

Mediány vychádzajú z početností jednotlivých hodnôt naprieč dávkami. Pri párnom počte použijeme priemer dvoch stredných hodnôt, pri prázdnom súbore `null`. V T2 je menovateľom počet skutočných použití prvej ulti. Žiadny ukazovateľ druhej ulti nemení pôvodný stav alebo výsledok.

### Overenie T3

- R (1–100) má 15 dávok, 600 bojov, 13 301 rozhodnutí a 500 použití. N (10 001–10 200) má 29 dávok, 1 200 bojov, 26 855 rozhodnutí a 1 000 použití. Zhodné s [U2 a U3](../b8-card-usage/ODOVZDANIE.md). Kontrolné behy sú oddelené.
- Prerušenie po dvoch dávkach R od začiatku a troch dávkach N od konca. V oboch vzorkách prísne čítanie odmietlo chýbajúci súbor, vynechaný aj duplicitný rozsah. Obnova zachovala obsah pôvodných častí. Opačné poradie prinieslo zhodné súhrny a opakované spustenie vrátilo bajtovo rovnaký JSON.
- Doplnková nezávislá kontrola prehrala všetkých 40 156 akcií pomocou [v21](../../../v2/live/combat.mjs). Ceny získala z `ctx.a.cost`, dostupnosť cez `usable`. Pri odhade kontrolovala iba kópiu s plným nábojom a vynulovaným `fired`. Do `action` vstupovali iba pôvodné stavy a akcie. Zhodli sa kategórie, mediány, rozdelenia hrdinov a ťahov aj ukazovatele T2. V 22 prípadoch s nabitím pred koncom a bez ďalšej možnosti zostala pri každom neskoršom rozhodnutí energia pod cenou ulti.
- Node.js 24.24.0, Bash, `B4_MODELS=docs/simulations/b4/v21`. [Testy T3](compare-timing.test.mjs) **5/5**, miestne **25/25**, spoločné **582/582** vrátane miestnych. Prešli tri audity B8 a testy kampane vrátane Q0.1 a Q0.2. Pracovné dávky sú mimo repozitára.

Najbližší krok je nezávislé prevzatie hlavným agentom. B8.1 a B8.2 ostávajú otvorené. O zmene pravidiel sa nerozhodovalo.

## 31. 12. 2026 · T2 · Odhad ďalšieho nabitia

Vetva `b8-ulti-timing` · [východiskové SHA d5ed8ecd2c35a32025b46552ed15ae0898a264b8](https://github.com/future255-top/office-nightmare/commit/d5ed8ecd2c35a32025b46552ed15ae0898a264b8) · [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-ulti-timing-before-t2-d5ed8ecd)

[analyzeTiming(record)](timing.mjs) zachováva polia T1. Nové pole `second` je `null`, ak tím nepoužil prvú ulti. Po jej použití začína na nule samostatné počítadlo `second.charge`. Rastie iba o cenu ďalších bežných kariet podľa `cardCost` zo stavu pred akciou, najviac do `limits.charge` z [B3](../b3-abilities.mjs). Cena prvej ulti, `end`, prírastok či pokles zostatku energie, vrátená energia a dlh sa samostatne nepripočítajú.

- `second.charged` zaznamenáva prvé dosiahnutie limitu **po** karte, aj keď dorazí Hydru.
- `second.firstOpportunity` vyžaduje **ďalšie skutočné rozhodnutie**, aspoň `limits.cost` energie a hrdinu oprávneného použiť ulti proti živej Hydre. Pre `canUseUltimate` dočasná kópia obsahuje iba dve zmeny, plný náboj a `usedBy: null`. Kópia nevstupuje do boja. Zvolená akcia aj dostupnosť bežnej karty patria pôvodnému záznamu.
- Chýbajúci okamih je `null`. V T3 do menovateľa oboch podielov patria všetky boje s `second !== null`, aj keď po prvej ulti nezostala žiadna akcia. Bez takých bojov budú oba podiely `null`.

### Kontrolné príklady T2

| Stratégia a rozdanie | Dosiahnutie 6/6 po akcii | Prvá ďalšia možnosť pred rozhodnutím |
|---|---|---|
| Expert 47 | 14 · `u` · 4. ťah · 1 energia | 17 · `r` · 5. ťah · 4 energie |
| Útočník 7 | 14 · `r` · 4. ťah · 4 energie | 15 · `w` · 4. ťah · 4 energie |
| Expert 13 | 15 · `a` · 4. ťah · 2 energie | Žiadna, karta dorazila Hydru |
| Skúsený 10 | Len 4/6 | Žiadna |
| Začiatočník 47 | Bez prvej ulti | Neuplatňuje sa |

Na rozdaní 7 zaplatil útočník za Požičaný čas 1 bod a získal 2 energie. Zostatok stúpol z 3 na 4, náboj z 5 na 6. Pri samostatnej skúške po kartách `u p r` zostal náboj 4/6 až do konca aj po zaplatení dlhu. Odhad nepredpovedá rozhodnutie hráča ani výsledok pri zmene pravidiel.

### Overenie T2

- [9 testov T2](recharge.test.mjs), spolu **20/20 miestnych**. V21 nezávisle overila odhad cez vlastné ceny kariet a dostupnosť v 36 kontrolných a 5 doplnkových bojoch. Všetky akcie v prehratí pochádzali z pôvodného záznamu.
- Pri porovnaní s pôvodným commitom T1 zostali všetky pôvodné polia totožné v 36 bojoch (889 rozhodnutí). Vstupy boli počas skúšky zmrazené.
- Podľa [príkazov zo zadania](README.md) na Node.js 24.24.0 prešlo **577/577** spoločných testov vrátane miestnych, tri audity B8 a kampaň vrátane Q0.1 a Q0.2. Príkaz T1 nižšie vypíše aj pole `second`. Porovnanie načasovania oboch vzoriek a odovzdanie sú [úlohy T3](BACKLOG.md).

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
