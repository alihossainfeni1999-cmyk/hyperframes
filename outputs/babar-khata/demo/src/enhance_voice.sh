#!/bin/sh
# Usage: enhance_voice.sh in.mp3 out.mp3  — slows 12% (formant-preserving) and cleans up Ali Hossain voice
ffmpeg -v error -y -i "$1" -af "highpass=f=75,rubberband=tempo=0.88:pitchq=quality:window=long:formant=preserved,equalizer=f=130:t=q:w=1:g=2,equalizer=f=380:t=q:w=1.2:g=-4,equalizer=f=800:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.4:g=5,highshelf=f=7500:g=4,aexciter=amount=1.5:drive=6:blend=0:freq=6000,deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,alimiter=limit=0.89" -ar 44100 -b:a 192k "$2"
