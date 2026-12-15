"""Full soundtrack for the "Why we overthink at night" Short: music + ambience + SFX + voice,
ducked and mastered to -14 LUFS.   python3 tools/night_audio.py en|bn

Reads src/night/timeline.json (sections per language + cue times) and public/night/<lang>/voice.wav.
Writes public/night/<lang>/mix.wav (stereo, 44.1 kHz) - the only audio the video plays.
"""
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
TL = json.load(open(os.path.join(ROOT, 'src', 'night', 'timeline.json')))
S = TL['sections'][LANG]
C = TL['cues']
DUR = TL['duration'][LANG]
N = int(DUR * SR)
OUT_DIR = os.path.join(ROOT, 'public', 'night', LANG)
rng = np.random.default_rng(11)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ======================= MUSIC =======================
BPM = 72
BEAT = 60 / BPM
BAR = 4 * BEAT
# chord progressions (MIDI notes), one chord per bar
CALM = [[57, 60, 64, 67, 71], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 69]]     # Am9 Fmaj7 Cmaj7 G6
TENSE = [[57, 60, 64], [58, 62, 65, 69], [50, 53, 57, 60], [52, 56, 59, 62]]             # Am Bbmaj7 Dm7 E7
RESOLVE = [[48, 52, 55, 59], [47, 50, 55, 62], [45, 48, 52, 55, 59], [53, 57, 60, 64]]   # Cmaj7 G/B Am9 Fmaj7
mood_of = lambda t: 'tense' if S[3] <= t < S[5] else ('resolve' if t >= S[5] else 'calm')


def pad_note(f, d):
    t = fx.t_axis(d)
    tone = np.zeros_like(t)
    for det in (-0.0018, 0.0, 0.0021):  # detuned, soft-saw (first harmonics)
        for h in range(1, 6):
            tone += np.sin(2 * np.pi * f * (1 + det) * h * t + h) / h ** 1.6
    a, r = min(0.9, d / 3), min(1.2, d / 3)
    env = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return fx.lowpass(tone, 1400) * env


def pluck(f, d=2.2, bright=1.0):
    t = fx.t_axis(d)
    tone = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)
    return tone * np.exp(-t * 2.2) * np.minimum(1, t / 0.004)


def reverb_ir(d=2.6, seed=0):
    r = np.random.default_rng(seed)
    t = fx.t_axis(d)
    ir = r.standard_normal(len(t)) * np.exp(-t * 2.4)
    ir = fx.lowpass(ir, 5000)
    ir[0] = 1.0
    return ir / np.abs(ir).sum() * 40


music = np.zeros((N, 2))
pads, plucks, bass, pulse = np.zeros(N), np.zeros((N, 2)), np.zeros(N), np.zeros(N)
bar_i, t0 = 0, 0.0
while t0 < DUR:
    mood = mood_of(t0)
    prog = {'calm': CALM, 'tense': TENSE, 'resolve': RESOLVE}[mood]
    chord = prog[bar_i % 4]
    s, d = int(t0 * SR), BAR + 1.2  # overlap for smooth chord changes
    for m in chord:
        x = pad_note(midi(m), d)
        pads[s:s + len(x)] += x[: N - s] * (0.9 if mood == 'tense' else 1.0)
    root = midi(chord[0] - 12)
    bt = fx.t_axis(min(d, DUR - t0))
    bass[s:s + len(bt)] += np.sin(2 * np.pi * root * bt) * np.minimum(1, bt / 0.3) * np.minimum(1, (len(bt) / SR - bt) / 0.6)
    # arpeggio: eighth notes (calm/resolve), sparse in tense
    pattern = [0, 2, 1, 3, 2, 1, 3, 2] if mood != 'tense' else [0, None, None, 2, None, None, 1, None]
    for k, idx in enumerate(pattern):
        if idx is None:
            continue
        nt = t0 + k * BEAT / 2
        if nt >= DUR - 0.5:
            break
        note = chord[idx % len(chord)] + 12 + (12 if mood == 'resolve' and k % 4 == 0 else 0)
        x = pluck(midi(note), bright=1.3 if mood == 'resolve' else 1.0) * (0.55 + 0.25 * (k % 2 == 0))
        ns = int(nt * SR)
        pan = 0.5 + 0.35 * np.sin(k * 1.3 + bar_i)
        seg = x[: N - ns]
        plucks[ns:ns + len(seg), 0] += seg * (1 - pan)
        plucks[ns:ns + len(seg), 1] += seg * pan
    if mood == 'tense':  # low pulse on every beat
        for k in range(4):
            ps = int((t0 + k * BEAT) * SR)
            x = fx.pop(110, 45, 0.35) * 0.8
            pulse[ps:ps + len(x)] += x[: N - ps]
    t0 += BAR
    bar_i += 1

dry = np.stack([pads * 0.22 + bass * 0.35 + pulse * 0.5] * 2, axis=1) + plucks * 0.30
wet = np.stack([fftconvolve(dry[:, c], reverb_ir(seed=c))[:N] for c in range(2)], axis=1)
music = dry * 0.7 + wet * 0.45
fade_in, fade_out = int(1.5 * SR), int(3.0 * SR)
music[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
music[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]

# ======================= AMBIENCE =======================
amb = fx.room_tone(DUR)
cr = fx.crickets(DUR)
mask = np.ones(N)  # crickets only in calm night parts, smoothly faded
for a, b in [(S[3] - 1, S[3] + 1), (S[5] - 1, S[5] + 1)]:
    pass
tt = np.arange(N) / SR
mask = np.clip(1 - np.clip((tt - (S[3] - 1.5)) / 1.5, 0, 1) + np.clip((tt - (S[5] - 0.5)) / 2.0, 0, 1), 0, 1)
amb = amb + cr * mask
amb = np.stack([amb, np.roll(amb, int(0.011 * SR))], axis=1)  # slight width

# ======================= SFX =======================
sfx = np.zeros((N, 2))


def place(at, sound, db, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    s = sound[: N - i] * 10 ** (db / 20)
    sfx[i:i + len(s), 0] += s * (1 - max(0, pan))
    sfx[i:i + len(s), 1] += s * (1 + min(0, pan))


# hook: soft impact, "thought sparks", riser into section 1
place(0.05, fx.impact(), -14)
for k in range(9):
    place(0.8 + k * 0.38 + 0.1 * rng.random(), fx.twinkle(2400 + 900 * rng.random()), -27, pan=rng.uniform(-0.7, 0.7))
place(S[1] - 1.4, fx.riser(1.4), -24)
# transitions, badges, fact labels
for i in range(1, 7):
    place(S[i] - 0.3, fx.whoosh(), -17)
for i in range(1, 6):
    place(S[i] + 0.05, fx.pop(), -17)
    place(S[i] + 1.25, fx.ding(), -25)
# #1 daytime noise scatters, brain lights up inside
place(S[1] + C['s1_scatter'], fx.whoosh(0.7, 400, 5000), -16)
for k, p in enumerate([-0.6, 0.6, -0.3, 0.4]):
    place(S[1] + C['s1_scatter'] + 0.1 + k * 0.12, fx.whoosh(0.35, 800, 6000), -24, pan=p)
place(S[1] + C['s1_scatter'] + 1.0, fx.shimmer(1.8), -21)
# #2 network pulses + memory bubbles
k, t = 0, S[2] + 1.5
while t < S[3] - 1.0:
    place(t, fx.blip(1500 + 300 * (k % 3)), -30, pan=0.5 * np.sin(k))
    t += C['s2_pulse_every']
    k += 1
for dt in (4.5, 6.2, 8.0):
    place(S[2] + dt, fx.bloop(300, 900, 0.18), -26, pan=rng.uniform(-0.5, 0.5))
# #3 prefrontal powers down, alarm (heartbeat) rises through #3 and #4
place(S[3] + C['s3_pfc_dim'], fx.power_down(), -17)
t = S[3] + C['s3_amyg']
while t < S[5] - 0.6:
    prog = (t - S[3]) / (S[5] - S[3])
    place(t, fx.heartbeat(), -16 + 4 * prog)
    t += 0.95 - 0.2 * prog
place(S[3] + 6.0, fx.riser(S[4] - S[3] - 6.0), -27)
# #4 3 a.m.: clock ticking
t, hi = S[4] + 0.3, True
while t < S[5] - 0.4:
    place(t, fx.tick(hi), -24, pan=0.25)
    t += 1.0
    hi = not hi
place(S[4] + 0.4, fx.ding(660, 2.0), -24)
# #5 the fix: write, phone away, breathe
place(S[5] + C['s5_write'], fx.scribble(1.4), -21, pan=-0.2)
place(S[5] + C['s5_phone'], fx.phone_lock(), -19, pan=0.2)
place(S[5] + C['s5_breath'], fx.breath(2.0, True), -22)
place(S[5] + C['s5_breath'] + 2.1, fx.breath(2.4, False), -23)
# ending
place(S[6] + 0.2, fx.shimmer(2.0), -20)
place(S[6] + 0.5, fx.ding(1046, 2.5), -22)

# ======================= VOICE + MIX =======================
sr_v, v = wavfile.read(os.path.join(OUT_DIR, 'voice.wav'))
v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
if v.ndim > 1:
    v = v.mean(axis=1)
voice = np.zeros(N)
voice[: min(N, len(v))] = v[:N]

meter = pyln.Meter(SR)


def to_lufs(x, target):
    x2 = x if x.ndim == 2 else np.stack([x, x], axis=1)
    return x * 10 ** ((target - meter.integrated_loudness(x2)) / 20)


voice = to_lufs(voice, -16.0)
music = to_lufs(music, -29.0)   # bed under the voice
amb = to_lufs(amb, -40.0)

# sidechain ducking: music -7 dB / ambience -4 dB while the narrator speaks
env = np.abs(voice)
win = int(0.05 * SR)
env = np.convolve(env, np.ones(win) / win, mode='same')
env = np.maximum.accumulate(np.r_[env[: int(0.0)], env]) if False else env
att = env > 10 ** (-40 / 20)
smooth = np.convolve(att.astype(float), np.ones(int(0.35 * SR)) / int(0.35 * SR), mode='same')
duck_music = 10 ** (-7 * smooth / 20)
duck_amb = 10 ** (-4 * smooth / 20)

mix = (np.stack([voice, voice], axis=1) + music * duck_music[:, None] + amb * duck_amb[:, None] + sfx)
mix = np.tanh(mix * 1.0) if np.abs(mix).max() > 1 else mix  # gentle safety saturation

raw = os.path.join(OUT_DIR, 'mix_raw.wav')
wavfile.write(raw, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
# master: two-pass loudnorm to -14 LUFS, true peak -1.5 dB
m = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'): m.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
      f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT_DIR, 'mix.wav')], check=True)
os.remove(raw)
# also save stems for remixing
for name, x in [('music', music), ('sfx', sfx), ('amb', amb)]:
    os.makedirs(os.path.join(ROOT, 'out', 'stems'), exist_ok=True)
    wavfile.write(os.path.join(ROOT, 'out', 'stems', f'night_{LANG}_{name}.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
print('wrote', os.path.join(OUT_DIR, 'mix.wav'))
