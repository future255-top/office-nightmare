#!/usr/bin/env bash
# Clean workspace. Caller provides pinned roots and either a full Git clone
# or an already validated MP52 .inputs directory as the fourth argument.
set -euo pipefail
if [[ $# != 4 ]];then
 echo "usage: bash run6.sh ENGINE BD KS GIT_CLONE_OR_MP52_INPUTS" >&2
 exit 2
fi
root=$(cd "$(dirname "$0")" && pwd)
export ON_ENGINE=$(realpath "$1") ON_BD=$(realpath "$2") ON_KS=$(realpath "$3")
legacy=$(realpath "$4")
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export ON_CACHE="$tmp/cache"
mkdir "$tmp/own" "$ON_CACHE"
cp "$root"/*.{mjs,py,sh,json,jsonl,sha256,md} "$tmp/own/"
cd "$tmp/own"
python3 refs6.py
if [[ -d "$legacy/mp4" && -d "$legacy/series4" ]]; then
 mkdir .inputs
 cp -R "$legacy/mp4" "$legacy/series4" .inputs/
 python3 prepare4.py
else
 python3 prepare4.py "$legacy"
 bash d5-4.sh
fi
(cd .inputs/series4; sha256sum -c ../../d5-4.sha256)
# Independent suites use separate Node processes. Await all, including on failure.
campaign(){
 cd "$ON_ENGINE"
 export B4_MODELS=docs/simulations/b4/v21
 node v2/campaign/check-platform.mjs
 node --test --test-concurrency=2 v2/campaign/test*.mjs
}
earlier(){
 ON_MP3=1 ON_MP4=1 node --import ./regression4.mjs --test --test-concurrency=2 meta.test.mjs reliability.test.mjs *3.test.mjs *4.test.mjs
 ON_MP4=1 node --import ./regression4.mjs campaigns3.mjs
}
routes(){
 node route5.mjs 3 4 5 6
 node route6.mjs
}
campaign >"$tmp/campaign.log" 2>&1 & p1=$!
earlier >"$tmp/earlier.log" 2>&1 & p2=$!
routes >"$tmp/routes.log" 2>&1 & p3=$!
node three6.mjs >"$tmp/three.log" 2>&1 & p4=$!
failed=0
collect(){
 if ! wait "$1"; then failed=1; cat "$tmp/$2.log"; return; fi
 echo "PASS $2"
 tail -12 "$tmp/$2.log"
 grep -E '^ℹ (tests|pass|fail|skipped)' "$tmp/$2.log" || true
}
collect "$p3" routes
if [[ $failed -eq 0 ]];then
 node joint6.mjs 0 1 2 >"$tmp/joint.log" 2>&1 & p5=$!
 node --test --test-concurrency=2 *5.test.mjs >"$tmp/mp5.log" 2>&1 & p6=$!
fi
collect "$p1" campaign
collect "$p2" earlier
collect "$p4" three
if [[ -n ${p5:-} ]];then
 collect "$p5" joint
 collect "$p6" mp5
fi
[[ $failed -eq 0 ]] || exit 1
node --test --test-concurrency=3 *6.test.mjs >"$tmp/mp6.log" 2>&1 & p1=$!
node demo6.mjs >"$tmp/demo.log" 2>&1 & p2=$!
node trace6.mjs >"$tmp/trace.log" 2>&1 & p3=$!
node stress6.mjs >"$tmp/stress.log" 2>&1 & p4=$!
collect "$p1" mp6
collect "$p2" demo
collect "$p3" trace
collect "$p4" stress
[[ $failed -eq 0 ]] || exit 1
python3 -B browser6.py || {
 code=$?
 if [[ $code != 77 ]];then exit "$code";fi
 echo 'UNVERIFIED browser IndexedDB (exit 77)' >&2
}
python3 refs6.py
if [[ ${ON_BENCH:-0} == 1 ]];then node bench6.mjs;cat "$ON_CACHE/perf6.json";fi
echo 'PASS MP79 isolated Node suites'
