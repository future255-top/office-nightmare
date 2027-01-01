#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 prepare3.py
cd .inputs/mp3 && export B4_MODELS=docs/simulations/b4/v21 && for policy in steady rotate; do for offset in 40000 60000; do MP_OBSERVE="../obs-$policy-$offset.jsonl" node --import ../../observe3.mjs docs/simulations/b8-campaign/b10-run.mjs "$policy" "$offset" > "../d5-$policy-$offset.tmp" && mv "../d5-$policy-$offset.tmp" "../d5-$policy-$offset.jsonl" || exit 1; done; done; wc -l ../d5-*.jsonl
