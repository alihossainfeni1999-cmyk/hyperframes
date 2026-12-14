"""Mix voice + light ducked BGM + ambiences + SFX -> public/mix.wav (48k stereo)."""
import subprocess, numpy as np, json, os

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MX = os.path.join(ROOT, 'audio', 'mx')


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def db(x):
    return 10 ** (x / 20)


voice = load(os.path.join(ROOT, 'public', 'voice.wav'))
N = voice.shape[0]
T = N / SR
out = voice.copy()

# ---------- voice envelope for ducking ----------
hop = SR // 50
mono = np.abs(voice).mean(1)
frames = np.array([mono[i:i + hop].mean() for i in range(0, N, hop)])
act = (frames > 0.01).astype(float)
# hold 0.35 s after speech, smooth attack/release
k = int(0.35 * 50)
held = np.array([act[max(0, i - k):i + 1].max() for i in range(len(act))])
sm = np.zeros_like(held)
for i in range(1, len(held)):
    a = 0.35 if held[i] > sm[i - 1] else 0.06
    sm[i] = sm[i - 1] + a * (held[i] - sm[i - 1])
duck = np.interp(np.arange(N) / hop, np.arange(len(sm)), sm)


def place(buf, clip, t0, gain_db=0.0, fade_in=0.0, fade_out=0.0, dur=None, loop=False, off=0.0):
    """add clip into buf at t0 (s). loop repeats the clip with 1 s crossfades."""
    s0 = int(t0 * SR)
    clip = clip[int(off * SR):]
    if dur is None:
        dur = clip.shape[0] / SR
    n = int(dur * SR)
    if loop and clip.shape[0] < n:
        xf = SR
        seg = clip.copy()
        while seg.shape[0] < n:
            r = np.linspace(0, 1, xf)[:, None]
            seg[-xf:] = seg[-xf:] * (1 - r) + clip[:xf] * r
            seg = np.concatenate([seg, clip[xf:]])
        clip = seg
    c = clip[:n].copy() * db(gain_db)
    n = c.shape[0]
    if fade_in > 0:
        m = min(n, int(fade_in * SR)); c[:m] *= np.linspace(0, 1, m)[:, None]
    if fade_out > 0:
        m = min(n, int(fade_out * SR)); c[-m:] *= np.linspace(1, 0, m)[:, None]
    e = min(buf.shape[0], s0 + n)
    if e > s0:
        buf[s0:e] += c[:e - s0]


# ---------- music bed (crossfaded segments) ----------
mus = {k: load(os.path.join(MX, f'm_{k}.mp3')) for k in ['sad', 'hope', 'tense']}
bed = np.zeros_like(voice)
SEG = [  # (track, start, end, track offset, gain dB)
    ('tense', 0.0, 57.5, 0.0, -26),
    ('sad', 56.5, 155.8, 0.0, -25),
    ('sad', 154.8, 216.8, 30.0, -25),
    ('tense', 215.8, 302.4, 20.0, -26),
    ('tense', 301.4, 395.6, 50.0, -25),
    ('sad', 394.6, 471.9, 10.0, -27),
    ('sad', 470.9, 574.6, 60.0, -25),
    ('hope', 573.6, T, 0.0, -23),
]
for trk, a, b, off, g in SEG:
    place(bed, mus[trk], a, g, fade_in=1.5, fade_out=1.5, dur=b - a, loop=True, off=off)

swell = np.zeros(N)
for a, b, g in [(53.5, 57.0, 3.0), (440.0, 449.5, 2.0), (634.0, T, 4.0)]:
    i0, i1 = int(a * SR), min(N, int(b * SR))
    ramp = np.ones(i1 - i0)
    r = min(len(ramp) // 3, SR)
    ramp[:r] = np.linspace(0, 1, r); ramp[-r:] = np.linspace(1, 0, r)
    swell[i0:i1] = np.maximum(swell[i0:i1], ramp * g)
gain = db(swell - 7.0 * duck + 6.0)
out += bed * gain[:, None]

# ---------- ambiences: light village-night crickets under everything, sewing machines in the shed ----------
amb = {k: load(os.path.join(MX, f'a_{k}.mp3')) for k in ['crick', 'night', 'sew', 'city', 'shop', 'fan']}
AMB = [
    ('crick', 0.0, T, -37),                       # constant light bed
    ('sew', 36.6, 42.0, -32),                     # faint khatkhat behind the door insert
    ('crick', 11.0, 21.4, -30), ('night', 11.0, 21.4, -33),
    ('city', 21.4, 30.2, -36), ('night', 32.6, 56.6, -33), ('crick', 42.0, 56.6, -30),
    ('crick', 73.6, 99.3, -30), ('night', 73.6, 99.3, -34),
    ('city', 99.3, 102.5, -36), ('fan', 116.0, 155.0, -38),
    ('crick', 166.0, 216.0, -33),
    ('city', 217.0, 222.6, -36), ('crick', 222.6, 229.2, -31), ('shop', 229.2, 235.4, -31), ('city', 235.4, 242.0, -35),
    ('fan', 251.5, 301.0, -38),
    ('city', 302.0, 307.2, -36), ('crick', 318.2, 395.1, -29), ('night', 318.2, 395.1, -32),
    ('crick', 395.1, 411.4, -30),
    ('sew', 404.0, 411.4, -31),                    # muffled through the door
    ('sew', 411.4, 452.0, -25),                    # inside: khatkhat, stops when the door bursts
    ('crick', 452.0, 574.0, -33),
    ('shop', 588.3, 606.0, -32),
    ('sew', 608.9, 634.0, -30), ('shop', 608.9, 652.6, -36),
]
for nm, a, b, g in AMB:
    place(out, amb[nm], a, g + 3, fade_in=0.8, fade_out=0.8, dur=b - a, loop=True)

# ---------- SFX ----------
sfx = {k: load(os.path.join(MX, f'x_{k}.mp3')) for k in ['page', 'door', 'vib', 'steps']}
FX = [
    ('door', 14.1, -22, None), ('steps', 15.3, -27, 3.0),
    ('vib', 27.7, -18, None), ('steps', 32.8, -26, 2.6), ('steps', 44.8, -27, 4.0),
    ('page', 65.3, -17, None), ('steps', 90.3, -25, 2.6),
    ('page', 141.6, -19, None),
    ('vib', 219.4, -18, None), ('vib', 255.3, -18, None), ('vib', 257.2, -20, None), ('vib', 258.6, -20, None), ('vib', 261.5, -19, None),
    ('page', 280.2, -19, None),
    ('door', 349.5, -20, None), ('steps', 352.2, -26, 3.0), ('steps', 359.6, -25, 5.0), ('steps', 375.0, -27, 3.5),
    ('steps', 396.0, -25, 3.0), ('page', 430.8, -18, None),
    ('door', 449.6, -11, None), ('steps', 449.8, -22, 1.4), ('page', 460.5, -17, None), ('page', 465.0, -16, None),
    ('page', 579.0, -17, None), ('steps', 588.5, -25, 2.0),
]
for nm, t0, g, d in FX:
    place(out, sfx[nm], t0, g, fade_out=0.3 if d else 0.05, dur=d)

pk = np.abs(out).max()
if pk > 0.98:
    out *= 0.98 / pk
out = np.clip(out, -1, 1)
pcm = (out * 32767).astype('<i2')
dst = os.path.join(ROOT, 'public', 'mix.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', dst], input=pcm.tobytes(), check=True)
print('mix', round(T, 2), 's peak', round(float(pk), 3))
