import subprocess
DUR = 22.0
P = 'public/sfx/'; I = 'public/illusion/'
vo = [(I + 'vo1.wav', 0.15), (I + 'vo2.wav', 6.3), (I + 'vo3.wav', 9.6), (I + 'vo4.wav', 14.6), (I + 'vo5.wav', 18.3)]
sfx = [('hit.wav', 0.04, 0.8), ('boom.wav', 0.05, 0.45), ('glitch.wav', 0.15, 0.3), ('pop.wav', 0.35, 0.35), ('pop.wav', 0.5, 0.35)]
for s in (2.0, 3.0, 4.0):
    sfx += [('pop.wav', s, 0.45), ('ding.wav', s + 0.02, 0.18)]
sfx += [('swish.wav', 4.6, 0.45), ('glitch.wav', 5.0, 0.12), ('riser.wav', 6.45, 0.3),
        (I + 'click.wav', 8.0, 0.9), ('hit.wav', 8.0, 0.75), ('boom.wav', 8.0, 0.4),
        ('swish.wav', 8.85, 0.4)]
for k in range(8): sfx.append(('pop.wav', 11.0 + k * 0.07, 0.16))
for k in range(6): sfx.append(('pop.wav', 11.9 + k * 0.07, 0.2))
sfx += [('swish.wav', 13.9, 0.4), ('hit.wav', 14.4, 0.7), ('ding.wav', 14.45, 0.25), ('glitch.wav', 14.45, 0.18),
        ('swish.wav', 17.5, 0.4), ('hit.wav', 18.0, 0.65), ('pop.wav', 18.6, 0.4)]
inputs, f, lab = [], [], []
for i, (fn, st) in enumerate(vo):
    inputs += ['-i', fn]; d = int(st * 1000)
    f.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={d}|{d}[v{i}]')
n = len(vo)
f.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,highpass=f=75,equalizer=f=3200:t=q:w=1:g=2.5,'
         f'acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=4,apad=whole_dur={DUR},asplit=2[vox][key]')
inputs += ['-i', P + 'pad.wav']
f.append(f'[{n}:a]atrim=5:{5 + DUR},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.5,afade=t=in:d=0.6,afade=t=out:st={DUR - 1.5}:d=1.5[pad]')
f.append('[pad][key]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350[duck]')
for j, (fn, st, vol) in enumerate(sfx):
    inputs += ['-i', fn if fn.startswith('public') else P + fn]; d = int(st * 1000)
    f.append(f'[{n + 1 + j}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[s{j}]'); lab.append(f'[s{j}]')
f.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR}[fx]')
f.append(f'[vox][duck][fx]amix=inputs=3:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]')
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(f), '-map', '[out]', I + 'mix_v2.wav'], check=True)
print('ok', len(sfx), 'sfx')
