"""Soundtrack for "Why do mosquitoes bite some people more?": curious bouncy score,
summer-evening ambience, cued SFX, ducked voice, -14 LUFS master.   python3 tools/mosquito_audio.py en"""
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
TL = json.load(open(os.path.join(ROOT, 'src', 'mosquito', 'timeline.json')))
S, C, DUR = TL['sections'][LANG], TL['cues'], TL['duration'][LANG]
N = int(DUR * SR)
OUT_DIR = os.path.join(ROOT, 'public', 'mosquito', LANG)
rng = np.random.default_rng(21)
midi = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# ---------------- music: curious pizzicato, 104 BPM, F major ----------------
BPM, BEAT = 104, 60 / 104
PROG = [[53, 57, 60], [50, 53, 57], [46, 50, 53, 57], [48, 52, 55, 58]]  # F, Dm, Bbmaj7, C7
music = np.zeros((N, 2))


def pizz(f, d=0.5, bright=1.0):
    t = fx.t_axis(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 12)) * np.exp(-t * 9) * np.minimum(1, t / 0.003)


def add(buf, at, x, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= N:
        return
    seg = x[: N - i] * gain
    buf[i:i + len(seg), 0] += seg * (1 - pan)
    buf[i:i + len(seg), 1] += seg * pan


bar, t0 = 0, 0.0
melody_steps = [0, 2, 1, 2, 0, 3, 2, 1]
while t0 < DUR:
    chord = PROG[bar % 4]
    reveal = S[3] <= t0 < S[4]           # the study: add a bell line
    outro = t0 >= S[6]
    for k in range(8):                   # eighth-note pizzicato arpeggio
        nt = t0 + k * BEAT / 2
        note = chord[melody_steps[k] % len(chord)] + 12
        add(music, nt, pizz(midi(note)), 0.5 if k % 2 == 0 else 0.35, 0.35 + 0.3 * (k % 2))
    for k in (0, 2):                     # bass on beats 1 and 3
        add(music, t0 + k * BEAT, pizz(midi(chord[0] - 12), 0.9, 0.3), 0.8, 0.5)
    for k in range(8):                   # soft shaker
        add(music, t0 + k * BEAT / 2, fx.highpass(rng.standard_normal(int(0.04 * SR)), 6000) * np.exp(-np.arange(int(0.04 * SR)) / SR * 90), 0.06, 0.6)
    if reveal or outro:
        for k in (0, 2):
            add(music, t0 + k * BEAT, fx.ding(midi(chord[-1] + 24), 1.2), 0.25, 0.55)
    t0 += 4 * BEAT
    bar += 1
ir = np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 3.5)
ir = fx.lowpass(ir, 6000); ir[0] = 1; ir /= np.abs(ir).sum() / 25
music = music * 0.75 + np.stack([fftconvolve(music[:, c], ir)[:N] for c in range(2)], axis=1) * 0.3
music[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
music[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR))[:, None]

# ---------------- ambience: summer evening (crickets), only on the porch scenes ----------------
tt = np.arange(N) / SR
porch = ((tt < S[1] + 0.5) | (tt >= S[6] - 0.5)).astype(float)
porch = np.convolve(porch, np.ones(int(0.5 * SR)) / int(0.5 * SR), mode='same')
amb = (fx.crickets(DUR) + fx.room_tone(DUR)) * porch
amb = np.stack([amb, np.roll(amb, int(0.012 * SR))], axis=1)

# ---------------- SFX ----------------
sfx = np.zeros((N, 2))


def place(at, x, db, pan=0.0):
    add(sfx, at, x, 10 ** (db / 20), 0.5 + 0.5 * pan)


# 1 hook: buzz fly-bys around "you", slap
place(0.2, fx.buzz(1.6, 610), -24, -0.5)
place(1.6, fx.buzz(1.4, 650), -25, 0.4)
place(S[0] + C['s1_slap'], fx.slap(), -14, -0.2)
place(S[0] + C['s1_slap'] + 0.35, fx.buzz(1.0, 700), -27, 0.6)
# transitions + caption pops
for i in range(1, 7):
    place(S[i] - 0.25, fx.whoosh(0.45), -19)
    place(S[i] + 0.1, fx.pop(), -18)
# 2 CO2 plume: airy riser, buzz following
place(S[1] + 0.2, fx.riser(S[2] - S[1] - 0.5), -26)
place(S[1] + 1.0, fx.buzz(3.0, 590), -27, 0.0)
# 3 heat + scent: shimmer, tiny twinkles
place(S[2] + 0.3, fx.shimmer(2.0), -22)
for k in range(5):
    place(S[2] + 0.6 + k * 0.5, fx.twinkle(2600 + 300 * k), -29, 0.4 * np.sin(k))
# 4 the study: lab blips, swarm crowds one chamber
for k in range(6):
    place(S[3] + 0.3 + k * 0.35, fx.blip(1400 + 200 * (k % 3)), -28, -0.3 + 0.12 * k)
place(S[3] + C['s4_swarm'], fx.buzz(2.6, 620), -25, 0.35)
place(S[3] + C['s4_swarm'] + 1.8, fx.ding(1320), -24)
# 5 skin oils + bacteria: bubble pops, rising molecules
for k, dt in enumerate([0.4, 1.1, 1.7, 2.6, 3.3, 4.0]):
    place(S[4] + dt, fx.bloop(260 + 40 * k, 760 + 60 * k, 0.15), -24, 0.5 * np.sin(k * 1.7))
# 6 months + blood type: calendar flips, vials, "hmm?"
for k in range(6):
    place(S[5] + 0.3 + k * 0.28, fx.paper_flip(), -22, 0.2)
for k in range(4):
    place(S[5] + C['s6_vials'] + k * 0.25, fx.blip(900 + 150 * k, 0.12), -24)
place(S[5] + C['s6_vials'] + 1.2, fx.hmm(), -20)
# 7 outro: auras shimmer, buzz drifting to "you", final chime
place(S[6] + C['s7_auras'], fx.shimmer(2.2), -21)
place(S[6] + 1.6, fx.buzz(2.4, 600), -27, -0.4)
place(S[6] + 4.2, fx.ding(1046, 1.6), -21)

# ---------------- voice + mix + master ----------------
sr_v, v = wavfile.read(os.path.join(OUT_DIR, 'voice.wav'))
v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
v = v.mean(axis=1) if v.ndim > 1 else v
voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
meter = pyln.Meter(SR)
lufs = lambda x, tgt: x * 10 ** ((tgt - meter.integrated_loudness(x if x.ndim == 2 else np.stack([x, x], 1))) / 20)
voice, music, amb = lufs(voice, -16.0), lufs(music, -29.0), lufs(amb, -40.0)
speaking = np.convolve((np.convolve(np.abs(voice), np.ones(2205) / 2205, mode='same') > 10 ** (-40 / 20)).astype(float),
                       np.ones(int(0.35 * SR)) / int(0.35 * SR), mode='same')
mix = np.stack([voice, voice], 1) + music * (10 ** (-7 * speaking / 20))[:, None] + amb * (10 ** (-4 * speaking / 20))[:, None] + sfx
raw = os.path.join(OUT_DIR, 'mix_raw.wav')
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
m = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'): m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
      f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT_DIR, 'mix.wav')], check=True)
os.remove(raw)
print('wrote', os.path.join(OUT_DIR, 'mix.wav'))
