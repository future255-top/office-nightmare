#!/usr/bin/env bash
# Run in v2/lab/a46 with paths to combat14 and the output folder.
set -euo pipefail
dir="$(realpath "$1")"
mkdir -p "$2"
out="$(realpath "$2")"
encode=(-an -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -threads 2 -movflags +faststart)
shot(){
 local i="$1" mode="$2" size=2368x1332 scale='scale=1600:900:flags=lanczos,setsar=1'
 if [ "$mode" = detail ]; then size=1600x900; scale=setsar=1; fi
 node film.mjs "$dir" "$out" "$i" "$mode" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s "$size" -r 60 -i - \
   -filter_threads 2 -vf "$scale" "${encode[@]}" "$out/$mode$i.mp4"
}
if [ "$#" -gt 3 ]; then shot "$3" "$4"; exit; fi
if [ "${3:-}" != join ]; then
 for i in {0..4}; do shot "$i" full; shot "$i" detail; done
fi
node film.mjs "$dir" "$out" 0 slate
# The two alternative endings have identical clocks, scale and rate.
ffmpeg -v error -y -i "$out/detail0.mp4" -i "$out/detail1.mp4" -i "$out/slate.png" -filter_complex_threads 2 \
 -filter_complex '[0:v]crop=1600:608:0:0,scale=768:292:flags=lanczos,setsar=1[a];[1:v]crop=1600:608:0:0,scale=768:292:flags=lanczos,setsar=1[b];[2:v]fps=60,pad=1600:900,tpad=stop_mode=clone:stop=-1[bg];[bg][a]overlay=22:318:shortest=1[c];[c][b]overlay=810:318:shortest=1,setsar=1' \
 "${encode[@]}" "$out/compare.mp4"
for m in full detail; do
 {
  if [ "$m" = detail ]; then echo "file 'compare.mp4'"; fi
  printf "file '%s%s.mp4'\n" "$m" 0 "$m" 1 "$m" 2 "$m" 3 "$m" 4
 } > "$out/$m.txt"
 ffmpeg -loglevel error -y -f concat -safe 1 -i "$out/$m.txt" -c copy -movflags +faststart "$out/$m.mp4"
done
# Narrow screens: stack the two equal crops. Keep the holder labels
# from the comparison, at two thirds of the normal speed.
ffmpeg -v error -y -i "$out/compare.mp4" -filter_complex_threads 2 \
 -filter_complex '[0:v]trim=start=0.56:end=7.36,setpts=0.75*(PTS-STARTPTS),fps=24,split[l][r];[l]crop=788:432:12:200[l1];[r]crop=788:432:800:200[r1];[l1][r1]vstack,scale=660:724:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 "$out/signature.gif"
