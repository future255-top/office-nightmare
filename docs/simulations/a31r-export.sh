#!/usr/bin/env bash
set -euo pipefail
out="${1:?pass an output directory}"
mkdir -p "$out"
node a31-film.mjs "$out" --r2 | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1672x942 -r 60 -i - \
  -vf "format=yuv420p" -an -c:v libx264 -preset fast -crf 15 -threads 5 -movflags +faststart "$out/Chronos_A3_1_R2.mp4"
ffmpeg -v error -xerror -i "$out/Chronos_A3_1_R2.mp4" -f null -
ffprobe -v error -show_entries stream=codec_type,width,height,avg_frame_rate,duration,nb_frames -of csv=p=0 "$out/Chronos_A3_1_R2.mp4"
