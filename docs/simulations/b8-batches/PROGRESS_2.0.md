# B8 · Overenie dávok

## 31. 12. 2026 · D1 · Rozdelenie a pokrytie

Na vetve `b8-batches` obsahoval pridelený priečinok iba [zadanie](README.md). Vstup [47585eb3701aa9f4c60a5b02537614f8f98918bd](https://github.com/future255-top/office-nightmare/commit/47585eb3701aa9f4c60a5b02537614f8f98918bd) a [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-batches-before-d1-47585eb3) mali pred úpravou rovnaké SHA. Všetkých 229 súborov samostatnej pracovnej kópie pre testy sa zhodovalo s touto revíziou.

### Rozhranie

- `planRange(first, last, size)` prijíma kladné bezpečné celé čísla, obe hranice vrátane. Prvé rozdanie nesmie byť väčšie ako posledné, strop je 4 294 967 295. Plán obsahuje iba hranice, veľkosť a počet častí.
- `parts(plan)` vydáva rozsahy postupne. `parts(plan, {reverse: true})` prechádza tie isté časti od poslednej. Kratší koniec zostáva na rovnakom mieste v rozsahu. Čísla rozdaní v samotnej časti idú vždy vzostupne.
- `runPart(plan, part)` najprv skontroluje hranice. Pre každé rozdanie zavolá pôvodné `runPairs([seed], players)` z [B8](../b8/run.mjs) so záchranou `elixir`. Výstupom je pole pôvodných riadkov vrátane záznamov akcií a cieľov. Chýbajúci či nedokončený výsledok zastaví časť s identifikátorom stratégie a číslom rozdania.
- `checkCoverage(plan, completed)` overí, či dodané rozsahy patria do plánu a každý sa vyskytuje presne raz. Vráti počty častí, rozdaní a bojov. Pri chybe uvedie chybný alebo prvý chýbajúci rozsah. Kontroluje rozsahy, overovanie uložených výsledkov príde v D2.

Plán aj prechod v oboch smeroch majú konštantnú pamäťovú náročnosť. Kontrola pokrytia si pri ľubovoľnom poradí pamätá len indexy častí vnútri dosiaľ neuzavretého intervalu. V najhoršom prípade ide o počet častí. `runPart` drží výsledky celej jednej časti, preto zvolená veľkosť ovplyvňuje pamäť. D1 neuchová prácu po ukončení procesu.

### Rozdania 1–100

| Veľkosť | Časti | Posledná časť | Boje pri jednom prechode |
|---:|---:|---:|---:|
| 1 | 100 | 100–100 | 600 |
| 7 | 15 | 99–100 | 600 |
| 37 | 3 | 75–100 | 600 |
| 100 | 1 | 1–100 | 600 |
| 101 | 1 | 1–100 | 600 |

[Trvalé testy](batches.test.mjs) zahŕňajú oba smery pre všetkých päť veľkostí, neplatné rozsahy a veľkosti, medzery, prekrytia, duplicity, nesprávne hranice a prechod po okrajoch celého priestoru rozdaní. Skutočné boje 45–49 v častiach po dvoch sa v oboch smeroch zhodovali s jedným priamym volaním B8. Prešlo aj samostatné rozdanie 4 294 967 295.

Dodatočne sa pri všetkých desiatich usporiadaniach zhodovalo 6 000 behov so 600 referenčnými bojmi vrátane rozhodnutí, cieľov a konečných stavov. Ide o opakovania tých istých rozdaní. Samostatná kontrola prešla všetkých 5 040 poradí siedmich častí rozsahu 19–38 po troch a pre každé odmietla variant s medzerou aj s duplicitou. Pri milióne jednočlenných častí sa v oboch smeroch kontrolovali iba hranice, bez spúšťania bojov.

### Reprodukcia

Z koreňa repozitára v Bash s Node.js 24.24.0 spusti tieto príkazy.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-batches/*.test.mjs
node docs/simulations/b8-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches}/*.test.mjs
node v2/campaign/test.mjs
```

| Skúška | Výsledok |
|---|---|
| D1 | 11/11 |
| Nezmenený audit B8 proti v21 | 36 kontrolných bojov a samostatne 600 bojov, 1 500 porovnaní, 315 zhôd dĺžky, HP kratšieho boja 371 / 29 / 785 |
| Spoločná sada vrátane D1 | 481/481 bez preskočených testov |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

Doplnkové porovnanie s celou referenčnou dávkou zámerne drží 100 referenčných riadkov iba počas tejto skúšky.

```bash
node --input-type=module - <<'JS'
import assert from 'node:assert/strict'
import {deals,players,runPairs} from './docs/simulations/b8/run.mjs'
import {planRange,parts,runPart,checkCoverage} from './docs/simulations/b8-batches/batches.mjs'
const original=runPairs(deals)
let n=0
for(const size of [1,7,37,100,101]) {
  const plan=planRange(1,100,size)
  for(const reverse of [false,true]){
    const seen=new Set()
    function* completed(){
      for(const part of parts(plan,{reverse})){
        const rows=runPart(plan,part)
        assert.deepEqual(rows,original.slice(part.first-1,part.last))
        for(const row of rows) {
          assert.equal(seen.has(row.seed),false)
          seen.add(row.seed)
          n+=players.length
        }
        yield part
      }
    }
    assert.equal(checkCoverage(plan,completed()).fights,600)
    assert.equal(seen.size,100)
  }
}
console.log('10 layouts,', n, 'strategy runs identical to all 600 reference fights, including moves and targets')
JS
```

[Ďalší krok](BACKLOG.md) je D2, bezpečná obnova po prerušení. Zatiaľ bez výsledkových súborov, zmien pravidiel alebo nasadenia.
