#!/usr/bin/env bash
# No checkout or deployment. Run from a clone containing all three commits.
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in
  '') bash d5-4.sh ;;
  --cached) python3 prepare4.py ;;
  *) echo "usage: bash run4.sh [--cached]" >&2; exit 2 ;;
esac
(cd .inputs/series4 && sha256sum -c ../../d5-4.sha256)
(
  cd .inputs/mp4
  export B4_MODELS=docs/simulations/b4/v21
  node docs/content/kitchen-story/check-sources.mjs ../../catalog.mjs docs/content/combat-dialogues/story.mjs
  node v2/campaign/build-recipes.mjs --check
  node v2/campaign/build-mastery.mjs --check
  node --test --test-concurrency=3 v2/campaign/test*.mjs docs/content/kitchen-story/*.test.mjs docs/content/combat-dialogues/*.test.mjs docs/loading/tips.test.mjs docs/simulations/b8-campaign/b10-*.test.mjs
)
ON_MP3=1 ON_MP4=1 node --import ./regression4.mjs --test --test-concurrency=3 meta.test.mjs reliability.test.mjs *3.test.mjs *4.test.mjs
ON_MP4=1 node --import ./regression4.mjs campaigns3.mjs
node faults4.mjs
node bench4.mjs
if python3 -c 'import playwright.sync_api' 2>/dev/null; then
  python3 browser3.py || {
    code=$?
    if [ "$code" != 77 ]; then exit "$code"; fi
    echo 'UNVERIFIED browser IndexedDB (Chromium missing)' >&2
  }
else
  echo 'UNVERIFIED browser IndexedDB (Playwright missing)' >&2
fi
python3 prepare4.py
