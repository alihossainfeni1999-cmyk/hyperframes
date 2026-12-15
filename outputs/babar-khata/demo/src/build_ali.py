import sys, json, subprocess
sys.path.insert(0, '..'); sys.path.insert(0, '.')
import draw_v3 as D
from segs import SEGS
OL = D.OL

def dur(i):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo_ali/{i:02d}.mp3"],capture_output=True,text=True).stdout)

def fig(id_, inner, x, y, sc, flip=False):
    return f'<g transform="translate({x} {y}) scale({-sc if flip else sc} {sc})"><g class="fig" id="{id_}">{inner}</g></g>'

def bubble(id_, x, y, text, w):
    return f'<g id="{id_}" class="bub" style="opacity:0"><g transform="translate({x} {y})"><g class="bubi">{D.bubble(0, 0, text, w)}</g></g></g>'

# ---- extra backgrounds
def bg_pillow():
    s = ['<rect width="1280" height="720" fill="#2B2F3D"/>']
    for x in range(0, 1280, 64): s.append(D.LN(f"M {x} 0 L {x} 500", "#262A37", 3))
    s.append(D.R(860, 90, 200, 150, "#1F2431", 0, 3) + "".join(D.LN(f"M {x} 90 L {x} 240", "#151925", 3) for x in (900, 940, 980, 1020)))
    s.append('<rect x="0" y="500" width="1280" height="220" fill="#3D3530"/>')
    # wall clock with pendulum
    s.append(D.R(318, 80, 124, 260, "#6E4D31", 14, 3) + D.E(380, 150, 46, 46, "#F1E9D6", 3) +
             "".join(f'<circle cx="{380+38*__import__("math").sin(a*0.5236):.1f}" cy="{150-38*__import__("math").cos(a*0.5236):.1f}" r="2.5" fill="{OL}"/>' for a in range(12)) +
             D.LN("M 380 150 L 380 122 M 380 150 L 398 160", OL, 3.5) + D.R(340, 205, 80, 120, "#4A3322", 6, 2.5))
    s.append('<g id="pend"><path d="M 380 205 L 380 290" stroke="#C9A15A" stroke-width="3"/><circle cx="380" cy="298" r="13" fill="#D8B24E" stroke="#3A2E26" stroke-width="2.5"/></g>')
    # bed + pillow + notebook
    s.append(D.R(560, 430, 620, 40, "#8A5E37", 6, 3) + D.R(570, 470, 18, 110, "#6E4D31", 0, 2.5) + D.R(1152, 470, 18, 110, "#6E4D31", 0, 2.5))
    s.append(D.R(560, 360, 620, 76, "#E9E2D2", 12, 3) + "".join(D.LN(f"M {x} 365 L {x+30} 432", "#D4CBB7", 2) for x in range(600, 1160, 60)))
    s.append('<g id="book"><g transform="translate(640 336) rotate(-6)"><rect width="110" height="70" fill="#8A5E37" stroke="#3A2E26" stroke-width="3"/><rect x="8" y="6" width="94" height="58" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.5"/>' +
             "".join(f'<path d="M 16 {18+i*11} h 78" stroke="#9A8C74" stroke-width="1.5"/>' for i in range(4)) + '</g></g>')
    s.append(D.P("M 610 350 Q 600 300 660 296 L 860 296 Q 910 300 900 350 Q 760 366 610 350 Z", "#F7F2E7", 3))
    s.append('<radialGradient id="moon" cx="960" cy="165" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A9B8D8" stop-opacity="0.35"/><stop offset="1" stop-color="#A9B8D8" stop-opacity="0"/></radialGradient><rect width="1280" height="720" fill="url(#moon)"/>')
    return "".join(s)

def bg_field():
    s = ['<rect width="1280" height="720" fill="#F2D49B"/>', '<circle cx="1050" cy="140" r="70" fill="#F7B23B" stroke="#3A2E26" stroke-width="3"/>']
    s.append('<g id="sunrays">' + "".join(D.LN(f"M {1050+95*__import__('math').cos(a*0.5236):.0f} {140+95*__import__('math').sin(a*0.5236):.0f} L {1050+125*__import__('math').cos(a*0.5236):.0f} {140+125*__import__('math').sin(a*0.5236):.0f}", "#E0952A", 5) for a in range(12)) + '</g>')
    s.append(D.P("M -10 380 Q 300 330 640 370 Q 980 410 1290 350 L 1290 730 L -10 730 Z", "#8DB35B", 3))
    s.append(D.P("M -10 460 Q 400 420 800 470 Q 1050 500 1290 460 L 1290 730 L -10 730 Z", "#6E9A45", 3))
    for i in range(40):
        x = (i * 37) % 1300; y = 470 + (i * 53) % 230
        s.append(D.LN(f"M {x} {y} l -6 -22 M {x} {y} l 0 -26 M {x} {y} l 7 -21", "#4D7A33", 3))
    for x in (120, 230):
        s.append(D.R(x-8, 250, 16, 140, "#6E4D31", 0, 2.5) + D.E(x, 230, 60, 55, "#4F8A44", 3))
    return "".join(s)

def bg_title():
    return '<rect width="1280" height="720" fill="#1E1A17"/>'

def scene_bg(fn):
    bg, _, _ = fn(); return "".join(bg)

# ---- scene definitions: each -> svg body (camera group content)
H = D
SC = {}
ACTORS = {}   # key -> dict(scene, head=(x,y))
def actor(scene, key, make, opts, x, y, sc, flip=False, talk="open", extra=None):
    """Variants: base / talk (mouth open) / blink (eyes closed) [+ extra named variants]."""
    vs = {"v0": opts, "vt": dict(opts, mouth=talk), "vb": dict(opts, eyes="closed")}
    for k, o in (extra or {}).items(): vs[k] = dict(opts, **o)
    out = ""
    for k, o in vs.items():
        inner = make(o); hy = D.LAST_HY
        out += f'<g id="{key}_{k}" class="var"{"" if k == "v0" else " style=\"opacity:0\""}>{fig(key + "_" + k + "f", inner, x, y, sc, flip)}</g>'
    ACTORS[key] = dict(scene=scene, head=(x, round(y + hy*sc, 1)), vars=list(vs))
    return f'<g id="{key}" class="actor">{out}</g>'

def dust(n, x0, x1, y0, y1, col="#F3EAD3", rmax=2.6, cls="dust"):
    import random; rnd = random.Random(n*7 + int(x0))
    return "".join(f'<circle class="{cls}" data-x="{rnd.uniform(x0,x1):.0f}" data-y="{rnd.uniform(y0,y1):.0f}" data-p="{rnd.uniform(0,6.28):.2f}" data-s="{rnd.uniform(0.4,1.2):.2f}" r="{rnd.uniform(1.0,rmax):.1f}" fill="{col}" opacity="0"/>' for _ in range(n))

SC["pillow"] = (bg_pillow() + '<polygon points="900,90 1060,90 1180,520 640,520" fill="#B9C6E3" opacity="0.10"/>' + dust(28, 640, 1180, 100, 520))
SC["field"] = (bg_field() + actor("field", "f_y", lambda o: D.hashem_young(o), {}, 640, 640, 1.55) +
               '<g id="sweat"><path d="M 0 0 q 5 9 0 13 q -5 -4 0 -13 Z" fill="#9CCBE8" stroke="#5A8DB3" stroke-width="1.2"/></g>' +
               "".join(f'<path class="bird" data-i="{i}" d="M -12 0 Q -6 -7 0 0 Q 6 -7 12 0" fill="none" stroke="#3A2E26" stroke-width="2.5" stroke-linecap="round"/>' for i in range(4)))
SC["tea"] = (scene_bg(D.scene_tea) + "".join(f'<path class="steam" data-i="{i}" d="M 0 0 q -8 -14 0 -28 q 8 -14 0 -28" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0"/>' for i in range(3)) +
             actor("tea", "t_h", D.hashem, dict(brows="sad", mouth="frown", eyes="sad"), 300, 680, 1.55) +
             actor("tea", "t_j", D.jalil, dict(eyes="lazy", mouth="smile"), 690, 610, 1.45, talk="grin") +
             actor("tea", "t_r", D.roni, dict(eyes="lazy", mouth="smirk"), 1010, 610, 1.3, talk="grin") +
             bubble("b_tea", 470, 70, "জলিল, পড়ায় মন দে বাপ।", 380))
night_bg = scene_bg(D.scene_night)
stars = "".join(f'<circle class="star" data-p="{i*1.3:.1f}" cx="{x}" cy="{y}" r="2.2" fill="#EDE6C8"/>' for i, (x, y) in enumerate(((60,40),(260,120),(520,90),(620,30),(780,140),(980,40),(1220,150),(350,30))))
flick = '<rect class="flick" width="1280" height="720" fill="#F6C86A" opacity="0"/>'
SC["night"] = (night_bg + stars + flick + actor("night", "n_k", D.kamal, dict(eyes="lid", mouth="flat", brows="flat"), 430, 610, 1.5) +
               actor("night", "n_h", D.hashem, dict(eyes="sad", brows="sad", mouth="flat", look=-3), 830, 610, 1.5, flip=True) +
               dust(14, 0, 1280, 560, 700, "#F2E36B", 3.2, "fly"))
SC["dinner"] = (scene_bg(D.scene_dinner) +
                actor("dinner", "d_k", D.kamal, dict(brows="flat", mouth="flat"), 470, 670, 1.5,
                      extra={"vs": dict(brows="angry", mouth="shout"), "vs2": dict(brows="angry", mouth="open"), "vr": dict(brows="sad", eyes="sad", mouth="frown", look=-3)}) +
                actor("dinner", "d_h", D.hashem, dict(brows="sad", mouth="flat", eyes="sad", look=-3), 880, 670, 1.5, flip=True,
                      extra={"vh": dict(brows="sad", mouth="frown", eyes="closed", look=-3)}) +
                bubble("b_din", 470, 40, "আব্বা, একটু চুপ থাকেন না!", 420))
SC["night2"] = (night_bg + stars + flick + actor("night2", "w_h", D.hashem, dict(eyes="lid", brows="sad", mouth="frown", look=3, tears=1), 535, 600, 1.5) +
                '<g transform="translate(610 400) rotate(-8) scale(1.2)"><rect x="0" y="0" width="54" height="40" fill="#8A5E37" stroke="#3A2E26" stroke-width="2.2"/><rect x="5" y="4" width="44" height="32" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.2"/></g>' +
                '<g id="tear"><path d="M 0 0 q 4 7 0 10 q -4 -3 0 -10 Z" fill="#9CCBE8" stroke="#5A8DB3" stroke-width="1"/></g>' +
                '<g id="pencil"><path d="M 0 0 L 26 -26 L 31 -21 L 5 5 Z" fill="#E8B04A" stroke="#3A2E26" stroke-width="2"/><path d="M 0 0 L 5 5 L -3 3 Z" fill="#3A2E26"/></g>' +
                dust(10, 0, 1280, 560, 700, "#F2E36B", 3.2, "fly"))
SC["title"] = bg_title() + dust(40, 0, 1280, 0, 720, "#D8B24E", 2.4, "ember")

def prefix(key, s):
    return s.replace('id="', f'id="{key}_').replace("url(#", f"url(#{key}_").replace('href="#', f'href="#{key}_')

# ---- timeline
scene_of = [s for s, _ in SEGS]; scene_of[6] = "night2"
W = json.load(open("words_v4.json"))
GAP = [0.9, 0.8, 0.8, 0.8, 0.9, 1.1, 1.4]  # pause after each line (longer before emotional beats)
t = 1.2; segs = []
for i, (_, text) in enumerate(SEGS):
    d = dur(i); segs.append(dict(i=i, scene=scene_of[i], start=round(t, 3), end=round(t + d, 3), text=text)); t += d + (GAP[i] if i < len(GAP) else 0)
TOTAL = round(segs[-1]["end"] + 2.6, 2)
# scene blocks (merge consecutive same scene)
blocks = []
for s in segs:
    if blocks and blocks[-1]["scene"] == s["scene"]: blocks[-1]["end"] = s["end"]
    else: blocks.append(dict(scene=s["scene"], start=s["start"], end=s["end"]))
for k in range(len(blocks)):
    blocks[k]["from"] = 0 if k == 0 else (blocks[k-1]["end"] + blocks[k]["start"]) / 2
    blocks[k]["to"] = TOTAL if k == len(blocks) - 1 else (blocks[k]["end"] + blocks[k+1]["start"]) / 2
# subtitles: split by sentence punctuation, timed by char share
subs = []
import re
def chunks(text):
    out = []
    for sent in [p.strip() for p in re.split(r"(?<=[।!?])\s+", text) if p.strip()]:
        if len(sent) > 38 and "," in sent[:-1]:
            ws = sent.split(); acc = 0; best = None
            for j, w in enumerate(ws[:-1]):
                acc += len(w) + 1
                if w.endswith(",") and (best is None or abs(acc - len(sent)/2) < abs(best[1] - len(sent)/2)): best = (j, acc)
            if best: out += [" ".join(ws[:best[0]+1]), " ".join(ws[best[0]+1:])]; continue
        out.append(sent)
    return out
for s in segs:
    if s["scene"] == "title": continue
    w = W[s["i"]]; k = 0; parts = chunks(s["text"])
    for n, p in enumerate(parts):
        nw = len(p.split()); a = s["start"] + w[k][0] - 0.05; b = s["start"] + w[k+nw-1][1] + 0.25
        if n + 1 < len(parts): b = min(b, s["start"] + w[k+nw][0] - 0.05)
        subs.append(dict(a=round(a, 2), b=round(b, 2), t=p)); k += nw
def wt(i, j): return round(segs[i]["start"] + W[i][j][0], 2)
cues = dict(tea=wt(3, 13), dinner=wt(5, 14), note=wt(6, 0) + 0.3, book=wt(1, 7))
import numpy as np
env = []
for sg in segs:
    x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"vo_ali/{sg['i']:02d}.mp3","-ac","1","-ar","24000","-f","f32le","-"],capture_output=True).stdout, np.float32)
    fr = 1000; n = len(x)//fr; r = np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1)); r = r/(np.percentile(r,95)+1e-9)
    env.append([round(float(v),2) for v in np.clip(r,0,1.5)])
S = lambda i: segs[i]
speak = [dict(a=S(3)["start"]+W[3][13][0], b=S(3)["end"], who="tea_t_h", seg=3),
         dict(a=S(3)["start"]+0.0, b=S(3)["start"]+W[3][12][1], who="tea_t_j", seg=3, laugh=1),
         dict(a=S(4)["start"], b=S(4)["end"], who="night_n_k", seg=4),
         dict(a=S(5)["start"], b=S(5)["start"]+W[5][13][1], who="dinner_d_k", seg=5),
         dict(a=S(6)["start"]+W[6][5][0], b=S(6)["end"], who="night2_w_h", seg=6, soft=1)]
actors = {f"{v['scene']}_{k}": dict(head=v["head"], vars=v["vars"]) for k, v in ACTORS.items()}
TL = dict(total=TOTAL, blocks=blocks, subs=subs, cues=cues, segs=segs, env=env, speak=speak, actors=actors,
          shout=dict(a=S(5)["start"]+W[5][14][0], b=S(5)["end"]))
json.dump(TL, open("timeline.json", "w"), ensure_ascii=False, indent=1)

layers = ""
for key, body in SC.items():
    layers += (f'<svg class="sc" id="S_{key}" viewBox="0 0 1280 720" width="1280" height="720" style="opacity:0">'
               f'<defs>{prefix(key, D.DEFS + D.vignette("vig"))}</defs><g id="cam_{key}">{prefix(key, body)}</g>'
               f'<rect width="1280" height="720" fill="url(#{key}_vig)"/></svg>')
html = open("template.html", encoding="utf-8").read().replace("/*TL*/", json.dumps(TL, ensure_ascii=False)).replace("<!--LAYERS-->", layers)
open("demo.html", "w", encoding="utf-8").write(html)
print(json.dumps(blocks, indent=0)); print(cues, segs[-1]["end"])
