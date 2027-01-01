#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python3 prepare4.py
mkdir -p .inputs/series4
cd .inputs/mp4
export B4_MODELS=docs/simulations/b4/v21
for policy in steady rotate; do
 for offset in 40000 60000; do
   x="../series4/$policy-$offset"
   MP_OBSERVE="$x.obs" node --import ../../observe3.mjs docs/simulations/b8-campaign/b10-run.mjs "$policy" "$offset" > "$x.raw"
   mv "$x.raw" "../series4/d5-$policy-$offset.jsonl"
   mv "$x.obs" "../series4/obs-$policy-$offset.jsonl"
 done
done
wc -l ../series4/d5-*.jsonl
