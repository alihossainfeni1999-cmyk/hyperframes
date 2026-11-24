"""চায়ের কাপে ঝড় — চলমান কার্টুন ভার্সন।

যেসব লাইনের AI ভিডিও ক্লিপ আছে (motion/clips/Lxx.mp4), সেখানে চরিত্রের হাত-পা-মাথা নড়ে;
বাকি লাইনে আগের মতো কার্টুন ঠোঁট-নড়া। কণ্ঠ, সাবটাইটেল, শব্দ, মিউজিক build.py থেকে।
    python3 build_motion.py            → out/motion/chayer-cupe-jhor.mp4
    python3 build_motion.py --preview  → out/motion/contact-sheet.jpg
"""
import os, sys, math, argparse, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_cartoon  # noqa: E402,F401  (cartoon stills + free lip-sync for lines without a clip)
import build as B  # noqa: E402

CLIPS = os.path.join(HERE, "motion", "clips")
B.OUT = os.path.join(HERE, "out", "motion")


def clip_path(seg):
    ln = seg.get("line")
    if isinstance(ln, str):
        p = os.path.join(CLIPS, f"{ln}.mp4")
        if os.path.exists(p): return p
    return None


class ClipReader:
    """Streams frames of one clip at the render size; holds the last frame once the clip ends."""
    def __init__(self, path):
        self.p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", path, "-vf", f"fps={B.FPS},scale={B.W}:{B.H}:flags=lanczos",
                                   "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.n = 0; self.last = None

    def frame(self, idx):
        while self.n <= idx:
            raw = self.p.stdout.read(B.W * B.H * 3)
            if len(raw) < B.W * B.H * 3: break
            self.last = Image.frombuffer("RGB", (B.W, B.H), raw); self.n += 1
        return self.last


def single_frame(path, t):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf", f"scale={B.W}:{B.H}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    if len(raw) < B.W * B.H * 3:
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-sseof", "-0.1", "-i", path, "-frames:v", "1", "-vf", f"scale={B.W}:{B.H}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.frombuffer("RGB", (B.W, B.H), raw)


def apply_look(fr, look, t, gi, kind=None):
    """Same lighting effects as build.frame: darkness, candle flicker, flash, shake, freeze grade, vignette."""
    sh = look.get("shake", 0) * max(0, 1 - t / 0.6)
    if sh:
        r = np.random.default_rng(gi); dx, dy = int(r.uniform(-1, 1) * sh), int(r.uniform(-1, 1) * sh)
        fr = fr.transform(fr.size, Image.AFFINE, (1, 0, dx, 0, 1, dy), resample=Image.BILINEAR)
    a = None; bright = look.get("bright", 1.0)
    if look.get("flicker"):
        bright *= 1 + look["flicker"] * (math.sin(gi * 0.9) * 0.5 + math.sin(gi * 2.3 + 1) * 0.3 + math.sin(gi * 5.1) * 0.2)
    if bright != 1.0 or "tint" in look:
        a = np.asarray(fr, np.float32) * bright * np.array(look.get("tint", (1, 1, 1)), np.float32)
    if look.get("flash") and t < look["flash"]:
        a = np.asarray(fr, np.float32) if a is None else a
        a = a + (255 - a) * (1 - t / look["flash"]) * 0.85
    if kind == "freeze" and t > 0.08:
        a = np.asarray(fr, np.float32) if a is None else a
        g = a.mean(2, keepdims=True); a = (g + (a - g) * 0.45) * np.array((1.08, 1.0, 0.85))
    if a is not None: fr = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return Image.composite(fr, Image.new("RGB", (B.W, B.H), (0, 0, 0)), B.VIGNETTE)


_reader = {"seg": None, "r": None}
_last_clip = {"path": None}
_still_frame = B.frame
PREVIEW = {"on": False}


def frame(seg, t, dur, gi):
    path = clip_path(seg)
    if seg.get("kind") == "freeze" and _last_clip["path"]:     # freeze on the last frame of the shout
        fr = single_frame(_last_clip["path"], 999)
        z = 0.92 if t > 0.08 else 1.0                              # small punch-in
        if z != 1.0:
            w, h = int(B.W * z), int(B.H * z); x0, y0 = (B.W - w) // 2, int((B.H - h) * 0.35)
            fr = fr.resize((B.W, B.H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))
        return apply_look(fr, seg.get("look", {}), t, gi, "freeze")
    if not path: return _still_frame(seg, t, dur, gi)
    _last_clip["path"] = path
    idx = max(0, int((t - seg.get("lead", 0.0)) * B.FPS))
    if PREVIEW["on"]:
        fr = single_frame(path, idx / B.FPS)
    else:
        if _reader["seg"] is not seg:
            _reader["seg"], _reader["r"] = seg, ClipReader(path)
        fr = _reader["r"].frame(idx)
    return apply_look(fr, seg.get("look", {}), t, gi)


B.frame = frame

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--preview", action="store_true"); a = ap.parse_args()
    os.makedirs(B.OUT, exist_ok=True); PREVIEW["on"] = a.preview
    segs, total = B.plan()
    have = sorted(os.path.basename(p)[:-4] for p in os.listdir(CLIPS) if p.endswith(".mp4"))
    print(f"{len(segs)} segments, {total:.1f}s; AI clips for {len(have)} lines: {' '.join(have)}")
    B.render(segs, total, a.preview)
