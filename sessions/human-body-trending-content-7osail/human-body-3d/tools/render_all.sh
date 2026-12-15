#!/bin/bash
cd /home/user/body3d
TOTAL=$(python3 -c "import json;print(round(json.load(open('src/timeline.json'))['total']*30))")
CH=6000; i=0; s=0
while [ $s -lt $TOTAL ]; do
  e=$((s+CH-1)); [ $e -ge $TOTAL ] && e=$((TOTAL-1))
  f=out/full/part_$(printf %02d $i).mp4
  if [ ! -s $f ]; then
    echo "$(date +%T) START part $i frames $s-$e" >> out/full/progress.log
    npx remotion render src/index.ts Full $f --frames=$s-$e --gl=angle --concurrency=4 --codec=h264 --crf=19 --muted --log=error >> out/full/render.log 2>&1 || { echo "$(date +%T) FAIL part $i" >> out/full/progress.log; exit 1; }
    echo "$(date +%T) DONE part $i" >> out/full/progress.log
  fi
  echo "file 'part_$(printf %02d $i).mp4'" >> out/full/list.tmp
  i=$((i+1)); s=$((e+1))
done
sort -u out/full/list.tmp > out/full/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i out/full/list.txt -c copy out/full/video_only.mp4
ffmpeg -hide_banner -loglevel error -y -i out/full/video_only.mp4 -i out/full_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/Factomind3D-The-Entire-Human-Body.mp4
ffmpeg -hide_banner -loglevel error -y -i out/Factomind3D-The-Entire-Human-Body.mp4 -c:v libx264 -preset medium -crf 25 -c:a copy -movflags +faststart out/Factomind3D-The-Entire-Human-Body-mobile.mp4
echo "$(date +%T) ALL DONE" >> out/full/progress.log
