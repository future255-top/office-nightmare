#!/usr/bin/env bash
# Node 24, no dependencies. Optional argument keeps the JSON and per-team CSV.
set -euo pipefail
cd "$(dirname "$0")"
if [[ $# -eq 0 ]]; then
 out="$(mktemp -d)"
 trap 'rm -rf -- "$out"' EXIT
else
 out="$1"
 mkdir -p "$out"
fi
node k212c-check.mjs
for stage in pilot confirm light; do
 jobs=(B-normal B-low C-normal C-low t-normal t-low x-normal x-low d-normal d-low d-hydra)
 if [[ "$stage" != pilot ]]; then jobs+=(joint-normal joint-low joint-hydra); fi
 pids=()
 for job in "${jobs[@]}"; do
  node k212c-series.mjs "$stage" "${job%-*}" "${job#*-}" > "$out/$stage-$job.json" &
  pids+=("$!")
 done
 for pid in "${pids[@]}"; do wait "$pid"; done
 echo "$stage OK"
done
node k212c-report.mjs "$out"
cmp k212c-summary.csv "$out/k212c-summary.csv"
echo 'PASS K2.12c'
pids=()
for state in normal low; do
 for test in ember aegis; do
  node k212c-extra.mjs "$state" "$test" > "$out/$state-$test.json" &
  pids+=("$!")
 done
done
for pid in "${pids[@]}"; do wait "$pid"; done
node k212c-extra-report.mjs "$out"
cmp k212c-extra.txt "$out/k212c-extra.txt"
echo 'PASS K2.12c follow-up'
