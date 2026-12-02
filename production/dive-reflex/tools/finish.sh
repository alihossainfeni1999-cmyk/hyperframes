#!/usr/bin/env bash
# Final assembly: subtle bloom (bright areas -> blur -> screen blend), mux the mix,
# export YouTube Shorts MP4 (1080x1920, 30 fps, H.264 High, AAC 48 kHz).
set -euo pipefail
RAW="$1"; MIX="$2"; OUT="$3"
ffmpeg -v error -y -i "$RAW" -i "$MIX" -filter_complex \
 "[0:v]format=gbrp,split[base][hi];[hi]colorlevels=rimin=0.62:gimin=0.62:bimin=0.62,gblur=sigma=22[glow];[base][glow]blend=all_mode=screen:all_opacity=0.55,format=yuv420p[v]" \
 -map "[v]" -map 1:a -c:v libx264 -profile:v high -preset slow -crf 17 -r 30 -pix_fmt yuv420p \
 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
