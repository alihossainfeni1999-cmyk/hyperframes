"""Broadcast-style audio mix for the demo: clean voice, ducked music, SFX, YouTube loudness.

Usage: python3 tools/mix_audio.py out/mix.wav
Timeline numbers mirror src/Demo.tsx.
"""
import subprocess, sys

OUT = sys.argv[1]
DUR = 78.5
FPS = 30
S2 = 39.7
HORN = 48.25
FREEZE = 70.0

clamp = lambda x, a=0.0, b=1.0: min(b, max(a, x))
ramp = lambda t, a, b: clamp((t - a) / (b - a))
smooth = lambda x: x * x * (3 - 2 * x)
lerp = lambda a, b, x: a + (b - a) * x
bpm = lambda t: lerp(66, 128, smooth(ramp(t, 13.9 + S2, 16 + S2)))
sim = lambda t: 1 - smooth(ramp(t, FREEZE - 0.2, FREEZE + 0.6))

beats, acc, last, x = [], 0.0, 0, 0.0
while x < DUR:
    acc += bpm(x) / 60 * sim(x) / FPS
    if int(acc) > last:
        last = int(acc)
        if 53.8 < x < FREEZE:
            beats.append(round(x, 3))
    x += 1 / FPS

# (file, start_seconds, trim_start, volume)
voice = [('public/vo/s01.mp3', 0.5, 0.0), ('public/vo/s02.mp3', S2 + 2.1, 2.1)]
sfx = [('public/sfx/whoosh.wav', 16.8, 0.30), ('public/sfx/whoosh.wav', 33.6, 0.25),
       ('public/sfx/horn.wav', HORN, 0.38), ('public/sfx/freeze.wav', FREEZE - 0.1, 0.25),
       ('public/sfx/whoosh.wav', 72.6, 0.40)] + [('public/sfx/beat.wav', b, 0.22) for b in beats]

inputs, filters = [], []
for i, (f, start, trim) in enumerate(voice):
    inputs += ['-i', f]
    d = int(start * 1000)
    # trim leading silence, short fades at the joins (no clicks), place on timeline
    filters.append(f'[{i}:a]atrim=start={trim},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,areverse,afade=t=in:d=0.12,areverse,'
                   f'aformat=sample_rates=48000:channel_layouts=stereo,adelay={d}|{d}[v{i}]')
n = len(voice)
# Voice chain: clean low end, gentle presence, smooth compression, de-harsh
filters.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,'
               'highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=2.5,'
               'equalizer=f=7500:t=q:w=2:g=-1.5,'
               'acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=4,'
               f'apad=whole_dur={DUR},asplit=2[vox][key]')
# Music bed ducked by the voice (sidechain)
mi = n
inputs += ['-i', 'public/sfx/pad.wav']
filters.append(f'[{mi}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.55,'
               f'afade=t=out:st={DUR - 3}:d=3,apad=whole_dur={DUR}[pad]')
filters.append('[pad][key]sidechaincompress=threshold=0.02:ratio=10:attack=40:release=450:makeup=1[duck]')
# SFX
sfx_labels = []
for k, (f, start, vol) in enumerate(sfx):
    idx = mi + 1 + k
    inputs += ['-i', f]
    d = int(start * 1000)
    filters.append(f'[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[s{k}]')
    sfx_labels.append(f'[s{k}]')
filters.append(''.join(sfx_labels) + f'amix=inputs={len(sfx_labels)}:normalize=0,apad=whole_dur={DUR}[fx]')
# Final mix + YouTube loudness (-14 LUFS, -1.5 dBTP)
filters.append(f'[vox][duck][fx]amix=inputs=3:normalize=0,atrim=0:{DUR},'
               'loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]')

cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(filters), '-map', '[out]', '-ac', '2', OUT]
subprocess.run(cmd, check=True)
print('beats', len(beats), 'wrote', OUT)
