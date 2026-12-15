"""Synthesised sound design for the Hypnic Jerk Short (no samples, no credits).

Writes a 48 kHz stereo WAV with ambience, a soft music pad and timed SFX:
  0.0  wind whoosh while the foot slips      1.1  sheet thump on the match cut
  4.2  soft heartbeat                         T_KICK sting + whoosh
  8.6  documentary drone (to 21.8)            misfire: electric pulses
  21.8 soft hush                              T_SPARK snap
  27.8 cup set on the table, calm fade-out
Usage: python3 scripts/hypnic_sfx.py out.wav
"""
import sys
import wave

import numpy as np

import json

SR = 48000
rng = np.random.default_rng(7)

# Default (English) cues; pass a JSON file as the 2nd argument to override them
# (scripts/hypnic_cues.ts prints it from src/hypnic/timing.ts for either language).
C = dict(
    dur=42.0, bedroom=4.0, kick=7.21, xray=8.6, muscle=21.83, misfire=18.76,
    spark=25.52, cup=27.8, endcard=32.6, comment=34.82, like=37.2, click=38.465 + 0.75,
)
if len(sys.argv) > 2:
    C.update(json.load(open(sys.argv[2])))
DUR = C["dur"]
N = int(SR * DUR)
T_KICK, T_MISFIRE, T_SPARK, T_CUP = C["kick"], C["misfire"], C["spark"], C["cup"]
T_ENDCARD, T_COMMENT, T_LIKE, T_CLICK = C["endcard"], C["comment"], C["like"], C["click"]
T_BED, T_XRAY, T_MUSCLE = C["bedroom"], C["xray"], C["muscle"]


def t_axis(n):
    return np.arange(n) / SR


def env(n, a, d):
    t = t_axis(n)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)


def lowpass(x, cutoff):
    # one-pole low-pass
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    # FFT brick-ish low-pass for long signals
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (f / hi) ** 4)) * (1 / (1 + (lo / np.maximum(f, 1)) ** 4))
    return np.fft.irfft(X, len(x))


out = np.zeros((N, 2))


def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    l = np.sqrt(0.5 * (1 - pan))
    r = np.sqrt(0.5 * (1 + pan))
    out[i : i + len(sig), 0] += sig * gain * l
    out[i : i + len(sig), 1] += sig * gain * r


# ---- ambience: night room tone + soft pad (whole video)
room = lp_fast(rng.standard_normal(N), 300) * 0.05
add(room, 0, 1.0)
t = t_axis(N)
pad = np.zeros(N)
for f, g in [(110, 1), (164.8, 0.6), (220, 0.35), (329.6, 0.2)]:
    pad += g * np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.11 * t) * 0.8)
pad_env = np.clip((t - (T_BED - 0.4)) / 2.5, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1)
pad_env *= 0.55 + 0.45 * np.clip((t - (T_CUP - 0.2)) / 2, 0, 1)  # warmer at the calm ending
add(lp_fast(pad, 900) * pad_env * 0.045, 0)

# ---- 0.0 wind whoosh (rising) while falling
n = int(1.2 * SR)
w = bp_fast(rng.standard_normal(n), 300, 2500)
tw = t_axis(n)
w *= np.clip(tw / 0.9, 0, 1) ** 2 * np.exp(-np.maximum(0, tw - 1.05) * 30)
add(w * 0.5, 0.0, pan=-0.2)

# ---- 1.1 sheet thump on the match cut
n = int(0.6 * SR)
tt = t_axis(n)
thump = np.sin(2 * np.pi * (70 * tt - 40 * tt**2)) * env(n, 0.003, 0.12)
rustle = bp_fast(rng.standard_normal(n), 800, 5000) * env(n, 0.01, 0.15) * 0.5
add(thump * 0.9 + rustle * 0.6, 1.1)

# ---- heartbeat (soft) from 4.2 until the kick
def beat():
    n = int(0.35 * SR)
    tt = t_axis(n)
    return np.sin(2 * np.pi * 52 * tt) * env(n, 0.005, 0.07)


bt = T_BED + 0.2
while bt < T_KICK - 0.3:
    add(beat() * 0.55, bt)
    add(beat() * 0.35, bt + 0.22)
    bt += 0.95

# ---- kick: sting + whoosh
n = int(2.0 * SR)
tt = t_axis(n)
sting = sum(g * np.sin(2 * np.pi * f * tt) for f, g in [(880, 1), (1318.5, 0.6), (1760, 0.4), (2637, 0.25)])
sting *= env(n, 0.004, 0.45)
whoosh = bp_fast(rng.standard_normal(n), 400, 3000) * env(n, 0.03, 0.18)
hit = np.sin(2 * np.pi * (90 * tt - 60 * tt**2)) * env(n, 0.002, 0.15)
add(sting * 0.16 + whoosh * 0.5 + hit * 0.8, T_KICK - 0.02)

# ---- documentary drone 8.6 -> 21.8
d0, d1 = T_XRAY, T_MUSCLE + 0.07
n = int((d1 - d0) * SR)
tt = t_axis(n)
drone = (
    np.sin(2 * np.pi * 55 * tt)
    + 0.6 * np.sin(2 * np.pi * 82.4 * tt + 0.3)
    + 0.3 * np.sin(2 * np.pi * 110 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * tt))
)
drone *= np.clip(tt / 1.2, 0, 1) * np.clip((d1 - d0 - tt) / 1.0, 0, 1)
add(drone * 0.12, d0)
# x-ray scan swell at 8.6
n = int(1.0 * SR)
sw = bp_fast(rng.standard_normal(n), 1500, 7000) * np.sin(np.pi * t_axis(n) / 1.0) ** 2
add(sw * 0.25, T_XRAY, pan=0.3)

# ---- electric pulses around the "misfire"
for k, at in enumerate([T_MISFIRE + d for d in (-2.16, -1.36, -0.1, 0.12, 0.5, 0.54, 1.34)]):
    n = int(0.25 * SR)
    tt = t_axis(n)
    z = np.sign(np.sin(2 * np.pi * (1200 + 300 * k) * tt)) * rng.standard_normal(n) * 0.5
    z = bp_fast(z, 900, 6000) * env(n, 0.002, 0.03)
    add(z * 0.35, at, pan=(-0.4 if k % 2 else 0.4))

# ---- soft hush at 21.8 (relaxation)
n = int(2.4 * SR)
tt = t_axis(n)
hush = lp_fast(rng.standard_normal(n), 1500) * np.sin(np.pi * tt / 2.4) ** 2
add(hush * 0.18, T_MUSCLE)

# ---- reflex snap at T_SPARK
n = int(1.2 * SR)
tt = t_axis(n)
snap = bp_fast(rng.standard_normal(n), 1500, 9000) * env(n, 0.001, 0.025)
boom = np.sin(2 * np.pi * (80 * tt - 30 * tt**2)) * env(n, 0.002, 0.2)
add(snap * 1.0 + boom * 0.8, T_SPARK)
pre = bp_fast(rng.standard_normal(int(0.5 * SR)), 500, 4000) * (t_axis(int(0.5 * SR)) / 0.5) ** 3
add(pre * 0.3, T_SPARK - 0.5)

# ---- cup set on the table
n = int(1.0 * SR)
tt = t_axis(n)
clink = sum(g * np.sin(2 * np.pi * f * tt) for f, g in [(2150, 1), (3400, 0.5), (5100, 0.25)]) * env(n, 0.001, 0.09)
knock = np.sin(2 * np.pi * 180 * tt) * env(n, 0.001, 0.04)
add(clink * 0.12 + knock * 0.5, T_CUP)

# ---- outro: soft rise into the end card, pops for comment/like, click + bell for subscribe
n = int(1.2 * SR)
rise = bp_fast(rng.standard_normal(n), 600, 5000) * (t_axis(n) / 1.2) ** 2 * np.exp(-np.maximum(0, t_axis(n) - 1.1) * 40)
add(rise * 0.22, T_ENDCARD - 1.1)


def pop(freq):
    n = int(0.3 * SR)
    tt = t_axis(n)
    return np.sin(2 * np.pi * (freq * tt + 900 * tt**2)) * env(n, 0.002, 0.05)


add(pop(520) * 0.35, T_COMMENT, pan=0.25)
add(pop(660) * 0.35, T_LIKE, pan=-0.25)
n = int(0.2 * SR)
click = bp_fast(rng.standard_normal(n), 2000, 9000) * env(n, 0.0005, 0.008)
add(click * 0.9, T_CLICK)
n = int(2.0 * SR)
tt = t_axis(n)
bell = sum(g * np.sin(2 * np.pi * f * tt) for f, g in [(1568, 1), (2349, 0.5), (3136, 0.3)]) * env(n, 0.002, 0.5)
bell *= 1 + 0.3 * np.sin(2 * np.pi * 9 * tt)
add(bell * 0.1, T_CLICK + 0.05)

# ---- normalise & write
peak = np.max(np.abs(out))
out = out / peak * 0.7
fade = np.clip((DUR - t) / 0.8, 0, 1)
out *= fade[:, None]
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "sfx.wav", "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())
print("ok")
