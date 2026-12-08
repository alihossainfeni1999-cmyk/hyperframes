# Builds the 38 s narration tracks (assets/audio/vo-en.mp3, vo-bn.mp3) from the ElevenLabs takes,
# placing each sentence on its scene, and writes tools/captions.json with word-synced caption times.
# Run: python3 tools/build_voice.py && python3 tools/build_index.py
import json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets/audio/vo-raw"
OUT = ROOT / "assets/audio"
LEAD = 0.20  # ElevenLabs word stamps trail the audio by ~0.2 s; show captions that much earlier
DUR = 38.0

# Segments: (source in, source out, shift). Placed start = source in + shift. Cuts sit in silences.
SEGMENTS = {
    "en": {"src": "vo-en-take1.mp3", "segs": [
        (0.00, 4.29, 0.15),    # Hit your elbow... That wasn't the bone.
        (4.29, 9.14, 0.25),    # Right behind the bony bump ... close to the skin.
        (9.14, 10.92, 1.15),   # It's called the ulnar nerve.
        (10.92, 14.69, 4.41),  # When you bump that spot ... split second.
        (14.69, 20.69, 6.44),  # Your brain ... hit anything.
        (20.69, 25.16, 9.58),  # That's the weird part ...
    ]},
    "bn": {"src": "vo-bn-take1.mp3", "segs": [
        (0.00, 3.13, 0.10),
        (3.70, 5.16, -0.40),
        (5.16, 11.73, -0.60),
        (11.73, 13.82, -0.30),
        (13.82, 18.36, -0.04),
        (18.36, 25.92, 2.30),
        (25.92, 31.36, 3.68),
    ]},
}

# Caption chunks: (source time of first word, text). *word* = gold.
CHUNKS = {
    "en": [
        (0.08, "Hit your *elbow*"),
        (0.88, "and felt a *zap* in your *pinky*?"),
        (3.04, "That wasn't the *bone*."),
        (4.56, "Right behind the *bony bump*"),
        (5.80, "on the inside of your elbow,"),
        (7.387, "a *nerve* runs close to the skin."),
        (9.413, "It's called the *ulnar nerve*."),
        (11.12, "When you *bump* that spot,"),
        (12.40, "the nerve gets *squeezed*"),
        (13.60, "for a split second."),
        (14.987, "Your *brain* can feel that"),
        (15.96, "as a *zap* in your *pinky*"),
        (17.32, "and the side of your *ring finger*,"),
        (18.80, "even though neither finger"),
        (20.00, "hit anything."),
        (21.04, "That's the weird part:"),
        (22.32, "your *elbow* takes the hit,"),
        (23.813, "but your *fingers* feel it."),
    ],
    "bn": [
        (0.08, "কনুইয়ে লেগে"),
        (1.12, "কড়ে আঙুলে *ঝিনঝিন* টের পেয়েছেন?"),
        (3.92, "ওটা *হাড়* নয়।"),
        (5.573, "কনুইয়ের ভেতরের দিকের"),
        (6.96, "*উঁচু হাড়টার* ঠিক পেছনে,"),
        (8.96, "একটি *নার্ভ* চামড়ার"),
        (10.48, "খুব কাছ দিয়ে গেছে।"),
        (12.16, "এর নাম *আলনার নার্ভ*।"),
        (14.32, "ওই জায়গায় *আঘাত* লাগলে,"),
        (16.08, "নার্ভটি এক মুহূর্তের জন্য"),
        (17.64, "*চাপা* পড়ে।"),
        (18.80, "আপনার *মস্তিষ্ক* তখন"),
        (20.24, "*কড়ে আঙুলে* আর"),
        (21.52, "*অনামিকার* পাশে ঝিনঝিন টের পায়,"),
        (23.84, "যদিও কোনো আঙুলেই"),
        (25.16, "কিছু লাগেনি।"),
        (26.48, "এটাই মজার ব্যাপার:"),
        (28.08, "আঘাত লাগে *কনুইয়ে*,"),
        (29.573, "কিন্তু টের পায় *আঙুল*।"),
    ],
}

HAND_IN, SPLIT_IN, NERVE_IN, NERVE_OUT = 22.9, 30.0, 9.0, 15.0


def seg_for(lang, t):
    for a, b, s in SEGMENTS[lang]["segs"]:
        if a - 0.05 <= t < b:
            return a, b, s
    raise ValueError((lang, t))


def position(start, end):
    if start >= SPLIT_IN - 0.5:
        return "split"
    if end > HAND_IN:
        return "low"
    if NERVE_IN <= start < NERVE_OUT:
        return "right"
    return "top"


def captions(lang):
    rows = []
    chunks = CHUNKS[lang]
    for i, (t, text) in enumerate(chunks):
        a, b, s = seg_for(lang, t)
        start = max(0.0, t - LEAD + s)
        seg_end = b + s + 0.45
        nxt = (chunks[i + 1][0] - LEAD + seg_for(lang, chunks[i + 1][0])[2]) if i + 1 < len(chunks) else DUR - 1.0
        end = min(nxt, seg_end) if nxt > seg_end else nxt
        if start < NERVE_IN < end:  # do not carry a top caption into the nerve close-up
            end = NERVE_IN
        rows.append({"start": round(start, 2), "end": round(end, 2), "text": text, "pos": position(start, end)})
    return rows


def build_audio(lang):
    cfg = SEGMENTS[lang]
    src = str(RAW / cfg["src"])
    n = len(cfg["segs"])
    parts, labels = ["[0:a]asplit=" + str(n) + "".join(f"[in{i}]" for i in range(n))], []
    for i, (a, b, s) in enumerate(cfg["segs"]):
        delay = int(round((a + s) * 1000))
        parts.append(f"[in{i}]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.04:.3f}:d=0.04,adelay={delay}|{delay}[s{i}]")
        labels.append(f"[s{i}]")
    graph = ";".join(parts) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={DUR},loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    out = OUT / f"vo-{lang}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", graph, "-map", "[out]",
                    "-t", str(DUR), "-ar", "48000", "-ac", "2", "-b:a", "192k", str(out)], check=True)
    print("wrote", out.relative_to(ROOT))


if __name__ == "__main__":
    data = {}
    for lang in ("en", "bn"):
        build_audio(lang)
        data[lang] = captions(lang)
    (ROOT / "tools/captions.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for lang in data:
        for r in data[lang]:
            print(lang, r["start"], r["end"], r["pos"], r["text"])
