"""
Audio pipeline for "মায়ের কাছে প্রবাসীর মিথ্যা".

 1. Decodes the four ElevenLabs voice files in assets/audio/voices/
 2. Builds procedural piano / string music, ambience and SFX (no licensed audio)
 3. Mixes everything on the 50 s timeline with voice-ducked music
 4. Writes assets/audio/mix.wav  and  src/lipsync.json (per-frame visemes)
Run:  python audio/process.py
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 44100
FPS = 30
DUR = 50.0
N = int(SR * DUR)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.path.join(ROOT, "assets/audio/voices")
rng = np.random.default_rng(7)

# ---------- timeline (seconds) --------------------------------------------
T = dict(
    narrator=0.15,        # scene 1 narration
    rafiq_lie=7.65,       # scene 2
    msg_play=17.35,       # scene 3 (muffled playback of Rafiq's message, no dialogue)
    mother_lie=26.0,      # scene 4
    mother_play=38.0,     # scene 5 (tail of mother's message on Rafiq's phone)
    rafiq_whisper=43.2,   # scene 5
)
MOTHER_PLAY_FROM = 4.55   # start inside mother_lie.mp3 ("এইমাত্র মাছ দিয়া ...")

def load(path):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()

def sos(kind, f, order=4):
    return butter(order, f, btype=kind, fs=SR, output="sos")

def bp(x, lo, hi, order=3): return sosfilt(sos("band", [lo, hi], order), x)
def lp(x, f, order=3): return sosfilt(sos("low", f, order), x)
def hp(x, f, order=3): return sosfilt(sos("high", f, order), x)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain

def fade(sig, a=0.01, b=0.02):
    sig = sig.copy()
    na, nb = int(a * SR), int(b * SR)
    if na: sig[:na] *= np.linspace(0, 1, na)
    if nb: sig[-nb:] *= np.linspace(1, 0, nb)
    return sig

def env_smooth(x, secs):
    n = max(1, int(secs * SR))
    k = np.ones(n) / n
    return np.convolve(x, k, mode="same")

def region(buf, t0, t1, sig):
    """add a continuous bed between t0 and t1 with soft edges"""
    i, j = int(t0 * SR), int(t1 * SR)
    seg = sig[: j - i].copy()
    seg = fade(seg, 0.6, 0.6)
    buf[i:j] += seg

# ---------- voices ---------------------------------------------------------
voices = {k: load(os.path.join(VOICE_DIR, v["file"]))
          for k, v in json.load(open(os.path.join(ROOT, "audio/words.json"))).items()}
voices_info = json.load(open(os.path.join(ROOT, "audio/words.json")))

def phone_filter(x, lo=330, hi=3200, drive=2.2):
    y = bp(x, lo, hi, 2)
    y = np.tanh(y * drive) / np.tanh(drive)
    return y * 0.9

# ---------- music ----------------------------------------------------------
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

def piano_note(f, dur, vel=0.5):
    n = int((dur + 0.4) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for h in range(1, 9):
        fh = f * h * (1 + 0.0004 * h * h)
        if fh > 9000: break
        amp = 1.0 / h ** 1.15
        dec = (1.4 + 0.5 * h) * (1.0 + f / 900.0)
        y += amp * np.sin(2 * np.pi * fh * t) * np.exp(-t * dec * 0.55)
    thump = rng.standard_normal(n) * np.exp(-t * 90) * 0.04
    y = (y + lp(thump, 1800)) * (1 - np.exp(-t * 400))
    y *= vel / 2.2
    return fade(y, 0.002, 0.25)

CHORDS = [  # (bass midi, [arp midi])
    (45, [57, 60, 64, 69]),   # Am
    (41, [57, 60, 65, 69]),   # F
    (48, [55, 60, 64, 67]),   # C
    (43, [55, 59, 62, 67]),   # G
    (45, [57, 60, 64, 69]),   # Am
    (41, [57, 60, 65, 72]),   # F
    (50, [57, 62, 65, 69]),   # Dm
    (40, [56, 59, 64, 68]),   # E
]
BPM = 66
BEAT = 60 / BPM
BAR = BEAT * 4

def music():
    out = np.zeros(N)
    pad = np.zeros(N)
    nbars = int(DUR / BAR) + 1
    for b in range(nbars):
        t0 = b * BAR
        if t0 >= 47.0: break
        bass, arp = CHORDS[b % len(CHORDS)]
        # emotional curve: quiet -> climax at ~42 s -> thin
        vel = np.interp(t0, [0, 6, 16, 30, 38, 43, 47], [0.30, 0.34, 0.40, 0.46, 0.62, 0.80, 0.45])
        place(out, piano_note(midi(bass), BAR * 1.2, vel * 0.9), t0)
        pattern = [0, 1, 2, 1, 3, 2, 1, 2]
        step = BEAT / 2 if t0 > 8 else BEAT
        k = 0
        tt = t0 + (BEAT if t0 > 8 else 0.0)
        while tt < t0 + BAR - 1e-6 and tt < 47.0:
            idx = pattern[k % len(pattern)]
            note = arp[idx] + (12 if (t0 > 36 and k % 4 == 3) else 0)
            place(out, piano_note(midi(note), 1.6, vel * (0.75 + 0.25 * ((k % 2) == 0))), tt)
            tt += step; k += 1
        # pad
        if t0 >= 3 and t0 < 47.5:
            tt = np.arange(int(BAR * SR)) / SR
            seg = np.zeros(len(tt))
            for m in [bass + 12, arp[0], arp[1], arp[2]]:
                for det in (-0.12, 0.0, 0.12):
                    f = midi(m) * 2 ** (det / 12)
                    seg += (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt) +
                            0.25 * np.sin(6 * np.pi * f * tt)) * (1 + 0.04 * np.sin(2 * np.pi * 5.2 * tt))
            seg = lp(seg, 1800) / 40
            seg *= np.hanning(len(tt)) ** 0.5
            place(pad, seg, t0)
    gain = np.interp(np.arange(N) / SR, [0, 3, 12, 30, 38, 44, 47, 47.6, 50], [0, 0.0, 0.25, 0.4, 0.8, 1.0, 0.4, 0.0, 0.0])
    pad *= gain
    # final gentle piano note
    final = np.zeros(N)
    place(final, piano_note(midi(69), 3.0, 0.55), 47.35)
    place(final, piano_note(midi(76), 3.0, 0.38), 47.55)
    place(final, piano_note(midi(57), 3.0, 0.45), 47.35)
    return out, pad, final

# ---------- ambience / sfx -------------------------------------------------
def noise(n=N): return rng.standard_normal(n)

def fan_bed():
    t = np.arange(N) / SR
    n = bp(noise(), 120, 900, 2)
    am = 1 + 0.35 * np.sin(2 * np.pi * 3.6 * t)
    hum = np.sin(2 * np.pi * 52 * t) * 0.5 + np.sin(2 * np.pi * 104 * t) * 0.15
    return (n * 0.5 * am + hum) * 0.05

def traffic_bed():
    n = lp(noise(), 700, 2)
    slow = np.convolve(rng.standard_normal(N), np.ones(SR * 2) / (SR * 2), mode="same")
    slow = (slow - slow.min()) / (np.ptp(slow) + 1e-9)
    y = n * (0.35 + 0.65 * slow)
    # a few passing cars
    for t0 in (1.4, 8.8, 13.0, 39.5, 44.5):
        d = int(2.4 * SR)
        sw = bp(noise(d), 200, 1100, 2) * np.hanning(d) ** 2
        place(y, sw * 0.9, t0)
    return y * 0.05

def rural_bed():
    base = lp(noise(), 1200, 2) * 0.006          # soft wind / room tone
    y = base.copy()
    for t0 in np.concatenate([np.arange(3.6, 5.9, 0.9), np.arange(17.0, 36.5, 1.7)]):
        t0 = float(t0 + rng.uniform(0, 0.8))
        for k in range(rng.integers(2, 5)):
            d = int(0.09 * SR)
            tt = np.arange(d) / SR
            f0 = rng.uniform(2600, 4200)
            chirp = np.sin(2 * np.pi * (f0 * tt + 900 * tt ** 2 / 0.09 * 0.5)) * np.hanning(d)
            place(y, chirp, t0 + k * 0.13, 0.012)
    return y

def ding(f1=880, f2=1318):
    d = int(0.9 * SR); t = np.arange(d) / SR
    a = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 7)
    b = np.sin(2 * np.pi * f2 * t) * np.exp(-t * 7)
    out = np.zeros(d); out += a; out[int(0.14 * SR):] += b[: d - int(0.14 * SR)]
    return fade(out, 0.003, 0.05) * 0.12

def tick():
    d = int(0.12 * SR); t = np.arange(d) / SR
    return fade(np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 40), 0.001, 0.02) * 0.08

def whoosh():
    d = int(0.45 * SR)
    y = bp(noise(d), 800, 3500, 2) * np.hanning(d) ** 2
    return y * 0.05

def fabric(d=0.35, g=0.05):
    n = int(d * SR)
    y = bp(noise(n), 300, 2500, 2) * (np.hanning(n) ** 1.5)
    return y * g

def breath(t0, t1, period=3.4, g=0.012):
    y = np.zeros(N)
    t = np.arange(N) / SR
    env = np.clip(np.sin(2 * np.pi * t / period), 0, 1) ** 2
    y = bp(noise(), 250, 1400, 2) * env * g
    mask = np.zeros(N); mask[int(t0 * SR):int(t1 * SR)] = 1
    return y * env_smooth(mask, 0.5)

# ---------- build ----------------------------------------------------------
def build():
    # voice track
    vox = np.zeros(N)
    place(vox, fade(voices["narrator"]), T["narrator"], 1.0)
    place(vox, fade(voices["rafiq_lie"]), T["rafiq_lie"], 0.95)
    place(vox, fade(voices["mother_lie"]), T["mother_lie"], 1.0)
    place(vox, fade(voices["rafiq_whisper"]), T["rafiq_whisper"], 0.9)

    # voice messages heard through a phone speaker (kept low; scene 3 has no dialogue)
    msgs = np.zeros(N)
    play = phone_filter(voices["rafiq_lie"])
    play = lp(play, 2600) * 0.16
    # recording carries the room: fan + traffic baked in (what the mother hears)
    t = np.arange(len(play)) / SR
    room = (bp(noise(len(play)), 120, 900, 2) * (1 + 0.35 * np.sin(2 * np.pi * 3.6 * t)) * 0.03
            + lp(noise(len(play)), 600, 2) * 0.025)
    place(msgs, fade(play + room, 0.05, 0.6), T["msg_play"])
    m2 = phone_filter(voices["mother_lie"][int(MOTHER_PLAY_FROM * SR):])
    place(msgs, fade(m2 * 0.55, 0.03, 0.2), T["mother_play"])

    sfx = np.zeros(N)
    for spec in [(2.4, 0.04)]:  # soft bread rustle in the hook
        place(sfx, fabric(0.4, spec[1]), spec[0])
    place(sfx, tick(), 7.3); place(sfx, whoosh(), 15.35)
    place(sfx, ding(), 16.85)                       # mother's phone notification
    place(sfx, fabric(0.5, 0.05), 18.0)             # phone lifted
    place(sfx, tick(), 25.5); place(sfx, whoosh(), 34.9)
    place(sfx, fabric(0.5, 0.07), 24.6)             # anchol wipe
    place(sfx, fabric(0.4, 0.05), 35.4)
    place(sfx, ding(988, 1480), 37.55)              # Rafiq receives reply
    place(sfx, fabric(0.6, 0.05), 40.9)             # fingers tightening on bread
    place(sfx, fabric(0.4, 0.04), 12.0)             # shifting on the mattress
    place(sfx, fabric(0.3, 0.035), 9.6)

    amb = np.zeros(N)
    fan, trf, rur = fan_bed(), traffic_bed(), rural_bed()
    dub = [(0.0, 3.6), (6.0, 16.7), (37.3, 50.0)]
    for a, b in dub:
        region(amb, a, b, (fan + trf)[int(a * SR):int(b * SR)])
    # rural space: hook (3.4-6.3) + scenes 3/4 (16.5-37.6) + right half of finale
    for a, b in [(3.3, 6.4), (16.4, 37.7), (47.0, 50.0)]:
        region(amb, a, b, rur[int(a * SR):int(b * SR)] * (0.5 if a == 47.0 else 1.0))
        region(amb, a, b, lp(noise(), 500, 2)[int(a * SR):int(b * SR)] * 0.004)
    amb += breath(38.5, 46.5)

    mus, pad, final = music()

    # voice-ducked music
    vmask = np.abs(vox) + 0.8 * np.abs(msgs)
    duck = env_smooth(np.clip(vmask * 6, 0, 1), 0.25)
    duck = 1 - 0.55 * duck
    music_bus = (mus * 0.9 + pad * 1.0) * duck + final * 1.0

    mix = vox * 1.0 + msgs + sfx * 1.0 + amb * 1.0 + music_bus * 0.55
    # master: gentle soft clip then peak-normalise
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    mix *= 0.89 / max(1e-9, np.max(np.abs(mix)))
    mix = fade(mix, 0.02, 0.4)
    return mix, vox

def write_wav(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2",
                          "-i", "-", path], stdin=subprocess.PIPE)
    p.communicate(stereo.tobytes())

# ---------- Bengali lip-sync ----------------------------------------------
# viseme ids: 0 rest, 1 closed, 2 open vowel, 3 wide, 4 rounded, 5 teeth, 6 labial
V_IND = {"অ": 2, "আ": 2, "ই": 3, "ঈ": 3, "উ": 4, "ঊ": 4, "এ": 3, "ঐ": 3, "ও": 4, "ঔ": 4}
V_MATRA = {"া": 2, "ি": 3, "ী": 3, "ু": 4, "ূ": 4, "ে": 3, "ৈ": 3, "ো": 4, "ৌ": 4}
LABIAL = set("মপফবভ")
TEETH = set("সশষতথদধটঠডঢনলরজচছঝযয়")
VELAR = set("কখগঘঙহঞণং")

def word_to_visemes(w):
    seq = []
    chars = [c for c in w if c not in "।,!?…়ঁ"]
    i = 0
    while i < len(chars):
        c = chars[i]
        nxt = chars[i + 1] if i + 1 < len(chars) else ""
        if c in V_IND:
            seq.append((V_IND[c], 1.4))
        elif c in V_MATRA:
            seq.append((V_MATRA[c], 1.4))
        elif c == "্":
            pass
        else:
            v = 6 if c in LABIAL else 5 if c in TEETH else 1
            seq.append((v, 0.6))
            if nxt in V_MATRA:
                pass
            elif nxt == "্" or i + 1 >= len(chars) and c not in "ম":
                if nxt != "্" and i + 1 >= len(chars):
                    seq.append((2, 0.9))        # inherent vowel at word end
            else:
                seq.append((2, 0.9))            # inherent vowel
        i += 1
    return seq or [(1, 1.0)]

def lipsync(name, sig, t0, info, start_in=0.0):
    nf = int(DUR * FPS)
    vis = np.zeros(nf, dtype=int)
    opn = np.zeros(nf, dtype=int)
    hop = int(SR / FPS)
    rms = np.array([np.sqrt(np.mean(sig[i:i + hop * 2] ** 2) + 1e-12) for i in range(0, len(sig) - hop * 2, hop)])
    ref = np.percentile(rms, 95) + 1e-9
    rms = np.clip(rms / ref, 0, 1.2)
    spans = []
    for w, a, b in info["words"]:
        seq = word_to_visemes(w)
        tot = sum(x[1] for x in seq)
        cur = a
        for v, wt in seq:
            d = (b - a) * wt / tot
            spans.append((cur, cur + d, v)); cur += d
    for f in range(nf):
        tl = f / FPS + 0.5 / FPS - t0 + start_in
        if tl < 0 or tl * FPS >= len(rms): continue
        r = rms[min(len(rms) - 1, int(tl * FPS))]
        if r < 0.07: continue
        v = 1
        for a, b, vv in spans:
            if a <= tl < b: v = vv; break
        vis[f] = v
        opn[f] = int(min(100, r * 100)) if v not in (1, 6) else int(min(40, r * 40))
    return {"visemes": vis.tolist(), "open": opn.tolist()}

def main():
    mix, vox = build()
    peak = np.max(np.abs(mix))
    clip = int(np.sum(np.abs(mix) > 0.999))
    out_wav = os.path.join(ROOT, "assets/audio/mix.wav")
    write_wav(out_wav, mix)
    ls = {
        "narrator": lipsync("narrator", voices["narrator"], T["narrator"], voices_info["narrator"]),
        "rafiq": lipsync("rafiq", voices["rafiq_lie"], T["rafiq_lie"], voices_info["rafiq_lie"]),
        "mother": lipsync("mother", voices["mother_lie"], T["mother_lie"], voices_info["mother_lie"]),
        "rafiq_whisper": lipsync("rw", voices["rafiq_whisper"], T["rafiq_whisper"], voices_info["rafiq_whisper"]),
        # Rafiq's phone plays back the mother's recording (tail) -> mother's mouth is NOT animated here
    }
    json.dump(ls, open(os.path.join(ROOT, "src/lipsync.json"), "w"))
    json.dump({"timeline": T, "peak": float(peak), "clipped_samples": clip, "duration": len(mix) / SR},
              open(os.path.join(ROOT, "audio/report.json"), "w"), indent=1)
    print("peak", round(float(peak), 3), "clipped samples", clip, "wrote", out_wav)

if __name__ == "__main__":
    main()
