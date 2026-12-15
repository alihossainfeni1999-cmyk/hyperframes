"""Builds the long "বাংলার ছয় ঋতু" film (1440x1080) from the voice timings.

    python3 tools/long_align.py   # once per new voice: joins the takes, writes the timings
    python3 tools/build.py        # writes index.html, compositions/village.html, compositions/captions.html

The 3D scene lives in tools/scene3d.js and is inlined into compositions/village.html.
Re-running this script overwrites the generated HTML.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
W, H = 1440, 1080
TL = json.load(open("assets/audio/timeline.json", encoding="utf-8"))
DURATION = TL["duration"]
LINES, WORDS = TL["lines"], TL["words"]
SEC = {s["name"]: s for s in TL["sections"]}
L = [(l["start"], l["end"]) for l in LINES]

ORDER = ["grishma", "barsha", "sharat", "hemanta", "sheet", "basanta"]
PAL = {
    "grishma": ["#F4C45A", "#7C9A3A", "#9DB43E", "#D69A58", "#3F7D2C"],
    "barsha":  ["#7D8B92", "#2F5E3A", "#3E7D3C", "#8A5A36", "#2C6A2A"],
    "sharat":  ["#93CDEB", "#5D8F3E", "#7BAF45", "#CB955C", "#3C7A2E"],
    "hemanta": ["#EAD6A2", "#8E8A3A", "#D9A82E", "#CF9A5C", "#4A7A2E"],
    "sheet":   ["#DADFDC", "#8E9C90", "#A9B08A", "#B9926B", "#50704A"],
    "basanta": ["#F6D7BF", "#6FA040", "#8FC04A", "#D29C5E", "#5C9A34"],
}
NAMES = {"grishma": "গ্রীষ্ম", "barsha": "বর্ষা", "sharat": "শরৎ", "hemanta": "হেমন্ত", "sheet": "শীত", "basanta": "বসন্ত"}
MONTHS = {"grishma": ("বৈশাখ", "জ্যৈষ্ঠ", 11), "barsha": ("আষাঢ়", "শ্রাবণ", 18), "sharat": ("ভাদ্র", "আশ্বিন", 25),
          "hemanta": ("কার্তিক", "অগ্রহায়ণ", 29), "sheet": ("পৌষ", "মাঘ", 41), "basanta": ("ফাল্গুন", "চৈত্র", 48)}

FONT_FACES = """
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-Bold.ttf") format("truetype"); font-weight: 700; }"""


def wipe_in(sel, at, d=0.35):
    return f'tl.fromTo("{sel}", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: {d}, ease: "power2.out", immediateRender: false }}, {at:.2f});'


def wipe_out(sel, at, d=0.28):
    return f'tl.fromTo("{sel}", {{ clipPath: "inset(0% 0% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 100%)", duration: {d}, ease: "power2.in", immediateRender: false }}, {at:.2f});'


def village():
    items, tw = [], []

    def card(cid, start, end, inner, cls="", out=True):
        items.append(f'    <div id="{cid}" class="clip v-title {cls}" data-start="{start:.2f}" data-duration="{end - start:.2f}" data-track-index="1">'
                     f'<div class="v-card">{inner}</div></div>')
        tw.append(wipe_in(f"#{cid} .v-card", start + 0.02))
        if out:
            tw.append(wipe_out(f"#{cid} .v-card", end - 0.3))

    card("t-film", 0.8, L[1][0] - 0.3, '<span class="v-name v-film">বাংলার ছয় ঋতু</span>')
    for n in ORDER:
        s = SEC[n]
        m1, m2, li = MONTHS[n]
        c0 = s["start"] - 0.2
        c1 = c0 + 5.5
        card(f"t-{n}", c0, c1, f'<span class="v-name">{NAMES[n]}</span><span class="v-months">{m1} · {m2}</span>')
        sw = L[li][0] - 0.1
        card(f"c-{n}-1", c1 + 0.1, sw, f'<span class="v-chip">{NAMES[n]} · <b>{m1}</b></span>', "v-small")
        end = SEC["outro"]["start"] - 1.0 if n == "basanta" else s["end"] + 1.2
        card(f"c-{n}-2", sw, end, f'<span class="v-chip">{NAMES[n]} · <b>{m2}</b></span>', "v-small")
    card("t-end", L[52][0] + 0.4, DURATION, '<span class="v-name v-film">বাংলার <em>ছয়</em> ঋতু</span>', "v-end", out=False)

    data = {"PAL": [PAL[n] for n in ORDER], "LINES": LINES, "SECTIONS": SEC, "DURATION": DURATION, "W": W, "H": H}
    scene_js = open("tools/scene3d.js", encoding="utf-8").read()
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {PAL["grishma"][0]}; }}
    #v3-canvas {{ position: absolute; inset: 0; width: {W}px; height: {H}px; }}
    .v-title {{ position: absolute; left: 150px; top: 112px; }}
    .v-card {{
      display: inline-flex; flex-direction: column; gap: 4px;
      padding: 18px 40px 22px 34px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; box-shadow: 0 10px 24px rgba(42, 29, 18, 0.28);
    }}
    .v-name {{ font-weight: 700; font-size: 128px; line-height: 1.05; }}
    .v-film {{ font-size: 92px; }}
    .v-months {{ font-weight: 600; font-size: 42px; line-height: 1.2; color: #6B4A2E; }}
    .v-small .v-card {{ padding: 8px 22px 10px 20px; }}
    .v-chip {{ font-weight: 600; font-size: 38px; line-height: 1.25; color: #6B4A2E; }}
    .v-chip b {{ font-weight: 700; color: #2A1D12; }}
    .v-end {{ top: 140px; }}
    .v-end .v-name {{ font-size: 112px; }}
    .v-name em {{ font-style: normal; color: #D9700E; }}
  </style>
  <div id="root" data-composition-id="village" data-width="{W}" data-height="{H}">
    <canvas id="v3-canvas" width="{W}" height="{H}" data-layout-ignore></canvas>
{chr(10).join(items)}
  </div>
  <script>
    const DATA = {json.dumps(data, ensure_ascii=False)};
{scene_js}
    const tl = gsap.timeline({{ paused: true, onUpdate: () => window.__v3render(tl.time()) }});
    gsap.set(".v-title .v-card", {{ clipPath: "inset(0% 100% 0% 0%)" }});
    {chr(10).join("    " + x for x in tw).strip()}
    tl.set({{}}, {{}}, {DURATION});
    window.__timelines["village"] = tl;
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
            if (w["text"].endswith(",") and len(chunk) >= 3) or len(chunk) == 6 or w is ws[-1]:
                groups.append((chunk[0]["start"], chunk[-1]["end"], " ".join(x["text"] for x in chunk)))
                chunk = []
    out = []
    for i, (s, e, text) in enumerate(groups):
        start = max(s - 0.06, 0.15)
        nxt = groups[i + 1][0] - 0.06 if i + 1 < len(groups) else DURATION
        end = min(e + 0.3, nxt)
        out.append((f"cap-{i}", round(start, 2), round(end - start, 2), text))
    html = "\n".join(f'    <div id="{g}" class="clip cap-group" data-start="{s}" data-duration="{d}" data-track-index="0"><span class="cap-text">{x}</span></div>' for g, s, d, x in out)
    tw = "\n    ".join(
        f'tl.fromTo("#{g} .cap-text", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12, ease: "power1.out", immediateRender: false }}, {s});\n'
        f'    tl.fromTo("#{g} .cap-text", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.1, ease: "power1.in", immediateRender: false }}, {round(s + d - 0.1, 2)});'
        for g, s, d, _ in out)
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; }}
    .cap-group {{ position: absolute; left: 0; right: 0; bottom: 112px; text-align: center; overflow: visible; }}
    .cap-text {{
      display: inline-block; max-width: 1180px; padding: 8px 26px 12px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; font-weight: 600; font-size: 44px; line-height: 1.3;
      box-shadow: 0 5px 8px rgba(42, 29, 18, 0.2);
    }}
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


def index():
    return f"""<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <title>বাংলার ছয় ঋতু</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="lib/three.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #F4C45A; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DURATION}" data-width="{W}" data-height="{H}">
      <div id="village" data-composition-id="village" data-composition-src="compositions/village.html"
        data-start="0" data-duration="{DURATION}" data-track-index="0" data-track-kind="graphics"
        data-width="{W}" data-height="{H}"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html"
        data-start="0" data-duration="{DURATION}" data-track-index="1" data-track-kind="captions"
        data-width="{W}" data-height="{H}" style="z-index: 2"></div>
      <audio id="voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-track-index="2" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/audio/music.wav" data-start="0" data-duration="{DURATION}"
        data-track-index="3" data-volume="0.16" data-fade-in="1" data-fade-out="4"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


os.makedirs("compositions", exist_ok=True)
open("compositions/village.html", "w", encoding="utf-8").write(village())
open("compositions/captions.html", "w", encoding="utf-8").write(captions())
open("index.html", "w", encoding="utf-8").write(index())
print(f"built: {DURATION}s, {len(LINES)} lines")
