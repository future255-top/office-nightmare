#!/usr/bin/env bash
# Node 24, no network. Use an optional absolute directory for raw results.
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
node k212d-check.mjs
for phase in pilot validation journey tune final balance; do
 states=(normal low)
 if [[ "$phase" = journey ]]; then states=(route); fi
 if [[ "$phase" = final || "$phase" = balance ]]; then states+=(route); fi
 for state in "${states[@]}"; do
  pids=()
  for team in 1 0 2 3; do
   case "$phase" in
    balance) cmd=(k212d-final.mjs);;
    tune|final) cmd=("k212d-$phase.mjs");;
    *) cmd=(k212d-series.mjs "$phase");;
   esac
   node "${cmd[@]}" "$state" "$team" "$phase" > "$out/$phase-$state-$team.json" &
   pids+=("$!")
  done
  for pid in "${pids[@]}";do wait "$pid";done
  echo "$phase $state OK"
 done
done
node k212d-report.mjs "$out"
cmp k212d-summary.csv "$out/k212d-summary.csv"
echo 'PASS K2.12d'
