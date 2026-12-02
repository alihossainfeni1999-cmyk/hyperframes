"""Word-level captions for the Short.
Maps ElevenLabs word timestamps (take 2) through the pause cuts made by tighten_vo.py,
then shifts captions 120 ms earlier (Whisper cross-check showed they trailed speech).
Usage: python3 make_captions.py <vo.cuts.json> <words_take2.txt> <out captions.json>"""
import json, sys
cuts = json.load(open(sys.argv[1]))["cuts"]
SHIFT = 0.12
def m(t):
    s = 0.0
    for a, b in cuts:
        if t >= b: s += b - a
        elif t > a: return a - s
    return t - s
words = [w.split() for w in open(sys.argv[2]).read().strip().split("|")]
caps = []
for i, (txt, a, b) in enumerate(words):
    a, b = m(float(a)), m(float(b))
    end = max(b, min(m(float(words[i + 1][1])) if i + 1 < len(words) else b + 0.4, b + 0.25))
    caps.append({"text": (" " if i else "") + txt, "startMs": max(0, round((a - SHIFT) * 1000)),
                 "endMs": round((end - SHIFT) * 1000), "timestampMs": round(((a + b) / 2 - SHIFT) * 1000), "confidence": 1})
json.dump(caps, open(sys.argv[3], "w"), indent=0)
print(len(caps), "captions")
