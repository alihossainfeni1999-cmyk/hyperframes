"""Backgrounds, props and actor helpers for the full Babar Khata video."""
import math, random
import draw as D
from draw import R, E, P, LN, OL

ACTORS = {}

def fig(inner, x, y, sc, flip=False, rot=0):
    r = f" rotate({rot})" if rot else ""
    return f'<g transform="translate({x} {y}){r} scale({-sc if flip else sc} {sc})">{inner}</g>'

def actor(scene, key, maker, x, y, sc, flip=False, face=None, body=None, talk="open", extra=None, rot=0, blink=True):
    """Variant groups. v0 base, vt talking, vb blink; extras: name -> dict(face, body, talk, blink)."""
    face = face or {}; body = body or {}
    vs = {"v0": (face, body), "vt": (dict(face, mouth=talk), body)}
    if blink: vs["vb"] = (dict(face, eyes="closed"), body)
    for n, o in (extra or {}).items():
        f2 = dict(face, **o.get("face", {})); b2 = dict(body, **o.get("body", {}))
        vs[n] = (f2, b2)
        if o.get("talk"): vs[n + "t"] = (dict(f2, mouth=o["talk"]), b2)
        if o.get("blink"): vs[n + "b"] = (dict(f2, eyes="closed"), b2)
    out = ""; head = None
    for k, (f, b) in vs.items():
        inner = maker(f, **b); hy = D.LAST_HY
        if k == "v0": head = (x, round(y + hy * sc, 1))
        out += f'<g id="{key}_{k}" class="var"{"" if k == "v0" else " style=\"opacity:0\""}>{fig(inner, x, y, sc, flip, rot)}</g>'
    ACTORS[f"{scene}_{key}"] = dict(head=head, vars=list(vs), x=x, y=y, scene=scene)
    return f'<g id="{key}" class="actor">{out}</g>'

def rnd_dots(n, x0, x1, y0, y1, col, rmax, cls, seed):
    rnd = random.Random(seed)
    return "".join(f'<circle class="{cls}" data-x="{rnd.uniform(x0,x1):.0f}" data-y="{rnd.uniform(y0,y1):.0f}" data-p="{rnd.uniform(0,6.28):.2f}" '
                   f'data-s="{rnd.uniform(0.4,1.2):.2f}" r="{rnd.uniform(1.0,rmax):.1f}" fill="{col}" opacity="0"/>' for _ in range(n))
def dust(n, x0, x1, y0, y1, seed=1): return rnd_dots(n, x0, x1, y0, y1, "#F3EAD3", 2.6, "dust", seed)
def flies(n, x0=0, x1=1280, y0=540, y1=700, seed=2): return rnd_dots(n, x0, x1, y0, y1, "#F2E36B", 3.2, "fly", seed)
def embers(n, seed=3): return rnd_dots(n, 0, 1280, 0, 720, "#D8B24E", 2.4, "ember", seed)
def leaves(n, seed=4):
    rnd = random.Random(seed)
    return "".join(f'<path class="leaf" data-x="{rnd.uniform(700,1280):.0f}" data-p="{rnd.uniform(0,6.28):.2f}" data-s="{rnd.uniform(0.5,1.1):.2f}" '
                   f'd="M 0 0 q 6 -6 12 0 q -6 6 -12 0 Z" fill="#7FA04A" stroke="{OL}" stroke-width="1"/>' for _ in range(n))
def birds(n):
    return "".join(f'<path class="bird" data-i="{i}" d="M -12 0 Q -6 -7 0 0 Q 6 -7 12 0" fill="none" stroke="#3A2E26" stroke-width="2.5" stroke-linecap="round"/>' for i in range(n))
def stars(n=10, seed=5):
    rnd = random.Random(seed)
    return "".join(f'<circle class="star" data-p="{i*1.3:.1f}" cx="{rnd.uniform(20,1260):.0f}" cy="{rnd.uniform(15,200):.0f}" r="{rnd.uniform(1.5,2.6):.1f}" fill="#EDE6C8"/>' for i in range(n))
FLICK = '<rect class="flick" width="1280" height="720" fill="#F6C86A" opacity="0"/>'
def steam(x, y, n=3):
    return "".join(f'<path class="steam" data-i="{i}" data-x="{x}" data-y="{y}" d="M 0 0 q -8 -14 0 -28 q 8 -14 0 -28" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0"/>' for i in range(n))

def tint(mode):
    if mode == "dusk":
        return ('<linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F08A3C" stop-opacity="0.28"/><stop offset="1" stop-color="#5B2C5E" stop-opacity="0.30"/></linearGradient>'
                '<rect width="1280" height="720" fill="url(#dk)"/>')
    if mode == "night": return '<rect width="1280" height="720" fill="#0B1430" opacity="0.55"/>'
    if mode == "grey": return '<rect width="1280" height="720" fill="#6F7680" opacity="0.28"/>'
    if mode == "dawn": return '<rect width="1280" height="720" fill="#B9C6E3" opacity="0.22"/>'
    return ""

def glow(x, y, r, col="#F6C86A", op=0.55, gid="glw"):
    return (f'<radialGradient id="{gid}" cx="{x}" cy="{y}" r="{r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{col}" stop-opacity="{op}"/>'
            f'<stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient><rect width="1280" height="720" fill="url(#{gid})"/>')

# ---------------------------------------------------------------- props
def chair(x, seat):
    """Wooden chair, seat centre x, seat top y."""
    return (R(x-44, seat-150, 10, 150, "#7A5232", 2, 2.4) + R(x+34, seat-150, 10, 150, "#7A5232", 2, 2.4) +
            R(x-44, seat-150, 88, 16, "#8A5E37", 3, 2.4) + R(x-44, seat-112, 88, 10, "#8A5E37", 2, 2) +
            R(x-52, seat, 104, 14, "#8A5E37", 3, 2.6) + R(x-48, seat+14, 10, 86, "#6E4D31", 0, 2.2) + R(x+38, seat+14, 10, 86, "#6E4D31", 0, 2.2))
def chair_front(x, seat):
    return R(x-52, seat, 104, 14, "#8A5E37", 3, 2.6) + R(x-48, seat+14, 10, 86, "#6E4D31", 0, 2.2) + R(x+38, seat+14, 10, 86, "#6E4D31", 0, 2.2)
def stick_prop(x, y, rot):
    return f'<g transform="translate({x} {y}) rotate({rot})"><path d="M 0 0 L 0 -150" stroke="#3A2E26" stroke-width="8" stroke-linecap="round"/><path d="M 0 0 L 0 -150" stroke="#7A5638" stroke-width="5" stroke-linecap="round"/></g>'
def book_closed(x, y, rot=-6, sc=1.0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc})"><rect width="110" height="76" fill="#8A5E37" stroke="{OL}" stroke-width="3"/>'
            f'<path d="M 92 0 L 110 0 L 110 16 Z" fill="#F3EAD3" stroke="{OL}" stroke-width="2"/><rect x="0" y="0" width="12" height="76" fill="#6E4D31" stroke="{OL}" stroke-width="2"/></g>')
def book_open_small(x, y, rot=0, sc=1.0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc})"><path d="M 0 0 L -44 -6 L -44 30 L 0 36 Z" fill="#F3EAD3" stroke="{OL}" stroke-width="2.4"/>'
            f'<path d="M 0 0 L 44 -6 L 44 30 L 0 36 Z" fill="#F3EAD3" stroke="{OL}" stroke-width="2.4"/>'
            + "".join(f'<path d="M {sx*8} {6+i*7} L {sx*38} {2+i*7}" stroke="#7D8AB8" stroke-width="1.4"/>' for sx in (-1, 1) for i in range(4)) + '</g>')
def money(x, y, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-16" y="-9" width="32" height="18" fill="#8FBF8A" stroke="{OL}" stroke-width="1.8"/>'
            f'<rect x="-12" y="-13" width="32" height="18" fill="#A7D3A0" stroke="{OL}" stroke-width="1.8"/><circle cx="4" cy="-4" r="4" fill="none" stroke="#3E7A3A" stroke-width="1.4"/></g>')
def paper(x, y, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-14" y="-18" width="28" height="36" fill="#FBF6EC" stroke="{OL}" stroke-width="1.8"/>'
            + "".join(f'<path d="M -9 {-10+i*6} h 18" stroke="#9A8C74" stroke-width="1.2"/>' for i in range(5)) + '</g>')
def phone(x, y, rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-6" y="-11" width="12" height="22" rx="2" fill="#1E1F22" stroke="{OL}" stroke-width="1.4"/><rect x="-4" y="-8" width="8" height="15" fill="#72C3E6"/></g>'
def gamcha_mouth(x, y):
    return f'<g transform="translate({x} {y})"><path d="M -30 -10 Q 0 -18 30 -10 L 26 14 Q 0 20 -26 14 Z" fill="url(#gam)" stroke="{OL}" stroke-width="2"/></g>'
def bubble(id_, x, y, text, w):
    return f'<g id="{id_}" class="bub" style="opacity:0"><g transform="translate({x} {y})"><g class="bubi">{D.bubble(0, 0, text, w)}</g></g></g>'
def blanket(x0, y0, x1, y1):
    return (P(f"M {x0} {y0+20} Q {x0+10} {y0} {x0+40} {y0+4} L {x1-20} {y0} Q {x1+6} {y0+10} {x1} {y1} L {x0} {y1} Z", "url(#kan)", 3) +
            "".join(LN(f"M {x} {y0+8} L {x} {y1-4}", "#8C3B37", 1.4, 'stroke-dasharray="4 4"') for x in range(int(x0)+40, int(x1)-20, 34)))
EXTRA_DEFS = ('<pattern id="kan" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#C9605A"/>'
              '<path d="M 0 9 h 18 M 9 0 v 18" stroke="#E7B36A" stroke-width="2" opacity="0.6"/></pattern>'
              '<pattern id="shirtK" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#6FA0C8"/><path d="M 0 6 h 12" stroke="#4E7FA8" stroke-width="2"/></pattern>')

# ---------------------------------------------------------------- generic people
def man(face=None, shirt="#C8C2B4", lower="pants", lower_fill="#4A4A52", hairst="plain", r=44, skin="#D6A881", **kw):
    f = dict(r=r, skin=skin, eyes="lid", brows="flat", mouth="flat", front=D.hair(r, style=hairst))
    f.update(face or {})
    c = dict(H=335, r=r, skin=skin, leg=100, torso=86, tw=20, bw=20, shirt=shirt, sleeve=shirt, lower=lower, lower_fill=lower_fill,
             hem=-40, feet="#2A221D", face=f, arm_l=(-30, -96), arm_r=(30, -96))
    c.update(kw); return D.person(c)
def boss(face=None, **kw):
    return man(dict(dict(glasses=True, mustache=True, must_t=1.4, brows="angry", wrinkles=2), **(face or {})), shirt="#F1EEE8",
               hairst="side", skin="#C99A72", r=48, belly=10, **kw)
def kid(face=None, shirt="#E3B23C", hairst="plain", lower_fill="#7A6A55", **kw):
    r = 36; f = dict(r=r, skin="#E8CDB0", eyes="open", brows="flat", mouth="smile", look=0, front=D.hair(r, style=hairst))
    f.update(face or {})
    c = dict(H=215, r=r, skin="#E8CDB0", leg=56, torso=50, tw=13, bw=14, shirt=shirt, sleeve=shirt, lower="shorts",
             lower_fill=lower_fill, feet="#6E5038", face=f, arm_l=(-20, -54), arm_r=(20, -54), leg_x=7)
    c.update(kw); return D.person(c)
def back_man(x, y, sc=1.0, shirt="#F1EEE8"):
    return (f'<g transform="translate({x} {y}) scale({sc})">' + D.stick(-8, -70, -8, -4) + D.stick(8, -70, 8, -4) +
            P("M -26 -180 L 26 -180 L 30 -60 L -30 -60 Z", shirt, 2.4) + E(0, -210, 30, 32, "#2A221D", 2.4) +
            P("M -28 -222 Q 0 -250 28 -222 Q 0 -230 -28 -222 Z", "#F2EEE6", 2) + '</g>')

# ---------------------------------------------------------------- backgrounds
def bg_room(day=True):
    """Bedroom: wall clock left, bed right (from the demo pillow scene)."""
    s = [f'<rect width="1280" height="720" fill="{"#C9B99A" if day else "#2B2F3D"}"/>']
    for x in range(0, 1280, 64): s.append(LN(f"M {x} 0 L {x} 500", "#BCAB8B" if day else "#262A37", 3))
    s.append(R(860, 90, 200, 150, "#BFE0EE" if day else "#1F2431", 0, 3) + "".join(LN(f"M {x} 90 L {x} 240", "#5A4632" if day else "#151925", 3) for x in (900, 940, 980, 1020)))
    s.append(f'<rect x="0" y="500" width="1280" height="220" fill="{"#9A7A5A" if day else "#3D3530"}"/>')
    s.append(R(318, 80, 124, 260, "#6E4D31", 14, 3) + E(380, 150, 46, 46, "#F1E9D6", 3) +
             "".join(f'<circle cx="{380+38*math.sin(a*0.5236):.1f}" cy="{150-38*math.cos(a*0.5236):.1f}" r="2.5" fill="{OL}"/>' for a in range(12)) +
             LN("M 380 150 L 380 122 M 380 150 L 398 160", OL, 3.5) + R(340, 205, 80, 120, "#4A3322", 6, 2.5))
    s.append('<g id="pend"><path d="M 380 205 L 380 290" stroke="#C9A15A" stroke-width="3"/><circle cx="380" cy="298" r="13" fill="#D8B24E" stroke="#3A2E26" stroke-width="2.5"/></g>')
    s.append(R(560, 430, 620, 40, "#8A5E37", 6, 3) + R(570, 470, 18, 110, "#6E4D31", 0, 2.5) + R(1152, 470, 18, 110, "#6E4D31", 0, 2.5))
    s.append(R(560, 360, 620, 76, "#E9E2D2", 12, 3) + "".join(LN(f"M {x} 365 L {x+30} 432", "#D4CBB7", 2) for x in range(600, 1160, 60)))
    return "".join(s)
def pillow(book=True):
    s = ""
    if book:
        s += ('<g id="book"><g transform="translate(640 336) rotate(-6)"><rect width="110" height="70" fill="#8A5E37" stroke="#3A2E26" stroke-width="3"/><rect x="8" y="6" width="94" height="58" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.5"/>' +
              "".join(f'<path d="M 16 {18+i*11} h 78" stroke="#9A8C74" stroke-width="1.5"/>' for i in range(4)) + '</g></g>')
    return s + P("M 610 350 Q 600 300 660 296 L 860 296 Q 910 300 900 350 Q 760 366 610 350 Z", "#F7F2E7", 3)
MOON = ('<radialGradient id="moon" cx="960" cy="165" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A9B8D8" stop-opacity="0.35"/>'
        '<stop offset="1" stop-color="#A9B8D8" stop-opacity="0"/></radialGradient><rect width="1280" height="720" fill="url(#moon)"/>'
        '<polygon points="900,90 1060,90 1180,520 640,520" fill="#B9C6E3" opacity="0.10"/>')
SUNBEAM = '<polygon points="900,90 1060,90 1180,560 700,560" fill="#FFF1C9" opacity="0.18"/>'

def bg_field(mode="day"):
    s = [f'<rect width="1280" height="720" fill="{"#F2D49B" if mode == "day" else "#E7A06A"}"/>',
         f'<circle cx="1050" cy="{140 if mode == "day" else 330}" r="70" fill="{"#F7B23B" if mode == "day" else "#F26B3A"}" stroke="#3A2E26" stroke-width="3"/>']
    if mode == "day":
        s.append('<g id="sunrays">' + "".join(LN(f"M {1050+95*math.cos(a*0.5236):.0f} {140+95*math.sin(a*0.5236):.0f} L {1050+125*math.cos(a*0.5236):.0f} {140+125*math.sin(a*0.5236):.0f}", "#E0952A", 5) for a in range(12)) + '</g>')
    s.append(P("M -10 380 Q 300 330 640 370 Q 980 410 1290 350 L 1290 730 L -10 730 Z", "#8DB35B", 3))
    s.append(P("M -10 460 Q 400 420 800 470 Q 1050 500 1290 460 L 1290 730 L -10 730 Z", "#6E9A45", 3))
    for i in range(40):
        x = (i * 37) % 1300; y = 470 + (i * 53) % 230
        s.append(LN(f"M {x} {y} l -6 -22 M {x} {y} l 0 -26 M {x} {y} l 7 -21", "#4D7A33", 3))
    for x in (120, 230): s.append(R(x-8, 250, 16, 140, "#6E4D31", 0, 2.5) + E(x, 230, 60, 55, "#4F8A44", 3))
    if mode == "dusk":
        s.append(P("M 300 600 Q 640 560 1000 600 L 1000 640 Q 640 600 300 640 Z", "#8A6A45", 2.5))   # ail (field ridge)
        s.append(tint("dusk"))
    return "".join(s)

def bg_yard(mode="day", door_open=False):
    sky = {"day": "#BFE0EE", "dusk": "#E9B08A", "night": "#1E2436", "grey": "#B9C2C8", "dawn": "#C9D3E6"}[mode]
    s = [f'<rect width="1280" height="720" fill="{sky}"/>']
    if mode in ("day", "dawn"): s.append(E(1160, 90, 46, 46, "#F7D96B", 0) if mode == "day" else "")
    s.append(E(1130, 170, 150, 90, "#4F8A44", 3) + E(1010, 210, 110, 70, "#5E9A50", 3) + R(1110, 230, 22, 300, "#6E4D31", 0, 2.5))
    # house
    s.append(R(90, 250, 840, 290, "#C58C5C", 0, 3) + "".join(LN(f"M 90 {y} L 930 {y}", "#B07A4D", 2) for y in (300, 360, 420, 480)))
    s.append(P("M 50 260 L 970 260 L 900 150 L 120 150 Z", "#9AA3A8", 3) + "".join(LN(f"M {x} 152 L {x-14} 258", "#7E878C", 2) for x in range(150, 900, 36)))
    s.append(R(70, 512, 880, 34, "#B8A27E", 0, 3))                       # plinth / veranda floor
    for x in (110, 400, 640, 900): s.append(R(x-8, 258, 16, 256, "#7A5232", 0, 2.5))
    s.append(R(430, 330, 100, 182, "#5A4632" if not door_open else "#2A221D", 0, 3))
    if door_open: s.append(P("M 430 330 L 400 320 L 400 520 L 430 512 Z", "#6E4D31", 2.5))
    s.append(R(190, 340, 120, 90, "#3B3A40", 0, 3) + "".join(LN(f"M {x} 340 L {x} 430", "#26252A", 3) for x in (214, 238, 262, 286)))
    # kitchen hut right
    s.append(R(960, 380, 200, 160, "#B9875A", 0, 3) + P("M 940 390 L 1180 390 L 1130 330 L 990 330 Z", "#C8A86A", 3) + R(1020, 430, 70, 110, "#3A2E26", 0, 2.5))
    s.append(f'<rect x="0" y="546" width="1280" height="174" fill="{"#D9C08F" if mode != "night" else "#5A5040"}"/>')
    s.append(LN("M 980 600 l -8 -24 M 980 600 l 0 -28 M 980 600 l 9 -23", "#6E8F45", 3) + LN("M 200 650 l -8 -24 M 200 650 l 0 -28 M 200 650 l 9 -23", "#6E8F45", 3))
    if mode == "night":
        s.append(tint("night") + R(190, 340, 120, 90, "#F2C66A", 0, 3, 'opacity="0.55"') + glow(480, 420, 380, "#F6C86A", 0.35, "ylamp"))
    elif mode in ("dusk", "grey", "dawn"): s.append(tint(mode))
    return "".join(s)

def bg_clockroom(lit=True):
    s = [f'<rect width="1280" height="720" fill="{"#C9B48F" if lit else "#3A3732"}"/>']
    for x in range(0, 1280, 56): s.append(LN(f"M {x} 0 L {x} 620", "#BDA781" if lit else "#33302B", 3))
    s.append(R(80, 120, 180, 220, "#BFE0EE" if lit else "#1F2431", 0, 3) + LN("M 170 120 L 170 340 M 80 230 L 260 230", "#5A4632", 4))
    if lit: s.append('<polygon points="80,120 260,120 620,640 260,640" fill="#FFF1C9" opacity="0.16"/>')
    cx, cy = 640, 200
    s.append(R(cx-80, 70, 160, 380, "#6E4D31", 18, 3.5) + E(cx, cy, 66, 66, "#F1E9D6", 3.5) +
             "".join(f'<circle cx="{cx+54*math.sin(a*0.5236):.1f}" cy="{cy-54*math.cos(a*0.5236):.1f}" r="3.4" fill="{OL}"/>' for a in range(12)) +
             f'<g id="hand_m"><path d="M {cx} {cy} L {cx} {cy-46}" stroke="{OL}" stroke-width="4" stroke-linecap="round"/></g>'
             f'<g id="hand_h"><path d="M {cx} {cy} L {cx+26} {cy+12}" stroke="{OL}" stroke-width="5" stroke-linecap="round"/></g>' +
             E(cx, cy, 5, 5, OL, 0) + R(cx-56, 286, 112, 150, "#4A3322", 8, 3) + E(cx+40, cy+30, 5, 5, "#C9A15A", 1.5))
    s.append(f'<g id="pend"><path d="M {cx} 290 L {cx} 400" stroke="#C9A15A" stroke-width="4"/><circle cx="{cx}" cy="410" r="18" fill="#D8B24E" stroke="#3A2E26" stroke-width="3"/></g>')
    s.append(f'<rect x="0" y="620" width="1280" height="100" fill="{"#9A7A5A" if lit else "#2E2924"}"/>')
    s.append(R(990, 380, 160, 240, "#7A5232", 0, 3) + R(1000, 392, 140, 100, "#8A6240", 0, 2) + R(1000, 504, 140, 100, "#8A6240", 0, 2))
    if not lit: s.append(glow(640, 240, 420, "#A9B8D8", 0.22, "cmoon"))
    return "".join(s)

def bg_office():
    s = ['<rect width="1280" height="720" fill="#D8D2C2"/>', '<rect x="0" y="0" width="1280" height="60" fill="#C8C0AC"/>']
    s.append(R(860, 90, 320, 240, "#A9C8DE", 0, 3))
    for i, (x, h) in enumerate(((880, 120), (930, 170), (990, 90), (1040, 200), (1100, 140), (1140, 110))):
        s.append(R(x, 330-h, 44, h, "#7E8C9A", 0, 2) + "".join(R(x+8+(j % 2)*18, 330-h+12+(j//2)*22, 8, 10, "#F2E6A0", 0, 0) for j in range(min(8, h//22*2))))
    s.append(LN("M 860 210 L 1180 210 M 1020 90 L 1020 330", "#5A6470", 4))
    s.append(R(60, 120, 220, 420, "#8E8F86", 0, 3) + "".join(R(70, 130+i*82, 200, 70, "#A3A49A", 0, 2) + R(150, 158+i*82, 40, 10, "#5A5A52", 2, 1.5) for i in range(5)))
    s.append(R(330, 90, 240, 40, "#F4EFE6", 4, 2.5) + f'<text x="450" y="118" text-anchor="middle" font-family="Hind Siliguri" font-weight="700" font-size="22" fill="#5A4632">হিসাব শাখা</text>')
    s.append('<rect x="0" y="560" width="1280" height="160" fill="#A79F8C"/>')
    s.append('<g id="cfan">' + E(720, 40, 14, 10, "#6E7680", 2) + "".join(f'<path transform="rotate({a} 720 40)" d="M 720 40 L 830 30 Q 840 40 830 50 Z" fill="#8C949C" stroke="{OL}" stroke-width="2"/>' for a in (0, 120, 240)) + '</g>')
    return "".join(s)
def desk_front(x0=380, x1=900, y=470):
    return (R(x0, y, x1-x0, 22, "#7A5232", 3, 3) + R(x0+10, y+22, x1-x0-20, 120, "#8A6240", 0, 3) + R(x0+30, y+40, 140, 40, "#7A5232", 0, 2) +
            R(x0+240, y-30, 70, 30, "#FBF6EC", 0, 2) + R(x0+250, y-40, 70, 30, "#F3EAD3", 0, 2) + E(x1-90, y-12, 22, 12, "#E6E2DA", 2))

def bg_road(mode="day"):
    sky = {"day": "#CFE6F0", "dawn": "#E9C9B4", "dusk": "#E79A6A", "morning": "#F3E2B8"}[mode]
    s = [f'<rect width="1280" height="720" fill="{sky}"/>']
    if mode == "dusk": s.append(E(980, 300, 64, 64, "#F2683A", 3))
    if mode == "dawn": s.append(E(260, 340, 54, 54, "#F7C96B", 3))
    if mode == "morning": s.append(E(1100, 110, 50, 50, "#F7D96B", 3))
    s.append(P("M -10 360 Q 400 330 800 360 Q 1050 380 1290 350 L 1290 520 L -10 520 Z", "#9BBE6A", 3))
    s.append('<g id="trees">' + "".join(R(x-6, 300, 12, 70, "#6E4D31", 0, 2.2) + E(x, 290, 40, 40, "#5E9A50", 2.6) for x in range(-40, 2600, 160)) + '</g>')
    s.append('<rect x="0" y="500" width="1280" height="130" fill="#8E8A80"/><rect x="0" y="630" width="1280" height="90" fill="#9BBE6A"/>')
    s.append('<g id="lanes">' + "".join(R(x, 562, 70, 7, "#EDE6D3", 2, 0) for x in range(0, 2600, 160)) + '</g>')
    if mode == "dusk": s.append(tint("dusk"))
    if mode == "dawn": s.append(tint("dawn"))
    return "".join(s)
def bus():
    s = ['<g id="bus">', R(250, 330, 760, 220, "#3F7D55", 26, 3.5), R(250, 470, 760, 22, "#E3B23C", 0, 2.5)]
    for i in range(6):
        x = 300 + i*112
        s.append(R(x, 360, 90, 80, "#BFE0EE", 6, 2.5))
    s.append(E(390, 400, 18, 20, "#EBD5BA", 2) + P("M 372 392 Q 390 370 408 392 Z", "#2A221D", 1.5))   # Kamal in window
    s.append(E(612, 404, 16, 18, "#D6A881", 2) + E(836, 404, 16, 18, "#C99A72", 2))
    for wx in (380, 880):
        s.append(f'<g class="wheel" data-cx="{wx}" data-cy="550">' + E(wx, 550, 44, 44, "#2A2824", 3) + E(wx, 550, 18, 18, "#9A9A9A", 2) +
                 "".join(LN(f"M {wx} 550 L {wx+40*math.cos(a):.0f} {550+40*math.sin(a):.0f}", "#5A5A5A", 2) for a in (0, 1.57, 3.14, 4.71)) + '</g>')
    s.append('</g>'); return "".join(s)
def van():
    s = ['<g id="van">', R(330, 470, 600, 22, "#8A5E37", 3, 3), R(930, 400, 14, 110, "#5A5A5A", 0, 2.5), R(900, 392, 70, 16, "#2A2824", 4, 2)]
    for wx, rr in ((420, 50), (860, 50), (1010, 44)):
        s.append(f'<g class="wheel" data-cx="{wx}" data-cy="{540 if wx < 1000 else 546}">' + E(wx, 540 if wx < 1000 else 546, rr, rr, "none", 4.5) +
                 "".join(LN(f"M {wx} {540 if wx < 1000 else 546} L {wx+rr*math.cos(a):.0f} {(540 if wx < 1000 else 546)+rr*math.sin(a):.0f}", "#6A6A6A", 2) for a in [k*0.785 for k in range(8)]) + '</g>')
    s.append(LN("M 860 540 L 940 510 L 1010 546", "#5A5A5A", 5))
    s.append('</g>'); return "".join(s)

def bg_thana():
    s = ['<rect width="1280" height="720" fill="#CBD3DC"/>', R(0, 120, 1280, 420, "#A7B59A", 0, 3)]
    for x in range(0, 1280, 120): s.append(R(x+30, 200, 60, 100, "#3B3A40", 0, 2.5) + "".join(LN(f"M {x+42+i*12} 200 L {x+42+i*12} 300", "#7A7F86", 2.5) for i in range(4)))
    s.append(R(420, 132, 440, 54, "#F4EFE6", 4, 3) + f'<text x="640" y="172" text-anchor="middle" font-family="Hind Siliguri" font-weight="700" font-size="34" fill="#2F4C7A">সদর থানা</text>')
    s.append(P("M -10 130 L 1290 130 L 1290 100 L -10 100 Z", "#7E878C"))
    s.append(R(0, 530, 1280, 40, "#B4AC98", 0, 3) + '<rect x="0" y="570" width="1280" height="150" fill="#8E8A80"/>')
    s.append(R(250, 470, 360, 16, "#7A5232", 0, 2.6) + R(262, 486, 12, 50, "#6E4D31", 0, 2) + R(586, 486, 12, 50, "#6E4D31", 0, 2))
    s.append(tint("dawn"))
    return "".join(s)

def bg_shop():
    s = ['<rect width="1280" height="720" fill="#E8DFC9"/>', R(380, 90, 760, 460, "#B9875A", 0, 3)]
    for row in range(3):
        y = 170 + row*110
        s.append(R(400, y+70, 720, 12, "#7A5232", 0, 2.5))
        for i in range(12):
            col = ["#E3B23C", "#C9702E", "#5E9A50", "#B04A63", "#4E7FA8"][(i+row) % 5]
            s.append(R(412+i*58, y+14, 40, 56, col, 4, 2.2) + R(418+i*58, y+28, 28, 14, "#FBF6EC", 2, 1.4))
    s.append(R(420, 40, 680, 60, "#C23B30", 6, 3) + f'<text x="760" y="82" text-anchor="middle" font-family="Hind Siliguri" font-weight="700" font-size="34" fill="#FBF6EC">ভাই ভাই স্টোর</text>')
    s.append('<rect x="0" y="550" width="1280" height="170" fill="#C8B48C"/>')
    s.append(R(60, 200, 260, 350, "#C58C5C", 0, 3) + R(100, 250, 180, 120, "#3B3A40", 0, 2.5))
    return "".join(s)
def shop_counter():
    return R(420, 440, 700, 24, "#7A5232", 3, 3) + R(430, 464, 680, 110, "#8A6240", 0, 3) + R(470, 400, 90, 40, "#BFD9DB", 4, 2.5) + R(660, 410, 60, 30, "#E3B23C", 2, 2)

def bg_table():
    s = ['<rect width="1280" height="720" fill="#6E4D31"/>']
    for y in range(0, 720, 46): s.append(LN(f"M 0 {y} Q 640 {y+8} 1280 {y}", "#5E4129", 3))
    return "".join(s)
def open_book():
    s = [P("M 640 96 Q 420 70 150 92 L 150 620 Q 420 600 640 628 Z", "#F3EAD3", 4),
         P("M 640 96 Q 860 70 1130 92 L 1130 620 Q 860 600 640 628 Z", "#F5EDD8", 4),
         LN("M 640 96 L 640 628", "#B9AE95", 3)]
    for i in range(12):
        y = 150 + i*38
        s.append(LN(f"M 180 {y} Q 410 {y-6} 620 {y+2}", "#B9C3DC", 1.6) + LN(f"M 660 {y+2} Q 870 {y-6} 1100 {y}", "#B9C3DC", 1.6))
    s.append(LN("M 210 120 L 210 610", "#E3A5A0", 1.6) + LN("M 690 118 L 690 612", "#E3A5A0", 1.6))
    return '<g id="obook">' + "".join(s) + '</g>'
def cover_book():
    return (f'<g transform="translate(640 360) rotate(-4)"><rect x="-260" y="-190" width="520" height="380" rx="6" fill="#8A5E37" stroke="{OL}" stroke-width="5"/>'
            f'<rect x="-260" y="-190" width="44" height="380" fill="#6E4D31" stroke="{OL}" stroke-width="3"/>'
            f'<path d="M 190 -190 L 260 -190 L 260 -120 Z" fill="#6E4D31" stroke="{OL}" stroke-width="3"/><path d="M 196 -186 L 256 -186 L 256 -126 Z" fill="#F3EAD3"/>'
            f'<rect x="-120" y="-80" width="260" height="70" rx="4" fill="#E8D8B6" stroke="{OL}" stroke-width="3"/>'
            f'<path d="M -90 -46 h 200" stroke="#9A8C74" stroke-width="3"/>'
            + "".join(f'<path d="M {-200+i*60} 150 q 20 -6 40 0" stroke="#6E4D31" stroke-width="3" fill="none"/>' for i in range(7)) + '</g>')

def bg_wall_split():
    s = ['<rect width="1280" height="720" fill="#2B2F3D"/>', R(0, 0, 640, 720, "#3A3A48", 0, 0), R(660, 0, 620, 720, "#35323F", 0, 0)]
    s.append('<rect x="0" y="540" width="1280" height="180" fill="#3D3530"/>')
    for x0 in (80, 760):
        s.append(R(x0, 420, 440, 36, "#8A5E37", 6, 3) + R(x0+10, 456, 16, 90, "#6E4D31", 0, 2.4) + R(x0+414, 456, 16, 90, "#6E4D31", 0, 2.4) +
                 R(x0, 360, 440, 66, "#D9D2C2", 10, 3))
    s.append(R(630, 0, 30, 720, "#8D7A62", 0, 3))
    s.append(glow(300, 380, 300, "#F6C86A", 0.32, "wl1") + glow(980, 380, 260, "#A9B8D8", 0.18, "wl2"))
    return "".join(s)

def bg_title(): return '<rect width="1280" height="720" fill="#1E1A17"/>'
