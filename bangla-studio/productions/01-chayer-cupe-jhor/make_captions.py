"""ফেসবুক/ইউটিউবের জন্য ক্যাপশন (.srt) আর ট্রান্সক্রিপ্ট (.txt), ভিডিওর আসল টাইমিং থেকে।
    python3 make_captions.py  → out/captions.bn_BD.srt, out/transcript.bn.txt
"""
import os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build as B  # noqa: E402


def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    segs, total = B.plan()
    cues, lines = [], []
    for s in segs:
        if not s.get("text"): continue
        name = s.get("label") or B.WHO[s["who"]][0]
        # same page split and timing as the burned-in subtitles
        ps = B.pages(s["text"]); w = np.array([len(p) for p in ps], float); w /= w.sum()
        span = s["dur"] - s.get("gap", 0.35)
        bounds = np.concatenate([[0], np.cumsum(w)]) * span
        for j, p in enumerate(ps):
            a = s["start"] + bounds[j]; b = s["start"] + bounds[j + 1]
            cues.append((a, b, f"{name}: {p}" if j == 0 else p))
        lines.append(f"[{ts(s['start'])[3:8]}] {name}: {s['text']}")
    os.makedirs(B.OUT, exist_ok=True)
    srt = os.path.join(B.OUT, "captions.bn_BD.srt")
    with open(srt, "w", encoding="utf-8") as f:
        for i, (a, b, t) in enumerate(cues, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
    txt = os.path.join(B.OUT, "transcript.bn.txt")
    with open(txt, "w", encoding="utf-8") as f:
        f.write("চায়ের কাপে ঝড় — এক কাপ চা, হাজারটা মতামত\n\n" + "\n".join(lines) + "\n")
    print("saved", srt, len(cues), "cues"); print("saved", txt)


if __name__ == "__main__":
    main()
