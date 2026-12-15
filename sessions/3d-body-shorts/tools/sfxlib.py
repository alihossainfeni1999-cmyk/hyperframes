"""Synthesised sound effects (no samples, no copyright). All return mono float arrays at SR."""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], btype='band', fs=SR, output='sos'), x)


def lowpass(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def highpass(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def chirp_sine(f_of_t):
    return np.sin(2 * np.pi * np.cumsum(f_of_t) / SR)


# ---------- transitions / UI ----------
def whoosh(d=0.55, lo=300, hi=3500):
    t = t_axis(d)
    n = rng.standard_normal(len(t))
    out = np.zeros_like(t)
    for k in range(8):
        f = lo * (hi / lo) ** (k / 7)
        env = np.exp(-((t / d - (0.2 + 0.5 * k / 7)) ** 2) / 0.02)
        out += band(n, f * 0.7, f * 1.4) * env
    return norm(out)


def pop(f0=700, f1=160, d=0.12):
    t = t_axis(d)
    return chirp_sine(f1 + (f0 - f1) * np.exp(-t * 40)) * np.exp(-t * 30)


def ding(base=1320, d=1.0):
    t = t_axis(d)
    tone = sum(a * np.sin(2 * np.pi * base * m * t) for m, a in [(1, 1), (2.01, 0.35), (3.0, 0.12)])
    return tone * np.exp(-t * 5) * np.minimum(1, t / 0.004)


def bloop(f0=250, f1=800, d=0.16):
    t = t_axis(d)
    return chirp_sine(f0 + (f1 - f0) * t / d) * np.sin(np.pi * t / d)


def riser(d=1.5):
    t = t_axis(d)
    tone = chirp_sine(200 * 8 ** (t / d)) * 0.3
    noise = band(rng.standard_normal(len(t)), 1500, 8000) * 0.5
    return (tone + noise) * (t / d) ** 2


def impact(d=1.2):
    t = t_axis(d)
    boom = chirp_sine(42 + 80 * np.exp(-t * 18)) * np.exp(-t * 3.5)
    air = band(rng.standard_normal(len(t)), 150, 2500) * np.exp(-t * 20) * 0.3
    return boom + air


def shimmer(d=1.6):
    t = t_axis(d)
    tones = sum(np.sin(2 * np.pi * f * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (5 + i) * t))
                for i, f in enumerate([2093, 2637, 3136, 4186]))
    return tones * np.sin(np.pi * t / d) * 0.25


def twinkle(f=3000, d=0.25):
    t = t_axis(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.0 * t)) * np.exp(-t * 18)


def blip(f=1800, d=0.09):
    t = t_axis(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 45) * np.minimum(1, t / 0.002)


def power_down(d=1.3):
    t = t_axis(d)
    f = 80 + 700 * np.exp(-t * 2.6)
    return (chirp_sine(f) + 0.4 * chirp_sine(2 * f)) * np.exp(-t * 1.8) * np.minimum(1, t / 0.01)


# ---------- body / room ----------
def heartbeat(gain_dub=0.7):
    """lub-dub: two low thumps."""
    def thump(d=0.18, f=55):
        t = t_axis(d)
        return chirp_sine(f + 40 * np.exp(-t * 35)) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
    lub, dub = thump(), thump(f=62) * gain_dub
    out = np.zeros(int(0.5 * SR))
    out[:len(lub)] += lub
    i = int(0.16 * SR)
    out[i:i + len(dub)] += dub
    return lowpass(out, 180)


def tick(high=True):
    d = 0.06
    t = t_axis(d)
    click = highpass(rng.standard_normal(len(t)), 2000) * np.exp(-t * 400)
    ping = np.sin(2 * np.pi * (2600 if high else 2100) * t) * np.exp(-t * 90)
    return norm(click * 0.6 + ping)


def scribble(d=1.3):
    """Pen on paper: band-passed noise with stroke-shaped bursts."""
    t = t_axis(d)
    n = band(rng.standard_normal(len(t)), 1800, 7000)
    strokes = np.clip(np.sin(2 * np.pi * 6.5 * t + 2 * np.sin(2 * np.pi * 1.7 * t)), 0, 1) ** 1.5
    return norm(n * strokes * np.sin(np.pi * t / d) ** 0.3)


def phone_lock():
    d = 0.12
    t = t_axis(d)
    c = band(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 300) + np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 120) * 0.5
    out = np.zeros(int(0.2 * SR))
    out[:len(c)] += c
    out[int(0.06 * SR):int(0.06 * SR) + len(c)] += c * 0.6
    return norm(out)


def breath(d=2.2, inhale=True):
    t = t_axis(d)
    n = rng.standard_normal(len(t))
    shape = np.sin(np.pi * t / d) ** 1.5
    lo, hi = (500, 2600) if inhale else (300, 1800)
    return norm(band(n, lo, hi) * shape) * (1.0 if inhale else 0.85)


def crickets(d, density=1.0):
    """Night ambience: a few crickets chirping in pulse trains."""
    out = np.zeros(int(d * SR))
    for f0, period, phase in [(4600, 0.95, 0.0), (5200, 1.2, 0.4), (3900, 1.6, 0.9)]:
        t0 = phase
        while t0 < d - 0.3:
            for p in range(3):  # 3 pulses per chirp
                s = int((t0 + p * 0.035) * SR)
                pt = t_axis(0.025)
                pulse = np.sin(2 * np.pi * f0 * pt) * np.sin(np.pi * pt / 0.025)
                out[s:s + len(pulse)] += pulse[: len(out) - s] * density
            t0 += period * (0.85 + 0.3 * rng.random())
    return out * 0.25


def room_tone(d):
    n = rng.standard_normal(int(d * SR))
    return lowpass(n, 400) * 0.08


# ---------- mosquito video ----------
def buzz(d=1.5, f0=600, pan_speed=0.0):
    """Mosquito whine: bright harmonic tone with wing-beat vibrato and a fly-by swell."""
    t = t_axis(d)
    f = f0 * (1 + 0.025 * np.sin(2 * np.pi * 7 * t) + 0.01 * np.sin(2 * np.pi * 2.3 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(h * ph) / h ** 1.1 for h in range(1, 9))
    tone = band(tone, 400, 6000)
    env = np.sin(np.pi * t / d) ** 1.2
    return norm(tone * env)


def slap():
    d = 0.35
    t = t_axis(d)
    crack = band(rng.standard_normal(len(t)), 800, 6000) * np.exp(-t * 60)
    thump = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 18)
    return norm(crack * 0.9 + thump * 0.7)


def paper_flip(d=0.22):
    t = t_axis(d)
    n = band(rng.standard_normal(len(t)), 1500, 9000)
    return norm(n * np.sin(np.pi * t / d) ** 2)


def hmm(d=0.6):
    """Questioning two-note 'hmm?' tone."""
    t = t_axis(d)
    f = np.where(t < d / 2, 392.0, 466.0)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.8


# ---------- village story ----------
def bird(f0=3800, d=0.18):
    """Short songbird chirp: fast upward-downward sweep."""
    t = t_axis(d)
    f = f0 * (1 + 0.35 * np.sin(np.pi * t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 40 * t))
    return chirp_sine(f) * np.sin(np.pi * t / d) ** 2


def footstep(soft=1.0):
    d = 0.12
    t = t_axis(d)
    thud = np.sin(2 * np.pi * (90 + 40 * np.exp(-t * 50)) * t) * np.exp(-t * 40)
    grit = band(rng.standard_normal(len(t)), 600, 3500) * np.exp(-t * 60) * 0.5
    return norm(thud + grit) * soft
