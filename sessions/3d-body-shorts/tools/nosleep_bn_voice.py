"""Bangla voice track for the no-sleep Short from ElevenLabs takes (Jafor), with captions timed
from ElevenLabs word timestamps.   python3 tools/nosleep_bn_voice.py"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = os.path.join(ROOT, 'public', 'nosleep', 'bn_jafor')
TL = json.load(open(os.path.join(ROOT, 'src', 'nosleep', 'timeline.json')))
S, DUR = TL['sections']['bn'], TL['duration']['bn']
WORDS = json.load(open(os.path.join(D, 'words.json')))
SR = 44100
total = np.zeros(int(DUR * SR) + SR)
caps = []
for i, words in enumerate(WORDS):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/raw{i}.mp3', '-ar', str(SR), '-ac', '1', f'{D}/t.wav'], check=True)
    _, x = wavfile.read(f'{D}/t.wav'); x = x.astype(np.float64) / 32768
    hop = 441
    env = np.array([np.sqrt(np.mean(x[j:j + hop] ** 2)) for j in range(0, len(x), hop)])
    loud = np.where(env > env.max() * 0.03)[0]
    t0 = max(0.0, words[0][1] - 0.06)
    t1 = min(len(x) / SR, (loud[-1] + 1) * hop / SR + 0.08)
    seg = x[int(t0 * SR):int(t1 * SR)]
    n = int(0.01 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n * 4:] *= np.linspace(1, 0, n * 4)
    start = S[i] + (0.3 if i == 0 else 0.15)
    room = S[i + 1] - start - 0.25
    tempo = max(1.0, len(seg) / SR / room)
    if tempo > 1.001:
        wavfile.write(f'{D}/t.wav', SR, (seg * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/t.wav', '-af', f'atempo={tempo:.4f}', f'{D}/t2.wav'], check=True)
        _, seg = wavfile.read(f'{D}/t2.wav'); seg = seg.astype(np.float64) / 32768
    a = int(start * SR); total[a:a + len(seg)] += seg
    print(f'line {i}: {start:5.2f}s + {len(seg)/SR:4.2f}s  tempo {tempo:.2f}  slot {room:.2f}')
    for k, (w, ws, we) in enumerate(words):
        nxt = words[k + 1][1] if k + 1 < len(words) else max(we, t1 - 0.05)
        gs = start + (ws - t0) / tempo
        ge = start + (max(we, nxt) - t0) / tempo
        caps.append({'text': w, 'startMs': round(gs * 1000), 'endMs': round(ge * 1000), 'timestampMs': None, 'confidence': None, 'line': i})
os.makedirs(os.path.join(ROOT, 'public', 'nosleep', 'bn'), exist_ok=True)
wavfile.write(os.path.join(ROOT, 'public', 'nosleep', 'bn', 'voice.wav'), SR, (np.clip(total[:int(DUR * SR)], -1, 1) * 32767).astype(np.int16))
json.dump(caps, open(os.path.join(ROOT, 'src', 'nosleep', 'captions_bn.json'), 'w'), ensure_ascii=False, indent=1)
for f in ('t.wav', 't2.wav'):
    if os.path.exists(f'{D}/{f}'): os.remove(f'{D}/{f}')
print(len(caps), 'words')
