#!/usr/bin/env bash
# Run in docs/simulations. Pad the odd source height by one row for 4:2:0.
set -euo pipefail
node k25-film.mjs | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1672x941 -framerate 30 -i pipe:0 \
  -an -vf 'pad=1672:942:0:0,scale=out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -crf 15 -preset fast -threads 4 -movflags +faststart \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 "${1:-Karty_v_pohybe_K2_5.mp4}"
