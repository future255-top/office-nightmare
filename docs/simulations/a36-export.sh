#!/usr/bin/env bash
# From docs/simulations, give the path to the v14.5 combat14 folder and an output folder.
set -euo pipefail
src="${1:?combat14 assets}"
out="${2:?output directory}"
mkdir -p "$out"
node a36-check.mjs "$src"
node a36-film.mjs "$src" "$out" --preview
raw=(-y -v warning -nostdin -f rawvideo -pixel_format rgba -video_size 1672x942 -framerate 60 -i pipe:0)
base="$out/Aegis_Validacia_dat_R1"
node a36-film.mjs "$src" "$out" | ffmpeg "${raw[@]}" \
 -vf "scale=1920:1080:flags=lanczos:out_color_matrix=bt709,setsar=1,format=yuv420p" \
 -an -c:v libx264 -preset fast -crf 16 -g 60 -threads 5 -colorspace bt709 -color_trc bt709 -color_primaries bt709 \
 -movflags +faststart -metadata title="Aegis · Validácia dát — Office Nightmares" "$base.mp4"
node a36-film.mjs "$src" "$out" --loop | ffmpeg "${raw[@]}" \
 -filter_complex "[0:v]fps=25,scale=800:450:flags=lanczos,setsar=1,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" \
 -an -loop 0 "$base.gif"
for file in "$base.mp4" "$base.gif";do
 ffmpeg -v error -xerror -i "$file" -f null -
 ffprobe -v error -show_entries stream=codec_type,width,height,avg_frame_rate,duration,nb_frames -of csv=p=0 "$file"
done
