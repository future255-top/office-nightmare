# Reprodukcia BD19–BD29

Node 24.24.0, Bash. Pracovný adresár je `docs/content/combat-dialogues/` na vetve dialógov. `ROOT` nastav na absolútnu cestu k čistej **samostatnej** kópii [ff5d6e79](https://github.com/future255-top/office-nightmare/commit/ff5d6e79f9207691a401f5950e4e3f98040810fa). Použi zdroje aj súbory Markdown s receptmi. Diagnostické procesy nahrádzajú jednoznačné úseky iba pri načítaní v Node. Každý režim spusti osobitne, keďže zmeny registrované cez `registerHooks` a vyrovnávacia pamäť modulov platia v celom procese. Binárne vstupy V8 z vlastného behu čítaj iba v tej istej verzii Node.

```bash
set -euo pipefail
: "${ROOT:?}"
export B4_MODELS="$ROOT/docs/simulations/b4/v21"
w=$(mktemp -d)
mkdir "$w/out"
node --test *.test.mjs
node bridge-check.mjs "$ROOT"
node bridge-check.mjs "$ROOT" adaptive
node visibility.mjs "$ROOT" | cmp - visibility.json
for d in home day extra2; do
  n=24
  if [ "$d" = day ]; then n=48; fi
  node sample.mjs "$ROOT" "$w/out" "$d" 0 "$n" > "$w/$d.log"
done
node patterns.mjs "$w/out" | cmp - patterns.json
node recall-run.mjs "$ROOT" "$w/out" | cmp - recall.json
node risk-run.mjs "$ROOT" "$w/out" | cmp - risks.json
for s in day-s0 day-s1 day-s2 day-s3 day-0 day-1 home-0 home-1 extra2-0 extra2-1; do
  node compare.mjs "$ROOT" "$w/out" "${s%-*}" "${s#*-}" > "$w/v$s"
done
node --input-type=module -e "import {styleReport} from './outcomes.mjs';console.log(JSON.stringify(styleReport(process.argv[1]),null,1))" "$w" | cmp - styles.json
node contracts.mjs "$w" | cmp - contracts.json
for i in 0 12 24 36 X; do
  node silence-run.mjs "$ROOT" "$i" original > "$w/b$i"
  node silence-run.mjs "$ROOT" "$i" > "$w/t$i"
done
node silence.mjs "$w" | cmp - silence.json
```

`cmp` je pri zhode tichý. `sample` ukladá vstupy pred pokusom. Indexy 0–11 a 12–23 používajú rovnaké seedy v dvoch politikách. 24–47 tvoria druhú skupinu pre Pracovný deň. Rozsah možno rozdeliť na neprekrývajúce sa intervaly so samostatnými procesmi. `compare` používa prvé pokusy, `recall-run` prirodzené odvety a `risk-run` aj predĺženú diagnostiku. `X` znamená len samostatnú cestu Elixir 50003. Prvú fázu Architekta v diagnostike predĺžil prirodzený priebeh, iba poistka bola zvýšená. Dátové súbory sú agregáty, medzivýsledky a kontrolné rozdania do klienta nepatria.

Pri zmene zdrojov najprv skontroluj kotvy, mapovanie ID, názvy receptov, odtlačky aj fázy. Neprispôsobuj očakávania automaticky novým výsledkom. Úplná sada testov overuje aj uložené súhrny. Samotné `node --test` znova nespúšťa tisíce bojov.
