#!/usr/bin/env bash
# Run in v2/lab/a43 with combat14 and a separate output directory.
set -euo pipefail
mkdir -p "$2"
out="$(realpath "$2")"
encode=(-an -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -threads 4 -movflags +faststart)
raw=(-v error -y -f rawvideo -pix_fmt rgba -r 60)
node film.mjs "$1" "$out" full | ffmpeg "${raw[@]}" -s 3344x1882 -i - \
 -filter_threads 2 -vf 'scale=1600:900:flags=lanczos,setsar=1' "${encode[@]}" "$out/full.mp4"
ffmpeg -v error -y -i "$out/board-2x.png" -vf 'scale=1672:941:flags=lanczos' -frames:v 1 "$out/board-aa.png"
node still.mjs "$1" "$out"
node film.mjs "$1" "$out" detail | ffmpeg "${raw[@]}" -s 1504x846 -i - \
 -filter_threads 2 -vf 'scale=1440:810:flags=lanczos,setsar=1' "${encode[@]}" "$out/detail.mp4"
ffmpeg -v error -threads 3 -i "$out/detail.mp4" -y -t 6 -filter_complex_threads 2 \
 -filter_complex '[0:v]fps=24,scale=752:423:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 "$out/clock.gif"
