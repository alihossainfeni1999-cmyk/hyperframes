# Writes index.html (static HTML). Edit CAPTIONS / timings here or directly in index.html.
import html, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent

# (start, end, position, english, bengali)  — *word* = gold highlight
CAPTIONS = [
 (0.00, 1.60, "top", "Hit your *elbow*", "কনুইয়ে লেগে"),
 (1.60, 2.95, "top", "and felt a *zap* in your *pinky*?", "কড়ে আঙুলে *ঝিনঝিন* টের পেয়েছেন?"),
 (3.05, 4.30, "top", "That wasn't the *bone*.", "ওটা *হাড়* নয়।"),
 (4.35, 5.90, "top", "Right behind the *bony bump*", "কনুইয়ের ভেতরের দিকের"),
 (5.90, 7.35, "top", "on the inside of your elbow,", "*উঁচু হাড়টার* ঠিক পেছনে"),
 (7.35, 9.20, "top", "a *nerve* runs close to the skin.", "একটি *নার্ভ* চামড়ার খুব কাছ দিয়ে গেছে।"),
 (9.60, 10.90, "right", "It's called", "এর নাম"),
 (10.90, 13.20, "right", "the *ulnar nerve*.", "*আলনার নার্ভ*।"),
 (15.30, 16.80, "top", "When you *bump* that spot,", "ওই জায়গায় *আঘাত* লাগলে"),
 (16.80, 18.20, "top", "the nerve gets *squeezed*", "নার্ভটি *চাপা* পড়ে"),
 (18.20, 19.70, "top", "for a split second.", "এক মুহূর্তের জন্য।"),
 (20.60, 22.70, "top", "Your *brain* can feel that", "আপনার *মস্তিষ্ক* তখন"),
 (23.40, 25.00, "low", "as a *zap* in your *pinky*", "*কড়ে আঙুলে* ঝিনঝিন টের পায়,"),
 (25.00, 26.80, "low", "and the side of your *ring finger*,", "*অনামিকার* পাশেও,"),
 (26.90, 28.40, "low", "even though neither finger", "যদিও কোনো আঙুলে"),
 (28.40, 29.90, "low", "hit anything.", "কিছুই লাগেনি।"),
 (30.20, 31.80, "split", "That's the weird part:", "এটাই মজার ব্যাপার:"),
 (31.80, 33.90, "split", "your *elbow* takes the hit,", "আঘাত লাগে *কনুইয়ে*,"),
 (33.90, 36.60, "split", "but your *fingers* feel it.", "কিন্তু টের পায় *আঙুল*।"),
]

def fmt(t):
    parts = t.split("*")
    return "".join(f'<em>{html.escape(p)}</em>' if i % 2 else html.escape(p) for i, p in enumerate(parts))

def cap_html(lang, idx):
    out = []
    for i, (s, e, pos, en, bn) in enumerate(CAPTIONS, 1):
        text = en if lang == "en" else bn
        out.append(f'        <div id="cap-{lang}-{i:02d}" class="clip cap cap-{pos}" data-start="{s:.2f}" data-duration="{e-s:.2f}" data-track-index="{idx}"><span class="cap-in">{fmt(text)}</span></div>')
    return "\n".join(out)

TEMPLATE = (ROOT / "tools" / "index.template.html").read_text()
page = TEMPLATE.replace("<!--CAPTIONS_EN-->", cap_html("en", 6)).replace("<!--CAPTIONS_BN-->", cap_html("bn", 6))
page = page.replace("__CAPTION_TIMES__", json.dumps([[c[0], c[1]] for c in CAPTIONS]))
(ROOT / "index.html").write_text(page)
print("index.html written,", len(CAPTIONS), "captions per language")
