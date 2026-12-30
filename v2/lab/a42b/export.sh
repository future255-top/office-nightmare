#!/usr/bin/env bash
# From v2/lab/a42b, give the prepared combat14 directory and an output path.
set -euo pipefail
mkdir -p "$2"
out="$(realpath "$2")"
encode=(-an -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -threads 3 -movflags +faststart)
node film.mjs "$1" | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgba -s 1672x1125 -r 60 -i - \
 -filter_complex_threads 2 -filter_complex \
 '[0:v]split=3[a][b][c];[a]crop=1672:941:0:0,scale=1600:900:flags=lanczos,setsar=1[normal];[b]crop=1040:452:316:80,scale=1440:626:flags=lanczos,setsar=1[cut];[c]crop=1440:184:0:941,setsar=1[caption];[cut][caption]vstack=2,setpts=2*PTS[detail]' \
 -map '[normal]' -r 60 "${encode[@]}" "$out/full.mp4" -map '[detail]' -r 30 "${encode[@]}" "$out/detail.mp4"
ffmpeg -v error -threads 3 -i "$out/full.mp4" -y -t 4.85 -filter_complex_threads 2 \
 -filter_complex '[0:v]fps=24,crop=1056:480:272:76,scale=792:360:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 "$out/last.gif"
