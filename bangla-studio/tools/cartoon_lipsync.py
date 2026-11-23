"""কার্টুন লিপসিঙ্ক: মুখ-বন্ধ / মুখ-খোলা / চোখ-বন্ধ তিনটা ছবি + অডিও → কথা বলা ক্লিপ।

    python3 tools/cartoon_lipsync.py closed.png open.png voice.mp3 out.mp4 [--blink blink.png]

মুখ-খোলা ছবির শুধু মুখের অংশ (দুই ছবির পার্থক্য থেকে নিজে খুঁজে নেয়) নরমভাবে মেশানো হয়,
তাই বাকি ছবি একটুও কাঁপে না। অডিওর জোর অনুযায়ী মুখ কতটা খুলবে ঠিক হয়।
"""
import sys, subprocess, argparse
import numpy as np
from PIL import Image, ImageFilter

SR = 16000


def audio_env(path, fps):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
    from scipy.signal import butter, sosfilt
    x = sosfilt(butter(4, [250, 3500], "band", fs=SR, output="sos"), x)   # speech band only
    hop = SR // 100                                                         # 10 ms analysis
    n = len(x) // hop
    rms = np.sqrt(uniform_filter1d((x[: n * hop] ** 2).reshape(n, hop).mean(1), 3) + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    hi = np.percentile(db, 95)
    voiced = db > hi - 30
    # syllables: compare each moment with the local peak/valley over ~250 ms
    lo, top = minimum_filter1d(db, 25), maximum_filter1d(db, 25)
    rel = np.clip((db - lo) / np.maximum(top - lo, 6), 0, 1)
    loud = np.clip((db - (hi - 30)) / 24, 0, 1)
    o = np.where(voiced, rel * (0.4 + 0.6 * loud), 0.0)
    # resample 100 Hz -> fps (peak in each frame window) and quantise to 3 shapes
    step = 100 / fps; m = int(np.ceil(n / step))
    f = np.array([o[int(i * step): max(int((i + 1) * step), int(i * step) + 1)].max() for i in range(m)])
    return np.select([f < 0.3, f < 0.62], [0.0, 0.55], 1.0), len(x) / SR


def region_mask(a, b, blur=18, grow=24, thresh=40):
    """Soft mask around where two images differ (the mouth or the eyes)."""
    d = np.abs(np.asarray(a, np.int16) - np.asarray(b, np.int16)).sum(2)
    m = (d > thresh).astype(np.uint8) * 255
    im = Image.fromarray(m, "L").filter(ImageFilter.MedianFilter(5))   # drop speckle noise
    if not im.getbbox(): return None
    # grow the changed pixels a little, then feather, so only that area is blended
    small = im.resize((im.width // 4, im.height // 4), Image.BILINEAR).point(lambda v: 255 if v > 20 else 0)
    small = small.filter(ImageFilter.MaxFilter(2 * (grow // 4) + 1))
    return small.resize(im.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(blur))


def frames(closed, opened, env, blink=None, fps=25, seed=0):
    """Yield one PIL frame per value of env (mouth openness 0..1)."""
    mm = region_mask(closed, opened)
    bm = region_mask(closed, blink) if blink is not None else None
    c = np.asarray(closed, np.float32); o = np.asarray(opened, np.float32)
    mk = (np.asarray(mm, np.float32) / 255)[..., None] if mm else 0
    if bm:
        bl = np.asarray(blink, np.float32); bk = (np.asarray(bm, np.float32) / 255)[..., None]
    rng = np.random.default_rng(seed); next_blink = rng.uniform(1.0, 3.0) * fps
    for i, v in enumerate(env):
        f = c + (o - c) * mk * v
        if bm is not None and next_blink <= i < next_blink + 3:          # 3-frame blink
            f = f + (bl - f) * bk
        if bm is not None and i >= next_blink + 3: next_blink = i + rng.uniform(2.5, 5.0) * fps
        yield Image.fromarray(np.clip(f, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("closed"); ap.add_argument("open"); ap.add_argument("audio"); ap.add_argument("out")
    ap.add_argument("--blink"); ap.add_argument("--fps", type=int, default=25)
    a = ap.parse_args()
    c = Image.open(a.closed).convert("RGB"); o = Image.open(a.open).convert("RGB").resize(c.size)
    b = Image.open(a.blink).convert("RGB").resize(c.size) if a.blink else None
    env, dur = audio_env(a.audio, a.fps)
    W, H = (c.width // 2) * 2, (c.height // 2) * 2
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(a.fps), "-i", "-", "-i", a.audio, "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p",
                          "-c:a", "aac", "-shortest", a.out], stdin=subprocess.PIPE)
    for fr in frames(c, o, env, b, a.fps): p.stdin.write(fr.crop((0, 0, W, H)).tobytes())
    p.stdin.close(); p.wait(); print("saved", a.out)
