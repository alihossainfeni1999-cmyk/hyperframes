"""Voices for the 2D Bangla story: ElevenLabs takes in public/story/el/lNN.mp3 when present, else one Google Bangla TTS take per line, each speaker given its own
voice with rubberband pitch/formant shifting, then laid out into scenes.

  python3 tools/story_voice.py

Writes public/story/voice.wav, src/story/timeline.json (scene + line timing) and
src/story/mouth.json (per-frame mouth openness from the speech envelope, for lip movement).
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
import numpy as np
from scipy.io import wavfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SCRIPT = json.load(open(os.path.join(ROOT, 'src', 'story', 'script.json')))
OUT = os.path.join(ROOT, 'public', 'story')
TMP = os.path.join(OUT, 'tmp')
SR, FPS = 44100, 30
GAP = 0.45            # pause between lines
SCENE_PAD = (0.8, 0.9)  # breathing room at scene start / end
WALK_EXTRA = 2.5      # extra seconds for the walking scene
CARD_EXTRA = 2.0


def sh(*a):
    subprocess.run(a, check=True)


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def tts(text, out_wav):
    parts = [p.strip() for p in re.split(r'(?<=[।!?])\s+', text) if p.strip()]
    files = []
    for i, p in enumerate(parts):
        url = 'https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=bn&q=' + urllib.parse.quote(p)
        f = f'{out_wav}.{i}.mp3'
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read())
        files.append(f)
    lst = out_wav + '.txt'
    open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    sh('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', str(SR), '-ac', '1', out_wav + '.raw.wav')


def voice(raw, out, pitch, tempo):
    # trim silence, shift pitch AND formants (formant shifted = different-sounding person), set pace
    af = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
          f'rubberband=pitch={pitch}:tempo={tempo}:formant=shifted:pitchq=quality,'
          'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80')
    sh('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '1', out)


os.makedirs(TMP, exist_ok=True)
t = 0.0
timeline = {'scenes': [], 'fps': FPS}
pieces = []
mouth = {}
li = 0
for sc in SCRIPT['scenes']:
    start = t
    t += SCENE_PAD[0] + (WALK_EXTRA if sc.get('walk') else 0) * 0.4
    lines = []
    for ln in sc['lines']:
        sp = SCRIPT['speakers'][ln['who']]
        base = os.path.join(TMP, f'l{li:02d}')
        el = os.path.join(OUT, 'el', f'l{li:02d}.mp3')
        if os.path.exists(el):  # ElevenLabs take: keep the natural voice, only trim + tidy (Sohel nudged younger)
            af = ('silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                  + (f"rubberband=pitch={sp.get('el_pitch', 1)}:formant=shifted:pitchq=quality," if sp.get('el_pitch') else '')
                  + 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,loudnorm=I=-18:TP=-2')
            sh('ffmpeg', '-y', '-v', 'error', '-i', el, '-af', af, '-ar', str(SR), '-ac', '1', base + '.wav')
        else:
            tts(ln['text'], base)
            voice(base + '.raw.wav', base + '.wav', sp['pitch'], sp['tempo'])
        d = dur(base + '.wav')
        sr, x = wavfile.read(base + '.wav')
        x = x.astype(np.float32) / 32768.0
        hop = SR // FPS
        env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)])
        env = np.clip(env / (np.percentile(env, 95) + 1e-6), 0, 1)
        mouth[f'{li}'] = [round(float(v), 2) for v in env]
        lines.append({'i': li, 'who': ln['who'], 'text': ln['text'], 'start': round(t, 3), 'end': round(t + d, 3),
                      'mood': ln.get('mood', 'neutral'), 'gesture': ln.get('gesture', 'explain')})
        pieces.append((t, base + '.wav'))
        print(f"{sc['id']:11s} {ln['who']:8s} {t:6.2f}s +{d:5.2f}s  {ln['text'][:40]}")
        t += d + GAP
        li += 1
    t += SCENE_PAD[1] - GAP + (WALK_EXTRA * 0.6 if sc.get('walk') else 0) + (CARD_EXTRA if sc['bg'] == 'card' else 0)
    timeline['scenes'].append({'id': sc['id'], 'bg': sc['bg'], 'time': sc['time'], 'cast': sc['cast'], 'walk': sc.get('walk', False),
                               'start': round(start, 3), 'end': round(t, 3), 'lines': lines})
timeline['duration'] = round(t, 3)

total = np.zeros(int(t * SR) + SR)
for at, f in pieces:
    _, x = wavfile.read(f)
    i = int(at * SR)
    total[i:i + len(x)] += x.astype(np.float32) / 32768.0
wavfile.write(os.path.join(OUT, 'voice.wav'), SR, (np.clip(total, -1, 1) * 32767).astype(np.int16))
json.dump(timeline, open(os.path.join(ROOT, 'src', 'story', 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(mouth, open(os.path.join(ROOT, 'src', 'story', 'mouth.json'), 'w'))
subprocess.run(['rm', '-rf', TMP])
print(f'total {t:.1f}s, {li} lines')
