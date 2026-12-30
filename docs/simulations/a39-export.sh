#!/usr/bin/env bash
# From docs/simulations, give the path to the v14.5 combat14 folder and an output folder.
set -euo pipefail
src="${1:?combat14 assets}"
out="${2:?output directory}"
mkdir -p "$out"
node a39-check.mjs "$src"
node a39-film.mjs "$src" "$out" --preview

main="$out/Elixir_Schopnosti_R1.mp4"
detail="$out/Elixir_Detail_R1.mp4"
gif="$out/Elixir_Nudzova_obnova_R1.gif"
raw=(-y -v error -nostdin -f rawvideo -pixel_format rgba)
video=(-an -c:v libx264 -preset fast -g 60 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart)

# Limit the lifetime of the drawing surfaces. Only one encoder and a single
# sequence of timestamps span the cuts, including every return attack.
for list in 0,1 2 3,4 5,6 7 8 9 10; do
 node a39-film.mjs "$src" "$out" --main "$list" || exit 1
done | ffmpeg "${raw[@]}" -video_size 1672x942 -framerate 60 -i pipe:0 \
 -vf "scale=1920:1080:flags=lanczos:out_color_matrix=bt709,setsar=1,format=yuv420p" \
 "${video[@]}" -crf 18 -threads 5 -metadata title="Elixir · Všetky schopnosti R1 — Office Nightmares" "$main"
for list in 0 2 7 9; do
 node a39-film.mjs "$src" "$out" --detail "$list" || exit 1
done | ffmpeg "${raw[@]}" -video_size 1672x694 -framerate 60 -i pipe:0 \
 -vf "scale=1672:694:flags=lanczos:out_color_matrix=bt709,setsar=1,format=yuv420p" \
 "${video[@]}" -crf 17 -threads 3 -metadata title="Elixir · Spomalený detail R1 — Office Nightmares" "$detail"
node a39-film.mjs "$src" "$out" --loop | ffmpeg "${raw[@]}" -video_size 1356x506 -framerate 25 -i pipe:0 \
 -filter_complex "[0:v]scale=864:322:flags=lanczos,setsar=1,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" \
 -an -loop 0 "$gif"

verify(){
 ffmpeg -v error -xerror -i "$1" -f null -
 test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$1")" = "$2"
 ffprobe -v error -show_entries stream=codec_type,width,height,avg_frame_rate,duration,nb_frames -of csv=p=0 "$1"
}
verify "$main" 2354
verify "$detail" 1136
verify "$gif" 108
