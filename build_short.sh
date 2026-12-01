#!/usr/bin/env bash
# Assemble the 30-second "fake memory" Short:
# 6 x 5s clips (clips/clip1.mp4..clip6.mp4) + voiceover, each sentence
# aligned to the start of its scene, plus bold captions. Output 1080x1920 H.264.
set -euo pipefail
cd "$(dirname "$0")"

VO=voiceover/take1_liam.mp3
FONT=/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf
OUT=final/fake_memory_short.mp4
mkdir -p final

# Voiceover sentence boundaries (seconds), measured with silencedetect on take 1
B=(0 3.45 7.37 11.27 16.26 20.69 25.24)
CAPS=("IS IT REAL?" "NOT A VIDEO" "REBUILT EVERY TIME" "BLUE... OR RED?" "NEVER HAPPENED" "WHICH ONE?")

inputs=(); filters=""; vlabels=""; alabels=""
for i in 0 1 2 3 4 5; do
  n=$((i+1))
  inputs+=(-i "clips/clip${n}.mp4")
  filters+="[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,trim=duration=5,setpts=PTS-STARTPTS,"
  filters+="drawtext=fontfile=${FONT}:text='${CAPS[$i]}':fontsize=84:fontcolor=white:borderw=8:bordercolor=black@0.85:x=(w-text_w)/2:y=h*0.72:enable='gte(t,0.15)'[v${i}];"
  vlabels+="[v${i}]"
done
filters+="${vlabels}concat=n=6:v=1:a=0[vout];"

inputs+=(-i "$VO")
for i in 0 1 2 3 4 5; do
  s=${B[$i]}; e=${B[$((i+1))]}; d=$((i*5000))
  filters+="[6:a]atrim=${s}:${e},asetpts=PTS-STARTPTS,adelay=${d}|${d}[a${i}];"
  alabels+="[a${i}]"
done
filters+="${alabels}amix=inputs=6:normalize=0,apad,atrim=0:30,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"

ffmpeg -y -hide_banner -loglevel error "${inputs[@]}" -filter_complex "$filters" \
  -map "[vout]" -map "[aout]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -t 30 "$OUT"
echo "Wrote $OUT"
