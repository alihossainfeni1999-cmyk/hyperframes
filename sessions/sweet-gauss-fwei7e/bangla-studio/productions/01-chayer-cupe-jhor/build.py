"""চায়ের কাপে ঝড় — ভিডিও বিল্ডার।

ছবি (shots/) + সংলাপ (voice/) + প্রসিডিউরাল সাউন্ড → out/chayer-cupe-jhor.mp4
চালাতে:  python3 build.py            (পুরো ভিডিও)
          python3 build.py --preview  (প্রতি দৃশ্যের একটা করে ফ্রেম, contact sheet)
"""
import os, sys, subprocess, math, argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.abspath(os.path.join(HERE, "../../../growkaz-stickman-studio/audio"))
sys.path.insert(0, STUDIO)
from dsp import SR, write_wav, db, secs  # noqa: E402
import sfx as SFX  # noqa: E402
import music as MUS  # noqa: E402

VERTICAL = os.environ.get("VERTICAL") == "1"          # 9:16 for Shorts / Reels / TikTok
FOUR3 = os.environ.get("ASPECT") == "4:3"                # 4:3 (1440x1080) for Facebook feed
W, H, FPS = (1080, 1920, 25) if VERTICAL else (1440, 1080, 25) if FOUR3 else (1920, 1080, 25)
CRF = os.environ.get("CRF", "19")                        # lower = sharper / bigger file
HALF = min(860, W / 2 - 36)                              # half-width of the subtitle box
SUB_BOTTOM = 420 if VERTICAL else 70                     # keep clear of the Shorts/Reels buttons
OUT = os.path.join(HERE, "out")

# ── characters: name label + colour ──────────────────────────────────────────
WHO = {
    "kalu": ("কালু মামা", (255, 196, 61)),
    "mut": ("মোতালেব সাহেব", (120, 200, 255)),
    "bab": ("বাবলু", (255, 120, 150)),
    "tan": ("তানভীর", (130, 230, 160)),
    "jol": ("জলিল", (230, 170, 120)),
    "rah": ("রহিম চাচা", (240, 240, 240)),
    "all": ("সবাই", (255, 255, 255)),
}

# ── cameras: (cx, cy, zoom) start -> end, in source-normalised coords ────────
C = {
    "stall_wide": ((0.5, 0.5, 1.0), (0.5, 0.52, 0.88)),
    "kalu": ((0.52, 0.48, 0.92), (0.55, 0.42, 0.74)),
    "kalu_tight": ((0.55, 0.38, 0.62), (0.56, 0.34, 0.52)),
    "mut": ((0.56, 0.55, 0.62), (0.58, 0.52, 0.52)),
    "mut_tight": ((0.58, 0.5, 0.42), (0.585, 0.48, 0.36)),
    "mut_wide": ((0.5, 0.5, 1.0), (0.55, 0.52, 0.8)),
    "bab": ((0.5, 0.55, 0.62), (0.49, 0.5, 0.5)),
    "bab_tight": ((0.48, 0.48, 0.42), (0.47, 0.46, 0.36)),
    "phone": ((0.445, 0.53, 0.26), (0.445, 0.53, 0.17)),
    "jol_wide": ((0.6, 0.5, 1.0), (0.64, 0.5, 0.78)),
    "jol": ((0.64, 0.45, 0.56), (0.65, 0.4, 0.46)),
    "jol_tight": ((0.655, 0.36, 0.38), (0.66, 0.34, 0.33)),
    "tan": ((0.5, 0.5, 0.9), (0.51, 0.45, 0.74)),
    "tan_tight": ((0.51, 0.4, 0.6), (0.51, 0.38, 0.52)),
    "rah": ((0.58, 0.48, 0.9), (0.6, 0.42, 0.7)),
    "rah_slow": ((0.6, 0.45, 0.82), (0.6, 0.36, 0.56)),
}
SHOT_IMG = {k: k.split("_")[0] for k in C}
SHOT_IMG.update({"stall_wide": "stall", "phone": "bablu", "bab": "bablu", "bab_tight": "bablu",
                 "mut": "mutaleb", "mut_tight": "mutaleb", "mut_wide": "mutaleb",
                 "jol": "jolil", "jol_wide": "jolil", "jol_tight": "jolil",
                 "tan": "tanvir", "tan_tight": "tanvir", "rah": "rahim", "rah_slow": "rahim"})

# looks
DARK = dict(bright=0.2, tint=(0.55, 0.7, 1.25))            # load-shedding: only blue stove glow
CANDLE = dict(bright=0.55, tint=(1.18, 0.88, 0.62), flicker=0.12)

# ── the cut: one entry per segment ───────────────────────────────────────────
# line: voice file id(s); dur: for silent beats; gap: silence after the line
T = [
    dict(kind="title", shot="stall_wide", dur=4.2, sfx=[(0.2, "whoosh", -10, {})]),
    dict(line="L01", who="kalu", shot="kalu", text="আমার দোকানে চা দশ টাকা। কিন্তু দেশ কেমনে চালাইতে হয়, সেই পরামর্শ একদম ফ্রি। প্রতিদিন সন্ধ্যায় এইখানে পার্লামেন্ট বসে। স্পিকার আমি, কিন্তু কেউ আমার কথা হুনে না।", gap=0.6),
    dict(line="L02", who="mut", shot="mut", text="দেখছো কালু? আবার দাম বাড়ছে। চাল, ডাল, তেল… খালি বাড়ে আর বাড়ে। এই দেশে কমে খালি একটা জিনিস।"),
    dict(line="L03", who="kalu", shot="kalu_tight", text="কী জিনিস, স্যার?", gap=0.25),
    dict(line="L04", who="mut", shot="mut_tight", text="আমার পেনশনের টাকা।", gap=0.7),
    dict(line="L05", who="bab", shot="bab", text="চাচা, আপনার পেপার তো কালকের খবর! ফেসবুকে এর চেয়ে বড় খবর আছে। এই দেখেন, এক মিনিট আগে আসছে। শেয়ার হইছে বিশ হাজার বার!"),
    dict(line="L06", who="mut", shot="mut_tight", text="বিশ হাজার মানুষ শেয়ার করছে? মানে তো সত্যিই হইব।"),
    dict(line="L07", who="tan", shot="tan", text="বাবলু ভাই, ছবিটা এডিট করা। দেখো, এই লোকের হাত তিনটা।", gap=0.1),
    dict(kind="insert", shot="phone", dur=1.8, look=dict(blur=3), sfx=[(0.25, "ding", -9, dict(pitch=1.6))]),
    dict(line="L08", who="bab", shot="bab_tight", text="…তিন হাত দিয়াই তো দেশ লুটপাট করতেছে, ভাই!", gap=0.4),
    dict(kind="beat", shot="stall_wide", dur=1.0),
    dict(line="L09", who="tan", shot="tan_tight", text="শেয়ার দেওয়ার আগে একবার চেক করো, ভাই। ভুল খবর আগুনের মতো। একবার ছড়াইলে, আর নিভানো যায় না।", gap=0.8),
    dict(line="L10", who="mut", shot="mut_wide", text="আসল সমস্যা কী জানো? সিস্টেম। আমারে খালি এক দিনের জন্য দায়িত্ব দাও। সকাল নয়টার মধ্যে সব অফিসের ফাইল ক্লিয়ার কইরা দিমু।"),
    dict(line="L11", who="kalu", shot="kalu_tight", text="স্যার, আপনি চাকরির সময় ফাইল ক্লিয়ার করতেন?", gap=0.2),
    dict(line="L12", who="mut", shot="mut_tight", text="…সেইটা অন্য সিস্টেম আছিল।", gap=0.6),
    dict(line="L13", who="bab", shot="bab", text="আমারে দায়িত্ব দেন! সব অনলাইন কইরা দিমু। লাইন নাই, ঘুষ নাই, খালি একটা অ্যাপ!"),
    dict(line="L14", who="tan", shot="tan", text="আর গ্রামে যার নেট নাই?", gap=0.2),
    dict(line="L15", who="bab", shot="bab_tight", text="…ওইটার জন্য আরেকটা অ্যাপ।", gap=0.6),
    dict(kind="beat", shot="jol_wide", dur=2.0, sfx=[(0.3, "ding", -16, dict(pitch=2.4)), (0.55, "ding", -16, dict(pitch=2.4))]),
    dict(line="L16", who="jol", shot="jol", text="মামা, এক কাপ চা দেন।", gap=0.5),
    dict(line="L17", who="mut", shot="mut", text="জলিল মিয়া, তুমি কও। দেশ ঠিক করতে হইলে, প্রথমে কী করা লাগব?", gap=0.6),
    dict(line="L18", who="jol", shot="jol_tight", text="আপনারা বড় বড় জিনিস ঠিক করেন, স্যার। আমি খালি চাই, মোড়ের গর্তটা কেউ ভরাট করুক। ওই গর্তে তিন বছরে আমার রিকশার চাকা চাইরবার ভাঙছে।", gap=0.2),
    dict(kind="beat", shot="stall_wide", dur=2.0),
    dict(line="L19", who="kalu", shot="kalu", text="পুরা পার্লামেন্টে, এইটাই আইজকা প্রথম কামের কথা।", gap=1.0),
    # the argument — fast cuts
    dict(line="L20", who="mut", shot="mut_tight", text="আগের আমলে এমন আছিল না!", gap=0.05),
    dict(line="L21", who="bab", shot="bab_tight", text="আগের আমলে তো আপনেই কইতেন, তার আগের আমল ভালো আছিল!", gap=0.05),
    dict(line="L22", who="mut", shot="mut_tight", text="তুমি সেদিনের পোলা, তুমি কী জানো!", gap=0.05, look=dict(shake=6)),
    dict(line="L23", who="bab", shot="bab_tight", text="আমি অনলাইনে সব জানি!", gap=0.1, look=dict(shake=6)),
    dict(line="L24", who="tan", shot="tan_tight", text="দুইজনেই একটু শান্ত হন…", gap=0.05),
    dict(line=["L25a", "L25b"], who="all", label="মোতালেব + বাবলু", shot="tan_tight", text="তুমি চুপ থাকো!", gap=0.3, look=dict(shake=10)),
    dict(line="L26", who="kalu", shot="kalu_tight", text="চুপ! চা ঠান্ডা হইতেছে। এই দোকানের দুইটা নিয়ম, মনে আছে? এক, গালাগালি নিষেধ। দুই…", gap=0.05,
         look=dict(shake=14), sfx=[(0.0, "hit", -4, {})], lead=0.25),
    # load-shedding
    dict(kind="beat", shot="stall_wide", dur=3.0, look=DARK, sfx=[(0.0, "hit", -12, dict(pitch=0.6))], event="power_off"),
    dict(line="L27", who="bab", shot="stall_wide", text="…এইটা নিয়াও তো আলাপ করা যায়।", gap=0.25, look=DARK),
    dict(line=["L28a", "L28b"], who="all", label="মোতালেব + বাবলু", shot="stall_wide", text="হ! বিদ্যুতের অবস্থা দেখছেন!", gap=0.6, look=dict(DARK, shake=5)),
    dict(kind="beat", shot="kalu", dur=2.2, look=CANDLE),
    dict(kind="beat", shot="rah", dur=2.0, look=CANDLE, sfx=[(0.1, "footstep", -14, {}), (0.6, "footstep", -15, dict(seed=5)), (1.1, "footstep", -14, dict(seed=9))], event="music_calm"),
    dict(line="L29", who="tan", shot="tan", text="দাদা! আপনি এইখানে?", gap=0.3, look=CANDLE),
    dict(line="L30", who="rah", shot="rah", text="তোর মা কইল, তুই সন্ধ্যায় এইখানে থাকস। দূর থেকে গলা শুনলাম, ভাবলাম মারামারি লাগছে।", gap=0.3, look=CANDLE),
    dict(line="L31", who="kalu", shot="kalu", text="মারামারি না চাচা, দেশ উদ্ধার হইতেছে।", gap=0.8, look=CANDLE),
    dict(line="L32a", who="rah", shot="rah", text="বাজান, আমি ষাট বছর ধইরা এমন চায়ের দোকান দেখতেছি। কত সরকার আইল, গেল। কিন্তু এই বেঞ্চ, এই চা, এই মানুষগুলা, একই আছে।", gap=0.5, look=CANDLE),
    dict(line="L32b", who="rah", shot="rah_slow", text="তর্ক করো, অসুবিধা নাই। তর্ক না করলে মানুষ ভাবে কেমনে? কিন্তু তর্কে জিততে গিয়া, পাশের মানুষটারে হারাইয়ো না। ভোটের দিন, যার যার ভোট সে দিবা। বাকি তিনশো চৌষট্টি দিন তো, একসাথেই চা খাইবা।", gap=1.0, look=CANDLE),
    dict(line="L33", who="mut", shot="mut", text="নাও। তুমি পোলা খারাপ না… খালি একটু বেশি শেয়ার দাও।", gap=0.3, look=CANDLE),
    dict(line="L34", who="bab", shot="bab", text="আপনেও খারাপ না, চাচা… খালি পেপারটা একটু পুরান।", gap=0.3, look=CANDLE),
    dict(kind="beat", shot="stall_wide", dur=2.0, look=dict(flash=0.5), sfx=[(0.0, "powerup", -16, dict(dur=0.8))], event="power_on"),
    dict(line="L35", who="kalu", shot="kalu", text="দেশের সমাধান আইজকাও হইল না। কিন্তু চা শেষ, মানুষগুলাও ঠিক আছে। কাল আবার আসবেন। নতুন খবর, পুরান তর্ক।", gap=1.2),
    dict(line="L36", who="kalu", shot="kalu_tight", text="ওই! এই দোকানের দুই নম্বর নিয়ম কী আছিল? বাকি নিষেধ! বিলটা কে দিব?!", gap=0.0, look=dict(shake=8)),
    dict(kind="freeze", shot="kalu_tight", dur=3.2, sfx=[(0.0, "hit", -6, {}), (0.05, "stinger", -10, dict(minor=False))], event="music_stop"),
    dict(kind="endcard", shot="stall_wide", dur=5.0, look=dict(bright=0.35, blur=6)),
]


# ── helpers ──────────────────────────────────────────────────────────────────
def load_audio(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def place(buf, x, start):
    i = int(round(start * SR)); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[: j - i]


F = os.path.join(HERE, "fonts")
def fonts(size, w=600, fam="hind-siliguri"):
    return (ImageFont.truetype(f"{F}/{fam}-bengali-{w}-normal.woff", size, layout_engine=ImageFont.Layout.RAQM),
            ImageFont.truetype(f"{F}/{fam}-latin-{w}-normal.woff", size, layout_engine=ImageFont.Layout.RAQM))


def is_bn(ch):
    o = ord(ch); return 0x0980 <= o <= 0x09FF or o in (0x200C, 0x200D, 0x0964, 0x0965)


def runs(text):
    out = []
    for ch in text:
        b = is_bn(ch)
        if out and out[-1][0] == b: out[-1][1] += ch
        else: out.append([b, ch])
    return out


def text_w(text, fs):
    return sum(fs[0 if b else 1].getlength(s) for b, s in runs(text))


def draw_text(d, x, y, text, fs, fill, stroke=0, stroke_fill=(0, 0, 0)):
    for b, s in runs(text):
        f = fs[0 if b else 1]
        d.text((x, y), s, font=f, fill=fill, anchor="ls", stroke_width=stroke, stroke_fill=stroke_fill)
        x += f.getlength(s)


def wrap(text, fs, maxw):
    lines, cur = [], ""
    for word in text.split(" "):
        t = (cur + " " + word).strip()
        if text_w(t, fs) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = word
    lines.append(cur); return lines


def subtitle_layer(who, text, label=None):
    """Lower-third: speaker name chip + up to 3 lines; long lines are paged by the caller."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    name, col = WHO[who]; name = label or name
    fs, fn = fonts(50, 600), fonts(36, 700)
    lines = wrap(text, fs, 2 * HALF - 140)
    lh = 70; box_h = 40 + lh * len(lines)
    y0 = H - SUB_BOTTOM - box_h
    d.rounded_rectangle((W / 2 - HALF, y0, W / 2 + HALF, H - SUB_BOTTOM), 22, fill=(8, 8, 12, 165))
    nw = text_w(name, fn) + 44
    d.rounded_rectangle((W / 2 - HALF + 20, y0 - 30, W / 2 - HALF + 20 + nw, y0 + 26), 14, fill=col + (255,))
    draw_text(d, W / 2 - HALF + 42, y0 + 12, name, fn, (15, 15, 15))
    for i, ln in enumerate(lines):
        draw_text(d, W / 2 - text_w(ln, fs) / 2, y0 + 72 + i * lh, ln, fs, (255, 255, 255))
    return img


def pages(text, maxchars=None):
    maxchars = maxchars or (60 if VERTICAL else 72 if FOUR3 else 95)
    """Split long dialogue into subtitle pages at sentence ends, weighted by length."""
    import re
    parts = [p.strip() for p in re.split(r"(?<=[।?!])\s+", text) if p.strip()]
    out, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) > maxchars: out.append(cur); cur = p
        else: cur = (cur + " " + p).strip()
    out.append(cur); return out


def title_layer():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    big, sm = fonts(120 if VERTICAL else 170, 700, "anek-bangla"), fonts(52, 600)
    t = "চায়ের কাপে ঝড়"
    draw_text(d, W / 2 - text_w(t, big) / 2, H / 2 + 40, t, big, (255, 214, 110), stroke=6, stroke_fill=(30, 15, 5))
    s = "এক কাপ চা, হাজারটা মতামত"
    draw_text(d, W / 2 - text_w(s, sm) / 2, H / 2 + 140, s, sm, (255, 255, 255), stroke=3)
    return img


def freeze_layer():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    big = fonts(130, 700, "anek-bangla")
    t = "বাকি নিষেধ!"
    tile = Image.new("RGBA", (int(text_w(t, big)) + 80, 220), (0, 0, 0, 0)); td = ImageDraw.Draw(tile)
    td.rounded_rectangle((0, 0, tile.width - 1, tile.height - 1), 20, outline=(220, 30, 30, 255), width=10)
    draw_text(td, 40, 160, t, big, (220, 30, 30))
    tile = tile.rotate(-8, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(tile, (W - tile.width - 120, 120))
    return img


def endcard_layer():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    a, b = fonts(64 if VERTICAL else 76, 700, "anek-bangla"), fonts(56, 600)
    for i, (t, f, c) in enumerate([("আপনার এলাকার চায়ের দোকানে", a, (255, 255, 255)),
                                   ("সবচেয়ে বড় ‘বিশেষজ্ঞ’ কে?", a, (255, 214, 110)),
                                   ("কমেন্টে লিখুন", b, (200, 200, 200))]):
        draw_text(d, W / 2 - text_w(t, f) / 2, (H / 2 - 120) + i * 120, t, f, c, stroke=3)
    return img


_imgs = {}
def src(name):
    if name not in _imgs:
        im = Image.open(os.path.join(HERE, "shots", f"{name}.png")).convert("RGB")
        if im.width < 3000: im = im.resize((3200, round(3200 * im.height / im.width)), Image.LANCZOS)
        _imgs[name] = im
    return _imgs[name]


def ease(t): return t * t * (3 - 2 * t)


def frame(seg, t, dur, gi):
    """Render one frame of a segment at local time t."""
    cam = C[seg["shot"]]; im = src(SHOT_IMG[seg["shot"]]); look = seg.get("look", {})
    u = ease(min(1, t / max(dur, 0.01))) if seg.get("kind") != "freeze" else 1.0
    cx, cy, z = [a + (b - a) * u for a, b in zip(*cam)]
    if seg.get("kind") == "freeze": z *= 0.92 if t > 0.08 else 1.0
    sw, sh = im.size
    if VERTICAL:                       # same centre, crop a tall slice: zoom = fraction of source height
        h = min(sh, z * sh); w = h * W / H
    else:
        w = z * sw * (W / H) / (16 / 9); h = w * H / W     # same height as 16:9, narrower for 4:3
        if h > sh: h = sh; w = h * W / H
    sh_amp = look.get("shake", 0) * max(0, 1 - t / 0.6)
    if sh_amp:
        r = np.random.default_rng(gi); cx += r.uniform(-1, 1) * sh_amp / W * z; cy += r.uniform(-1, 1) * sh_amp / H * z
    x0 = min(max(cx * sw - w / 2, 0), sw - w); y0 = min(max(cy * sh - h / 2, 0), sh - h)
    fr = im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))
    if look.get("blur"): fr = fr.filter(ImageFilter.GaussianBlur(look["blur"]))
    a = None
    bright = look.get("bright", 1.0)
    if look.get("flicker"):
        bright *= 1 + look["flicker"] * (math.sin(gi * 0.9) * 0.5 + math.sin(gi * 2.3 + 1) * 0.3 + math.sin(gi * 5.1) * 0.2)
    if bright != 1.0 or "tint" in look:
        a = np.asarray(fr, np.float32) * bright * np.array(look.get("tint", (1, 1, 1)), np.float32)
    if look.get("flash") and t < look["flash"]:
        a = np.asarray(fr, np.float32) if a is None else a
        k = 1 - t / look["flash"]; a = a + (255 - a) * k * 0.85
    if seg.get("kind") == "freeze" and t > 0.08:
        a = np.asarray(fr, np.float32) if a is None else a
        g = a.mean(2, keepdims=True); a = g + (a - g) * 0.45; a = a * np.array((1.08, 1.0, 0.85))
    if a is not None: fr = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    # vignette
    fr = Image.composite(fr, Image.new("RGB", (W, H), (0, 0, 0)), VIGNETTE)
    return fr


def make_vignette():
    yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return Image.fromarray(np.clip(255 * (1 - 0.55 * np.clip(r - 0.55, 0, 1) ** 1.5), 0, 255).astype(np.uint8), "L")


VIGNETTE = make_vignette()


# ── build ────────────────────────────────────────────────────────────────────
def plan():
    t = 0.0; segs = []
    for s in T:
        s = dict(s); s["start"] = t
        if s.get("line"):
            ids = s["line"] if isinstance(s["line"], list) else [s["line"]]
            clips = [load_audio(os.path.join(HERE, "voice", f"{i}.mp3")) for i in ids]
            n = max(len(c) + secs(0.08 * k) for k, c in enumerate(clips))
            mix = np.zeros((n, 2), np.float32)
            for k, c in enumerate(clips): place(mix, c * (0.8 if len(clips) > 1 else 1.0), 0.08 * k)
            s["audio"] = mix; lead = s.get("lead", 0.0)
            s["voice_at"] = t + lead
            s["dur"] = lead + len(mix) / SR + s.get("gap", 0.35)
        t += s["dur"]; s["end"] = t; segs.append(s)
    return segs, t


def build_audio(segs, total):
    n = secs(total + 1); dia = np.zeros((n, 2), np.float32); fx = np.zeros_like(dia)
    for s in segs:
        if "audio" in s: place(dia, s["audio"], s["voice_at"])
        for at, name, gain, kw in s.get("sfx", []):
            place(fx, SFX.make(name, **kw) * db(gain), s["start"] + at)
    ev = {s.get("event"): s["start"] for s in segs if s.get("event")}
    ev.setdefault("music_calm", ev["power_on"])
    # ambience: night street + bulb hum that dies with the power cut
    amb = SFX.make("city", dur=total + 1)[:n] * db(-22)
    hum = SFX.make("hum", dur=total + 1)[:n] * db(-40)
    hm = np.ones(n, np.float32); hm[secs(ev["power_off"]):secs(ev["power_on"])] = 0
    amb = amb + hum * hm[:, None]
    # music: playful -> silence in the dark -> calm for Rahim -> playful ending
    mplan = [dict(start=0, end=ev["power_off"], mood="playful", intensity=0.35),
             dict(start=ev["music_calm"], end=ev["power_on"], mood="calm", intensity=0.3),
             dict(start=ev["power_on"], end=ev["music_stop"] + 0.4, mood="playful", intensity=0.45)]
    mus = MUS.render_score(mplan, total + 0.5, seed=7)[:n]
    if len(mus) < n: mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    # duck music under dialogue
    env = np.abs(dia).max(1); k = secs(0.25)
    env = np.convolve((env > 0.02).astype(np.float32), np.ones(k) / k, "same")
    duck = 1 - 0.6 * np.clip(env * 3, 0, 1)
    mix = dia + fx + amb + mus * db(-9) * duck[:, None]
    return mix


def render(segs, total, preview=False):
    os.makedirs(OUT, exist_ok=True)
    layers = {}
    for i, s in enumerate(segs):
        if s.get("text"):
            ps = pages(s["text"]); w = np.array([len(p) for p in ps], float); w /= w.sum()
            bounds = np.concatenate([[0], np.cumsum(w)]) * (s["dur"] - s.get("gap", 0.35))
            s["pages"] = [(bounds[j], subtitle_layer(s["who"], p, s.get("label"))) for j, p in enumerate(ps)]
    TL = {"title": title_layer(), "freeze": freeze_layer(), "endcard": endcard_layer()}
    if preview:
        thumbs = []
        for s in segs:
            mid = s["dur"] * 0.6; fr = frame(s, mid, s["dur"], 0).convert("RGBA")
            if s.get("pages"): fr.alpha_composite(s["pages"][0][1])
            if s.get("kind") in TL: fr.alpha_composite(TL[s["kind"]])
            thumbs.append(fr.convert("RGB").resize((W // 4, H // 4)))
        cols = 6 if not VERTICAL else 10; tw, th = W // 4, H // 4; rows = math.ceil(len(thumbs) / cols); sheet = Image.new("RGB", (cols * tw, rows * th))
        for i, im in enumerate(thumbs): sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
        sheet.save(os.path.join(OUT, "contact-sheet.jpg"), quality=85); print("contact sheet saved"); return
    wav = os.path.join(OUT, "mix.wav"); write_wav(wav, build_audio(segs, total))
    vid = os.path.join(OUT, "video.mp4")
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", CRF, "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    nframes = int(round(total * FPS)); si = 0
    for gi in range(nframes):
        tt = gi / FPS
        while si < len(segs) - 1 and tt >= segs[si]["end"]: si += 1
        s = segs[si]; lt = tt - s["start"]
        fr = frame(s, lt, s["dur"], gi).convert("RGBA")
        if s.get("pages"):
            cur = [l for st, l in s["pages"] if lt >= st - 0.05]
            if cur and lt < s["dur"] - s.get("gap", 0.35) + 0.15: fr.alpha_composite(cur[-1])
        k = s.get("kind")
        if k in TL:
            lay = TL[k]
            if k == "title":
                al = min(1, max(0, (lt - 0.4) / 0.8)) * min(1, (s["dur"] - lt) / 0.6)
                lay = lay.copy(); lay.putalpha(lay.getchannel("A").point(lambda v: int(v * al)))
            if k != "freeze" or lt > 0.08: fr.alpha_composite(lay)
        # fade in from black at the start, fade out at the end
        fa = min(1, tt / 0.8, (total - tt) / 1.0)
        out = fr.convert("RGB")
        if fa < 1: out = Image.fromarray((np.asarray(out, np.float32) * max(fa, 0)).astype(np.uint8))
        p.stdin.write(out.tobytes())
        if gi % 500 == 0: print(f"frame {gi}/{nframes}", flush=True)
    p.stdin.close(); p.wait()
    final = os.path.join(OUT, "chayer-cupe-jhor.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vid, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
    os.remove(vid); print("saved", final)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--preview", action="store_true"); a = ap.parse_args()
    segs, total = plan(); print(f"{len(segs)} segments, {total:.1f}s")
    render(segs, total, a.preview)
