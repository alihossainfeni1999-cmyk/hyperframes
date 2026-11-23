"""Builds "রিকশার গল্প" (1080x1920, about 58 s).

    python3 tools/align.py   # once per new voice take
    python3 tools/build.py   # writes index.html, compositions/street.html, compositions/captions.html
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
W, H = 1080, 1920
TL = json.load(open("assets/audio/timeline.json", encoding="utf-8"))
DURATION, LINES, WORDS = TL["duration"], TL["lines"], TL["words"]
L = [(l["start"], l["end"]) for l in LINES]
FONT_FACES = """
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-Bold.ttf") format("truetype"); font-weight: 700; }"""

def wipe(sel, at, out=False, d=0.35):
    a, b = ("inset(0% 0% 0% 0%)", "inset(0% 0% 0% 100%)") if out else ("inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)")
    return f'tl.fromTo("{sel}", {{ clipPath: "{a}" }}, {{ clipPath: "{b}", duration: {d}, ease: "power2.{"in" if out else "out"}", immediateRender: false }}, {at:.2f});'

def street():
    items, tw = [], []
    def card(cid, s, e, inner, cls="", out=True):
        items.append(f'    <div id="{cid}" class="clip v-title {cls}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="1"><div class="v-card">{inner}</div></div>')
        tw.append(wipe(f"#{cid} .v-card", s + 0.02))
        if out: tw.append(wipe(f"#{cid} .v-card", e - 0.3, True, 0.28))
    card("t-open", 0.3, L[1][0] - 0.5, '<span class="v-name">রিকশার গল্প</span><span class="v-sub">ঢাকা</span>')
    card("t-unesco", L[6][0] + 0.3, L[7][0] - 0.6, '<span class="v-chip">ইউনেস্কো · ২০২৩</span><span class="v-sub2">অধরা সাংস্কৃতিক ঐতিহ্য</span>', "v-mid")
    card("t-end", L[9][0] + 0.4, DURATION, '<span class="v-name">রিকশার <em>গল্প</em></span>', "", out=False)
    data = {"LINES": LINES, "DURATION": DURATION, "W": W, "H": H}
    js = open("tools/scene3d.js", encoding="utf-8").read()
    tws = "\n    ".join(tw)
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #1E2A4A; }}
    #v3-canvas {{ position: absolute; inset: 0; width: {W}px; height: {H}px; }}
    .v-title {{ position: absolute; left: 0; right: 0; top: 230px; text-align: center; }}
    .v-mid {{ top: 300px; }}
    .v-card {{ display: inline-flex; flex-direction: column; align-items: center; gap: 2px; padding: 18px 44px 24px;
      background: #FBF6EA; color: #2A1D12; font-family: "Hind Siliguri", sans-serif; box-shadow: 0 10px 24px rgba(20, 20, 40, 0.35); }}
    .v-name {{ font-weight: 700; font-size: 132px; line-height: 1.05; }}
    .v-name em {{ font-style: normal; color: #C8222E; }}
    .v-sub {{ font-weight: 600; font-size: 46px; color: #6B4A2E; }}
    .v-chip {{ font-weight: 700; font-size: 60px; line-height: 1.15; color: #1F5FA8; }}
    .v-sub2 {{ font-weight: 600; font-size: 50px; color: #2A1D12; }}
  </style>
  <div id="root" data-composition-id="street" data-width="{W}" data-height="{H}">
    <canvas id="v3-canvas" width="{W}" height="{H}" data-layout-ignore></canvas>
{chr(10).join(items)}
  </div>
  <script>
    const DATA = {json.dumps(data, ensure_ascii=False)};
{js}
    const tl = gsap.timeline({{ paused: true, onUpdate: () => window.__v3render(tl.time()) }});
    gsap.set(".v-title .v-card", {{ clipPath: "inset(0% 100% 0% 0%)" }});
    {tws}
    tl.set({{}}, {{}}, {DURATION});
    window.__timelines["street"] = tl;
  </script>
</template>
"""

def captions():
    groups = []
    for line in LINES:
        ws = [w for w in WORDS if line["start"] - 0.01 <= w["start"] < line["end"] + 0.01]
        chunk = []
        for w in ws:
            chunk.append(w)
            if (w["text"].endswith(",") and len(chunk) >= 2) or len(chunk) == 4 or w is ws[-1]:
                groups.append((chunk[0]["start"], chunk[-1]["end"], " ".join(x["text"] for x in chunk))); chunk = []
    out = []
    for i, (s, e, text) in enumerate(groups):
        start = max(s - 0.06, 0.15); nxt = groups[i + 1][0] - 0.06 if i + 1 < len(groups) else DURATION
        end = min(e + 0.3, nxt); out.append((f"cap-{i}", round(start, 2), round(end - start, 2), text))
    html = "\n".join(f'    <div id="{g}" class="clip cap-group" data-start="{s}" data-duration="{d}" data-track-index="0"><span class="cap-text">{x}</span></div>' for g, s, d, x in out)
    tw = "\n    ".join(f'tl.fromTo("#{g} .cap-text", {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false }}, {s});\n    tl.fromTo("#{g} .cap-text", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.1, ease: "power1.in", immediateRender: false }}, {round(s + d - 0.1, 2)});' for g, s, d, _ in out)
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; }}
    .cap-group {{ position: absolute; left: 0; right: 0; bottom: 640px; text-align: center; overflow: visible; }}
    .cap-text {{ display: inline-block; max-width: 920px; padding: 10px 30px 16px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; font-weight: 700; font-size: 60px; line-height: 1.25; box-shadow: 0 6px 10px rgba(20, 20, 40, 0.3); }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
{html}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    gsap.set(".cap-text", {{ opacity: 0 }});
    {tw}
    tl.set({{}}, {{}}, {DURATION});
    window.__timelines["captions"] = tl;
  </script>
</template>
"""

def index(has_music):
    music = (f'\n      <audio id="music" class="clip" src="assets/audio/music.wav" data-start="0" data-duration="{DURATION}" data-track-index="3" data-volume="0.18" data-fade-in="0.5" data-fade-out="3"></audio>' if has_music else "")
    return f"""<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <title>রিকশার গল্প</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="lib/three.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #1E2A4A; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DURATION}" data-width="{W}" data-height="{H}">
      <div id="street" data-composition-id="street" data-composition-src="compositions/street.html" data-start="0" data-duration="{DURATION}"
        data-track-index="0" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DURATION}"
        data-track-index="1" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index: 2"></div>
      <audio id="voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-track-index="2" data-volume="1"></audio>{music}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

os.makedirs("compositions", exist_ok=True)
open("compositions/street.html", "w", encoding="utf-8").write(street())
open("compositions/captions.html", "w", encoding="utf-8").write(captions())
open("index.html", "w", encoding="utf-8").write(index(os.path.exists("assets/audio/music.wav")))
print(f"built: {DURATION}s")
