"""বাংলা কার্টুন শর্টস (৯:১৬) — স্ক্রিপ্ট লিখুন, এক কমান্ডে ভিডিও।

    python3 shorts.py new    <নাম>        নতুন পর্বের ফোল্ডার + নমুনা স্ক্রিপ্ট
    python3 shorts.py voices <নাম>        কোন লাইনের কণ্ঠ বাকি দেখায়; ELEVENLABS_API_KEY থাকলে নিজেই বানায়
    python3 shorts.py preview <নাম>       প্রতিটা শটের একটা ফ্রেম (contact sheet) — দ্রুত
    python3 shorts.py render <নাম>        পুরো ভিডিও → episodes/<নাম>/out/<নাম>.mp4

স্ক্রিপ্টের নিয়ম (episodes/<নাম>/episode.txt) README.md-তে।
"""
import os, sys, re, json, math, zlib, subprocess, argparse, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../growkaz-stickman-studio/audio")))
from cartoon_lipsync import audio_env, region_mask  # noqa: E402
from dsp import SR, write_wav, db, secs  # noqa: E402
import sfx as SFX  # noqa: E402
import music as MUS  # noqa: E402

W, H, FPS = 1080, 1920, 25
SUB_BOTTOM = 430            # subtitles sit above the Shorts/Reels/TikTok buttons
CHARS = json.load(open(os.path.join(HERE, "characters.json"), encoding="utf-8"))


def cmd_faces():
    """Find each face from where the mouth and eyes change; save as 'face' in characters.json."""
    for k, c in CHARS.items():
        P = lambda p: Image.open(os.path.join(HERE, p)).convert("RGB")
        cl = P(c["images"]["closed"]); pts = []
        for v in ("open", "blink"):
            m = region_mask(cl, P(c["images"][v]).resize(cl.size))
            if not m: continue
            a = np.asarray(m, np.float32); ys, xs = np.nonzero(a > 128)
            if len(xs): pts.append((np.median(xs) / cl.width, np.median(ys) / cl.height))
        if pts:
            c["face"] = [round(float(np.mean([p[0] for p in pts])), 3), round(float(np.mean([p[1] for p in pts])), 3)]
            print(f"{k}: মুখ {c['face']}")
    json.dump(CHARS, open(os.path.join(HERE, "characters.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

# ── script parsing ───────────────────────────────────────────────────────────
def parse(path):
    """Return (meta, items). items: dicts of kind 'line' | 'pause' | 'sfx' | 'look'."""
    meta, items, n = {}, [], 0
    for raw in open(path, encoding="utf-8"):
        s = raw.strip()
        if not s: continue
        if s.startswith("#"):
            m = re.match(r"#\s*([^:]+):\s*(.*)", s)
            if m: meta[m.group(1).strip()] = m.group(2).strip()
            continue
        if s.startswith("@"):
            cmd, *arg = s[1:].split(None, 1); arg = arg[0] if arg else ""
            if cmd == "pause": items.append(dict(kind="pause", dur=float(arg or 1)))
            elif cmd == "sfx": items.append(dict(kind="sfx", name=arg.split()[0], gain=float((arg.split() + ["-10"])[1])))
            elif cmd in ("dark", "candle", "light"): items.append(dict(kind="look", look=cmd))
            elif cmd == "shot": items.append(dict(kind="pause", dur=1.6, shot=arg.strip() or "stall"))
            else: raise SystemExit(f"অজানা কমান্ড: @{cmd}")
            continue
        m = re.match(r"(\w+)\s*(\+\w+)?\s*:\s*(.+)", s)
        if not m or m.group(1) not in CHARS:
            raise SystemExit(f"বুঝতে পারিনি / অজানা চরিত্র: {s}\nচরিত্রের id: {', '.join(CHARS)}")
        n += 1
        tts = m.group(3).strip()
        items.append(dict(kind="line", n=n, who=m.group(1), also=(m.group(2) or "")[1:] or None,
                          tts=tts, text=re.sub(r"\[[^\]]*\]\s*", "", tts).strip()))
    return meta, items


def ep_dir(name): return os.path.join(HERE, "episodes", name)
def voice_path(name, it, who=None): return os.path.join(ep_dir(name), "voice", f"{it['n']:03d}{'_' + who if who else ''}.mp3")


# ── voices ───────────────────────────────────────────────────────────────────
def cmd_voices(name):
    meta, items = parse(os.path.join(ep_dir(name), "episode.txt"))
    os.makedirs(os.path.join(ep_dir(name), "voice"), exist_ok=True)
    key = os.environ.get("ELEVENLABS_API_KEY"); model = os.environ.get("ELEVENLABS_MODEL", "eleven_v3")
    todo = []
    for it in items:
        if it["kind"] != "line": continue
        for who, path in [(it["who"], voice_path(name, it))] + ([(it["also"], voice_path(name, it, it["also"]))] if it["also"] else []):
            if not os.path.exists(path): todo.append((who, it, path))
    if not todo: print("সব কণ্ঠ তৈরি আছে ✓"); return
    total = sum(len(it["tts"]) for _, it, _ in todo)
    print(f"{len(todo)}টা কণ্ঠ বাকি (~{total} অক্ষর ≈ {total} ক্রেডিট):")
    for who, it, path in todo:
        print(f"  {os.path.basename(path)}  {CHARS[who]['name']} [{CHARS[who]['voice_id']}]  {it['tts']}")
    if not key:
        print("\nELEVENLABS_API_KEY সেট করা নেই — উপরের লাইনগুলো ElevenLabs-এ বানিয়ে ওই নামে voice/ ফোল্ডারে রাখুন,\n"
              "অথবা Claude-কে বলুন 'এই পর্বের কণ্ঠ বানাও'।"); return
    for who, it, path in todo:
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{CHARS[who]['voice_id']}?output_format=mp3_44100_128",
            data=json.dumps({"text": it["tts"], "model_id": model}).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json"})
        with urllib.request.urlopen(req) as r, open(path, "wb") as f: f.write(r.read())
        print("✓", os.path.basename(path))


# ── text ─────────────────────────────────────────────────────────────────────
F = os.path.join(HERE, "fonts")
def fonts(size, w=600, fam="hind-siliguri"):
    return tuple(ImageFont.truetype(f"{F}/{fam}-{s}-{w}-normal.woff", size, layout_engine=ImageFont.Layout.RAQM) for s in ("bengali", "latin"))


def runs(text):
    out = []
    for ch in text:
        o = ord(ch); b = 0x0980 <= o <= 0x09FF or o in (0x200C, 0x200D, 0x0964, 0x0965)
        if out and out[-1][0] == b: out[-1][1] += ch
        else: out.append([b, ch])
    return out


def text_w(t, fs): return sum(fs[0 if b else 1].getlength(s) for b, s in runs(t))


def draw_text(d, x, y, t, fs, fill, stroke=0):
    for b, s in runs(t):
        f = fs[0 if b else 1]; d.text((x, y), s, font=f, fill=fill, anchor="ls", stroke_width=stroke, stroke_fill=(0, 0, 0)); x += f.getlength(s)


def wrap(t, fs, maxw):
    lines, cur = [], ""
    for w_ in t.split(" "):
        c = (cur + " " + w_).strip()
        if text_w(c, fs) <= maxw or not cur: cur = c
        else: lines.append(cur); cur = w_
    return lines + [cur]


def pages(t, maxchars=60):
    parts = [p for p in re.split(r"(?<=[।?!])\s+", t) if p]; out, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) > maxchars: out.append(cur); cur = p
        else: cur = (cur + " " + p).strip()
    return out + [cur]


def sub_layer(name, col, text):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    fs, fn = fonts(52, 600), fonts(36, 700); half = W / 2 - 36
    lines = wrap(text, fs, 2 * half - 100); lh = 72; bh = 40 + lh * len(lines); y0 = H - SUB_BOTTOM - bh
    d.rounded_rectangle((W / 2 - half, y0, W / 2 + half, H - SUB_BOTTOM), 24, fill=(8, 8, 12, 170))
    nw = text_w(name, fn) + 44
    d.rounded_rectangle((W / 2 - half + 20, y0 - 30, W / 2 - half + 20 + nw, y0 + 26), 14, fill=tuple(col) + (255,))
    draw_text(d, W / 2 - half + 42, y0 + 12, name, fn, (15, 15, 15))
    for i, ln in enumerate(lines): draw_text(d, W / 2 - text_w(ln, fs) / 2, y0 + 74 + i * lh, ln, fs, (255, 255, 255))
    return img


def card_layer(lines, top):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img); y = top
    for t, size, col in lines:
        fs = fonts(size, 700, "anek-bangla")
        for ln in wrap(t, fs, W - 120):
            draw_text(d, W / 2 - text_w(ln, fs) / 2, y, ln, fs, col, stroke=max(3, size // 25)); y += int(size * 1.25)
    return img


# ── pictures ─────────────────────────────────────────────────────────────────
_lay, _cache = {}, {}
def char_img(who, mouth, blink):
    key = (who, mouth, blink)
    if key in _cache: return _cache[key]
    if who not in _lay:
        im = CHARS[who]["images"]; P = lambda p: Image.open(os.path.join(HERE, p)).convert("RGB")
        c = P(im["closed"]); o = P(im["open"]).resize(c.size); b = P(im["blink"]).resize(c.size)
        f = lambda x: np.asarray(x, np.float32)
        k = lambda m: (f(m) / 255)[..., None] if m else np.zeros((c.height, c.width, 1), np.float32)
        _lay[who] = (f(c), f(o), f(b), k(region_mask(c, o)), k(region_mask(c, b)))
    c, o, b, mk, bk = _lay[who]
    a = c + (o - c) * mk * mouth
    if blink: a = a + (b - a) * bk
    _cache[key] = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); return _cache[key]


def bg_img():
    if "bg" not in _cache: _cache["bg"] = Image.open(os.path.join(HERE, CHARS.get("_background", "characters/stall.png"))).convert("RGB") \
        if isinstance(CHARS.get("_background"), str) else Image.open(os.path.join(HERE, "characters/stall.png")).convert("RGB")
    return _cache["bg"]


LOOKS = {"light": {}, "dark": dict(bright=0.2, tint=(0.55, 0.7, 1.25)), "candle": dict(bright=0.6, tint=(1.15, 0.9, 0.65), flicker=0.1)}
VIG = None


def render_frame(im, cam, u, look, gi, shake=0.0):
    global VIG
    cx, cy, z = [a + (b - a) * u for a, b in zip(*cam)]
    sw, sh = im.size; h = min(sh, z * sh); w = h * W / H
    if w > sw: w = sw; h = w * H / W
    if shake:
        r = np.random.default_rng(gi); cx += r.uniform(-1, 1) * shake / W; cy += r.uniform(-1, 1) * shake / H
    x0 = min(max(cx * sw - w / 2, 0), sw - w); y0 = min(max(cy * sh - h / 2, 0), sh - h)
    fr = im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))
    br = look.get("bright", 1.0)
    if look.get("flicker"): br *= 1 + look["flicker"] * (math.sin(gi * 0.9) * 0.6 + math.sin(gi * 2.3) * 0.4)
    if br != 1 or "tint" in look:
        fr = Image.fromarray(np.clip(np.asarray(fr, np.float32) * br * np.array(look.get("tint", (1, 1, 1))), 0, 255).astype(np.uint8))
    if VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        VIG = Image.fromarray(np.clip(255 * (1 - 0.5 * np.clip(r - 0.6, 0, 1) ** 1.5), 0, 255).astype(np.uint8), "L")
    return Image.composite(fr, Image.new("RGB", (W, H)), VIG)


# ── timeline ─────────────────────────────────────────────────────────────────
def load_audio(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def place(buf, x, t):
    i = int(round(t * SR)); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[: j - i]


def build_plan(name):
    meta, items = parse(os.path.join(ep_dir(name), "episode.txt"))
    segs, t, look, pending_sfx, k = [], 0.0, "light", [], 0
    segs.append(dict(kind="title", start=0, dur=float(meta.get("শিরোনাম_সময়", 2.8)), look="light", sfx=[(0.15, "whoosh", -10)])); t = segs[0]["dur"]
    for it in items:
        if it["kind"] == "look": look = it["look"]; continue
        if it["kind"] == "sfx": pending_sfx.append((0.0, it["name"], it["gain"])); continue
        if it["kind"] == "pause":
            segs.append(dict(kind="pause", start=t, dur=it["dur"], look=look, shot=it.get("shot"), sfx=pending_sfx)); pending_sfx = []
            t += it["dur"]; continue
        missing = [p for p in [voice_path(name, it)] + ([voice_path(name, it, it["also"])] if it["also"] else []) if not os.path.exists(p)]
        if missing: raise SystemExit(f"কণ্ঠ নেই: {missing[0]}\nআগে চালান: python3 shorts.py voices {name}")
        clips = [load_audio(voice_path(name, it))] + ([load_audio(voice_path(name, it, it["also"]))] if it["also"] else [])
        n = max(len(c) for c in clips) + secs(0.08); mix = np.zeros((n, 2), np.float32)
        for j, c in enumerate(clips): place(mix, c * (0.8 if len(clips) > 1 else 1), 0.08 * j)
        env, _ = audio_env(voice_path(name, it), FPS)
        loud = "!" in it["text"] and len(it["text"]) < 40
        k += 1
        segs.append(dict(kind="line", start=t, dur=len(mix) / SR + 0.35, audio=mix, env=env, who=it["who"], also=it["also"],
                         text=it["text"], look=look, close=(k % 2 == 0) or loud, shake=8 if loud else 0, sfx=pending_sfx)); pending_sfx = []
        t += segs[-1]["dur"]
    segs.append(dict(kind="end", start=t, dur=float(meta.get("শেষ_সময়", 4.0)), look="light", sfx=[(0.0, "pop", -12)])); t += segs[-1]["dur"]
    return meta, segs, t


def build_audio(segs, total, meta):
    n = secs(total + 1); dia = np.zeros((n, 2), np.float32); fx = np.zeros_like(dia)
    for s in segs:
        if "audio" in s: place(dia, s["audio"], s["start"])
        for at, nm, g in s.get("sfx", []): place(fx, SFX.make(nm) * db(g), s["start"] + at)
    amb = SFX.make(meta.get("পরিবেশ", "city"), dur=total + 1)[:n] * db(-24)
    mus = MUS.render_score([dict(start=0, end=total, mood=meta.get("মিউজিক", "playful"), intensity=0.35)], total + 0.5, seed=3)[:n]
    if len(mus) < n: mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    env = np.convolve((np.abs(dia).max(1) > 0.02).astype(np.float32), np.ones(secs(0.25)) / secs(0.25), "same")
    return dia + fx + amb + mus * db(-10) * (1 - 0.6 * np.clip(env * 3, 0, 1))[:, None]


def segment_frame(s, lt, gi, layers):
    look = LOOKS[s["look"]]; u = (lambda x: x * x * (3 - 2 * x))(min(1, lt / max(s["dur"], 0.01)))
    if s["kind"] == "line":
        c = CHARS[s["who"]]; fx, fy = c.get("face", (0.5, 0.38))
        cam = ((fx, fy + 0.10, 0.94), (fx, fy + 0.08, 0.80)) if not s["close"] else ((fx, fy + 0.07, 0.60), (fx, fy + 0.06, 0.52))   # face sits above the subtitles
        i = int(lt * FPS); mouth = 1.0 if (i < len(s["env"]) and s["env"][i] >= 1.0) else 0.0
        off = zlib.crc32(s["who"].encode()) % 97; blink = (gi + off) % (85 + off % 40) < 3
        fr = render_frame(char_img(s["who"], mouth, blink), cam, u, look, gi, s["shake"] * max(0, 1 - lt / 0.6))
    else:
        shot = s.get("shot")
        im = char_img(shot, 0.0, False) if shot in CHARS else bg_img()
        fr = render_frame(im, ((0.5, 0.5, 1.0), (0.5, 0.48, 0.9)), u, look, gi)
    fr = fr.convert("RGBA")
    lay = layers.get(id(s))
    if s["kind"] == "line" and lay:
        cur = [l for st, l in lay if lt >= st - 0.05]
        if cur and lt < s["dur"] - 0.2: fr.alpha_composite(cur[-1])
    elif lay is not None and s["kind"] in ("title", "end"):
        al = min(1, lt / 0.5, (s["dur"] - lt) / 0.4); l2 = lay.copy(); l2.putalpha(l2.getchannel("A").point(lambda v: int(v * max(0, al)))); fr.alpha_composite(l2)
    return fr.convert("RGB")


def make_layers(meta, segs, name):
    layers = {}
    for s in segs:
        if s["kind"] == "line":
            c = CHARS[s["who"]]; nm = c["name"] + (" + " + CHARS[s["also"]]["name"] if s["also"] else "")
            ps = pages(s["text"]); w_ = np.array([len(p) for p in ps], float); w_ /= w_.sum()
            b = np.concatenate([[0], np.cumsum(w_)]) * (s["dur"] - 0.35)
            layers[id(s)] = [(b[j], sub_layer(nm, c["color"], p)) for j, p in enumerate(ps)]
        elif s["kind"] == "title":
            layers[id(s)] = card_layer([(meta.get("শিরোনাম", name), 118, (255, 214, 110)), (meta.get("উপশিরোনাম", ""), 54, (255, 255, 255))], 520)
        elif s["kind"] == "end":
            parts = [p.strip() for p in meta.get("শেষ_কার্ড", "লাইক দিন | শেয়ার করুন | কমেন্টে জানান").split("|")]
            layers[id(s)] = card_layer([(p, 70 if i < 2 else 54, (255, 214, 110) if i == 1 else (255, 255, 255)) for i, p in enumerate(parts)], 820)
    return layers


def cmd_render(name, preview=False):
    meta, segs, total = build_plan(name)
    out = os.path.join(ep_dir(name), "out"); os.makedirs(out, exist_ok=True)
    layers = make_layers(meta, segs, name)
    print(f"{len(segs)} অংশ, {total:.1f} সেকেন্ড")
    if preview:
        th = [segment_frame(s, s["dur"] * 0.5, int((s["start"] + s["dur"] * 0.5) * FPS), layers).resize((W // 4, H // 4)) for s in segs]
        cols = min(10, len(th)); sheet = Image.new("RGB", (cols * W // 4, math.ceil(len(th) / cols) * H // 4))
        for i, im in enumerate(th): sheet.paste(im, ((i % cols) * W // 4, (i // cols) * H // 4))
        sheet.save(os.path.join(out, "contact-sheet.jpg"), quality=85); print("→", os.path.join(out, "contact-sheet.jpg")); return
    wav = os.path.join(out, "mix.wav"); write_wav(wav, build_audio(segs, total, meta))
    vid = os.path.join(out, "video.mp4")
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    nf = int(total * FPS); si = 0
    for gi in range(nf):
        tt = gi / FPS
        while si < len(segs) - 1 and tt >= segs[si]["start"] + segs[si]["dur"]: si += 1
        fr = segment_frame(segs[si], tt - segs[si]["start"], gi, layers)
        fa = min(1, tt / 0.5, (total - tt) / 0.8)
        if fa < 1: fr = Image.fromarray((np.asarray(fr, np.float32) * max(fa, 0)).astype(np.uint8))
        p.stdin.write(fr.tobytes())
        if gi % 250 == 0: print(f"  {100 * gi // nf}%", flush=True)
    p.stdin.close(); p.wait()
    final = os.path.join(out, f"{name}.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vid, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
    os.remove(vid); os.remove(wav); print("✓ তৈরি:", final)


SAMPLE = """# শিরোনাম: নতুন পর্বের নাম
# উপশিরোনাম: এক লাইনের হুক
# শেষ_কার্ড: আপনার মতামত কী? | কমেন্টে লিখুন | ফলো করুন
# মিউজিক: playful
kalu: [cheerfully] আসেন আসেন, গরম চা রেডি!
bab: [excited] মামা, আইজকার খবর শুনছেন?
@pause 0.8
kalu: [sarcastic] তোমার খবর মানেই তো ফেসবুকের গুজব।
"""


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["new", "voices", "preview", "render", "faces"]); ap.add_argument("name", nargs="?")
    a = ap.parse_args()
    if a.cmd == "faces": cmd_faces()
    elif a.cmd == "new":
        d = ep_dir(a.name); os.makedirs(os.path.join(d, "voice"), exist_ok=True)
        p = os.path.join(d, "episode.txt")
        if not os.path.exists(p): open(p, "w", encoding="utf-8").write(SAMPLE)
        print("✓", p)
    elif a.cmd == "voices": cmd_voices(a.name)
    else: cmd_render(a.name, preview=a.cmd == "preview")
