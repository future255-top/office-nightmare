#!/usr/bin/env bash
# Required paths: B11.11a, BD42, KS47, Git object store for the legacy MP52 suite.
# Optional fifth path: previously verified MP52 .inputs directory.
set -euo pipefail
if [[ $# -lt 4 || $# -gt 5 ]]; then
 echo "usage: bash run5.sh ENGINE BD KS GIT_CLONE [MP52_INPUTS]" >&2
 exit 2
fi
root=$(cd "$(dirname "$0")" && pwd)
export ON_ENGINE=$(realpath "$1") ON_BD=$(realpath "$2") ON_KS=$(realpath "$3")
repo=$(realpath "$4")
if [[ $# == 5 ]]; then old=$(realpath "$5"); fi
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
export ON_CACHE="$temp/results"
mkdir -p "$ON_CACHE" "$temp/own/.inputs"
cp "$root"/*.{mjs,py,sh,json,jsonl,sha256,md} "$temp/own/"
cd "$temp/own"
python3 refs5.py
if [[ $# == 5 ]]; then
 cp -R "$old/mp4" "$old/series4" .inputs/
 bash run4.sh --cached
else
 python3 prepare4.py "$repo"
 bash run4.sh
fi
(
 cd "$ON_ENGINE"
 export B4_MODELS=docs/simulations/b4/v21
 node v2/campaign/check-platform.mjs
 node --test --test-concurrency=3 v2/campaign/test*.mjs
)
node "$ON_BD/docs/content/combat-dialogues/example-4.mjs" "$ON_ENGINE"
node route5.mjs 3 4 5 6
node trace5.mjs
node --test --test-concurrency=2 *5.test.mjs
node demo5.mjs
node stress5.mjs
node bench5.mjs
python3 browser5.py || {
 code=$?
 if [ "$code" != 77 ]; then exit "$code"; fi
 echo 'UNVERIFIED browser IndexedDB (exit 77)' >&2
}
python3 refs5.py
