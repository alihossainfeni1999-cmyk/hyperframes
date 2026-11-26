import subprocess
DUR = 554 / 30  # 16.94 s last word + 1.5 s hold
P = 'public/sfx/'; I = 'public/illusion/'
vo = [(I + 'vo1.wav', 0.15), (I + 'vo2.wav', 5.5), (I + 'vo3.wav', 8.2), (I + 'vo4.wav', 11.9), (I + 'vo5.wav', 15.0)]
sfx = [('pop.wav', 2.1, 0.45), ('ding.wav', 2.12, 0.2),                       # PICK A OR B
       ('swish.wav', 4.05, 0.45), ('glitch.wav', 4.3, 0.12), ('riser.wav', 4.6, 0.3),  # blue fade + slide
       (I + 'click.wav', 5.6, 0.9), ('hit.wav', 5.6, 0.75), ('boom.wav', 5.6, 0.4),   # overlap
       ('swish.wav', 7.4, 0.4)]
for k in range(8): sfx.append(('pop.wav', 8.36 + k * 0.07, 0.16))
for k in range(6): sfx.append(('pop.wav', 8.9 + k * 0.07, 0.2))
sfx += [('swish.wav', 11.85, 0.35), ('hit.wav', 12.94, 0.7), ('ding.wav', 12.99, 0.25), ('glitch.wav', 12.99, 0.18),
        ('swish.wav', 14.6, 0.4), ('hit.wav', 15.0, 0.65), ('pop.wav', 15.35, 0.4)]
inputs, f, lab = [], [], []
for i, (fn, st) in enumerate(vo):
    inputs += ['-i', fn]; d = int(st * 1000)
    f.append(f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={d}|{d}[v{i}]')
n = len(vo)
f.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,highpass=f=75,equalizer=f=3200:t=q:w=1:g=2.5,'
         f'acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=4,apad=whole_dur={DUR},asplit=2[vox][key]')
inputs += ['-i', P + 'pad.wav']
f.append(f'[{n}:a]atrim=5:{5 + DUR},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.5,afade=t=in:d=0.6,afade=t=out:st={DUR - 1.2}:d=1.2[pad]')
f.append('[pad][key]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350[duck]')
for j, (fn, st, vol) in enumerate(sfx):
    inputs += ['-i', fn if fn.startswith('public') else P + fn]; d = int(st * 1000)
    f.append(f'[{n + 1 + j}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol},adelay={d}|{d}[s{j}]'); lab.append(f'[s{j}]')
f.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR}[fx]')
f.append(f'[vox][duck][fx]amix=inputs=3:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]')
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(f), '-map', '[out]', I + 'mix_v3.wav'], check=True)
print('ok', len(sfx), 'sfx')
