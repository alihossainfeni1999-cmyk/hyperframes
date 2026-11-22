"""Synthesised sound-effects track for the Short (no samples, so no copyright issues).

Cue times follow the animations in src/short/scenes.tsx and the section starts in src/short/Short.tsx.
Output: public/short/sfx.wav (60 s, used by every language version).
"""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
TOTAL = 60.0
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'short', 'sfx.wav')
rng = np.random.default_rng(7)  # deterministic


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)


def whoosh(d=0.55, lo=300, hi=3500):
    """Air swoosh: noise swept through a rising-then-falling band."""
    t = t_axis(d)
    n = rng.standard_normal(len(t))
    out = np.zeros_like(t)
    steps = 8
    for k in range(steps):  # staggered bands fake a filter sweep
        f = lo * (hi / lo) ** (k / (steps - 1))
        centre = k / (steps - 1)
        env = np.exp(-((t / d - (0.2 + 0.5 * centre)) ** 2) / 0.02)
        out += band(n, f * 0.7, min(f * 1.4, SR / 2 - 100)) * env
    return out / (np.abs(out).max() + 1e-9)


def pop(f0=700, f1=160, d=0.12):
    t = t_axis(d)
    f = f1 + (f0 - f1) * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)


def ding(base=1320, d=0.9):
    t = t_axis(d)
    tone = sum(a * np.sin(2 * np.pi * base * m * t) for m, a in [(1, 1), (1.5, 0.5), (2, 0.35), (3, 0.15)])
    return tone * np.exp(-t * 6) * 0.6


def bloop(f0=250, f1=800, d=0.16):
    t = t_axis(d)
    f = f0 + (f1 - f0) * (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)


def riser(d=1.5):
    t = t_axis(d)
    f = 200 * (8 ** (t / d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    noise = band(rng.standard_normal(len(t)), 1500, 8000) * 0.5
    return (tone + noise) * (t / d) ** 2


def impact(d=1.0):
    t = t_axis(d)
    f = 45 + 80 * np.exp(-t * 18)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4)
    crack = band(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 25) * 0.4
    return boom + crack


def shimmer(d=1.6):
    t = t_axis(d)
    tones = sum(np.sin(2 * np.pi * f * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (5 + i) * t))
                for i, f in enumerate([2093, 2637, 3136, 4186]))
    return tones * np.sin(np.pi * t / d) * 0.25


def grow(d=1.3):
    t = t_axis(d)
    f = 110 * (2 ** (t / d))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) * 0.7


track = np.zeros(int(TOTAL * SR))


def place(at, sound, gain_db):
    i = int(at * SR)
    s = sound[: len(track) - i] * 10 ** (gain_db / 20)
    track[i:i + len(s)] += s


# --- hook (0–6 s): impact on the title, riser into the organs lighting up, sparkle
place(0.05, impact(), -10)
place(2.9, riser(1.6), -16)
place(4.4, shimmer(1.4), -14)

sections = [6, 15, 24, 32, 40, 50]
for s in sections:  # every section change: whoosh into the cut, pop as the badge springs in
    place(s - 0.3, whoosh(), -14)
for s in sections[:-1]:
    place(s + 0.05, pop(), -13)
    place(s + 1.25, ding(), -20)  # fact label appears

# --- #5 appendix: it swells (2.4 s), then pops off (4.6 s)
place(6 + 2.4, grow(1.2), -18)
place(6 + 4.6, pop(900, 200, 0.15), -8)
place(6 + 4.7, whoosh(0.45, 600, 5000), -18)
# --- #4 gallbladder disappears (4.3 s)
place(15 + 4.3, bloop(800, 220, 0.2), -12)
# --- #3 spleen leaves (3.4 s), liver slides in (4.2 s)
place(24 + 3.4, bloop(700, 200, 0.2), -12)
place(24 + 4.1, whoosh(0.6, 200, 2500), -15)
# --- #2 one kidney slides away (1.6 s), the other grows (3.4 s)
place(32 + 1.6, whoosh(0.6, 250, 3000), -15)
place(32 + 3.4, grow(1.4), -14)
# --- #1 one lung fades (2.2 s), the other works harder (3.3 s)
place(40 + 2.2, whoosh(0.7, 200, 2000), -17)
place(40 + 3.3, grow(1.2), -16)
# --- ending: impact, shield shimmer
place(50.05, impact(), -13)
place(51.0, shimmer(1.8), -13)

peak = np.abs(track).max()
track = track / peak * 10 ** (-3 / 20)  # peak -3 dBFS; level is set in the video mix
fade = int(1.0 * SR)
track[-fade:] *= np.linspace(1, 0, fade)
wavfile.write(OUT, SR, (track * 32767).astype(np.int16))
print('wrote', OUT)
