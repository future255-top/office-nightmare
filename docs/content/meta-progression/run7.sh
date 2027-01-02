#!/usr/bin/env bash
# All scratch data belongs to this invocation. External roots are read only.
set -euo pipefail
if [[ $# != 8 ]]; then
 echo 'bash run7.sh B1114E BD67 KS72 GIT_OR_MP52_INPUTS B1112C BD55 KS60 MP79' >&2
 exit 2
fi
root=$(cd "$(dirname "$0")" && pwd)
export ON_ENGINE=$(realpath "$1") ON_BD=$(realpath "$2") ON_KS=$(realpath "$3")
legacy=$(realpath "$4")
old_engine=$(realpath "$5")
old_bd=$(realpath "$6")
old_ks=$(realpath "$7")
export ON_MP79=$(realpath "$8")
orig="$ON_MP79/docs/content/meta-progression"
if [[ -n ${ON_MP79_CACHE:-} ]]; then ON_MP79_CACHE=$(realpath "$ON_MP79_CACHE"); fi
if [[ -n ${ON_NEXT_BD:-} ]]; then ON_NEXT_BD=$(realpath "$ON_NEXT_BD"); fi
if [[ -n ${ON_NEXT_KS:-} ]]; then ON_NEXT_KS=$(realpath "$ON_NEXT_KS"); fi
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export ON_CACHE="$tmp/cache"
mkdir "$tmp/own" "$tmp/old" "$ON_CACHE"
cp "$root"/*.{mjs,py,sh,json,jsonl,md,sha256} "$tmp/own/"
cp "$orig"/*.{mjs,py,sh,json,jsonl,md,sha256} "$tmp/old/"
cd "$tmp/own"
python3 refs7.py
(cd ../old; sha256sum -c --quiet ../own/mp79.sha256
 ON_ENGINE="$old_engine" ON_BD="$old_bd" ON_KS="$old_ks" python3 refs6.py)
if [[ -d "$legacy/mp4" && -d "$legacy/series4" ]]; then
 mkdir .inputs
 cp -R "$legacy/mp4" "$legacy/series4" .inputs/
 python3 prepare4.py
else
 python3 prepare4.py "$legacy"
 bash d5-4.sh
fi
(cd .inputs/series4; sha256sum -c ../../d5-4.sha256)
ln -s "$tmp/own/.inputs" "$tmp/old/.inputs"
case "${ON_SUITE:-all}" in
 all)
   bash ../old/run6.sh "$old_engine" "$old_bd" "$old_ks" "$tmp/own/.inputs"
   (cd "$ON_ENGINE"; export B4_MODELS=docs/simulations/b4/v21
    node v2/campaign/check-slot-story.mjs
    node --test --test-concurrency=2 v2/campaign/test*.mjs)
   ;;
 current|browser|inputs) ;;
 *) echo 'unknown ON_SUITE' >&2; exit 2 ;;
esac
if [[ -n ${ON_MP79_CACHE:-} ]]; then
 while read -r hash file; do cp "$ON_MP79_CACHE/$file" "$ON_CACHE/";done <fixtures7.sha256
else
 (cd ../old; export ON_ENGINE="$old_engine" ON_BD="$old_bd" ON_KS="$old_ks"
  node route5.mjs 3 4 5 6
  node route6.mjs
  node three6.mjs
  node joint6.mjs 0)
fi
(cd "$ON_CACHE";sha256sum -c "$tmp/own/fixtures7.sha256")
if [[ ${ON_SUITE:-all} == inputs ]];then exit 0;fi
if [[ ${ON_SUITE:-all} == browser ]];then
 node --input-type=module -e 'import {walk} from "./route7.mjs";await walk(0,8)' run7.sh
 python3 -B browser7.py
 exit 0
fi
node route7.mjs
node makeThree7.mjs
# The bridge consumes the actual journal saved by joint7.
node --test joint7.test.mjs
node --test --test-concurrency=2 $(printf '%s\n' *7.test.mjs | grep -v '^joint7\.test\.mjs$') import6.test.mjs cache6.test.mjs imports4.test.mjs
node demo7.mjs
node trace7.mjs
cmp "$ON_CACHE/trace7.jsonl" trace7.jsonl
node stress7.mjs
cmp "$ON_CACHE/faults7.json" faults7.json
node bench7.mjs
cat "$ON_CACHE/perf7.json"
node pair7.mjs
echo
python3 -B browser7.py || {
 code=$?
 if [[ $code != 77 ]];then exit "$code";fi
 echo 'UNVERIFIED browser IndexedDB (exit 77)' >&2
}
if [[ -n ${ON_NEXT_BD:-} || -n ${ON_NEXT_KS:-} ]];then
 (export ON_BD="${ON_NEXT_BD:-$ON_BD}" ON_KS="${ON_NEXT_KS:-$ON_KS}"
  echo "EXPERIMENTAL $ON_BD $ON_KS"
  node --test joint7.test.mjs
  node --test bridge7.test.mjs)
fi
python3 refs7.py
echo 'PASS MP93 Node'
