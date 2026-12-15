"""Sound design + mix for the dive-reflex Short (all synthesized locally, no paid APIs).
Usage: python3 mix_audio.py <timeline.json> <vo.wav> <out_mix.wav>
Every cue is placed from timeline.json, the same file the animation reads, so heart
thumps, nerve zaps, spasms and the title hit land on the frames that show them."""
import json, subprocess, sys
import numpy as np

SR = 48000
tl = json.load(open(sys.argv[1]))
vo_path, out = sys.argv[2], sys.argv[3]
DUR = tl["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2)
    o = np.zeros((N, 2), np.float32)
    o[: min(N, len(a))] = a[:N]
    return o


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # short signals only
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def place(bus, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i]
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    bus[i : i + len(sig), 0] += sig * gain * l * 1.414
    bus[i : i + len(sig), 1] += sig * gain * r * 1.414


def env(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nd: e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e


def thump(f0, f1, dur, click=0.3):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
    c = fft_filter(rng.standard_normal(n), hi=900) * np.exp(-tt * 70) * click
    return (s + c) * env(n, 0.002, 0.03)


sfx = np.zeros((N, 2))
music = np.zeros((N, 2))

# ---- heartbeat (lub-dub) on the shared beat list
def hb_gain(t):
    if 1.85 <= t < 4.75 or 10.5 <= t < 14.05 or t >= 41.1: return 0.9
    if t < 1.85: return 0.35
    return 0.45
for b in tl["beats"]:
    place(sfx, thump(95, 48, 0.32), b, hb_gain(b))
    place(sfx, thump(110, 58, 0.25, 0.2), b + 0.26, hb_gain(b) * 0.6)

# ---- plunge: splash, underwater rumble, bubbles
sp = tl["splash"]
n = int(1.4 * SR); tt = np.arange(n) / SR
splash = fft_filter(rng.standard_normal(n), lo=300, hi=6000) * np.exp(-tt * 5) * env(n, 0.01, 0.2)
place(sfx, splash, sp - 0.04, 0.55)
n = int(1.2 * SR); tt = np.arange(n) / SR
rumble = fft_filter(rng.standard_normal(n), hi=260) * env(n, 0.05, 0.4) * 2.2
place(sfx, rumble, sp, 0.7)
for k in range(26):
    at = sp + rng.uniform(0.0, 0.95)
    d = rng.uniform(0.03, 0.07); m = int(d * SR); tt = np.arange(m) / SR
    f = rng.uniform(500, 900) * (1 + tt / d * rng.uniform(0.8, 1.6))
    blip = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2
    place(sfx, blip, at, 0.12, rng.uniform(-0.6, 0.6))

# ---- whooshes into each cut
for s in tl["shots"][1:]:
    d = 0.42; m = int(d * SR); tt = np.arange(m) / SR
    w = fft_filter(rng.standard_normal(m), lo=400, hi=5000) * (tt / d) ** 2.2 * env(m, 0.0, 0.03)
    place(sfx, w, s["start"] - d + 0.04, 0.22, rng.uniform(-0.4, 0.4))

# ---- nerve signal zaps
def zap(dur=0.14):
    m = int(dur * SR); tt = np.arange(m) / SR
    crack = rng.standard_normal(m) * (rng.random(m) > 0.82)
    tone = np.sin(2 * np.pi * (2400 - 9000 * tt) * tt)
    return fft_filter(crack * 0.6 + tone * 0.35, lo=1200) * np.exp(-tt * 22)
for p in tl["trigPulses"]: place(sfx, zap(), p, 0.2, 0.3)
for p in tl["vagusPulses"]: place(sfx, zap(0.2), p, 0.22, -0.2)

# ---- diaphragm spasms
for s in tl["spasms"]:
    place(sfx, thump(70, 38, 0.35, 0.5), s, 0.9)

# ---- rising CO2 tension (28.6 - 31.4)
m = int(2.8 * SR); tt = np.arange(m) / SR
rise = np.sin(2 * np.pi * np.cumsum(220 + 160 * (tt / 2.8) ** 2) / SR) * (tt / 2.8) ** 1.5 * env(m, 0.2, 0.15)
place(sfx, rise + 0.5 * np.sin(2 * np.pi * np.cumsum(331 + 240 * (tt / 2.8) ** 2) / SR) * (tt / 2.8) ** 1.5, 28.6, 0.05)

# ---- title hit + reverse riser
th = tl["titleHit"]
m = int(1.0 * SR); tt = np.arange(m) / SR
riser = fft_filter(rng.standard_normal(m), lo=800, hi=9000) * (tt / 1.0) ** 3
place(sfx, riser, th - 1.0, 0.3)
m = int(2.2 * SR); tt = np.arange(m) / SR
boom = np.sin(2 * np.pi * np.cumsum(34 + 40 * np.exp(-tt * 6)) / SR) * np.exp(-tt * 1.6) + fft_filter(rng.standard_normal(m), hi=1500) * np.exp(-tt * 8) * 0.4
place(sfx, boom * env(m, 0.003, 0.3), th, 0.9)

# ---- whale call (glide + harmonics + vibrato)
wc = tl["whaleCall"]
m = int(1.9 * SR); tt = np.arange(m) / SR
f = np.interp(tt, [0, 0.6, 1.3, 1.9], [170, 120, 150, 110]) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * tt))
ph = 2 * np.pi * np.cumsum(f) / SR
call = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * env(m, 0.25, 0.6)
place(sfx, fft_filter(call, hi=900), wc, 0.35, -0.3)

# ---- deep-water ambience under J2 and the hook
for a, b in [(0.0, 1.9), (37.95, 41.2)]:
    m = int((b - a) * SR)
    amb = fft_filter(rng.standard_normal(m), hi=420) * env(m, 0.3, 0.4) * 1.6
    place(sfx, amb, a, 0.45)

# ---- score: D-minor drone pad, builds into the reveal, lifts on the title
def pad(freqs, gain_curve):
    s = np.zeros(N)
    for i, fr in enumerate(freqs):
        for det in (-0.12, 0.0, 0.11):
            ph = rng.uniform(0, 6.28)
            ff = fr * (1 + det / 100)
            s += (np.sin(2 * np.pi * ff * t_all + ph) + 0.35 * np.sin(4 * np.pi * ff * t_all + ph) + 0.12 * np.sin(6 * np.pi * ff * t_all + ph)) / (1 + i * 0.3)
    return s * gain_curve
g_low = np.interp(t_all, [0, 1.8, 4.7, 14, 25, 31.4, 35.2, 35.4, 41, 44], [0.35, 0.55, 0.6, 0.75, 0.8, 0.95, 0.9, 1.1, 1.0, 0.7])
low = pad([73.42, 110.0, 146.83], g_low)                     # D2 A2 D3
mid = pad([174.61, 220.0], np.interp(t_all, [0, 14, 20, 31, 35.3, 38, 44], [0.0, 0.25, 0.4, 0.55, 0.0, 0.0, 0.0]))  # F3 A3 (minor colour)
lift = pad([233.08, 293.66, 349.23], np.interp(t_all, [0, 35.2, 35.6, 41, 44], [0, 0, 0.6, 0.55, 0.4]))  # Bb3 D4 F4 lift
shimmer = np.sin(2 * np.pi * 880 * t_all) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t_all)) * np.interp(t_all, [0, 35.3, 36, 44], [0, 0, 0.08, 0.06])
score = fft_filter(low + mid + lift, hi=1800) + shimmer
# slow pulse tied to the heart: subtle swell on each beat
pulse = np.zeros(N)
for b in tl["beats"]:
    i = int(b * SR); m = min(N - i, int(0.6 * SR))
    pulse[i : i + m] += np.exp(-np.arange(m) / SR * 6) * 0.25
score *= 1 + pulse
music[:, 0] = score * (1 + 0.15 * np.sin(2 * np.pi * 0.07 * t_all))
music[:, 1] = score * (1 - 0.15 * np.sin(2 * np.pi * 0.07 * t_all))

# ---- simple reverb on music + sfx (synthetic exponential IR)
def reverb(x, secs=1.6, wet=0.25):
    m = int(secs * SR)
    ir = rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 4.0)
    ir /= np.sqrt((ir ** 2).sum())
    L = 1 << int(np.ceil(np.log2(len(x) + m)))
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    return x * (1 - wet) + y * wet

for ch in range(2):
    music[:, ch] = reverb(music[:, ch], 2.2, 0.35)
    sfx[:, ch] = reverb(sfx[:, ch], 1.2, 0.18)

# ---- normalise stems, duck music under narration
vo = load(vo_path)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
music /= np.abs(music).max() + 1e-9
sfx /= np.abs(sfx).max() + 1e-9
v_env = np.abs(vo).mean(1)
k = int(0.12 * SR)
v_env = np.convolve(v_env, np.ones(k) / k, mode="same")
duck = 1 - 0.55 * np.clip(v_env / (np.percentile(v_env, 90) + 1e-9), 0, 1)
mix = vo * 1.0 + music * (0.16 * duck)[:, None] + sfx * 0.42
mix = np.tanh(mix * 1.1) / 1.1  # gentle safety saturation
raw = out + ".pre.wav"
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
import wave
with wave.open(raw, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# YouTube-friendly loudness: -14 LUFS integrated, -1.5 dBTP
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
import os
os.remove(raw)
print("wrote", out, "music rms", rms(music), "sfx rms", rms(sfx))
