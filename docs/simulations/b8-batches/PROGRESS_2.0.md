# B8 · Overenie dávok

## 31. 12. 2026 · D3 · Spoločné vyhodnotenie a odovzdanie

Vstup [4aceeaff2cf716304cc968afeb54f6e488f7c1e4](https://github.com/future255-top/office-nightmare/commit/4aceeaff2cf716304cc968afeb54f6e488f7c1e4) a [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-batches-before-d3-4aceeaff) mali pred úpravou rovnaké SHA. Všetkých 238 súborov samostatnej pracovnej kópie pre testy sa zhodovalo so vstupom. [Odovzdanie](ODOVZDANIE.md) uvádza presné príkazy, verzie, veľkosti častí, výsledky a limity.

### Spracovanie

`summarizeParts(plan, store.resume())` preberá overené časti z D2. D1 kontroluje ich pokrytie. Chybný súbor, vynechaná alebo duplicitná časť zastaví výpočet. Po reštarte sa súčty zostavia od začiatku z potvrdených záznamov, takže sa predchádzajúca práca nezapočíta dvakrát.

- V pamäti je aktuálna časť, počítadlá pre šesť stratégií a 15 dvojíc. Na porovnanie s B8 sa neukladajú jednotlivé rozdiely podľa rozdaní. Pri bežnom aj opačnom poradí D2 netreba zoznam rozsahov. Pri vlastnom neusporiadanom vstupe má kontrola D1 navyše množinu indexov čakajúcich na uzavretie medzier.
- Priemer ťahov a HP vychádza z celkov za dokončené súboje. Medián vychádza z jednej alebo dvoch stredných pozícií v rozdelení ťahov. Pri nulovom počte je priemer aj medián `null`.
- Prehry a remízy vstupujú do dokončených bojov. Nedokončený boj má vlastné počítadlo. Pri každej dvojici sa rozdiely rátajú len z dvoch výhier. Pri rovnakom počte ťahov sa HP nezaradia k rýchlejšej strane. D2 odmieta uloženie nedokončeného boja, preto je v teste vložený priamo do výpočtu súhrnu.

### Výsledky

[Šesť testov D3](summary.test.mjs) vrátane ukončenia samostatného procesu po 37. rozdaní prešlo. Úplný súhrn na 1–100 sa rovnal pôvodnému [summarize](../b8/compare.mjs) bez detailov aj pri opakovanom načítaní. Potvrdené boli veľkosti 1, 7, 37, 100 a 101 v oboch smeroch. Pri dvoch spusteniach príkazu z odovzdania sa zhodoval celý výstup vrátane oddelených kontrol. Spätne prehratý expert na rozdaní 47 skončil po šiestich ťahoch so 71 HP družiny.

| Kontrola | Výsledok |
|---|---|
| D1 až D3 | 29/29 |
| Spoločná sada na tejto vetve vrátane miestnej | 499/499 |
| Audit Hydry | 36 kontrolných bojov zvlášť, 600 bojov, 1 500 porovnaní, 315 zhôd dĺžky a HP kratšieho boja 371 / 29 / 785 |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

Na 10 001–10 200 sa výsledok vždy zhodoval s priamym B8. Pri častiach po siedmich bol medián nového výpočtu 5,493 s a úplnej obnovy 0,334 s. Mediány špičky RSS boli 85,61 a 65,73 MiB. Pri častiach po 37 to bolo 5,538 a 0,326 s, 87,56 a 66,61 MiB. Ide o tri samostatné merania na režim a veľkosť. Výber pre väčšiu kampaň ostáva otvorený.

## 31. 12. 2026 · D2 · Bezpečná obnova dávok

Vstup [d6a0e11bb53d41c97a7b7f53f50db5bbb7c87e87](https://github.com/future255-top/office-nightmare/commit/d6a0e11bb53d41c97a7b7f53f50db5bbb7c87e87) a [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-batches-before-d2-d6a0e11b) mali pred úpravou rovnaké SHA. S touto revíziou sa zhodovalo všetkých 235 súborov pracovnej kópie pre testy. Zmeny patria výlučne do `docs/simulations/b8-batches/`.

### Uloženie a obnova

1. [openMeasurement](checkpoints.mjs) vyžaduje existujúci vyhradený dočasný priečinok so zadanou absolútnou cestou mimo zdrojov, identifikátor merania a plán D1. Prvé otvorenie potvrdí `measurement.json`. Na obnovenie použi tú istú cestu, identifikátor, rozsah aj veľkosť časti. Pre nový plán vyber nový priečinok.
2. Každý súbor `part-PRVÉ-POSLEDNÉ.json` obsahuje vlastnú identitu merania, rozsah časti a úplné riadky B8. Formát `B8/D2/1` zahŕňa pravidlá `B7.1a/hydra/v21/1`, záchranu `elixir`, šesť identifikátorov a verzií z [players](../b8/run.mjs), identifikátor merania a plán. SHA-256 sa počíta z UTF-8 zápisu `JSON.stringify(data)`. Obálka obsahuje `data` a `sha256`. Formát vyžaduje presný zápis JSON s koncovým znakom nového riadka.
3. `save(part, rows)` overí serializované údaje. Zápis prebehne do nového súboru v rovnakom priečinku. Po synchronizácii dát vytvorí pevný odkaz s cieľovým názvom a synchronizuje priečinok. Prvé potvrdenie vráti `true`, opakovaný zhodný import `false`. Iný obsah pod rovnakým názvom vyvolá chybu. Súbor sa neprepisuje.
4. `load(part)` vráti `null` iba pri chýbajúcej časti. [Overenie](records.mjs) vyžaduje správne poradie rozdaní, presnú množinu stratégií, verzie, záchranu aj platné akcie s cieľmi. [replayHydra](../b7-hydra.mjs) musí dôjsť do konečného stavu. Porovnáva sa úvodná ruka, výsledok, počet ťahov, HP trojice pred obnovou a HP Hydry. Zhodný kontrolný súčet sám osebe nestačí.
5. `resume()` vydáva po jednej časti objekty `{part, rows, reused}`. Pri chýbajúcej časti spustí D1 a výsledok potvrdí pred odovzdaním. Overená časť používa uložené rozhodnutia bez opätovného plánovania stratégie. Pri chybe obnova zastane na konkrétnej časti alebo stratégii a rozdaní. Záznam chyby sa nezapočíta ako prehra.

### Overený príklad

V Bash s Node.js 24.24.0 z koreňa repozitára. Na opakované otvorenie zachovaj pôvodné `B8_TMP`. Nové spustenie `mktemp` začne od nuly.

```bash
export B4_MODELS=docs/simulations/b4/v21
export B8_TMP="$(mktemp -d)"
node --input-type=module - <<'JS'
import {planRange, checkCoverage} from './docs/simulations/b8-batches/batches.mjs'
import {openMeasurement} from './docs/simulations/b8-batches/checkpoints.mjs'
const config = {directory: process.env.B8_TMP, id: 'hydra-d2', plan: planRange(45, 49, 2)}
const partial = openMeasurement(config).resume()
console.log(partial.next().value.part)
partial.return()
const store = openMeasurement(config)
function* completed() {
  for (const {part, reused} of store.resume({reverse: true})) {
    console.log(part, reused)
    yield part
  }
}
console.log(checkCoverage(store.plan, completed()))
JS
```

Prvá časť 45–46 zostala pri obnove zachovaná. V opačnom poradí pribudli 49 a 47–48, potom sa načítala 45–46 s príznakom `reused`. Pokrytie bolo 3 časti, 5 rozdaní a 30 bojov.

### Testy a medze

[Skúšky D2](checkpoints.test.mjs) ukončili samostatný proces tesne pred vytvorením pevného odkazu aj tesne po ňom. V prvom prípade sa časť vypočítala znova, v druhom sa overila a použila. Simulovaný krátky zápis nezmenil dobrý súbor. Overili sa aj neplatné cesty, cudzie súbory, opakovaný import, nesúlad verzií, skrátený JSON a zmeny HP či histórie s nanovo vypočítaným kontrolným súčtom.

Doplnková skúška spustila dva procesy na 1–100 po siedmich v opačných smeroch nad jedným priečinkom. Každá z 15 častí sa potvrdila raz. Tretí prechod použil všetkých 15 častí. Všetkých 600 záznamov sa presne zhodovalo s `runPairs(deals)`.

| Kontrola podľa [zadania](README.md) | Výsledok |
|---|---|
| D1 a D2 | 23/23, z toho 12 nových |
| Audit Hydry | 36 kontrolných a 600 samostatných bojov, 1 500 porovnaní, 315 zhôd dĺžky, HP kratšieho boja 371 / 29 / 785 |
| Spoločná sada vrátane miestnych testov | 493/493 bez preskočených testov |
| Kampaň | Prešlo 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

Obnova predpokladá zachovaný dočasný priečinok a lokálny súborový systém podporujúci pevné odkazy a synchronizáciu priečinka. Testovalo sa prerušenie procesu na Linuxe. Výpadok napájania a sieťové disky sa neoverovali. Po páde môžu zostať nepotvrdené súbory `.pending-*`, ktoré sa do výsledkov nečítajú ani automaticky nemažú. Súbežné procesy môžu rovnaký boj vypočítať viackrát, potvrdený výsledok zostáva jeden.

Kontrolný súčet slúži na odhalenie poškodenia. Pôvod údajov sa nepodpisuje. Pri obnove sa prehrávajú akcie, samotná voľba stratégie a jej výpočtové náklady sa znovu neurčujú. Ďalší krok je [D3](BACKLOG.md).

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
