"""tools/align_fuzzy.py - align a script onto timeline/whisper_raw.json with fuzzy (character-similarity) DP.
Useful for languages where Whisper's spelling differs from the script (e.g. Bangla written in Devanagari).
  python tools/align_fuzzy.py --project projects/x [--script input/script.txt] [--translit deva2beng]
"""
import argparse, difflib, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import load_json, sentences_from_words, write_timeline

def deva2beng(s):  # Devanagari and Bengali Unicode blocks are parallel (offset 0x80)
    return "".join(chr(ord(c) + 0x80) if 0x0900 <= ord(c) <= 0x097F else c for c in s)

BN_DIGITS = {"0": "শূন্য", "1": "এক", "2": "দুই", "6": "ছয়", "100": "একশো", "1670": "ষোলোশো সত্তর"}
def key(w):
    w = re.sub(r"[\s,.!?।\-\"'“”]+", "", w)
    return w.replace("ঁ", "").replace("ং", "ন").replace("ভ", "ব").replace("ড়", "র").replace("ঢ়", "র").replace("ঋ", "রি")

def sim(a, b):
    if not a or not b: return 0.0
    return difflib.SequenceMatcher(a=a, b=b, autojunk=False).ratio()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); ap.add_argument("--script"); ap.add_argument("--translit", default="deva2beng")
    a = ap.parse_args()
    cfg = load_json(os.path.join(a.project, "config.json"))
    script = a.script or os.path.join(a.project, cfg["script"])
    toks = re.findall(r"\S+", open(script, encoding="utf-8").read())
    raw = load_json(os.path.join(a.project, "timeline", "whisper_raw.json"))
    ww = []
    for w in raw:
        t = deva2beng(w["word"]) if a.translit == "deva2beng" else w["word"]
        t = BN_DIGITS.get(re.sub(r"\D", "", t), t) if re.fullmatch(r"\d+[.,]?", t.strip()) else t
        ww.append({**w, "k": key(t)})
    A = [key(t) for t in toks]; B = [w["k"] for w in ww]; n, m = len(A), len(B)
    GAP = -0.35
    S = [[0.0] * (m + 1) for _ in range(n + 1)]; P = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1): S[i][0] = i * GAP; P[i][0] = 1
    for j in range(1, m + 1): S[0][j] = j * GAP; P[0][j] = 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d = S[i-1][j-1] + (sim(A[i-1], B[j-1]) * 2 - 0.8); u = S[i-1][j] + GAP; l = S[i][j-1] + GAP
            S[i][j], P[i][j] = max((d, 0), (u, 1), (l, 2))
    times = [None] * n; i, j = n, m; good = 0
    while i > 0 or j > 0:
        p = P[i][j] if i > 0 and j > 0 else (1 if j == 0 else 2)
        if p == 0:
            if sim(A[i-1], B[j-1]) >= 0.35: times[i-1] = (ww[j-1]["start"], ww[j-1]["end"]); good += 1
            i -= 1; j -= 1
        elif p == 1: i -= 1
        else: j -= 1
    k = 0
    while k < n:
        if times[k] is not None: k += 1; continue
        e = k
        while e < n and times[e] is None: e += 1
        t0 = times[k-1][1] if k > 0 else ww[0]["start"]; t1 = times[e][0] if e < n else ww[-1]["end"]
        span = max(0.05, t1 - t0) / (e - k)
        for q in range(k, e): times[q] = (t0 + span * (q - k), t0 + span * (q - k + 1))
        k = e
    print(f"fuzzy alignment: {good}/{n} script words matched ({100*good/max(1,n):.0f}%)")
    words = [{"word": t, "start": round(s, 3), "end": round(e, 3)} for t, (s, e) in zip(toks, times)]
    write_timeline(os.path.join(a.project, "timeline"), words, sentences_from_words(words), "whisper+fuzzy-script")

if __name__ == "__main__": main()
