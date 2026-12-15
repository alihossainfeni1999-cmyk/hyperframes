"""Numpy mix: voice + 4 music moods (ducked) + per-scene ambience beds + spot SFX -> mix.wav"""
import json, subprocess, numpy as np
SR = 48000
TL = json.load(open("timeline.json")); T = TL["total"]; N = int(T*SR) + SR
def load(path):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    return x.reshape(-1, 2).copy()
def lufs_norm(x, target=-20.0):
    rms = np.sqrt(np.mean(x**2) + 1e-12); return x * (10**(target/20) / rms)
db = lambda d: 10**(d/20)
out = np.zeros((N, 2), np.float32)
def place(buf, x, t, gain=1.0, fade_in=0.0, fade_out=0.0, length=None):
    if length is not None:
        n = int(length*SR)
        if len(x) < n: x = np.tile(x, (n//len(x) + 1, 1))
        x = x[:n].copy()
    else: x = x.copy()
    fi, fo = int(fade_in*SR), int(fade_out*SR)
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo: x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    i = int(t*SR); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[:j-i]*gain

# ---------------- voice
CH = json.load(open("lines.json")); GAP_AFTER = [4.2] + [2.0]*8 + [0]; t = 0.8; L = {}; chs = []
for c, ch in enumerate(CH):
    chs.append(dict(start=round(t, 3), file=ch['file']))
    for i, ln in enumerate(ch['lines']): L[f"{c+1}.{i}"] = dict(a=round(t + ln['a'], 3), b=round(t + ln['b'], 3), text=ln['text'])
    t += ch['dur'] + GAP_AFTER[c]
voice = np.zeros((N, 2), np.float32)
for c in chs:
    v = load(c['file']); v = lufs_norm(v, -18.0); place(voice, v, c['start'])
# ---------------- ducking envelope from voice
mono = np.abs(voice[:, 0]); hop = 480
e = mono[:len(mono)//hop*hop].reshape(-1, hop).max(1)
env = np.zeros_like(e); a_att, a_rel = np.exp(-1/(0.06*100)), np.exp(-1/(0.8*100))
for k in range(1, len(e)):
    env[k] = max(e[k], env[k-1]*a_rel) if e[k] > env[k-1] else env[k-1]*a_rel
duck = 1 - 0.62*np.clip(env/0.05, 0, 1)            # about -8.4 dB under speech
duck = np.repeat(duck, hop)[:N]; duck = np.pad(duck, (0, N - len(duck)), constant_values=1)
# ---------------- music
def loop_track(path, length, xf=4.0):
    x = load(path); n = int(length*SR); k = int(xf*SR); y = x.copy()
    while len(y) < n:
        ramp = np.linspace(0, 1, k)[:, None]
        y = np.concatenate([y[:-k], y[-k:]*(1-ramp) + x[:k]*ramp, x[k:]])
    return y[:n]
cut1 = L['5.12']['a'] - 1.2; cut2 = chs[6]['start'] - 1.2; cut3 = chs[9]['start'] - 1.5
SECT = [("A", 0.0, cut1, -17), ("B", cut1 - 2.5, cut2, -18), ("C", cut2 - 2.5, cut3, -17), ("D", cut3 - 2.5, T, -16)]
music = np.zeros((N, 2), np.float32)
for name, a, b, g in SECT:
    m = lufs_norm(loop_track(f"music/{name}.mp3", b - a), -20)
    place(music, m, a, db(g + 9), fade_in=2.5 if a > 0 else 1.5, fade_out=3.0 if b < T else 4.0)
music *= duck[:, None]
vo_end = TL["vo_end"]; k0 = int((vo_end + 0.5)*SR); music[k0:] *= db(3)
ka, kb = int(TL["title_mid"]["a"]*SR), int(TL["title_mid"]["b"]*SR); music[ka:kb] *= db(3)
# ---------------- beds per scene block
BED = {"clock": ("clock", -22), "clock_abba": ("clock", -22), "clock_kamal": ("clock", -21),
       "floorcry": ("clock", -24), "reading": ("clock", -26), "roni_bed": ("clock", -26), "sickbed": ("clock", -24), "sickbed_k": ("clock", -24),
       "pillow_find": ("clock", -26), "shanto_night": ("night", -22),
       "funeral": ("yard", -21), "eid": ("yard", -19), "cow": ("yard", -20), "jalil_alone": ("yard", -22), "head": ("yard", -22),
       "family": ("yard", -19), "yard_roni": ("yard", -20), "veranda_walk": ("yard", -20), "veranda_q": ("yard", -22), "quiet": ("yard", -22),
       "chair_empty": ("yard", -21), "janaza": ("yard", -22), "field": ("field", -19), "ail": ("field", -20),
       "kupi": ("night", -18), "kupi_young": ("night", -18), "kupi_talk": ("night", -18), "night_empty": ("night", -16), "door_torch": ("night", -17),
       "police_yard": ("night", -20), "wall": ("night", -22), "tea": ("tea", -20), "tea_cards": ("tea", -20), "mor": ("bazar", -21),
       "office_peon": ("office", -21), "office_desk": ("office", -21), "office_scold": ("office", -22), "fanroom": ("fan", -24), "fanroom_abba": ("fan", -24),
       "fan_eid": ("fan", -24), "dinner": ("night", -25), "dinner_shanto": ("night", -25), "thana": ("thana", -20), "thana_night": ("thana", -20),
       "bus": ("van", -17), "van": ("van", -18), "school": ("morning", -19), "shop": ("bazar", -21)}
CACHE = {}
def sfx(n):
    if n not in CACHE: CACHE[n] = lufs_norm(load(f"sfx/{n}.mp3"), -20)
    return CACHE[n]
amb = np.zeros((N, 2), np.float32)
PS, PE = TL['pend_stop'], TL['pend_start']
for b in TL['blocks']:
    if b['scene'] not in BED: continue
    n, g = BED[b['scene']]; a, z = max(0, b['a'] - 0.3), min(T, b['b'] + 0.3)
    if n == "clock":   # the clock is silent between its stop and Kamal winding it again
        if b['scene'] in ("clock",) and z < 40: z = min(z, L['1.5']['a'] + 2.2)   # hook: ticking stops with the line
        if a < PS < z: z = PS
        if PS <= a and z <= PE: continue
    if z - a > 0.8: place(amb, sfx(n), a, db(g - 4), 0.6, 0.6, z - a)
# ---------------- spot effects
def at(line, sub=None):
    ln = L[line]
    if not sub: return ln['a']
    k = ln['text'].find(sub); assert k >= 0, (line, sub); return ln['a'] + (ln['b'] - ln['a'])*k/len(ln['text'])
spots = [("cough", at("3.8", "হাঁপাইতেছে"), -10), ("cough", at("5.6"), -9), ("cough", at("5.7") + 0.2, -12), ("cough", at("5.8", "কাশতো"), -17),
                  ("stick", at("5.0", "লাঠি"), -9), ("stick", at("5.19", "লাঠি"), -9), ("stick", at("5.1") + 0.4, -13),
         ("knock", L["5.22"]['b'] - 0.2, -6), ("boom", L["5.15"]['b'] - 0.05, -8), ("boom", at("6.10"), -10), ("boom", TL['title_mid']['a'] + 0.1, -9),
         ("boom", L["9.1"]['b'] + 0.1, -12),
         ("wind", at("2.6", "চাবি"), -9), ("wind", at("10.7", "চাবি"), -8),
         ("page", at("8.0") - 1.0, -10), ("page", at("8.1") - 0.9, -13), ("page", at("8.2") - 0.9, -13), ("page", at("8.6", "উল্টাইলো") - 0.2, -11), ("page", at("8.17", "উল্টাইলো") - 0.2, -11),
         ("page", at("7.12", "শক্ত"), -14), ("page", at("2.11") - 0.9, -13), ("page", at("9.0") - 0.9, -12),
         ("whoosh", TL['title_mid']['a'] - 0.2, -12)]
for c in TL['cards']: spots.append(("whoosh", c['a'] + 0.2, -14))
fx = np.zeros((N, 2), np.float32)
spots = [x for x in spots if x[0] != "page"]
for n, t, g in spots:
    x = sfx(n)
    if n == "cough" and g < -15:   # muffled through the gamcha
        x = np.convolve(x[:, 0], np.ones(24)/24, "same")[:, None].repeat(2, 1).astype(np.float32)
    place(fx, x, t, db(g), 0.0, 0.3)
# pencil scratching while the notebook text is being written, and in the lamp-light writing scenes
for s in TL['shots']:
    if s.get('page'):
        for r in s['page']['rev']:
            if r[3] > r[2]: place(fx, sfx("pencil"), r[0], db(-19), 0.3, 0.5, r[1] - r[0])
    if s['state'].get('write'): place(fx, sfx("pencil"), s['va'] + 0.3, db(-20), 0.4, 0.6, s['vb'] - s['va'] - 0.3)
fx *= np.clip(duck[:, None]*1.5, 0.4, 1)
mix = voice + music + amb*np.clip(duck[:, None], 0, 1) + fx
mix = mix[:int(T*SR)]
mix.astype(np.float32).tofile("mix.f32")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "mix.f32",
                "-af", "volume=-6dB,alimiter=limit=0.95,loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "mix.wav"], check=True)
print("mix ok", T)
