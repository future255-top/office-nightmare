#!/usr/bin/env bash
# Four paths point to read-only dependency checkouts, not subdirectories.
set -euo pipefail
if [[ $# != 4 && $# != 8 ]]; then
 echo "bash verify7.sh B11.14e BD67 KS72 MP79 [B11.12c BD55 KS60 MP66]" >&2
 exit 2
fi
export B11_ROOT=$(realpath "$1") BD_ROOT=$(realpath "$2") KS_ROOT=$(realpath "$3") MP_ROOT=$(realpath "$4")
if [[ $# == 8 ]]; then
 older=("$(realpath "$5")" "$(realpath "$6")" "$(realpath "$7")" "$(realpath "$8")")
 (cd "$BD_ROOT/docs/content/combat-dialogues" && bash verify6.sh "${older[@]}")
fi
cd "$(dirname "$0")"
export BD_DATA=$(mktemp -d)
echo "Node $(node -v) · $BD_DATA"
run7(){
 local task=$1
 shift
 local -a pids=()
 local i bad=0
 for i in 0 1 2; do
  node "$task.mjs" "$i" "$@" >"$BD_DATA/$task-$i-$*.log" 2>&1 &
  pids+=("$!")
 done
 for i in 0 1 2; do
  if ! wait "${pids[i]}"; then bad=1; tail -30 "$BD_DATA/$task-$i-$*.log"; fi
 done
 return "$bad"
}
run7 prepare7
run7 joint7
run7 path7 off
run7 path7 on
run7 sample7
node stats7.mjs
node publish7.mjs
for f in validation7.json TRANSCRIPTS_7.md trace7.jsonl; do cmp "$BD_DATA/$f" "$f"; done
node --test --test-concurrency=3 *.check.mjs
node example7.mjs
campaign="$B11_ROOT/v2/campaign"
mapfile -t tests < <(find "$campaign" -maxdepth 1 -name 'test*.mjs' ! -name test-saves.mjs |sort)
node --test --test-concurrency=3 "${tests[@]}"
node "$campaign/check-platform.mjs"
node "$campaign/check-slot-story.mjs"
echo "PASS BD68–79 · $BD_DATA"
