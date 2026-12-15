#!/usr/bin/env bash
# Bengali version: same 7 Flow clips cut to the Bengali voiceover timing
# (voiceovers/hypnic-jerk-bn.mp3) -> remotion-3d/public/flow/base_bn.mp4 (38.4s).
#   shot3 kick lands on "ঝাঁকি" (~7.2s), shot5 is slowed to fill 10.07s,
#   shot6 lightning lands on "তাতেই" (~29.9s), shot7 sped up 1.25x.
set -euo pipefail
cd "$(dirname "$0")"
V="scale=1080:1920:flags=lanczos,fps=30,setsar=1"
ffmpeg -hide_banner -loglevel error -y \
  -i upload1.mp4 -i upload2.mp4 -i upload3.mp4 -i upload4.mp4 -i upload5.mp4 -i upload6.mp4 -i upload7.mp4 \
  -filter_complex "\
[0:v]trim=start=1.40:duration=1.1,setpts=PTS-STARTPTS,$V[s1];\
[1:v]trim=start=1.13:duration=2.9,setpts=PTS-STARTPTS,$V[s2];\
[2:v]trim=start=1.27:duration=5.8,setpts=PTS-STARTPTS,$V[s3];\
[3:v]trim=start=1.80:duration=5.44,setpts=PTS-STARTPTS,$V[s4];\
[4:v]trim=start=0.02:duration=8.0,setpts=(PTS-STARTPTS)*1.25875,$V[s5];\
[5:v]trim=start=0.44:duration=7.25,setpts=PTS-STARTPTS,$V[s6];\
[6:v]trim=start=0.50:duration=7.29,setpts=(PTS-STARTPTS)/1.2483,$V[s7];\
[s1][s2][s3][s4][s5][s6][s7]concat=n=7:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p base_bn.mp4
mkdir -p ../../remotion-3d/public/flow
cp base_bn.mp4 ../../remotion-3d/public/flow/base_bn.mp4
echo "built base_bn.mp4"
