"""চায়ের কাপে ঝড় — কার্টুন ভার্সন (চরিত্ররা কথা বলে)।

build.py-র একই টাইমলাইন, সাউন্ড আর সাবটাইটেল; শুধু ছবি কার্টুন, আর যে কথা বলছে
তার মুখ অডিওর সাথে নড়ে, সবাই মাঝে মাঝে চোখের পলক ফেলে।
    python3 build_cartoon.py            → out/cartoon/chayer-cupe-jhor.mp4
    python3 build_cartoon.py --preview  → out/cartoon/contact-sheet.jpg
"""
import os, sys, argparse, zlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../tools"))
import build as B  # noqa: E402
from cartoon_lipsync import audio_env, region_mask  # noqa: E402

CART = os.path.join(HERE, "cartoon")
B.OUT = os.path.join(HERE, "out", "cartoon")
CHAR_OF = {"kalu": "kalu", "mutaleb": "mut", "bablu": "bab", "jolil": "jol", "tanvir": "tan", "rahim": "rah"}
MOUTH = (0.0, 0.55, 1.0)

_layers, _cache, STATE = {}, {}, {"m": 0.0, "b": 0}


def layers(ch):
    """closed / open / blink arrays + soft masks for one character (loaded once)."""
    if ch not in _layers:
        c = Image.open(f"{CART}/{ch}_closed.png").convert("RGB")
        o = Image.open(f"{CART}/{ch}_open.png").convert("RGB").resize(c.size)
        b = Image.open(f"{CART}/{ch}_blink.png").convert("RGB").resize(c.size)
        mm, bm = region_mask(c, o), region_mask(c, b)
        f = lambda im: np.asarray(im, np.float32)
        k = lambda m: (f(m) / 255)[..., None] if m else np.zeros((c.height, c.width, 1), np.float32)
        _layers[ch] = (f(c), f(o), f(b), k(mm), k(bm))
    return _layers[ch]


def src(name):
    ch = CHAR_OF.get(name)
    if ch is None:                                   # empty stall
        if name not in _cache: _cache[name] = Image.open(f"{CART}/stall.png").convert("RGB")
        return _cache[name]
    key = (ch, STATE["m"], STATE["b"])
    if key not in _cache:
        c, o, b, mk, bk = layers(ch)
        a = c + (o - c) * mk * STATE["m"]
        if STATE["b"]: a = a + (b - a) * bk
        _cache[key] = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return _cache[key]


_orig_frame = B.frame
def frame(seg, t, dur, gi):
    img = B.SHOT_IMG[seg["shot"]]
    speaking = seg.get("who") == CHAR_OF.get(img) and isinstance(seg.get("line"), str)
    m = 0.0
    if speaking:
        if "env" not in seg:
            seg["env"], _ = audio_env(os.path.join(HERE, "voice", f"{seg['line']}.mp3"), B.FPS)
        i = int((t - seg.get("lead", 0.0)) * B.FPS)
        if 0 <= i < len(seg["env"]): m = 1.0 if seg["env"][i] >= 1.0 else 0.0   # binary flap: no blurry half-blend
    if seg.get("kind") == "freeze": m = 1.0          # frozen mid-shout
    # blink roughly every 3-5 s, 3 frames long, offset per shot so people don't blink together
    off = zlib.crc32(seg["shot"].encode()) % 97
    period = 85 + off % 40
    blink = seg.get("kind") != "freeze" and (gi + off) % period < 3
    STATE["m"], STATE["b"] = m, int(blink)
    return _orig_frame(seg, t, dur, gi)


B.src, B.frame = src, frame

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--preview", action="store_true"); a = ap.parse_args()
    os.makedirs(B.OUT, exist_ok=True)
    segs, total = B.plan(); print(f"{len(segs)} segments, {total:.1f}s")
    B.render(segs, total, a.preview)
