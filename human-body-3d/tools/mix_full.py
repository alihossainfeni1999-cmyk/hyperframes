"""Audio for the full video: voice clips on the timeline, ducked ambient score, SFX, -14 LUFS.

Usage: python3 tools/mix_full.py out/full_mix.wav
"""
import json, subprocess, sys

OUT = sys.argv[1]
TL = json.load(open('src/timeline.json'))
W = json.load(open('src/words.json'))
DUR = TL['total']
S = {s['id']: s for s in TL['scenes']}

def word_t(sid, prefix):
    for a, b, w in W.get(sid, []):
        if w.lower().strip('.,').startswith(prefix):
            return S[sid]['start'] + a
    return None

# long ambient score (A minor pad, slow movement) generated to full length
pad = 'out/pad_full.wav'
expr = ("0.18*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.07*t))+0.12*sin(2*PI*164.81*t)*(0.6+0.4*sin(2*PI*0.05*t+1))"
        "+0.10*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.09*t+2))+0.06*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.04*t+3))"
        "+0.05*sin(2*PI*196*t)*(0.5+0.5*sin(2*PI*0.031*t+5))+0.04*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.06*t+4))")
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f"aevalsrc='{expr}':s=48000:d={DUR}",
                '-af', f'lowpass=f=900,aecho=0.8:0.7:600|1200:0.35|0.25,afade=t=in:d=4,afade=t=out:st={DUR - 6}:d=6', '-ac', '2', pad], check=True)

inputs, filt, vlabels = [], [], []
for k, s in enumerate(TL['scenes']):
    inputs += ['-i', f"public/voc/{s['id']}.wav"]
    d = int(s['start'] * 1000)
    filt.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.02,areverse,afade=t=in:d=0.08,areverse,adelay={d}|{d}[v{k}]')
    vlabels.append(f'[v{k}]')
n = len(vlabels)
filt.append(''.join(vlabels) + f'amix=inputs={n}:normalize=0,'
            'highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=7500:t=q:w=2:g=-1.5,'
            f'acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=4,apad=whole_dur={DUR},asplit=2[vox][key]')
inputs += ['-i', pad]
filt.append(f'[{n}:a]volume=0.55,apad=whole_dur={DUR}[pad]')
filt.append('[pad][key]sidechaincompress=threshold=0.02:ratio=10:attack=40:release=450:makeup=1[duck]')

sfx = []
for s in TL['scenes']:
    if s['visual'] == 'chapter':
        sfx.append(('public/sfx/whoosh.wav', s['start'] - 0.5, 0.35))
for sid in ('s02', 's33'):
    h = word_t(sid, 'horn')
    if h:
        sfx.append(('public/sfx/horn.wav', h, 0.38))
f = word_t('s02', 'freeze')
if f:
    sfx.append(('public/sfx/freeze.wav', f, 0.25))
# heartbeat bed under the heart scenes
for sid in ('s06', 's07'):
    s = S[sid]
    t = s['start'] + 0.5
    while t < s['start'] + s['dur'] - 0.5:
        sfx.append(('public/sfx/beat.wav', t, 0.16))
        t += 60 / 68
sfx.append(('public/sfx/whoosh.wav', DUR - 5.2, 0.45))
# --- trending hit effects: riser -> BOOM on title & every chapter card ---
hits = [1.45] + [s['start'] - 0.05 for s in TL['scenes'] if s['visual'] == 'chapter']
for h in hits:
    sfx.append(('public/sfx/riser.wav', h - 1.55, 0.32))
    sfx.append(('public/sfx/boom.wav', h, 0.55))
sfx.append(('public/sfx/glitch.wav', 1.5, 0.22))
for sid in ('s02', 's33'):
    h = word_t(sid, 'horn')
    if h:
        sfx.append(('public/sfx/drop.wav', h + 0.05, 0.45))
uf = word_t('s32', 'unfreeze')
if uf:
    sfx.append(('public/sfx/revwhoosh.wav', uf - 1.1, 0.35))
    sfx.append(('public/sfx/boom.wav', uf, 0.45))
if f:
    sfx.append(('public/sfx/boom.wav', f, 0.4))
# soft pop when each scene label / organ callout appears
ANCH = {'heart','heartbeat','lungs','alveoli','brain','neurons','brainsleep','gut','gutbrain','liver','kidneys','eye','stress'}
for s in TL['scenes']:
    if s['visual'] in ('chapter', 'title'):
        continue
    sfx.append(('public/sfx/pop.wav', s['start'] + 0.4, 0.18))
    if s['visual'] in ANCH:
        sfx.append(('public/sfx/pop.wav', s['start'] + 1.65, 0.14))
lab = []
for j, (fn, st, vol) in enumerate(sfx):
    idx = n + 1 + j
    inputs += ['-i', fn]
    d = int(max(0, st) * 1000)
    filt.append(f'[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[s{j}]')
    lab.append(f'[s{j}]')
filt.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR}[fx]')
filt.append(f'[vox][duck][fx]amix=inputs=3:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]')
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(filt), '-map', '[out]', '-ac', '2', OUT], check=True)
print('wrote', OUT, 'sfx', len(sfx))
