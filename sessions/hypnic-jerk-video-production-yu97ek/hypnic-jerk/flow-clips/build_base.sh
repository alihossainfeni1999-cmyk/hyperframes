#!/usr/bin/env bash
# Cuts the 7 Google Flow (Veo 3.1) clips to the voiceover timing and joins them into
# remotion-3d/public/flow/base.mp4 (1080x1920, 30fps, 32.6s, no audio).
# uploadN.mp4 = Shot N from the Flow prompts. Trim points were picked frame by frame:
#   shot1 slip off the edge, shot2 leg jerk lands on the 1.1s match cut,
#   shot3 kick lands near 7.2s ("kicks"), shot6 lightning lands on "sparking" (25.5s),
#   shot7 is sped up 1.5x so the clock + sleeping reveal fit 4.86s.
set -euo pipefail
cd "$(dirname "$0")"
V="scale=1080:1920:flags=lanczos,fps=30,setsar=1"
ffmpeg -hide_banner -loglevel error -y \
  -i upload1.mp4 -i upload2.mp4 -i upload3.mp4 -i upload4.mp4 -i upload5.mp4 -i upload6.mp4 -i upload7.mp4 \
  -filter_complex "\
[0:v]trim=start=1.40:duration=1.1,setpts=PTS-STARTPTS,$V[s1];\
[1:v]trim=start=1.13:duration=2.9,setpts=PTS-STARTPTS,$V[s2];\
[2:v]trim=start=1.29:duration=4.6,setpts=PTS-STARTPTS,$V[s3];\
[3:v]trim=start=1.80:duration=5.55,setpts=PTS-STARTPTS,$V[s4];\
[4:v]trim=start=0.15:duration=7.68,setpts=PTS-STARTPTS,$V[s5];\
[5:v]trim=start=1.31:duration=5.91,setpts=PTS-STARTPTS,$V[s6];\
[6:v]trim=start=0.50:duration=7.29,setpts=(PTS-STARTPTS)/1.5,$V[s7];\
[s1][s2][s3][s4][s5][s6][s7]concat=n=7:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p base.mp4
mkdir -p ../../remotion-3d/public/flow
cp base.mp4 ../../remotion-3d/public/flow/base.mp4
echo "built base.mp4"
