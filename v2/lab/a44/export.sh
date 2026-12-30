#!/usr/bin/env bash
# From v2/lab/a44. $1 points to v15 combat14. $2 is the export directory.
set -euo pipefail
dir="$(realpath "$1")"
mkdir -p "$2"
out="$(realpath "$2")"
encode=(-an -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -threads 2 -movflags +faststart)
shot(){
 local i="$1" mode="$2" size=2368x1332 scale='scale=1600:900:flags=lanczos,setsar=1'
 if [ "$mode" = detail ]; then size=1440x960; scale=setsar=1; fi
 node film.mjs "$dir" "$out" "$i" "$mode" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s "$size" -r 60 -i - \
   -filter_threads 2 -vf "$scale" "${encode[@]}" "$out/$mode$i.mp4"
}
if [ "$#" -gt 3 ]; then shot "$3" "$4"; exit; fi
if [ "${3:-}" != join ]; then
 for i in {0..3}; do shot "$i" full; shot "$i" detail; done
fi
for m in full detail; do
 printf "file '%s%s.mp4'\n" "$m" 0 "$m" 1 "$m" 2 "$m" 3 > "$out/$m.txt"
 ffmpeg -loglevel error -y -f concat -safe 1 -i "$out/$m.txt" -c copy -movflags +faststart "$out/$m.mp4"
done
# Real-time fight remains at 60 fps. The short loop shows two impacts
# at 0.75 speed. Captions are only in the half-speed inspection MP4.
ffmpeg -v error -threads 3 -i "$out/full.mp4" -y -t 7.111111 -filter_complex_threads 2 \
 -filter_complex '[0:v]setpts=4*PTS/3,fps=24,crop=1264:478:160:76,scale=842:318:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 "$out/pressure.gif"
