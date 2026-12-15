"""Builds the HyperFrames files for "বাংলার ছয় ঋতু" from the voice timings.

    python3 tools/build.py          # 3D diorama (default)
    python3 tools/build.py paper    # flat cut-paper version

Reads  assets/audio/voice.lines.json and voice.transcript.json (from bn-voiceover)
Writes compositions/courtyard.html, compositions/captions.html, index.html

Everything random is drawn from a fixed seed, so the output is the same every run.
After this, the generated files are ordinary HyperFrames HTML and can be edited in
Studio; re-running this script overwrites them.
"""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
rng = random.Random(1952)

LINES = json.load(open("assets/audio/voice.lines.json", encoding="utf-8"))
WORDS = json.load(open("assets/audio/voice.transcript.json", encoding="utf-8"))
DURATION = 36.0

FONT_FACES = """
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }
      @font-face { font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-Bold.ttf") format("truetype"); font-weight: 700; }"""

# ---------------------------------------------------------------- palettes
KEYS = ["sky", "hills", "field", "ground", "canopy"]
PAL = {
    "grishma": ["#F4C45A", "#7C9A3A", "#9DB43E", "#D69A58", "#3F7D2C"],
    "barsha":  ["#7D8B92", "#2F5E3A", "#3E7D3C", "#8A5A36", "#2C6A2A"],
    "sharat":  ["#93CDEB", "#5D8F3E", "#7BAF45", "#CB955C", "#3C7A2E"],
    "hemanta": ["#EAD6A2", "#8E8A3A", "#D9A82E", "#CF9A5C", "#4A7A2E"],
    "sheet":   ["#DADFDC", "#8E9C90", "#A9B08A", "#B9926B", "#50704A"],
    "basanta": ["#F6D7BF", "#6FA040", "#8FC04A", "#D29C5E", "#5C9A34"],
}
ORDER = ["grishma", "barsha", "sharat", "hemanta", "sheet", "basanta"]
L = {i: (l["start"], l["end"]) for i, l in enumerate(LINES)}
# a season's change starts 0.45 s before its line, so it lands on the season word
SEASON_AT = {name: L[i + 1][0] for i, name in enumerate(ORDER)}

TITLES = [
    ("t0", 0.3, L[1][0] - 0.25, "বাংলার ছয় ঋতু", None),
    ("tg", L[1][0], L[2][0] - 0.15, "গ্রীষ্ম", "বৈশাখ · জ্যৈষ্ঠ"),
    ("tb", L[2][0], L[3][0] - 0.15, "বর্ষা", "আষাঢ় · শ্রাবণ"),
    ("ts", L[3][0], L[4][0] - 0.15, "শরৎ", "ভাদ্র · আশ্বিন"),
    ("th", L[4][0], L[5][0] - 0.15, "হেমন্ত", "কার্তিক · অগ্রহায়ণ"),
    ("tsh", L[5][0], L[6][0] - 0.15, "শীত", "পৌষ · মাঘ"),
    ("tba", L[6][0], L[7][0] - 0.15, "বসন্ত", "ফাল্গুন · চৈত্র"),
]
END_AT = L[7][0]


def r(a, b):
    return round(rng.uniform(a, b), 1)


# ---------------------------------------------------------------- svg pieces
def rain():
    out = []
    for tile in (0, 1):
        for _ in range(170):
            x, y = r(0, 1940), r(0, 1080) + tile * 1080
            out.append(f'<line x1="{x}" y1="{y}" x2="{round(x - 9, 1)}" y2="{round(y + 46, 1)}"/>')
    return "\n          ".join(out)


def kash(x0, x1, base, n, hmin, hmax, cls):
    out = []
    for _ in range(n):
        x = r(x0, x1)
        h = r(hmin, hmax)
        lean = r(-14, 14)
        tx, ty = round(x + lean, 1), round(base - h, 1)
        out.append(
            f'<g class="{cls}">'
            f'<path d="M{x} {base} Q{x} {round(base - h * 0.6, 1)} {tx} {ty}" stroke="#7E8F4A" stroke-width="4" fill="none"/>'
            f'<ellipse cx="{tx}" cy="{round(ty - 16, 1)}" rx="11" ry="30" fill="#FFFFFF" transform="rotate({lean} {tx} {ty})"/></g>'
        )
    return "\n          ".join(out)


def paddy():
    out = []
    for _ in range(260):
        x, y = r(0, 1920), r(600, 692)
        out.append(f'<line x1="{x}" y1="{y}" x2="{round(x + r(-3, 3), 1)}" y2="{round(y - r(10, 18), 1)}"/>')
    return "\n          ".join(out)


MANGO_AT = [(1000, 560), (1060, 590), (1130, 560), (1200, 600), (1270, 565), (1330, 520),
            (930, 500), (1090, 470), (1240, 470), (1390, 470)]


def mangoes():
    out = []
    for x, y in MANGO_AT:
        out.append(f'<line x1="{x}" y1="{y - 34}" x2="{x}" y2="{y - 18}" stroke="#4A3A1E" stroke-width="3"/>'
                   f'<ellipse class="cy-mango" cx="{x}" cy="{y}" rx="15" ry="20" fill="#9DB43E"/>')
    return "\n          ".join(out)


BLOSSOM_AT = [(900, 380), (960, 270), (1040, 190), (1150, 130), (1260, 190), (1350, 270), (1420, 390),
              (1380, 520), (1250, 590), (1120, 610), (980, 590), (880, 470), (1100, 330), (1210, 380)]


def blossoms():
    out = []
    for x, y in BLOSSOM_AT:
        dots = "".join(
            f'<circle cx="{x + dx}" cy="{y + dy}" r="7"/>'
            for dx, dy in [(0, 0), (-10, 9), (10, 9), (-5, 20), (6, 21), (0, -11)]
        )
        out.append(f'<g class="cy-bl">{dots}</g>')
    return "\n          ".join(out)


# ---------------------------------------------------------------- courtyard scene
def courtyard():
    g = PAL["grishma"]
    titles_html = []
    for tid, s, e, name, months in TITLES:
        sub = f'<span class="cy-months">{months}</span>' if months else ""
        big = " cy-film" if months is None else ""
        titles_html.append(
            f'    <div id="cy-{tid}" class="clip cy-title" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="1">\n'
            f'      <div class="cy-card{big}"><span class="cy-name">{name}</span>{sub}</div>\n'
            f'    </div>'
        )
    end_html = (
        f'    <div id="cy-tend" class="clip cy-title cy-endtitle" data-start="{END_AT + 0.3:.2f}" '
        f'data-duration="{DURATION - END_AT - 0.3:.2f}" data-track-index="1">\n'
        f'      <div class="cy-card cy-film"><span class="cy-name">বাংলার <em>ছয়</em> ঋতু</span></div>\n'
        f'    </div>'
    )

    # ---- timeline
    tw = []
    add = tw.append
    # hook: one mango drops
    add('tl.fromTo("#cy-fallmango", { y: 0, rotation: 0 }, { y: 268, rotation: 24, duration: 0.55, ease: "power2.in", immediateRender: false }, 0.7);')
    add('tl.fromTo("#cy-fallmango", { y: 268 }, { y: 250, duration: 0.12, ease: "power1.out", yoyo: true, repeat: 1, immediateRender: false }, 1.25);')
    # summer: sun swells, mangoes ripen
    t = SEASON_AT["grishma"] - 0.45
    add(f'tl.fromTo("#cy-sun", {{ scale: 0.8 }}, {{ scale: 1.15, duration: 0.9, ease: "back.out(1.4)", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-mango", {{ fill: "#9DB43E" }}, {{ fill: "#F08A1C", duration: 0.9, stagger: 0.06, ease: "power2.inOut", immediateRender: false }}, {t + 0.3:.2f});')

    # palette changes
    for i in range(1, len(ORDER)):
        a, b = PAL[ORDER[i - 1]], PAL[ORDER[i]]
        t = SEASON_AT[ORDER[i]] - 0.45
        for k, ca, cb in zip(KEYS, a, b):
            sel = ".cy-canopy" if k == "canopy" else f"#cy-{k}"
            add(f'tl.fromTo("{sel}", {{ fill: "{ca}" }}, {{ fill: "{cb}", duration: 0.9, ease: "power2.inOut", immediateRender: false }}, {t:.2f});')

    # monsoon
    t = SEASON_AT["barsha"] - 0.45
    add(f'tl.fromTo("#cy-sun", {{ y: 0, opacity: 1 }}, {{ y: -320, opacity: 0, duration: 0.5, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-mango, #cy-fallmango", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.4, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-rainclouds", {{ y: -420 }}, {{ y: 0, duration: 0.7, ease: "back.out(1.2)", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-rain", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3, ease: "none", immediateRender: false }}, {t + 0.4:.2f});')
    rain_end = SEASON_AT["sharat"] - 0.45
    reps = int((rain_end - t) / 0.45)
    add(f'tl.fromTo("#cy-rainfall", {{ y: -1080 }}, {{ y: 0, duration: 0.45, ease: "none", repeat: {reps}, immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-puddle", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 1.4, stagger: 0.25, ease: "power2.out", immediateRender: false }}, {t + 0.8:.2f});')

    # autumn
    t = SEASON_AT["sharat"] - 0.45
    add(f'tl.fromTo("#cy-rain", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.3, ease: "none", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-rainclouds", {{ y: 0 }}, {{ y: -440, duration: 0.5, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-puddle", {{ scaleX: 1 }}, {{ scaleX: 0, duration: 0.6, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-clouds", {{ x: -1600 }}, {{ x: 0, duration: 1.0, ease: "power3.out", immediateRender: false }}, {t + 0.3:.2f});')
    add(f'tl.fromTo(".cy-kash", {{ scaleY: 0 }}, {{ scaleY: 1, duration: 0.6, stagger: 0.015, ease: "back.out(1.4)", immediateRender: false }}, {t + 0.9:.2f});')
    add(f'tl.fromTo("#cy-kashsway", {{ rotation: -1.2 }}, {{ rotation: 1.2, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 3, immediateRender: false }}, {t + 1.2:.2f});')

    # late autumn: harvest
    t = SEASON_AT["hemanta"] - 0.45
    add(f'tl.fromTo("#cy-clouds", {{ x: 180 }}, {{ x: 1750, duration: 0.7, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-kash", {{ scaleY: 1 }}, {{ scaleY: 0, duration: 0.4, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-paddy", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.9, ease: "power2.inOut", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-sun", {{ y: 160, opacity: 0, scale: 0.9 }}, {{ y: 120, opacity: 1, scale: 0.9, duration: 0.8, ease: "power2.out", immediateRender: false }}, {t + 0.2:.2f});')
    add(f'tl.fromTo(".cy-sheaf", {{ scale: 0 }}, {{ scale: 1, duration: 0.6, stagger: 0.18, ease: "back.out(1.6)", immediateRender: false }}, {SEASON_AT["hemanta"] + 2.2:.2f});')

    # winter
    t = SEASON_AT["sheet"] - 0.45
    add(f'tl.fromTo("#cy-paddy", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.6, ease: "power2.inOut", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-sheaf", {{ scale: 1 }}, {{ scale: 0, duration: 0.4, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-sun", {{ opacity: 1 }}, {{ opacity: 0.45, duration: 0.9, ease: "power2.inOut", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-fog", {{ opacity: 0 }}, {{ opacity: 1, duration: 1.4, stagger: 0.3, ease: "power1.inOut", immediateRender: false }}, {t + 0.1:.2f});')
    add(f'tl.fromTo(".cy-fog", {{ x: -160 }}, {{ x: 120, duration: {SEASON_AT["basanta"] - SEASON_AT["sheet"] + 0.4:.2f}, stagger: 0.2, ease: "none", immediateRender: false }}, {t + 0.1:.2f});')
    add(f'tl.fromTo("#cy-pot", {{ scale: 0 }}, {{ scale: 1, duration: 0.6, ease: "back.out(1.8)", immediateRender: false }}, {SEASON_AT["sheet"] + 2.0:.2f});')

    # spring
    t = SEASON_AT["basanta"] - 0.45
    add(f'tl.fromTo(".cy-fog", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.9, stagger: 0.1, ease: "power1.in", immediateRender: false }}, {t + 0.3:.2f});')
    add(f'tl.fromTo("#cy-pot", {{ scale: 1 }}, {{ scale: 0, duration: 0.3, ease: "power2.in", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo("#cy-sun", {{ opacity: 0.45, y: 120 }}, {{ opacity: 1, y: 0, duration: 0.9, ease: "power2.out", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-bl", {{ scale: 0 }}, {{ scale: 1, duration: 0.5, stagger: 0.05, ease: "back.out(2)", immediateRender: false }}, {SEASON_AT["basanta"] + 0.3:.2f});')
    add(f'tl.fromTo("#cy-bird", {{ x: 700, y: -260, rotation: -10 }}, {{ x: 0, y: 0, rotation: 0, duration: 1.1, ease: "power2.out", immediateRender: false }}, {L[6][0] + 1.6:.2f});')

    # end: six skies flick past, mangoes return
    t = END_AT + 0.1
    seq = ORDER[1:] + ["grishma"]  # from spring through every season back to summer
    prev = PAL["basanta"]
    for j, name in enumerate(seq):
        nxt = PAL[name]
        for k, ca, cb in zip(KEYS, prev, nxt):
            sel = ".cy-canopy" if k == "canopy" else f"#cy-{k}"
            add(f'tl.fromTo("{sel}", {{ fill: "{ca}" }}, {{ fill: "{cb}", duration: 0.22, ease: "power1.inOut", immediateRender: false }}, {t + j * 0.3:.2f});')
        prev = nxt
    t_end = t + len(seq) * 0.3
    add(f'tl.fromTo(".cy-bl", {{ scale: 1 }}, {{ scale: 0, duration: 0.3, ease: "power2.in", immediateRender: false }}, {t_end - 0.4:.2f});')
    add(f'tl.fromTo(".cy-mango", {{ opacity: 0, scale: 0.2 }}, {{ opacity: 1, scale: 1, duration: 0.5, stagger: 0.05, ease: "back.out(2)", immediateRender: false }}, {t_end:.2f});')

    # titles: cut in left to right, hold, cut out
    for tid, s, e, *_ in TITLES:
        add(f'tl.fromTo("#cy-{tid} .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.35, ease: "power2.out", immediateRender: false }}, {s + 0.02:.2f});')
        add(f'tl.fromTo("#cy-{tid} .cy-card", {{ clipPath: "inset(0% 0% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 100%)", duration: 0.28, ease: "power2.in", immediateRender: false }}, {e - 0.3:.2f});')
    add(f'tl.fromTo("#cy-tend .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.out", immediateRender: false }}, {END_AT + 0.32:.2f});')

    # camera: one slow push across the film
    add(f'tl.fromTo("#cy-cam", {{ scale: 1 }}, {{ scale: 1.06, duration: {DURATION}, ease: "none", immediateRender: false }}, 0);')
    # summer birds cross the sky
    t = SEASON_AT["grishma"] - 0.2
    add(f'tl.fromTo(".cy-flyer", {{ x: -200, y: 120 }}, {{ x: 2100, y: 40, duration: 4.6, stagger: 0.35, ease: "none", immediateRender: false }}, {t:.2f});')
    add(f'tl.fromTo(".cy-wing", {{ scaleY: 1 }}, {{ scaleY: -0.6, duration: 0.18, yoyo: true, repeat: 25, ease: "sine.inOut", immediateRender: false }}, {t:.2f});')
    # autumn clouds drift
    t = SEASON_AT["sharat"] + 0.85
    add(f'tl.fromTo("#cy-clouds", {{ x: 0 }}, {{ x: 180, duration: {SEASON_AT["hemanta"] - SEASON_AT["sharat"] - 1.3:.2f}, ease: "none", immediateRender: false }}, {t:.2f});')
    # monsoon: lightning, ripples, the girl with the red umbrella
    b0, b1 = SEASON_AT["barsha"] - 0.45, SEASON_AT["sharat"] - 0.45
    add(f'tl.fromTo("#cy-flash", {{ opacity: 0 }}, {{ opacity: 0.75, duration: 0.05, ease: "none", yoyo: true, repeat: 1, immediateRender: false }}, {b0 + 0.75:.2f});')
    add(f'tl.fromTo("#cy-flash", {{ opacity: 0 }}, {{ opacity: 0.45, duration: 0.04, ease: "none", yoyo: true, repeat: 1, immediateRender: false }}, {b0 + 0.98:.2f});')
    reps = int((b1 - b0 - 1.4) / 0.7)
    add(f'tl.fromTo(".cy-ripple", {{ scale: 0.2, opacity: 0.9 }}, {{ scale: 1.3, opacity: 0, duration: 0.7, stagger: 0.14, repeat: {reps}, ease: "power1.out", immediateRender: false }}, {b0 + 1.4:.2f});')
    add(f'tl.fromTo("#cy-girl", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.01, immediateRender: false }}, {b0 + 0.5:.2f});')
    add(f'tl.fromTo("#cy-girl", {{ x: -220 }}, {{ x: 760, duration: {b1 - b0 - 0.6:.2f}, ease: "none", immediateRender: false }}, {b0 + 0.5:.2f});')
    add(f'tl.fromTo("#cy-girlbob", {{ y: 0 }}, {{ y: -7, duration: 0.24, yoyo: true, repeat: {int((b1 - b0) / 0.24) | 1}, ease: "sine.inOut", immediateRender: false }}, {b0 + 0.5:.2f});')
    add(f'tl.fromTo("#cy-girl", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.3, ease: "power1.in", immediateRender: false }}, {b1:.2f});')
    # winter smoke from the hut
    w0 = SEASON_AT["sheet"] + 0.4
    add(f'tl.fromTo(".cy-puff", {{ y: 0, scale: 0.6, opacity: 0.85 }}, {{ y: -190, x: 40, scale: 2.2, opacity: 0, duration: 1.8, stagger: 0.6, repeat: 1, ease: "power1.out", immediateRender: false }}, {w0:.2f});')
    # spring butterflies
    s0 = SEASON_AT["basanta"] + 0.2
    add(f'tl.fromTo(".cy-fly", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2, immediateRender: false }}, {s0:.2f});')
    add(f'tl.fromTo(".cy-fly", {{ x: 2050, y: 520 }}, {{ keyframes: [{{ x: 1600, y: 760 }}, {{ x: 1200, y: 640 }}, {{ x: 900, y: 820 }}], duration: 3.6, stagger: 0.5, ease: "sine.inOut", immediateRender: false }}, {s0:.2f});')
    add(f'tl.fromTo(".cy-wingL, .cy-wingR", {{ scaleX: 1 }}, {{ scaleX: 0.25, duration: 0.12, yoyo: true, repeat: 33, ease: "sine.inOut", immediateRender: false }}, {s0:.2f});')
    add(f'tl.fromTo(".cy-fly", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.3, immediateRender: false }}, {END_AT + 0.1:.2f});')

    timeline = "\n      ".join(tw)

    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    #cy-svg {{ position: absolute; inset: 0; width: 100%; height: 100%; }}
    .cy-title {{ position: absolute; left: 200px; top: 130px; }}
    .cy-card {{
      display: inline-flex; flex-direction: column; gap: 6px;
      padding: 22px 46px 26px 40px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; box-shadow: 0 6px 10px rgba(42, 29, 18, 0.22);
    }}
    .cy-name {{ font-weight: 700; font-size: 150px; line-height: 1.05; }}
    .cy-months {{ font-weight: 600; font-size: 46px; line-height: 1.2; color: #6B4A2E; }}
    .cy-film .cy-name {{ font-size: 104px; }}
    .cy-endtitle {{ top: 150px; }}
    .cy-endtitle .cy-name {{ font-size: 132px; }}
    .cy-name em {{ font-style: normal; color: #D9700E; }}
    .cy-fog {{ mix-blend-mode: normal; }}
  </style>
  <div id="root" data-composition-id="courtyard" data-width="1920" data-height="1080">
    <svg id="cy-svg" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" data-layout-ignore>
      <defs>
        <filter id="cy-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#2A1D12" flood-opacity="0.22"/>
        </filter>
        <filter id="cy-blur" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="26"/>
        </filter>
        <filter id="cy-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9"/>
        </filter>
        <filter id="cy-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
      </defs>
      <g id="cy-cam">
      <rect id="cy-sky" x="0" y="0" width="1920" height="1080" fill="{g[0]}"/>
      <g id="cy-sunwrap"><circle id="cy-sun" cx="930" cy="150" r="95" fill="#F26A2E" filter="url(#cy-shadow)"/></g>
      <g id="cy-clouds" filter="url(#cy-shadow)" fill="#FFFFFF">
        <ellipse cx="380" cy="190" rx="150" ry="52"/><ellipse cx="460" cy="160" rx="95" ry="62"/><ellipse cx="320" cy="170" rx="70" ry="45"/>
        <ellipse cx="1330" cy="140" rx="170" ry="55"/><ellipse cx="1410" cy="108" rx="100" ry="62"/><ellipse cx="1260" cy="120" rx="72" ry="44"/>
        <ellipse cx="900" cy="300" rx="120" ry="40"/><ellipse cx="950" cy="276" rx="70" ry="44"/>
      </g>
      <g id="cy-birds" fill="none" stroke="#2A1D12" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <g class="cy-flyer"><path class="cy-wing" d="M0 0 Q14 -14 28 0 Q42 -14 56 0"/></g>
        <g class="cy-flyer"><path class="cy-wing" d="M70 40 Q82 28 94 40 Q106 28 118 40"/></g>
      </g>
      <path id="cy-hills" d="M0 600 L0 520 Q200 470 420 515 T860 505 T1300 520 T1700 500 T1920 515 L1920 600 Z" fill="{g[1]}" filter="url(#cy-shadow)"/>
      <path id="cy-field" d="M0 700 L0 596 Q480 576 960 592 T1920 590 L1920 700 Z" fill="{g[2]}" filter="url(#cy-shadow)"/>
      <g id="cy-paddy" stroke="#B5861C" stroke-width="3" opacity="0">
          {paddy()}
      </g>
      <g id="cy-kashsway">
          {kash(620, 1020, 640, 26, 70, 120, "cy-kash")}
          {kash(1330, 1560, 640, 18, 70, 120, "cy-kash")}
      </g>
      <path id="cy-ground" d="M-40 1140 L-40 690 Q960 668 1960 690 L1960 1140 Z" fill="{g[3]}" filter="url(#cy-shadow)"/>
      <g id="cy-puddles" fill="#A9BCC4">
        <ellipse class="cy-puddle" cx="820" cy="900" rx="190" ry="26"/>
        <ellipse class="cy-puddle" cx="1420" cy="960" rx="150" ry="22"/>
        <ellipse class="cy-puddle" cx="420" cy="990" rx="120" ry="18"/>
        <g fill="none" stroke="#E4ECEF" stroke-width="3">
          <ellipse class="cy-ripple" cx="760" cy="900" rx="44" ry="8"/>
          <ellipse class="cy-ripple" cx="900" cy="904" rx="40" ry="7"/>
          <ellipse class="cy-ripple" cx="1390" cy="958" rx="40" ry="7"/>
          <ellipse class="cy-ripple" cx="1470" cy="964" rx="34" ry="6"/>
          <ellipse class="cy-ripple" cx="420" cy="990" rx="34" ry="6"/>
        </g>
      </g>
      <g id="cy-hut" filter="url(#cy-shadow)">
        <rect x="200" y="560" width="400" height="230" fill="#B9774A"/>
        <rect x="180" y="780" width="440" height="30" fill="#9C6440"/>
        <rect x="360" y="650" width="80" height="140" fill="#5A3A22"/>
        <rect x="250" y="640" width="60" height="50" fill="#5A3A22"/>
        <rect x="490" y="640" width="60" height="50" fill="#5A3A22"/>
        <path d="M150 596 L400 420 L650 596 Z" fill="#C9A15A"/>
        <path d="M140 604 L660 604 L645 584 L155 584 Z" fill="#A9813E"/>
        <g stroke="#9A7434" stroke-width="3">
          <line x1="400" y1="430" x2="250" y2="584"/><line x1="400" y1="430" x2="320" y2="584"/>
          <line x1="400" y1="430" x2="400" y2="584"/><line x1="400" y1="430" x2="480" y2="584"/>
          <line x1="400" y1="430" x2="550" y2="584"/>
        </g>
      </g>
      <g id="cy-smoke" fill="#F4F1EA" filter="url(#cy-soft)">
        <circle class="cy-puff" cx="560" cy="560" r="26"/>
        <circle class="cy-puff" cx="560" cy="560" r="26"/>
        <circle class="cy-puff" cx="560" cy="560" r="26"/>
      </g>
      <g id="cy-sheaves" filter="url(#cy-shadow)" transform="translate(-375 -400) scale(1.5)">
        <g class="cy-sheaf"><path d="M665 800 L675 690 L705 690 L715 800 Z" fill="#E1B23A"/><rect x="668" y="740" width="44" height="9" fill="#8C6420"/></g>
        <g class="cy-sheaf"><path d="M730 805 L740 700 L770 700 L780 805 Z" fill="#D9A82E"/><rect x="733" y="748" width="44" height="9" fill="#8C6420"/></g>
        <g class="cy-sheaf"><path d="M795 800 L805 695 L835 695 L845 800 Z" fill="#E6BA48"/><rect x="798" y="742" width="44" height="9" fill="#8C6420"/></g>
      </g>
      <g id="cy-palm" filter="url(#cy-shadow)">
        <path d="M1640 830 Q1630 600 1662 340" stroke="#7A5230" stroke-width="34" fill="none" stroke-linecap="round"/>
        <g stroke="#5E3E22" stroke-width="3">
          <line x1="1622" y1="760" x2="1655" y2="760"/><line x1="1624" y1="680" x2="1656" y2="680"/>
          <line x1="1630" y1="600" x2="1662" y2="600"/><line x1="1640" y1="520" x2="1670" y2="520"/>
          <line x1="1648" y1="440" x2="1676" y2="440"/>
        </g>
        <g stroke="#3E6B2E" stroke-width="16" fill="none" stroke-linecap="round">
          <path d="M1662 340 Q1560 250 1450 300"/><path d="M1662 340 Q1600 200 1520 170"/>
          <path d="M1662 340 Q1700 190 1790 170"/><path d="M1662 340 Q1770 260 1870 320"/>
          <path d="M1662 340 Q1560 330 1500 410"/><path d="M1662 340 Q1770 350 1830 430"/>
        </g>
        <g id="cy-pot">
          <line x1="1650" y1="352" x2="1650" y2="372" stroke="#5E3E22" stroke-width="3"/>
          <ellipse cx="1650" cy="402" rx="30" ry="34" fill="#9A4A2A"/>
          <rect x="1636" y="366" width="28" height="10" fill="#7E3A20"/>
        </g>
      </g>
      <g id="cy-tree" filter="url(#cy-shadow)">
        <path d="M1120 812 L1135 600 Q1100 540 1060 500 L1080 488 Q1125 528 1150 568 Q1175 518 1225 478 L1242 494 Q1192 545 1172 610 L1188 812 Z" fill="#6B4426"/>
        <path d="M1400 520 L1505 502 L1507 512 L1402 532 Z" fill="#6B4426"/>
        <g fill="{g[4]}">
          <circle class="cy-canopy" cx="1150" cy="400" r="190"/><circle class="cy-canopy" cx="990" cy="450" r="130"/>
          <circle class="cy-canopy" cx="1310" cy="450" r="135"/><circle class="cy-canopy" cx="1060" cy="300" r="140"/>
          <circle class="cy-canopy" cx="1240" cy="300" r="145"/><circle class="cy-canopy" cx="1150" cy="230" r="120"/>
          <circle class="cy-canopy" cx="1000" cy="540" r="90"/><circle class="cy-canopy" cx="1300" cy="545" r="95"/>
        </g>
        <g id="cy-mangoes">
          {mangoes()}
        </g>
        <g id="cy-blossoms" fill="#F2DE8A">
          {blossoms()}
        </g>
      </g>
      <ellipse id="cy-fallmango" cx="1050" cy="570" rx="15" ry="20" fill="#F08A1C" filter="url(#cy-shadow)"/>
      <g id="cy-bird" filter="url(#cy-shadow)">
        <path d="M1452 496 L1416 512 L1424 500 Z" fill="#1E1A1A"/>
        <ellipse cx="1470" cy="486" rx="26" ry="15" fill="#1E1A1A"/>
        <circle cx="1494" cy="472" r="11" fill="#1E1A1A"/>
        <circle cx="1497" cy="469" r="3.5" fill="#D6362A"/>
        <path d="M1504 470 L1516 474 L1504 477 Z" fill="#C9A15A"/>
      </g>
      <g id="cy-girl" filter="url(#cy-shadow)">
        <g transform="translate(0 -452.5) scale(1.5)"><g id="cy-girlbob">
          <rect x="-12" y="858" width="8" height="48" fill="#5A3A22"/>
          <rect x="4" y="858" width="8" height="48" fill="#5A3A22"/>
          <path d="M-20 792 L20 792 L36 872 L-36 872 Z" fill="#1F8A7A"/>
          <path d="M-20 800 L-8 792 L30 862 L18 868 Z" fill="#E9B23A"/>
          <path d="M14 800 L30 772" stroke="#8D5A3B" stroke-width="8" stroke-linecap="round"/>
          <circle cx="0" cy="770" r="18" fill="#8D5A3B"/>
          <path d="M-18 768 Q0 744 18 768 Q8 756 -18 768 Z" fill="#1E1A1A"/>
          <circle cx="-17" cy="762" r="8" fill="#1E1A1A"/>
          <line x1="30" y1="772" x2="30" y2="688" stroke="#2A1D12" stroke-width="4"/>
          <path d="M-48 692 Q30 600 108 692 Q89 680 69 692 Q50 680 30 692 Q11 680 -9 692 Q-29 680 -48 692 Z" fill="#C8322B"/>
        </g></g>
      </g>
      <g id="cy-flies">
        <g class="cy-fly"><g transform="scale(2.4)"><ellipse class="cy-wingL" cx="-9" cy="0" rx="10" ry="14" fill="#F08A1C"/><ellipse class="cy-wingR" cx="9" cy="0" rx="10" ry="14" fill="#F08A1C"/><rect x="-2" y="-10" width="4" height="20" fill="#2A1D12"/></g></g>
        <g class="cy-fly"><g transform="scale(2.4)"><ellipse class="cy-wingL" cx="-8" cy="0" rx="9" ry="12" fill="#E9D24A"/><ellipse class="cy-wingR" cx="8" cy="0" rx="9" ry="12" fill="#E9D24A"/><rect x="-2" y="-9" width="4" height="18" fill="#2A1D12"/></g></g>
      </g>
      <g id="cy-rainclouds" fill="#4E5A61" filter="url(#cy-shadow)">
        <ellipse cx="300" cy="150" rx="260" ry="90"/><ellipse cx="560" cy="110" rx="200" ry="95"/>
        <ellipse cx="900" cy="140" rx="280" ry="96"/><ellipse cx="1250" cy="105" rx="240" ry="100"/>
        <ellipse cx="1600" cy="150" rx="280" ry="92"/><ellipse cx="1880" cy="110" rx="160" ry="85"/>
        <rect x="0" y="0" width="1920" height="130"/>
      </g>
      <g id="cy-rain" opacity="0">
        <g id="cy-rainfall" stroke="#E4ECEF" stroke-width="3" stroke-linecap="round" opacity="0.75">
          {rain()}
        </g>
      </g>
      <g id="cy-fogs" fill="#FFFFFF" filter="url(#cy-blur)">
        <g class="cy-fog"><ellipse cx="300" cy="590" rx="520" ry="70" opacity="0.75"/><ellipse cx="1300" cy="570" rx="640" ry="80" opacity="0.7"/></g>
        <g class="cy-fog"><ellipse cx="700" cy="760" rx="700" ry="90" opacity="0.6"/><ellipse cx="1700" cy="790" rx="520" ry="80" opacity="0.6"/></g>
        <g class="cy-fog"><ellipse cx="200" cy="960" rx="600" ry="100" opacity="0.5"/><ellipse cx="1250" cy="980" rx="760" ry="110" opacity="0.5"/></g>
      </g>
      </g>
      <rect id="cy-flash" x="0" y="0" width="1920" height="1080" fill="#FFFFFF" opacity="0"/>
      <rect x="0" y="0" width="1920" height="1080" filter="url(#cy-grain)" opacity="0.07" style="mix-blend-mode: multiply"/>
    </svg>
{chr(10).join(titles_html)}
{end_html}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    gsap.set(".cy-kash", {{ scaleY: 0, transformOrigin: "50% 100%" }});
    gsap.set("#cy-kashsway", {{ transformOrigin: "50% 100%" }});
    gsap.set(".cy-sheaf", {{ scale: 0, transformOrigin: "50% 100%" }});
    gsap.set(".cy-bl", {{ scale: 0, transformOrigin: "50% 50%" }});
    gsap.set(".cy-mango", {{ transformOrigin: "50% 0%" }});
    gsap.set("#cy-sun", {{ transformOrigin: "50% 50%" }});
    gsap.set("#cy-fallmango", {{ transformOrigin: "50% 50%" }});
    gsap.set("#cy-bird", {{ x: 700, y: -260 }});
    gsap.set("#cy-clouds", {{ x: -1600 }});
    gsap.set("#cy-rainclouds", {{ y: -420 }});
    gsap.set(".cy-puddle", {{ scaleX: 0, transformOrigin: "50% 50%" }});
    gsap.set("#cy-pot", {{ scale: 0, transformOrigin: "50% 0%" }});
    gsap.set(".cy-fog", {{ opacity: 0, x: -160 }});
    gsap.set("#cy-cam", {{ svgOrigin: "1056 1000" }});
    gsap.set(".cy-ripple", {{ opacity: 0, transformOrigin: "50% 50%" }});
    gsap.set(".cy-puff", {{ opacity: 0, transformOrigin: "50% 50%" }});
    gsap.set("#cy-girl", {{ x: -220, opacity: 0 }});
    gsap.set(".cy-flyer", {{ x: -200, y: 120 }});
    gsap.set(".cy-wing", {{ transformOrigin: "50% 100%" }});
    gsap.set(".cy-fly", {{ x: 2050, y: 520, opacity: 0 }});
    gsap.set(".cy-wingL", {{ transformOrigin: "100% 50%" }});
    gsap.set(".cy-wingR", {{ transformOrigin: "0% 50%" }});
    gsap.set(".cy-title .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }});
      {timeline}
    tl.set({{}}, {{}}, {DURATION});
    window.__timelines["courtyard"] = tl;
  </script>
</template>
"""



# ---------------------------------------------------------------- 3D diorama scene
def village3d():
    titles_html, tw = [], []
    for tid, st, e, name, months in TITLES:
        sub = f'<span class="cy-months">{months}</span>' if months else ""
        big = " cy-film" if months is None else ""
        titles_html.append(
            f'    <div id="v3-{tid}" class="clip cy-title" data-start="{st:.2f}" data-duration="{e - st:.2f}" data-track-index="1">\n'
            f'      <div class="cy-card{big}"><span class="cy-name">{name}</span>{sub}</div>\n'
            f'    </div>')
        tw.append(f'tl.fromTo("#v3-{tid} .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.35, ease: "power2.out", immediateRender: false }}, {st + 0.02:.2f});')
        tw.append(f'tl.fromTo("#v3-{tid} .cy-card", {{ clipPath: "inset(0% 0% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 100%)", duration: 0.28, ease: "power2.in", immediateRender: false }}, {e - 0.3:.2f});')
    titles_html.append(
        f'    <div id="v3-tend" class="clip cy-title cy-endtitle" data-start="{END_AT + 0.3:.2f}" data-duration="{DURATION - END_AT - 0.3:.2f}" data-track-index="1">\n'
        f'      <div class="cy-card cy-film"><span class="cy-name">বাংলার <em>ছয়</em> ঋতু</span></div>\n'
        f'    </div>')
    tw.append(f'tl.fromTo("#v3-tend .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.out", immediateRender: false }}, {END_AT + 0.32:.2f});')
    data = {
        "PAL": [PAL[n] for n in ORDER],
        "SEASON_T": [round(SEASON_AT[n], 3) for n in ORDER],
        "END_AT": round(END_AT, 3),
        "DURATION": DURATION,
    }
    scene_js = open("tools/scene3d.js", encoding="utf-8").read()
    timeline = "\n    ".join(tw)
    titles = "\n".join(titles_html)
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {PAL["grishma"][0]}; }}
    #v3-canvas {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
    .cy-title {{ position: absolute; left: 200px; top: 130px; }}
    .cy-card {{
      display: inline-flex; flex-direction: column; gap: 6px;
      padding: 22px 46px 26px 40px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; box-shadow: 0 10px 24px rgba(42, 29, 18, 0.28);
    }}
    .cy-name {{ font-weight: 700; font-size: 150px; line-height: 1.05; }}
    .cy-months {{ font-weight: 600; font-size: 46px; line-height: 1.2; color: #6B4A2E; }}
    .cy-film .cy-name {{ font-size: 104px; }}
    .cy-endtitle {{ top: 150px; }}
    .cy-endtitle .cy-name {{ font-size: 132px; }}
    .cy-name em {{ font-style: normal; color: #D9700E; }}
  </style>
  <div id="root" data-composition-id="village3d" data-width="1920" data-height="1080">
    <canvas id="v3-canvas" width="1920" height="1080" data-layout-ignore></canvas>
{titles}
  </div>
  <script>
    const DATA = {json.dumps(data)};
{scene_js}
    const tl = gsap.timeline({{ paused: true, onUpdate: () => window.__v3render(tl.time()) }});
    gsap.set(".cy-title .cy-card", {{ clipPath: "inset(0% 100% 0% 0%)" }});
    {timeline}
    tl.set({{}}, {{}}, {DURATION});
    window.__timelines["village3d"] = tl;
  </script>
</template>
"""

# ---------------------------------------------------------------- captions
def caption_groups():
    groups = []
    for li, line in enumerate(LINES):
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
        end = min(e + 0.25, nxt)
        out.append((f"cap-{i}", round(start, 2), round(end - start, 2), text))
    return out


def captions():
    groups = caption_groups()
    html = "\n".join(
        f'    <div id="{gid}" class="clip cap-group" data-start="{s}" data-duration="{d}" data-track-index="0">'
        f'<span class="cap-text">{text}</span></div>'
        for gid, s, d, text in groups
    )
    tw = "\n    ".join(
        f'tl.fromTo("#{gid} .cap-text", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12, ease: "power1.out", immediateRender: false }}, {s});\n'
        f'    tl.fromTo("#{gid} .cap-text", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.1, ease: "power1.in", immediateRender: false }}, {round(s + d - 0.1, 2)});'
        for gid, s, d, _ in groups
    )
    return f"""<template>
  <style>{FONT_FACES}
    #root {{ position: absolute; inset: 0; }}
    .cap-group {{ position: absolute; left: 0; right: 0; bottom: 112px; text-align: center; overflow: visible; }}
    .cap-text {{
      display: inline-block; padding: 8px 26px 12px; background: #FBF6EA; color: #2A1D12;
      font-family: "Hind Siliguri", sans-serif; font-weight: 600; font-size: 46px; line-height: 1.3;
      box-shadow: 0 5px 8px rgba(42, 29, 18, 0.2);
    }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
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


# ---------------------------------------------------------------- root
def index(has_music, style):
    music = (
        f'\n      <audio id="music" class="clip" src="assets/audio/music.wav" data-start="0" data-duration="{DURATION}" '
        f'data-track-index="3" data-volume="0.14" data-fade-in="1" data-fade-out="2.5"></audio>'
        if has_music else ""
    )
    scene_id = "village3d" if style == "3d" else "courtyard"
    three_tag = '\n    <script src="lib/three.min.js"></script>' if style == "3d" else ""
    return f"""<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>বাংলার ছয় ঋতু</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>{three_tag}
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #F4C45A; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DURATION}" data-width="1920" data-height="1080">
      <div id="{scene_id}" data-composition-id="{scene_id}" data-composition-src="compositions/{scene_id}.html"
        data-start="0" data-duration="{DURATION}" data-track-index="0" data-track-kind="graphics"
        data-width="1920" data-height="1080"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html"
        data-start="0" data-duration="{DURATION}" data-track-index="1" data-track-kind="captions"
        data-width="1920" data-height="1080" style="z-index: 2"></div>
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
open("compositions/courtyard.html", "w", encoding="utf-8").write(courtyard())
open("compositions/captions.html", "w", encoding="utf-8").write(captions())
open("compositions/village3d.html", "w", encoding="utf-8").write(village3d())
STYLE = sys.argv[1] if len(sys.argv) > 1 else "3d"   # "3d" or "paper"
open("index.html", "w", encoding="utf-8").write(index(os.path.exists("assets/audio/music.wav"), STYLE))
print(f"built ({STYLE}): index.html, compositions/village3d.html, compositions/courtyard.html, compositions/captions.html")
