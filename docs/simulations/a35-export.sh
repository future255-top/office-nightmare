#!/usr/bin/env bash
set -euo pipefail
out="${1:?pass an output directory}"
mkdir -p "$out"
node a35-film.mjs "$out" | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1672x942 -r 60 -i - \
  -vf "format=yuv420p" -an -c:v libx264 -preset fast -crf 15 -threads 5 -movflags +faststart "$out/Chronos_A3_5.mp4"
ffmpeg -v error -xerror -i "$out/Chronos_A3_5.mp4" -f null -
ffprobe -v error -show_entries stream=codec_type,width,height,avg_frame_rate,duration,nb_frames -of csv=p=0 "$out/Chronos_A3_5.mp4"
phone="$out/Chronos_Velka_uzavierka_A3_5.mp4"
ffmpeg -v error -y -i "$out/Chronos_A3_5.mp4" -an -vf 'scale=1280:720:flags=lanczos,setsar=1' \
 -c:v libx264 -pix_fmt yuv420p -crf 16 -preset fast -threads 5 -movflags +faststart "$phone"
ffmpeg -v error -xerror -i "$phone" -f null -
ffprobe -v error -show_entries stream=codec_type,width,height,avg_frame_rate,duration,nb_frames -of csv=p=0 "$phone"
