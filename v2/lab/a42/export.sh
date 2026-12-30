#!/usr/bin/env bash
# Run in v2/lab/a42. $1 is the v15 combat14 directory, $2 a scratch directory.
set -euo pipefail
dir="$(realpath "$1")"
mkdir -p "$2"
out="$(realpath "$2")"
encode=(-an -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -threads 3 -movflags +faststart)
shot(){
 local i="$1" crop
 crop="$(node film.mjs "$dir" "$i" crop)"
 node film.mjs "$dir" "$i" plate "$out/p$i.png"
 node film.mjs "$dir" "$i" raw | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 1672x941 -r 60 -i - \
  -i "$out/p$i.png" -filter_complex_threads 2 -filter_complex \
  "[0:v]split=2[a][b];[a]scale=1600:900:flags=lanczos,setsar=1[normal];[b]crop=${crop},scale=1440:626:flags=lanczos,setsar=1,pad=1440:810:0:0,format=yuv420p[cut];[cut][1:v]overlay=0:626:eof_action=repeat,setpts=2*PTS[detail]" \
  -map '[normal]' -r 60 "${encode[@]}" "$out/full$i.mp4" -map '[detail]' -r 30 "${encode[@]}" "$out/detail$i.mp4"
}
if [ "$#" -gt 2 ] && [ "$3" != join ]; then shot "$3"; exit; fi
if [ "${3:-}" != join ]; then
 for i in {0..7}; do shot "$i"; done
fi
for series in full detail; do
 printf "file '%s%s.mp4'\n" "$series" 0 "$series" 1 "$series" 2 "$series" 3 "$series" 4 "$series" 5 "$series" 6 "$series" 7 > "$out/$series.txt"
 ffmpeg -loglevel error -y -f concat -safe 1 -i "$out/$series.txt" -c copy -movflags +faststart "$out/$series.mp4"
done
ffmpeg -y -v error -threads 3 -i "$out/full5.mp4" -filter_complex_threads 2 \
  -filter_complex '[0:v]setpts=1.28*PTS,fps=24,crop=1110:482:244:76,scale=800:348:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 "$out/last.gif"
