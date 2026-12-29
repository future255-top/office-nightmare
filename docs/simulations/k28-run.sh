#!/usr/bin/env bash
# Execute both seed groups, then generate the checked, deterministic CSV.
set -euo pipefail
out="${1:?pass an output directory}"
mkdir -p "$out"
for base in 30000 50000; do
  jobs=()
  for kind in plan first greedy rush; do
    node k28-run.mjs "$kind" "$base" > "$out/$kind-$base.json" &
    jobs+=("$!")
  done
  for pid in "${jobs[@]}"; do wait "$pid"; done
done
node k28-report.mjs "$out"
