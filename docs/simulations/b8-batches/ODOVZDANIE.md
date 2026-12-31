# B8 · Odovzdanie dávok Hydry hlavnému agentovi

**D1 až D3 sú pripravené na kontrolu** na vetve [b8-batches](https://github.com/future255-top/office-nightmare/tree/b8-batches). Prevziať po overení celý priečinok `docs/simulations/b8-batches/`. Pracuje s prevzatým B8 pre Hydru. B8.1 a B8.2 ostávajú otvorené. Pôvodný simulátor, audit, klient, grafika, balans a centrálne dokumenty zostali bez zmeny. Bez zlúčenia a nasadenia.

## Overenie revízie

Východisko [47585eb3701aa9f4c60a5b02537614f8f98918bd](https://github.com/future255-top/office-nightmare/commit/47585eb3701aa9f4c60a5b02537614f8f98918bd) · [D1](https://github.com/future255-top/office-nightmare/commit/d6a0e11bb53d41c97a7b7f53f50db5bbb7c87e87) · [D2](https://github.com/future255-top/office-nightmare/commit/4aceeaff2cf716304cc968afeb54f6e488f7c1e4) · [Záloha pred D3](https://github.com/future255-top/office-nightmare/tree/backup/b8-batches-before-d3-4aceeaff)

Použi plné SHA z odovzdávacej správy. Ide o commit, ktorý pridal tento súbor. Pred prevzatím skontroluj cez GitHub koniec vetvy a v čistej kópii odovzdanej revízie porovnaj oba výpisy SHA. Rozdiel od východiska má zostať v pridelenom priečinku.

```bash
git rev-parse HEAD
git log -1 --diff-filter=A --format=%H -- docs/simulations/b8-batches/ODOVZDANIE.md
git diff --name-only 47585eb3701aa9f4c60a5b02537614f8f98918bd HEAD
```

## Čo sa odovzdáva

- [D1](batches.mjs) tvorí časti postupne, v oboch smeroch a s kontrolou medzier či duplicít. Jednotkou je celé rozdanie pre šesť stratégií B8.
- [D2](checkpoints.mjs) potvrdzuje dokončené časti bez prepisu existujúceho súboru. [Kontrola](records.mjs) preveruje identitu, verzie, SHA-256, rozsah, ruku a výsledok prehratia cez B7. Neplatný súbor zastaví obnovu.
- [D3](summary.mjs) načíta po jednej overenej časti, pričom udržiava súčty, počty, rozdelenie ťahov a 15 párových tabuliek. Priemery počíta až na konci. Medián vychádza z početností dĺžok všetkých dokončených bojov. Do párových rozdielov vstupujú iba dva víťazné výsledky z rovnakého rozdania. Ostatné prípady eviduje pole `excluded`. Výhry, prehry, remízy a nedokončené prípady sú oddelené pri každej stratégii.

Pravidlá sú `B7.1a/hydra/v21/1`, formát `B8/D2/1`, záchrana `elixir`. Začiatočník a útočník majú verziu `B8.1a/1`, obranca a priemerný hráč `B8.1b/1`, skúsený hráč a expert `B8.1c/1`.

## Povinné regresie

Spusti z koreňa repozitára v Bash s Node.js 24.24.0. Počty platia pre odovzdanú revíziu pred integráciou.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-batches/*.test.mjs
node docs/simulations/b8-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches}/*.test.mjs
node v2/campaign/test.mjs
```

| Kontrola | Výsledok |
|---|---|
| D1 + D2 + D3 | 29/29 (11 + 12 + 6) |
| Spoločná sada vrátane miestnych testov | 499/499, nič preskočené |
| Nezmenený audit B8 | 36 kontrolných bojov a 889 akcií, samostatne 600 bojov a 13 301 akcií |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

## Reprodukcia výsledku

Použi nový dočasný priečinok mimo zdrojov. Prvý príkaz pre súhrn uloží časti po siedmich rozdaniach. Druhý ich overí a použije znova. Pri obnove zachovaj pôvodný priečinok. Výpis ostáva na štandardnom výstupe.

```bash
export B4_MODELS=docs/simulations/b4/v21
dir=$(mktemp -d)
node docs/simulations/b8-batches/summary.mjs "$dir"
node docs/simulations/b8-batches/summary.mjs "$dir"
```

Kontroly 1, 7, 47, 104, 1027 a 1028 bežia pred každým meraním oddelene. V dávke 1–100 vyhralo všetkých šesť stratégií po 100 bojov. Z 1 500 porovnaní bolo 315 zhôd dĺžky. V 1 185 rôzne dlhých pároch mala rýchlejšia družina 371-krát menej HP, 29-krát rovnako a 785-krát viac.

[Test D3](summary.test.mjs) porovnáva všetky polia s pôvodným `summarize` bez detailov. Pri častiach po 37 sa proces ukončil po spracovaní 1–37. Obnova začala od 75–100, dopočítala 38–74 a použila uloženú 1–37. Výsledok sa zhodoval aj pri opakovanom načítaní. Ďalšia kontrola potvrdila zhodu pre veľkosti 1, 7, 37, 100 a 101 v oboch smeroch.

Na dohľadanie konkrétneho boja otvor rovnaké meranie, zavolaj `load({first, last})` pre príslušnú časť a použi `rows[seed - first][strategy].record` ako vstup do [replayHydra](../b7-hydra.mjs). Napríklad rozdanie 47 v pláne po siedmich je v časti 43–49 na indexe 4.

## Čas a pamäť

[Meranie](measure.mjs) používa samostatných 200 rozdaní 10 001–10 200, teda 1 200 bojov na jeden prechod. Každý riadok vychádza z troch samostatných procesov na Linuxe x64. Pri obnove už boli uložené všetky časti. Čas zahŕňa otvorenie merania, výpočet a potvrdenie alebo načítanie a prehratie, aj zostavenie súhrnu. Čas spustenia Node.js a importov sa nemeria. Špička RSS podľa `process.resourceUsage().maxRSS` zahŕňa celý proces vrátane prostredia Node.js.

| Rozdaní v časti | Častí | Režim | Medián s | Rozsah s | Medián špičky MiB | Max. MiB |
|---:|---:|---|---:|---:|---:|---:|
| 7 | 29 | Nový výpočet | 5,493 | 5,432–5,504 | 85,61 | 87,51 |
| 7 | 29 | Obnova | 0,334 | 0,324–0,371 | 65,73 | 66,57 |
| 37 | 6 | Nový výpočet | 5,538 | 5,506–5,564 | 87,56 | 87,89 |
| 37 | 6 | Obnova | 0,326 | 0,305–0,342 | 66,61 | 66,86 |

Vo všetkých 12 behoch sa SHA-256 súhrnu zhodovalo s priamym B8 pre tieto rozdania (`8f8f8c1d20770296ed392574b8a31b08796e54cf55bfafc9f053cff892690018`). Na odovzdávaciu kontrolu používame sedem rozdaní v časti. V tomto meraní bol čas čerstvého výpočtu podobný a pri prerušení sa opakuje najviac sedem rozdaní jedného pracovníka.

```bash
(set -eo pipefail
export B4_MODELS=docs/simulations/b4/v21
for trial in 1 2 3; do
  for size in 7 37; do
    dir=$(mktemp -d)
    node docs/simulations/b8-batches/measure.mjs "$dir" "$size"
    node docs/simulations/b8-batches/measure.mjs "$dir" "$size"
    rm -- "$dir"/part-*.json "$dir"/measurement.json
    rmdir -- "$dir"
  done
done
)
```

## Obmedzenia a pokračovanie

- Výsledky sú syntetické. Potvrdzujú zhodu postupov pre Hydru. Neposkytujú odhad náročnosti pre ľudí ani dôvod zmeniť balans.
- Obnova potrebuje zachovaný priečinok, rovnakú identitu a plán, lokálny súborový systém s pevnými odkazmi a synchronizáciou priečinka. Výpadok napájania a sieťové disky sa neoverovali. Súbežní pracovníci môžu časť vypočítať opakovane. Potvrdený súbor je jeden.
- Nedokončené boje sa skúšajú v syntetických vstupoch súhrnu. D2 ich na disk neprijme. Po prerušení sa súčty vytvoria znova z overených častí. Plný referenčný zoznam drží iba porovnávací test. Čas a pamäť závisejú od prostredia a veľkosti časti.
- Hlavný agent overí kompatibilitu vo svojej aktuálnej vetve. Experimentátor, Keeper, ďalší bossovia, odmeny, zranenia a celý priechod čakajú na spoločné zapojenie B6 a B7. [Miestny stav](PROGRESS.md) · [Otvorené otázky](BACKLOG.md).
