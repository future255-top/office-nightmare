# B8 · Odovzdanie porovnania stratégií na Hydre

**Na kontrolu hlavnému agentovi.** B8.1a až B8.2a sú hotové pre Hydru na vetve [b8-strategies](https://github.com/future255-top/office-nightmare/tree/b8-strategies). Celé B8.1 a B8.2 zostávajú otvorené. Hra, balans, B1 až B7 a spoločné dokumenty ostali bez zásahu. Bez zlúčenia a nasadenia.

## Čo sa ukázalo

| Stratégia | Výhry zo 100 | Priemer ťahov | Medián | Priemer HP tímu | Prežili všetci |
|---|---:|---:|---:|---:|---:|
| Začiatočník | 100 | 7,66 | 8 | 61,29 | 100 |
| Útočník | 100 | 5,34 | 5 | 63,24 | 100 |
| Obranca | 100 | 6,77 | 6 | 89,07 | 100 |
| Priemerný | 100 | 5,81 | 5 | 72,70 | 100 |
| Skúsený | 100 | 4,67 | 5 | 85,60 | 100 |
| Expert | 100 | 4,40 | 4 | 84,32 | 100 |

Všetky družiny začínali so 108 HP. Merali sme súčet HP pred obnovou. V každej stratégii prežili Aegis, Chronos aj Ember po 100 zo 100 bojov. V dávke nebola prehra, remíza ani nedokončený boj.

- Expert skončil v priemere najskôr. Obrancovi zostalo najviac zdravia. Na rovnakom rozdaní bol expert oproti obrancovi 93-krát rýchlejší, sedemkrát rovnako rýchly. V 51 z tých 93 kratších bojov mal menej HP.
- Oproti skúsenému hráčovi bol expert 30-krát rýchlejší, 68-krát rovnako rýchly a dvakrát pomalší. Zo svojich 30 kratších bojov skončil 13-krát s menším počtom HP, raz s rovnakým a 16-krát s väčším.
- V 15 dvojiciach po 100 rozdaní bolo 315 zhôd dĺžky. Z 1 185 porovnaní s rozdielnou dĺžkou mala rýchlejšia družina 371-krát menej HP (31,3 %), 29-krát rovnako a 785-krát viac. Tých istých 600 bojov sa používa vo viacerých dvojiciach.

[Podrobná tabuľka 15 dvojíc, rozdelenie ťahov a príklady](PROGRESS_2.0.md) · [Otvorené otázky](BACKLOG.md)

## Reprodukcia a kontrola

Východisko vetvy je [a65e3b56d7ea44b828d424f3fe2a6764419ac0b7](https://github.com/future255-top/office-nightmare/commit/a65e3b56d7ea44b828d424f3fe2a6764419ac0b7). Postup stratégie zachytávajú [B8.1a](https://github.com/future255-top/office-nightmare/commit/2b980f05d2db0c1ff1013f9b66ee42507f3540dd), [B8.1b](https://github.com/future255-top/office-nightmare/commit/a038abc21ba75cdf0f591935fe3ba76185b81bea) a [B8.1c](https://github.com/future255-top/office-nightmare/commit/0330f6c5fc6233734fc08efb80bc34fa1366616c). Vstup do B8.2a a [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-before-b8-2a-0330f6c5) majú SHA `0330f6c5fc6233734fc08efb80bc34fa1366616c`.

Na kontrolu celého priečinka použi SHA **commitu pridávajúceho tento súbor** z odovzdávacej správy. Pred prevzatím porovnaj SHA so stavom na GitHube. V čistej kópii tejto revízie spusti z koreňa v Bash s Node.js 24.24.0 nasledujúce príkazy.

```bash
git rev-parse HEAD
git log -1 --diff-filter=A --format=%H -- docs/simulations/b8/ODOVZDANIE.md
git diff --name-only a65e3b56d7ea44b828d424f3fe2a6764419ac0b7 HEAD
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8/compare.mjs
node --test docs/simulations/b8/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs
node v2/campaign/test.mjs
```

Obe SHA majú súhlasiť. Rozdiel od východiska patrí iba do `docs/simulations/b8/`. Na tejto vetve prešlo **31/31** testov B8 a **459/459** spoločných vrátane B8. Kontrola kampane prešla pre 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2. Počty platia pred integráciou s inými vetvami.

[Spustenie](run.mjs) používa B7.1a `B7.1a/hydra/v21/1`, záchranu `elixir` a oddelené stavy. Stratégie vidia ruku, stav boja, účinky a avízo. Nevidia číslo rozdania, poradie balíka, generátor ani budúcu ruku. [Prvé štyri stratégie](strategies.mjs) vyberajú jednotlivé akcie. [Posledné dve](planning.mjs) plánujú ťah. Expert odhaduje ďalšie účinky pomocou pracovných váh.

Najprv ide šesť kontrolných rozdaní 1, 7, 47, 104, 1027, 1028, potom samostatné rozdania 1 až 100. Do tabuliek vstupuje len druhá dávka. [Regresia](run.test.mjs) preveruje všetkých 636 záznamov po prenose cez JSON aj proti v21. Záťažové skúšky s vynechanými ťahmi sú samostatné.

Podrobné výpisy patria iba na štandardný výstup.

```bash
node docs/simulations/b8/compare.mjs --details
node docs/simulations/b8/run.mjs --records
```

V [porovnaní](compare.mjs) nájdeš pod `batch.pairs[].deltas` číslo rozdania a rozdiely pravej stratégie oproti ľavej. V druhom výpise nájdi rovnaké `batch[].seed` a záznamy oboch stratégií. Ich `record` sa odovzdáva priamo do `replayHydra`.

## Rozsah prevzatia

Po kontrole prevziať celý priečinok B8 vrátane skorších stratégií. Vzorka overuje porovnanie postupov na úvodnom bossovi. Neodhaduje úspešnosť ľudí ani obťažnosť ďalších súbojov. Nevyvodzovať z nej zmenu živého balansu.

Po zapojení B6 a spoločnej kampane B7 zostávajú experimentátor s výmenami, ďalší bossovia, opakované pokusy, vplyv zranení a odmien aj priechod bez voliteľného zbierania. Integráciu koordinuje hlavný agent.
