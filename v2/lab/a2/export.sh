#!/bin/bash
set -eo pipefail
out="${1:-.}"
mkdir -p "$out"
node film.cjs "$out" | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1672x941 -r 30 -i - -vf "pad=1672:942:0:0:color=black,format=yuv420p" -an -c:v libx264 -preset fast -crf 14 -threads 4 -movflags +faststart "$out/Bojisko_A2.mp4"
