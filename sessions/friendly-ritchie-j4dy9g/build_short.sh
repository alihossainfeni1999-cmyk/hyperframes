#!/usr/bin/env bash
# Assemble the 30-second "fake memory" Short in two steps:
#  1) voiceover track: each sentence starts at the beginning of its 5s scene
#  2) video: 6 x 5s clips scaled to 1080x1920, muxed with the track
#  3) animated captions from captions/make_captions.py burned in
set -euo pipefail
cd "$(dirname "$0")"

VO=voiceover/take1_liam.mp3
OUT=final/fake_memory_short.mp4
TMP=final/tmp; mkdir -p "$TMP"

# Sentence boundaries (seconds) measured with silencedetect on take 1
B=(0 3.45 7.37 11.27 16.26 20.69 25.24)

# 1) audio: cut each sentence and pad it to exactly 5 s, then join
for i in 0 1 2 3 4 5; do
  len=$(awk "BEGIN{print ${B[$((i+1))]}-${B[$i]}}")
  # -ss/-t as INPUT options so they cut the source, not the padded output
  ffmpeg -y -loglevel error -ss "${B[$i]}" -t "$len" -i "$VO" \
    -af "apad=whole_dur=5" -ar 48000 -ac 2 "$TMP/a$i.wav"
done
printf "file 'a%d.wav'\n" 0 1 2 3 4 5 > "$TMP/alist.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/alist.txt" -ar 48000 "$TMP/vo_raw.wav"

# Background music (optional): sits ~18 dB under the voice and ducks further
# while the narrator speaks; fades out over the last 1.5 s. Mix then -14 LUFS.
MUSIC=music/background.mp3
if [[ -f "$MUSIC" ]]; then
  ffmpeg -y -loglevel error -i "$TMP/vo_raw.wav" -i "$MUSIC" -filter_complex \
    "[0:a]asplit=2[vo][sc];\
     [1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:30,apad=whole_dur=30,volume=0.22,afade=t=out:st=28.5:d=1.5[m];\
     [m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];\
     [vo][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11" \
    -ar 48000 "$TMP/voice.wav"
else
  ffmpeg -y -loglevel error -i "$TMP/vo_raw.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 "$TMP/voice.wav"
fi

# 2) video: normalise each clip to 1080x1920/30fps/5s with its caption
for i in 0 1 2 3 4 5; do
  ffmpeg -y -loglevel error -i "clips/clip$((i+1)).mp4" -an -t 5 \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
    -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p "$TMP/v$i.mp4"
done
printf "file 'v%d.mp4'\n" 0 1 2 3 4 5 > "$TMP/vlist.txt"
# 3) animated captions (captions/make_captions.py -> captions.ass) burned in once
python3 captions/make_captions.py >/dev/null
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/vlist.txt" -i "$TMP/voice.wav" \
  -vf "ass=captions/captions.ass:fontsdir=/usr/share/fonts/opentype/inter" \
  -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 320k -movflags +faststart -t 30 "$OUT"
rm -rf "$TMP"
echo "Wrote $OUT"
