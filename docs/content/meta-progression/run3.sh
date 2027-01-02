#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in
  '') sh run-d5.sh ;;
  --cached) python3 prepare3.py ;;
  *) echo 'bash run3.sh [--cached]' >&2; exit 64 ;;
esac
sha256sum -c d5-3.sha256
node mapping3.mjs
(
 cd .inputs/mp3 && export B4_MODELS=docs/simulations/b4/v21 && node --test v2/campaign/test*.mjs docs/content/combat-dialogues/{safe,adapter,memory,relationships,timing,context,selector,catalog}.test.mjs docs/content/kitchen-story/{story,kitchen}.test.mjs docs/loading/tips.test.mjs docs/simulations/b8-campaign/b10-{boundaries,rewards}.test.mjs
)
ON_MP3=1 node --test meta.test.mjs reliability.test.mjs *3.test.mjs
node campaigns3.mjs
node longevity3.mjs
echo 'PASS MP25–37 offline. Browser is a separate test.'
