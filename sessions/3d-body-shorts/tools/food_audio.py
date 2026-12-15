"""Soundtrack for "What is food noise?": busy 'noise' opening that resolves to calm,
cued SFX, ducked voice, -14 LUFS master.   python3 tools/food_audio.py en"""
import json, os, subprocess, sys
import numpy as np
import pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfxlib as fx  # noqa: E402

SR = fx.SR
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANG = sys.argv[1]
TL = json.load(open(os.path.join(ROOT, 'src', 'foodnoise', 'timeline.json')))
S, C, DUR = TL['sections'][LANG], TL['cues'], TL['duration'][LANG]
N = int(DUR * SR)
OUT_DIR = os.path.join(ROOT, 'public', 'foodnoise', LANG)
rng = np.random.default_rng(33)
midi = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def add(buf, at, x, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    seg = x[: N - i] * gain
    buf[i:i + len(seg), 0] += seg * (1 - pan)
    buf[i:i + len(seg), 1] += seg * pan


def pluck(f, d=0.6, bright=1.0):
    t = fx.t_axis(d)
    return (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 10)) * np.exp(-t * 7) * np.minimum(1, t / 0.003)


def pad(f, d):
    t = fx.t_axis(d)
    x = sum(np.sin(2 * np.pi * f * (1 + det) * h * t + h) / h ** 1.7 for det in (-0.002, 0.0, 0.0023) for h in range(1, 5))
    return fx.lowpass(x, 1500) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.8)


# ---------------- music: 92 BPM; busy minor (noise) -> tense -> calm major ----------------
BPM, BEAT = 92, 60 / 92
BUSY = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]      # Dm Bb C A
CALM = [[53, 57, 60, 64], [48, 52, 55, 59], [50, 53, 57, 60], [46, 50, 53, 57]]  # Fmaj7 Cmaj7 Dm7 Bbmaj7
music = np.zeros((N, 2))
bar, t0 = 0, 0.0
while t0 < DUR:
    calm = t0 >= S[4]
    prog = CALM if calm else BUSY
    chord = prog[bar % 4]
    for m in chord:
        add(music, t0, pad(midi(m), 4 * BEAT + 0.8), 0.22 if calm else 0.15, 0.5)
    add(music, t0, pad(midi(chord[0] - 12), 4 * BEAT + 0.8), 0.25, 0.5)
    steps = 16 if t0 < S[2] else (8 if not calm else 4)   # busier while the "noise" is loud
    for k in range(steps):
        nt = t0 + k * 4 * BEAT / steps
        note = chord[(k * 2 + bar) % len(chord)] + 12 + (12 if k % 4 == 3 else 0)
        add(music, nt, pluck(midi(note), bright=0.7 if calm else 1.2), 0.32 if steps == 16 else 0.4, 0.3 + 0.4 * (k % 2))
    if S[3] <= t0 < S[4]:  # reward section: soft pulse on each beat
        for k in range(4):
            add(music, t0 + k * BEAT, fx.pop(120, 50, 0.3), 0.6, 0.5)
    t0 += 4 * BEAT
    bar += 1
ir = np.random.default_rng(5).standard_normal(int(2.2 * SR)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 2.6)
ir = fx.lowpass(ir, 5500); ir[0] = 1; ir /= np.abs(ir).sum() / 30
music = music * 0.7 + np.stack([fftconvolve(music[:, c], ir)[:N] for c in range(2)], axis=1) * 0.4
music[: int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR))[:, None]
music[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR))[:, None]

# ---------------- "food noise" texture: whispery chatter that fades as the brain calms ----------------
tt = np.arange(N) / SR
chat = np.zeros(N)
for k in range(60):
    at = rng.uniform(0, S[2] + 1.0)
    d = rng.uniform(0.15, 0.45)
    x = fx.band(rng.standard_normal(int(d * SR)), 700, 3500) * np.sin(np.pi * fx.t_axis(d) / d) ** 2
    i = int(at * SR); chat[i:i + len(x)] += x[: N - i]
level = np.clip(1 - (tt - S[1]) / (S[2] - S[1] + 1.5), 0, 1) ** 1.2
chat = np.stack([chat * level, np.roll(chat * level, int(0.013 * SR))], axis=1)

# ---------------- SFX ----------------
sfx = np.zeros((N, 2))
place = lambda at, x, db, pan=0.0: add(sfx, at, x, 10 ** (db / 20), 0.5 + 0.5 * pan)
place(0.05, fx.impact(), -16)
for k, at in enumerate([0.8, 1.35, 1.9, 2.6, 3.2]):                  # food "notifications"
    place(at, fx.ding(1760 + 220 * (k % 3), 0.45), -24, [-0.6, 0.5, -0.2, 0.7, -0.5][k])
for i in range(1, 7):
    place(S[i] - 0.25, fx.whoosh(0.45), -19)
    place(S[i] + 0.1, fx.pop(), -19)
for k in range(7):                                                   # thought bubbles
    place(S[1] + 0.5 + k * 0.55, fx.bloop(300 + 30 * k, 850 + 40 * k, 0.15), -25, 0.6 * np.sin(k * 1.9))
place(S[2] + 0.5, fx.paper_flip(0.3), -20)                            # definition card
place(S[2] + C['s3_stamp'], fx.slap(), -16)
place(S[2] + C['s3_stamp'] + 0.02, fx.impact(0.8), -22)
place(S[3] + 0.2, fx.riser(S[4] - S[3] - 0.4), -27)                   # reward circuit lights up
for k, h in enumerate(C['s4_hits']):
    place(S[3] + h, fx.twinkle(2200 + 250 * k), -22, 0.3 * np.sin(k))
    place(S[3] + h + 0.02, fx.ding(880 + 110 * k, 0.6), -26)
place(S[4] + C['s5_dim'], fx.power_down(1.8), -18)                    # GLP-1: reward response dims
place(S[4] + C['s5_dim'] + 2.0, fx.shimmer(2.0), -24)
place(S[5] + 1.8, fx.hmm(), -21)                                      # "early evidence"
place(S[6] + 0.4, fx.shimmer(2.2), -21)
place(S[6] + 0.7, fx.ding(1046, 2.0), -22)

# ---------------- voice + mix + master ----------------
sr_v, v = wavfile.read(os.path.join(OUT_DIR, 'voice.wav'))
v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
v = v.mean(axis=1) if v.ndim > 1 else v
voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
meter = pyln.Meter(SR)
lufs = lambda x, tgt: x * 10 ** ((tgt - meter.integrated_loudness(x if x.ndim == 2 else np.stack([x, x], 1))) / 20)
voice, music, chat = lufs(voice, -16.0), lufs(music, -28.5), lufs(chat, -33.0)
speaking = np.convolve((np.convolve(np.abs(voice), np.ones(2205) / 2205, mode='same') > 10 ** (-40 / 20)).astype(float),
                       np.ones(int(0.35 * SR)) / int(0.35 * SR), mode='same')
duck = (10 ** (-7 * speaking / 20))[:, None]
mix = np.stack([voice, voice], 1) + music * duck + chat * duck + sfx
raw = os.path.join(OUT_DIR, 'mix_raw.wav')
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
m = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'): m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
      f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT_DIR, 'mix.wav')], check=True)
os.remove(raw)
print('wrote', os.path.join(OUT_DIR, 'mix.wav'))
