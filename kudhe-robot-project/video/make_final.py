"""Mix audio (narration + rain + music pad + knock) and encode the final MP4.
python3 make_final.py <frames_dir> <voice_dir> <out.mp4>"""
import json, os, subprocess, sys
frames, voice, out = sys.argv[1:4]
tl = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json')))
T = tl['total']; sc = tl['scenes']
ins, fl, lab = [], [], []
import glob
def find_audio(d, i):
    return sorted(p for p in glob.glob(os.path.join(d, f'scene{i}.*')) if p.rsplit('.', 1)[-1].lower() in ('mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac'))[0]
for s in sc:
    ins += ['-i', find_audio(voice, s['i'])]
for k, s in enumerate(sc):
    fl.append(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={int(s['voice_at']*1000)}|{int(s['voice_at']*1000)},volume=1.6[v{k}]")
    lab.append(f'[v{k}]')
fl.append(''.join(lab) + f'amix=inputs={len(sc)}:normalize=0,apad=whole_dur={T}[narr]')
# music pad (Am - F - C - G, 6s each) synthesised
chords = [(220, 261.63, 329.63), (174.61, 220, 261.63), (130.81, 196, 261.63), (196, 246.94, 293.66)]
expr = '+'.join(f"if(between(mod(t,24),{6*i},{6*i+6}),{'+'.join(f'0.5*sin(2*PI*{f}*t)' for f in c)},0)" for i, c in enumerate(chords))
ins += ['-f', 'lavfi', '-i', f"aevalsrc='({expr})*0.07*(0.7+0.3*sin(2*PI*t/6))':s=44100:d={T}:c=stereo"]
mi = len(sc)
fl.append(f'[{mi}:a]lowpass=f=1800,aecho=0.8:0.6:700:0.3,afade=t=in:d=3,afade=t=out:st={T-4}:d=4,volume=1.0[mus]')
ins += ['-f', 'lavfi', '-i', f'anoisesrc=color=pink:d={T}:r=44100:a=0.5']
ri = mi + 1
wins = [(sc[1]['start'] + .5, sc[1]['start'] + sc[1]['dur'] - .3, .30), (sc[2]['start'] + .5, sc[2]['start'] + 8, .10), (sc[5]['start'] + .5, sc[5]['start'] + sc[5]['dur'] - .3, .32)]
fl.append(f'[{ri}:a]highpass=f=500,lowpass=f=7000,aformat=channel_layouts=stereo,' + ','.join(f"volume={v}:enable='between(t,{a:.2f},{b:.2f})'" for a, b, v in [(w[0], w[1], 1) for w in wins]) + ',volume=0[r0]')
# per-window gains: build three gated copies instead (simple + exact)
fl.pop()
for n, (a, b, v) in enumerate(wins):
    fl.append(f"[{ri}:a]highpass=f=500,lowpass=f=7000,aformat=channel_layouts=stereo,atrim={a:.2f}:{b:.2f},asetpts=PTS-STARTPTS,afade=t=in:d=1,afade=t=out:st={b-a-1:.2f}:d=1,volume={v*0.5},adelay={int(a*1000)}|{int(a*1000)},apad=whole_dur={T}[rn{n}]")
fl.append('[rn0][rn1][rn2]amix=inputs=3:normalize=0[rain]')
# door knock in scene 6
ks = sc[5]['start'] + .28 * sc[5]['dur']
ins += ['-f', 'lavfi', '-i', "aevalsrc='sin(2*PI*105*t)*exp(-t*16)*0.9+sin(2*PI*210*t)*exp(-t*30)*0.3':d=0.4:s=44100"]
ki = ri + 1
fl.append(f'[{ki}:a]aformat=channel_layouts=stereo,asplit=3[k0][k1][k2]')
fl += [f"[k{j}]adelay={int((ks+j*.42)*1000)}|{int((ks+j*.42)*1000)},apad=whole_dur={T}[kd{j}]" for j in range(3)]
fl.append('[kd0][kd1][kd2]amix=inputs=3:normalize=0[knock]')
fl.append(f'[narr][mus][rain][knock]amix=inputs=4:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]')
audio = os.path.join(os.path.dirname(out), 'mix.m4a')
subprocess.check_call(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[a]', '-t', str(T), '-c:a', 'aac', '-b:a', '192k', audio])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', os.path.join(frames, 'f%05d.jpg'), '-i', audio, '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out])
os.remove(audio)
print(out, round(os.path.getsize(out) / 1e6, 1), 'MB')
