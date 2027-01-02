#!/usr/bin/env bash
# Run in a clean checkout. Only temporary data goes outside the dialogue directory.
set -euo pipefail
if [[ $# != 4 ]]; then echo "bash verify6.sh B11_ROOT BD_ROOT KS_ROOT MP_ROOT" >&2; exit 2; fi
export B11_ROOT=$(realpath "$1") BD_ROOT=$(realpath "$2") KS_ROOT=$(realpath "$3") MP_ROOT=$(realpath "$4")
cd "$(dirname "$0")"
export KS_MAIN="$B11_ROOT" KS_BD="$BD_ROOT" KS_MP="$MP_ROOT"
export ON_ENGINE="$B11_ROOT" ON_BD="$BD_ROOT" ON_KS="$KS_ROOT"
export BD_DATA=$(mktemp -d)
echo "Node $(node -v) · $BD_DATA"
prior="$BD_ROOT/docs/content/combat-dialogues"
campaign="$B11_ROOT/v2/campaign"
# Each background job has its own output. Check every exit, even if a sibling fails.
jobs6=()
batch6(){
 local id=$1; shift
 ( "$@" ) >"$BD_DATA/$id.log" 2>&1 &
 jobs6+=("$!,$id")
}
finish6(){
 local failed=0 job id
 for job in "${jobs6[@]}"; do
  id=${job#*,}
  if wait "${job%,*}"; then echo "$id OK"; tail -8 "$BD_DATA/$id.log"
  else failed=1; echo "$id failed"; tail -45 "$BD_DATA/$id.log"; fi
 done
 jobs6=()
 return "$failed"
}
mapfile -t tests < <(find "$campaign" -maxdepth 1 -name 'test*.mjs' ! -name test-saves.mjs |sort)
batch6 campaign node --test --test-concurrency=3 "${tests[@]}"
batch6 platform node "$campaign/check-platform.mjs"
batch6 first node play-client.mjs "$B11_ROOT" "$BD_DATA/new.json" 72 144 validation
batch6 previous node "$prior/play-client.mjs" "$B11_ROOT" "$BD_DATA/old.json" 72 144 validation
batch6 ks node ks6.mjs
batch6 mp node mp6.mjs
node --input-type=module - <<'JS'
import {writeFileSync} from 'node:fs'
const {route}=await import(process.env.KS_ROOT+'/docs/content/kitchen-story/route5.mjs')
const p=await import(process.env.B11_ROOT+'/v2/campaign/path.mjs')
const {db,s}=route(0,'Nox'),room=p.commitKitchen(db,s,['enter'])
if(room.phase!=='room2'||room.route[0]!=='Nox')throw Error('Nox')
writeFileSync(process.env.BD_DATA+'/nox.json',JSON.stringify(room))
JS
node route5.mjs "$B11_ROOT" "$BD_DATA"
for i in 0 1 2; do batch6 "path$i" node campaign6.mjs "$i"; done
finish6
cmp "$BD_DATA/new.json" "$BD_DATA/old.json"
for i in 0 1 2; do
 batch6 "old$i" node collect5.mjs "$i"
 batch6 "sas$i" node collect5.mjs 3 20 "$i"
 batch6 "sample$i" node sample6.mjs "$i"
done
finish6
node -e "let d=process.env.BD_DATA+'/set3';require('fs').writeFileSync(d+'.json',JSON.stringify([0,1,2].flatMap(i=>require(d+'-'+i+'.json'))))"
node --test "$prior/fair5.spec.mjs"
node report6.mjs
for f in trace6.jsonl validation6.json TRANSCRIPTS_6.md; do cmp "$BD_DATA/$f" "$f"; done
node --test --test-concurrency=4 *.test.mjs *.spec.mjs
node example6.mjs
echo "PASS BD56–67 · $BD_DATA"
