"""চায়ের কাপে ঝড় — ৯:১৬ (Shorts / Reels / TikTok), কার্টুন + কথা বলা চরিত্র।

    python3 build_vertical.py            → out/vertical/chayer-cupe-jhor-9x16.mp4   (পুরো ৪ মিনিট)
    python3 build_vertical.py --short    → out/vertical/chayer-cupe-jhor-short.mp4  (~৭৫ সেকেন্ড)
    যেকোনোটার সাথে --preview দিলে শুধু contact sheet
"""
import os, sys, argparse, copy

os.environ["VERTICAL"] = "1"
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_cartoon  # noqa: E402,F401  (installs lip-sync + cartoon images)
import build as B  # noqa: E402

# Short cut: "three hands" → the argument → load-shedding → lights back → "who pays the bill?"
SHORT = [
    ("title", dict(dur=2.6)),
    "L05", "L06", "L07", ("insert", {}), "L08",
    "L20", "L21", "L22", "L23", "L24", ["L25a", "L25b"], "L26",
    ("power_off", dict(dur=1.6)), "L27", ["L28a", "L28b"],
    ("power_on", dict(dur=1.2)), "L36", ("freeze", {}), ("endcard", dict(dur=4.0)),
]


def pick(key):
    for s in B.T:
        if isinstance(key, (str, list)) and s.get("line") == key: return copy.deepcopy(s)
        if isinstance(key, tuple):
            k = key[0]
            if s.get("kind") == k or s.get("event") == k:
                s = copy.deepcopy(s); s.update(key[1]); return s
    raise KeyError(key)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--short", action="store_true"); ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    B.OUT = os.path.join(HERE, "out", "vertical", "short" if a.short else "full")
    os.makedirs(B.OUT, exist_ok=True)
    if a.short:
        B.T = [pick(k) for k in SHORT]
        B.T[-3]["gap"] = 0.0
    segs, total = B.plan(); print(f"{len(segs)} segments, {total:.1f}s, {B.W}x{B.H}")
    B.render(segs, total, a.preview)
    if not a.preview:
        name = "chayer-cupe-jhor-short.mp4" if a.short else "chayer-cupe-jhor-9x16.mp4"
        os.replace(os.path.join(B.OUT, "chayer-cupe-jhor.mp4"), os.path.join(HERE, "out", "vertical", name))
        print("→", os.path.join(HERE, "out", "vertical", name))
