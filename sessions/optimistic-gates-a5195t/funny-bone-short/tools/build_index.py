# Writes index.html (static HTML). Edit CAPTIONS / timings here or directly in index.html.
import html, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent

CAPTIONS = json.loads((ROOT / "tools" / "captions.json").read_text())  # written by tools/build_voice.py

def fmt(t):
    parts = t.split("*")
    return "".join(f'<em>{html.escape(p)}</em>' if i % 2 else html.escape(p) for i, p in enumerate(parts))

def cap_html(lang, idx):
    out = []
    for i, c in enumerate(CAPTIONS[lang], 1):
        s, e = c["start"], c["end"]
        out.append(f'        <div id="cap-{lang}-{i:02d}" class="clip cap cap-{c["pos"]}" data-start="{s:.2f}" data-duration="{e-s:.2f}" data-track-index="{idx}"><span class="cap-in">{fmt(c["text"])}</span></div>')
    return "\n".join(out)

TEMPLATE = (ROOT / "tools" / "index.template.html").read_text()
page = TEMPLATE.replace("<!--CAPTIONS_EN-->", cap_html("en", 6)).replace("<!--CAPTIONS_BN-->", cap_html("bn", 6))
page = page.replace("__CAPTION_TIMES__", json.dumps({lg: [c["start"] for c in CAPTIONS[lg]] for lg in CAPTIONS}))
(ROOT / "index.html").write_text(page)
print("index.html written:", {k: len(v) for k, v in CAPTIONS.items()}, "captions")
