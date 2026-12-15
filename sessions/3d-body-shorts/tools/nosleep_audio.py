"""Soundtrack for "What if you stop sleeping?": dark ticking pulse that gets more tense, calm resolve at the end.
  python3 tools/nosleep_audio.py"""
import json, os, subprocess, sys
import numpy as np
import pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfxlib as fx  # noqa: E402

SR = fx.SR
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TL = json.load(open(os.path.join(ROOT, 'src', 'nosleep', 'timeline.json')))
LANG = sys.argv[1] if len(sys.argv) > 1 else 'en'
S, DUR = TL['sections'][LANG], TL['duration'][LANG]
N = int(DUR * SR)
OUT = os.path.join(ROOT, 'public', 'nosleep', LANG)
midi = lambda m: 440.0 * 2 ** ((m - 69) / 12)
AMY, BLACK, JERK = 17.6, S[2] + 2.1, S[2] + 4.2


def add(buf, at, x, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    seg = x[: N - i] * gain
    buf[i:i + len(seg), 0] += seg * (1 - pan)
    buf[i:i + len(seg), 1] += seg * pan


def pad(f, d, bright=1500):
    t = fx.t_axis(d)
    x = sum(np.sin(2 * np.pi * f * (1 + det) * h * t + h) / h ** 1.6 for det in (-0.003, 0.0, 0.0028) for h in range(1, 5))
    return fx.lowpass(x, bright) * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)


# music: dark minor pads (Am - F - Dm - E), calm major at the outro
BPM = 84; BEAT = 60 / BPM
DARK = [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [40, 47, 52, 56]]
CALM = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]
music = np.zeros((N, 2))
t0, bar = 0.0, 0
while t0 < DUR:
    calm = t0 >= S[6] - 0.2
    ch = (CALM if calm else DARK)[bar % 4]
    for m in ch:
        add(music, t0, pad(midi(m), 4 * BEAT + 1.0, 2200 if calm else 1200), 0.2)
    add(music, t0, pad(midi(ch[0] - 12), 4 * BEAT + 1.0, 400), 0.35)
    if not calm:  # low pulse that speeds up as the hours climb
        div = 2 if t0 < S[2] else 4
        for k in range(4 * div // 2):
            add(music, t0 + k * 2 * BEAT / div, fx.pop(90, 40, 0.25), 0.5)
    else:
        for k in range(8):
            add(music, t0 + k * BEAT / 2, fx.ding(midi(ch[k % 4] + 24), 0.8), 0.06, 0.3 + 0.4 * (k % 2))
    t0 += 4 * BEAT
    bar += 1
ir = np.random.default_rng(5).standard_normal(int(2.5 * SR)) * np.exp(-np.arange(int(2.5 * SR)) / SR * 2.2)
ir = fx.lowpass(ir, 5000); ir[0] = 1; ir /= np.abs(ir).sum() / 30
music = music * 0.7 + np.stack([fftconvolve(music[:, c], ir)[:N] for c in range(2)], axis=1) * 0.45
music[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
music[-int(2.0 * SR):] *= np.linspace(1, 0, int(2.0 * SR))[:, None]

sfx = np.zeros((N, 2))
place = lambda at, x, db, pan=0.0: add(sfx, at, x, 10 ** (db / 20), 0.5 + 0.5 * pan)
# clock ticks under the first four sections, getting louder
t = 0.0; k = 0
while t < S[4]:
    place(t, fx.tick(k % 2 == 0), -30 + 6 * t / S[4], 0.15 * (-1) ** k)
    t += 1.0; k += 1
place(0.05, fx.impact(), -15)
for at in [s for s in [S[1], S[2], S[3], AMY, S[4], S[5], S[6]]]:
    place(at - 0.3, fx.whoosh(0.45), -18)
place(S[1] + 2.2, fx.slap(), -26)                         # coffee clatter
place(BLACK - 0.1, fx.power_down(1.0), -18)               # microsleep blackout
place(JERK, fx.impact(0.7), -17)                          # jerks awake
place(JERK + 0.02, fx.riser(0.4)[::-1], -22)
for k in range(6):                                        # heartbeat with the amygdala glow
    place(AMY + 0.3 + k * 0.42, fx.heartbeat(), -12)
place(S[4] + 0.2, fx.whoosh(3.6, 150, 1200), -16)         # fluid wash
for k in range(10):
    place(S[4] + 0.5 + k * 0.33, fx.bloop(220 + 25 * k, 600 + 30 * k, 0.14), -27, 0.6 * np.sin(k * 1.7))
place(S[5] + 0.1, fx.riser(S[6] - S[5] - 0.2), -22)       # hallucination tension
for k in range(5):
    place(S[5] + 0.4 + k * 0.75, fx.hmm(0.5)[::-1], -28, 0.8 * (-1) ** k)
place(S[6] + 0.1, fx.shimmer(2.2), -20)
place(S[6] + 0.3, fx.ding(1046, 2.5), -20)
place(S[6] + 2.7, fx.ding(1318, 2.0), -24)

sr_v, v = wavfile.read(os.path.join(OUT, 'voice.wav'))
v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
v = v.mean(axis=1) if v.ndim > 1 else v
voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
meter = pyln.Meter(SR)
lufs = lambda x, tgt: x * 10 ** ((tgt - meter.integrated_loudness(x if x.ndim == 2 else np.stack([x, x], 1))) / 20)
voice, music = lufs(voice, -16.0), lufs(music, -27.0)
speaking = np.convolve((np.convolve(np.abs(voice), np.ones(2205) / 2205, mode='same') > 10 ** (-40 / 20)).astype(float),
                       np.ones(int(0.35 * SR)) / int(0.35 * SR), mode='same')
duck = (10 ** (-7 * speaking / 20))[:, None]
mix = np.stack([voice, voice], 1) + music * duck + sfx
raw = os.path.join(OUT, 'mix_raw.wav')
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
m = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'): m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
      f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT, 'mix.wav')], check=True)
os.remove(raw)
print('wrote mix.wav')
