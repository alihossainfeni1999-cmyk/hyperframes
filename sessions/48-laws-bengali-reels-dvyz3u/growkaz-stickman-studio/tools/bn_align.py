"""Align a Bengali script onto Whisper word timings when Whisper outputs Devanagari.

usage: python3 bn_align.py <project_dir> [--rerun]
Caches raw whisper words in <project>/timeline/whisper_raw.json.
Transliterates Devanagari -> Bengali by code point, reduces both sides to a consonant
skeleton, aligns character sequences with difflib, then gives each script word the time
span of its matched characters (unmatched words are interpolated).
"""
import difflib, json, os, re, sys

proj = sys.argv[1]
sys.path.insert(0, os.path.join(os.getcwd(), "tools"))
from common import write_timeline, sentences_from_words  # noqa: E402

raw_path = os.path.join(proj, "timeline", "whisper_raw.json")
if not os.path.exists(raw_path) or "--rerun" in sys.argv:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    from common import load_audio
    segs, _ = m.transcribe(load_audio(os.path.join(proj, "input", "voiceover.mp3"), 16000), language="bn", word_timestamps=True, vad_filter=True, beam_size=5)
    raw = [{"word": w.word.strip(), "start": w.start, "end": w.end} for s in segs for w in (s.words or [])]
    json.dump(raw, open(raw_path, "w"), ensure_ascii=False)
raw = json.load(open(raw_path))


def to_bn(s):
    out = []
    for ch in s:
        o = ord(ch)
        out.append(chr(o + 0x80) if 0x0900 <= o <= 0x097F else ch)
    return "".join(out)


# consonant skeleton: keep Bengali consonants (+ independent vowels), fold look-alikes
FOLD = {"ষ": "স", "শ": "স", "ণ": "ন", "য": "জ", "ঢ": "ড", "ঠ": "ট", "ঘ": "গ", "ঝ": "জ", "ধ": "দ", "ভ": "ব", "ফ": "প", "ঋ": "র",
        "ড়": "র", "ঢ়": "র", "য়": "", "ং": "ঙ", "ক্ষ": "ক", "থ": "ত", "খ": "ক", "ছ": "চ"}
VOW = set("অআইঈউঊএঐওঔ")


def skel(word):
    w = word.replace("়", "")  # nukta
    w = w.replace("ড়", "র").replace("ঢ়", "র").replace("য়", "")
    out = []
    for ch in w:
        if "ক" <= ch <= "হ" or ch in "ড়ঢ়য়":
            out.append(FOLD.get(ch, ch))
        elif ch in VOW:
            out.append("অ")
    return "".join(c for c in out if c)


script = open(os.path.join(proj, "input", "script.txt"), encoding="utf-8").read()
toks = re.findall(r"\S+", script)

# whisper char sequence with per-char time
wc, wt = [], []
for w in raw:
    sk = skel(to_bn(w["word"]))
    n = max(1, len(sk))
    for k, c in enumerate(sk):
        wc.append(c)
        wt.append(w["start"] + (w["end"] - w["start"]) * (k + 0.5) / n)
# script char sequence with word index
sc, si = [], []
for i, t in enumerate(toks):
    for c in skel(t):
        sc.append(c)
        si.append(i)

sm = difflib.SequenceMatcher(a=sc, b=wc, autojunk=False)
hits = [[] for _ in toks]
matched = 0
for blk in sm.get_matching_blocks():
    if blk.size < 2:
        continue
    for k in range(blk.size):
        hits[si[blk.a + k]].append(wt[blk.b + k])
        matched += 1
print(f"char alignment: {matched}/{len(sc)} script chars matched ({100 * matched / max(1, len(sc)):.0f}%)")

times = [(min(h), max(h)) if h else None for h in hits]
# enforce monotonic order: drop outliers that go backwards
last = 0.0
for i, tm in enumerate(times):
    if tm and tm[0] < last - 0.3:
        times[i] = None
    elif tm:
        last = tm[1]
n = len(toks)
i = 0
while i < n:
    if times[i] is not None:
        i += 1
        continue
    j = i
    while j < n and times[j] is None:
        j += 1
    t0 = times[i - 1][1] if i > 0 else raw[0]["start"]
    t1 = times[j][0] if j < n else raw[-1]["end"]
    span = max(0.05, t1 - t0) / (j - i)
    for k in range(i, j):
        times[k] = (t0 + span * (k - i), t0 + span * (k - i + 1))
    i = j
words = []
for t, (s, e) in zip(toks, times):
    s, e = float(s), float(e)
    if e - s < 0.12:
        e = s + 0.12
    words.append({"word": t, "start": round(s, 3), "end": round(e, 3)})
# fix tiny overlaps
for a, b in zip(words, words[1:]):
    if b["start"] < a["start"]:
        b["start"] = a["start"] + 0.01
    if a["end"] > b["start"] + 0.05:
        a["end"] = round(b["start"], 3)
write_timeline(os.path.join(proj, "timeline"), words, sentences_from_words(words), "whisper:small+bn-char-align")
print(f"{len(words)} words, last ends {words[-1]['end']}s")
