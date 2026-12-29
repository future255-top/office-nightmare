#!/bin/bash
set -eu
mkdir -p review
if [ "${1:-}" != mux ]; then
node r3/first.cjs
node r3/runner.cjs render shield origin cast hope twelve end
fi
printf "file '%s.mp4'\n" first render shield origin cast hope twelve end > r3/list.txt
ffmpeg -v error -y -f concat -safe 0 -i r3/list.txt -i source/Office_Nightmares_Prolog_V1.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -t 240 -movflags +faststart "${OUT:-Office_Nightmares_Prolog_V3.mp4}"
