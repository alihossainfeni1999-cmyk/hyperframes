"""Sample-accurate mix for 'Dadar Tiner Thala' (numpy): voices on cues, ducked music beds, SFX."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

P = Path(sys.argv[1]) / "public/dada-thala"
SR = 48000
T = json.loads((P / "timing.json").read_text())
S = T["scenes"]; lead = T["lead"]; fps = T["fps"]
total = T["total"] / fps
N = int(total * SR)
st = lambda i: S[i - 1]["start"] / fps
nn = lambda i: S[i - 1]["narr"]

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

def place(buf, clip, at, gain=1.0):
    i = int(round(at * SR))
    if i >= len(buf):
        return
    j = min(len(buf), i + len(clip))
    buf[i:j] += clip[: j - i] * gain

voice = np.zeros((N, 2), np.float32)
for s in S:
    i = s["i"]
    for name, at in [(f"n{i:02d}.wav", st(i) + lead)] + ([(f"d{i:02d}.wav", st(i) + s["dlgAt"])] if s["dlgAt"] is not None else []):
        c = load(P / name)
        c *= 10 ** ((-20 - rms_db(c)) / 20)  # every line at the same loudness
        place(voice, c, at)

def bed(path, length, fade_in, fade_out):
    m = load(path)
    reps = int(np.ceil(length * SR / len(m))) + 1
    xf = int(3 * SR)
    out = m.copy()
    for _ in range(reps):  # crossfaded loops, no hard seams
        ramp = np.linspace(0, 1, xf)[:, None]
        out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + m[:xf] * ramp, m[xf:]])
    out = out[: int(length * SR)]
    a, b = int(fade_in * SR), int(fade_out * SR)
    out[:a] *= np.linspace(0, 1, a)[:, None]
    out[-b:] *= np.linspace(1, 0, b)[:, None]
    return out

cut = st(25)
music = np.zeros((N, 2), np.float32)
sad = bed(P / "raw/musicSad.mp3", cut + 2, 2, 4)
hope = bed(P / "raw/musicHope.mp3", total - cut + 2, 4, 3)
sad *= 10 ** ((-33 - rms_db(sad)) / 20)
hope *= 10 ** ((-33 - rms_db(hope)) / 20)
place(music, sad, 0)
place(music, hope, cut - 2)

# duck music under speech (envelope follower, 40 ms attack / 500 ms release)
env = np.abs(voice).max(axis=1)
hop = SR // 100
e = env[: len(env) // hop * hop].reshape(-1, hop).max(axis=1)
sm = np.zeros_like(e); a_att, a_rel = 1 - np.exp(-1 / 4), 1 - np.exp(-1 / 50)
for k in range(1, len(e)):
    c = a_att if e[k] > sm[k - 1] else a_rel
    sm[k] = sm[k - 1] + c * (e[k] - sm[k - 1])
duck = 1 - 0.55 * np.clip(sm / 0.05, 0, 1)
duck = np.repeat(duck, hop)
duck = np.pad(duck, (0, N - len(duck)), constant_values=1)[:N]
music *= duck[:, None]

sfx = np.zeros((N, 2), np.float32)
R = P / "raw"
cache = {}
def fx(name, at, vol):
    if name not in cache:
        c = load(R / f"{name}.mp3")
        c *= 10 ** ((-24 - rms_db(c)) / 20)
        f = int(0.05 * SR); c[:f] *= np.linspace(0, 1, f)[:, None]; c[-f:] *= np.linspace(1, 0, f)[:, None]
        cache[name] = c
    place(sfx, cache[name], at, vol)

for i in (2, 4, 18):
    fx("sfx_morning", st(i) + 0.2, 0.8)
for i in (3, 7, 11, 13, 14, 15, 25):
    for j in range(4):
        fx("sfx_crickets", st(i) + 0.1 + j * 0.95, 0.45)
fx("sfx_glass", st(7) + lead + nn(7) * 0.65, 1.6)
fx("sfx_glass", st(10) + lead + nn(10) * 0.25, 1.0)
fx("sfx_spoon", st(23) + lead + nn(23) * 0.62 + 0.4, 1.6)
for c in (0.55, 0.62, 0.85):
    fx("sfx_cough", st(17) + lead + nn(17) * c - 0.1, 1.2)
d17 = S[16]["frames"] / fps
j = 0.0
while j < d17:
    fx("sfx_rain", st(17) + j, 1.1); j += 2.7
fx("sfx_wind", st(5) + 0.3, 0.9)
fx("sfx_wind", st(23) + lead + nn(23) * 0.4, 1.2)
for j in range(8):
    fx("sfx_scrub", st(20) + 0.6 + j * 0.62, 0.8)

mix = voice + music + sfx
# end fade
f = int(2.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
# soft limiter
peak = np.abs(mix).max()
mix = np.tanh(mix / max(peak, 1e-6) * 1.4) / np.tanh(1.4) * 0.95
tmp = P / "mix_raw.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(tmp)], input=mix.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), str(P / "mix.wav")], check=True)
tmp.unlink()
print("mix ok", round(total, 2), "s")
