"""Soundtrack for the 2D Bangla story: gentle folk-style plucked melody, scene ambience
(village birds, clinic room tone), footsteps, bubble pops; ducked under dialogue, -14 LUFS.
  python3 tools/story_audio.py"""
import json, os, subprocess, sys
import numpy as np
import pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfxlib as fx  # noqa: E402

SR = fx.SR
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TL = json.load(open(os.path.join(ROOT, 'src', 'story', 'timeline.json')))
DUR = TL['duration']
N = int(DUR * SR) + SR
OUT = os.path.join(ROOT, 'public', 'story')
rng = np.random.default_rng(5)
midi = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def add(buf, at, x, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    seg = x[: N - i] * gain
    buf[i:i + len(seg), 0] += seg * (1 - pan)
    buf[i:i + len(seg), 1] += seg * pan


def pluck(f, d=1.2):
    """Karplus-Strong string: a dotara/ektara-like plucked tone."""
    n = int(d * SR)
    period = int(SR / f)
    buf = rng.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.5 * (buf[i % period] + buf[(i + 1) % period]) * 0.996
    return out * np.minimum(1, np.arange(n) / 40)


# ---------------- music: D major pentatonic folk melody, 84 BPM ----------------
BEAT = 60 / 84
scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]
phrase = [4, 3, 2, 3, 4, 5, 4, None, 3, 2, 1, 2, 3, None, 2, 1, 0, 1, 2, 3, 2, None, 1, 0]
music = np.zeros((N, 2))
cache = {}
t0, k = 0.0, 0
while t0 < DUR:
    sc = next((s for s in TL['scenes'] if s['start'] <= t0 < s['end']), TL['scenes'][-1])
    clinic = sc['bg'] == 'clinic'
    step = phrase[k % len(phrase)]
    if step is not None and not (clinic and k % 2):
        m = scale[step] - (12 if clinic else 0)
        if m not in cache:
            cache[m] = pluck(midi(m))
        add(music, t0, cache[m], 0.55, 0.4 + 0.2 * (k % 3) / 2)
    if k % 4 == 0:  # drone on the tonic + fifth, like an ektara
        for dm in (50, 57):
            if dm not in cache:
                cache[dm] = pluck(midi(dm), 2.4)
            add(music, t0, cache[dm], 0.35, 0.5)
    if k % 2 == 0:  # soft hand-drum tap
        add(music, t0, fx.pop(160, 70, 0.18), 0.35 if k % 4 == 0 else 0.2, 0.5)
    t0 += BEAT / 2
    k += 1
ir = np.random.default_rng(2).standard_normal(int(1.4 * SR)) * np.exp(-np.arange(int(1.4 * SR)) / SR * 4)
ir = fx.lowpass(ir, 6000); ir[0] = 1; ir /= np.abs(ir).sum() / 20
music = music * 0.8 + np.stack([fftconvolve(music[:, c], ir)[:N] for c in range(2)], axis=1) * 0.3
music[: int(1.0 * SR)] *= np.linspace(0, 1, int(1.0 * SR))[:, None]
music[-int(3 * SR):] *= np.linspace(1, 0, int(3 * SR))[:, None]

# ---------------- ambience per scene ----------------
amb = np.zeros((N, 2))
sfx = np.zeros((N, 2))
place = lambda at, x, db, pan=0.5: add(sfx, at, x, 10 ** (db / 20), pan)
for s in TL['scenes']:
    a, b = s['start'], s['end']
    seg = int((b - a) * SR)
    env = np.minimum(1, np.minimum(np.arange(seg) / (0.5 * SR), (seg - np.arange(seg)) / (0.5 * SR)))
    if s['bg'] in ('courtyard', 'complex'):
        tone = fx.room_tone(b - a)[:seg] * 0.6
        add(amb, a, tone * env, 1, 0.5)
        tt = a + 0.4
        while tt < b - 0.5:  # birdsong phrases
            for j in range(int(rng.integers(2, 5))):
                place(tt + j * 0.16, fx.bird(3200 + 1600 * rng.random()), -30, rng.uniform(0.2, 0.8))
            tt += rng.uniform(1.2, 2.6)
    if s['bg'] == 'clinic':
        hum = fx.lowpass(rng.standard_normal(seg), 300) * 0.25 + 0.05 * np.sin(2 * np.pi * 100 * np.arange(seg) / SR)
        add(amb, a, hum * env, 1, 0.5)
        # distant muffled waiting-room chatter
        chat = fx.band(rng.standard_normal(seg), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * np.arange(seg) / SR) ** 2) * 0.25
        add(amb, a, chat * env, 1, 0.6)
    if s.get('walk'):
        tt = a + 0.3
        while tt < b - 1.6:
            place(tt, fx.footstep(), -22, 0.45)
            place(tt + 0.19, fx.footstep(0.6), -26, 0.55)  # the child's quicker steps
            tt += 0.37
    if s['id'] == 'advice':
        for j in range(5):
            place(a + 0.2 + j * 0.35, fx.footstep(0.8), -24, 0.8)
    if s['id'] == 'healthy':
        end = s['lines'][-1]['end']
        for j in range(5):
            place(end + 0.1 + j * 0.26, fx.footstep(0.6), -24, 0.7)
    for ln in s['lines']:
        if ln['who'] != 'narrator':
            place(ln['start'] - 0.05, fx.pop(900, 300, 0.08), -26)  # speech bubble pops in
    if s['bg'] == 'card':
        place(a + 0.6, fx.ding(1046, 1.4), -22)
        place(a + 2.4, fx.ding(1318, 1.4), -24)
        place(a + 5.2, fx.ding(1568, 1.6), -24)
place(0.1, fx.shimmer(2.0), -24)
for s in TL['scenes'][1:]:
    place(s['start'] - 0.2, fx.whoosh(0.4), -26)

# ---------------- voice + mix ----------------
_, v = wavfile.read(os.path.join(OUT, 'voice.wav'))
v = v.astype(np.float64) / 32768
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
meter = pyln.Meter(SR)
lufs = lambda x, tgt: x * 10 ** ((tgt - meter.integrated_loudness(x if x.ndim == 2 else np.stack([x, x], 1))) / 20)
voice, music, amb = lufs(voice, -16.0), lufs(music, -28.0), lufs(amb, -38.0)
speaking = np.convolve((np.convolve(np.abs(voice), np.ones(2205) / 2205, mode='same') > 10 ** (-40 / 20)).astype(float), np.ones(int(0.35 * SR)) / int(0.35 * SR), mode='same')
duck = (10 ** (-8 * speaking / 20))[:, None]
mix = np.stack([voice, voice], 1) + music * duck + amb + sfx
raw = os.path.join(OUT, 'mix_raw.wav')
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
m = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'): m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT, 'mix.wav')], check=True)
os.remove(raw)
print('wrote', os.path.join(OUT, 'mix.wav'))
