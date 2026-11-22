"""Generate the voiceover (Kokoro AI voice) + word-level captions for the Short.
Replace public/short/voice.wav with a real recording later; adjust START times to match."""
import json, subprocess, os, re

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'short')
LINES = [  # (start seconds, text)
    (0.3,  "Your body has parts you could lose, and still survive. Here are five of them."),
    (6.0,  "Number five. Your appendix. When it gets inflamed, doctors simply remove it, and people live completely normal lives."),
    (15.0, "Number four. Your gallbladder. It stores bile to digest fat. Without it, your liver sends bile straight into your gut."),
    (24.0, "Number three. Your spleen. It filters your blood. Lose it, and your liver takes over some of its work."),
    (32.0, "Number two. One of your kidneys. The other one actually grows larger to handle the extra work."),
    (40.0, "And number one. A whole lung. People can still breathe, walk, and live, with one lung doing the job of two."),
    (50.0, "Your body is built with backups. But please, don't test them."),
]
TOTAL = 60.0

# Voice: Kokoro (natural AI voice, runs offline). Pick with --voice, e.g. af_heart, am_michael, bm_george.
import argparse
ap = argparse.ArgumentParser(); ap.add_argument('--voice', default='am_michael'); ap.add_argument('--speed', type=float, default=1.0)
ARGS = ap.parse_args()
_K = None
def tts(text, wav):
    global _K
    import soundfile as sf
    from kokoro_onnx import Kokoro
    kd = os.path.join(os.path.dirname(__file__), 'kokoro')
    if _K is None:
        _K = Kokoro(os.path.join(kd, 'kokoro-v1.0.onnx'), os.path.join(kd, 'voices-v1.0.bin'))
    audio, sr = _K.create(text, voice=ARGS.voice, speed=ARGS.speed, lang='en-us')
    sf.write(wav, audio, sr)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

words, inputs, filters = [], [], []
for i, (start, text) in enumerate(LINES):
    wav = os.path.join(OUT, f'line{i}.wav')
    tts(text, wav)
    d = dur(wav)
    assert start + d < (LINES[i + 1][0] if i + 1 < len(LINES) else TOTAL), f'line {i} too long ({d:.2f}s)'
    # approximate word timing: weight by length, extra weight for punctuation pauses
    toks = text.split()
    w = [len(re.sub(r'\W', '', t)) + 2 + (4 if t[-1] in '.,' else 0) for t in toks]
    t, total = start + 0.08, sum(w)
    span = d - 0.25
    for tok, wt in zip(toks, w):
        step = span * wt / total
        words.append({'text': tok, 'startMs': round(t * 1000), 'endMs': round((t + step) * 1000),
                      'timestampMs': None, 'confidence': None, 'line': i})
        t += step
    inputs += ['-i', wav]
    filters.append(f'[{i}:a]adelay={int(start*1000)}:all=1,apad[a{i}]')
    print(f'line {i}: {start:5.1f}s + {d:.2f}s')

n = len(LINES)
fc = ';'.join(filters) + ';' + ''.join(f'[a{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,atrim=0:{TOTAL},loudnorm=I=-16:TP=-1.5:LRA=11[v]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, '-map', '[v]', '-ar', '44100', os.path.join(OUT, 'voice.wav')], check=True)

# soft ambient pad (A minor-ish drone) as background music
pad = ("0.05*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.1*t))+0.04*sin(2*PI*164.8*t)*(0.6+0.4*sin(2*PI*0.13*t))"
       "+0.03*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.07*t))+0.02*sin(2*PI*261.6*t)*(0.5+0.5*sin(2*PI*0.05*t))")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'aevalsrc={pad}:s=44100:d={TOTAL}',
                '-af', f'afade=t=in:d=2,afade=t=out:st={TOTAL-3}:d=3,lowpass=f=900', os.path.join(OUT, 'music.wav')], check=True)
for i in range(n): os.remove(os.path.join(OUT, f'line{i}.wav'))
json.dump(words, open(os.path.join(os.path.dirname(__file__), '..', 'src', 'short', 'captions.json'), 'w'), indent=1)
print(len(words), 'words')
