#!/usr/bin/env bash
# Run in docs/simulations. Only fresh temporary output is created.
set -euo pipefail
out="$(mktemp -d)"
echo "$out"
node k211-check.mjs
node k212-check.mjs
for state in normal low; do
 list=()
 for team in 0 1 2 3;do
  node k212-run.mjs "$team" "$state" > "$out/$team-$state.json" &
  list+=("$!")
 done
 if [[ "$state" == normal ]];then
  node k212-run.mjs 0 hydra > "$out/0-hydra.json" &
  list+=("$!")
 fi
 for p in "${list[@]}";do wait "$p";done
done
node k212-report.mjs "$out"
for file in k212-trials.csv k212-summary.csv k212-pairs.csv;do cmp "$file" "$out/$file";done
