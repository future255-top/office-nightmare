#!/usr/bin/env bash
# Run in docs/simulations. Only fresh temporary output is created.
set -euo pipefail
out="$(mktemp -d)"
echo "$out"
node k211-check.mjs
for off in 0 60000;do
 list=()
 for n in KeeperI KeeperII HydraI KeeperShield StressI StressII;do
  node k211-run.mjs "$n" "$off" > "$out/$n-$off.json" &
  list+=("$!")
 done
 for p in "${list[@]}";do wait "$p";done
done
node k211-collect.mjs "$out"
for file in k211-strategy.csv k211-pairs.csv k211-cases.json;do cmp "$out/$file" "$file";done
