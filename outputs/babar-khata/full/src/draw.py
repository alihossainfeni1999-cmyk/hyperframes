"""Babar Khata v3: big rounded-square heads, stick limbs, half-lidded eyes, flat scenes with vignette."""
import sys, os
OL = "#3A2E26"; W = 2.6

def P(d, fill, sw=W, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{OL}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def E(cx, cy, rx, ry, fill, sw=W, extra=""):
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{OL}" stroke-width="{sw}" {extra}/>'
def R(x, y, w, h, fill, rx=0, sw=W, extra=""):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{fill}" stroke="{OL}" stroke-width="{sw}" {extra}/>'
def LN(d, col=OL, w=W, extra=""):
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def shade(hexc, f):
    h = hexc.lstrip("#"); c = [int(h[i:i+2], 16) for i in (0, 2, 4)]
    return "#%02x%02x%02x" % tuple(max(0, min(255, int(v*f))) for v in c)
def check(id_, base, line, size=10, op=0.5):
    return (f'<pattern id="{id_}" width="{size}" height="{size}" patternUnits="userSpaceOnUse"><rect width="{size}" height="{size}" fill="{base}"/>'
            f'<rect width="{size}" height="{size/3:.1f}" fill="{line}" opacity="{op}"/><rect width="{size/3:.1f}" height="{size}" fill="{line}" opacity="{op}"/></pattern>')
DEFS = (check("lunH", "#5D7E7A", "#3C5B57") + check("lunJ", "#5E6497", "#3E4475") + check("gam", "#EFE9DE", "#B5473F", 8, 0.7) +
        '<pattern id="sari" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#B04A63"/><circle cx="8" cy="8" r="1.8" fill="#D98A9E"/></pattern>'
        '<pattern id="shirtJ" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#D9853A"/><circle cx="3" cy="3" r="1.6" fill="#F0C27A"/><circle cx="9" cy="9" r="1.4" fill="#B5652A"/></pattern>')

# ------------------------------------------------------------- head: rounded square
def head(o):
    r = o["r"]; sk = o["skin"]; h = r*2.05; w = r*2.0; top = -h/2; s = []
    if o.get("back"): s.append(o["back"])
    for sx in (-1, 1): s.append(E(sx*r*0.98, r*0.05, r*0.14, r*0.2, sk, 2.2))
    s.append(R(-w/2, top, w, h, sk, r*0.78))
    if o.get("stubble"):
        s.append(f'<path d="M {-r*0.97:.1f} {r*0.28:.1f} L {r*0.97:.1f} {r*0.28:.1f} L {r*0.97:.1f} {r*0.25:.1f} Q {r*0.95:.1f} {h/2:.1f} {r*0.2:.1f} {h/2-1:.1f} L {-r*0.2:.1f} {h/2-1:.1f} Q {-r*0.95:.1f} {h/2:.1f} {-r*0.97:.1f} {r*0.25:.1f} Z" fill="#8F877E" opacity="0.32"/>')
    if o.get("beard"):
        bc = o["beard"]; L_ = o.get("beard_len", 1.0)
        tip = h/2 + r*0.9*L_
        s.append(P(f"M {-r*0.97:.1f} {r*0.05:.1f} Q {-r*0.9:.1f} {h/2+r*0.3*L_:.1f} 0 {tip:.1f} Q {r*0.9:.1f} {h/2+r*0.3*L_:.1f} {r*0.97:.1f} {r*0.05:.1f} "
                   f"Q {r*0.7:.1f} {r*0.6:.1f} {r*0.25:.1f} {r*0.48:.1f} Q 0 {r*0.6:.1f} {-r*0.25:.1f} {r*0.48:.1f} Q {-r*0.7:.1f} {r*0.6:.1f} {-r*0.97:.1f} {r*0.05:.1f} Z", bc, 2.2))
        if bc.lower() > "#c":
            for x in (-0.35, 0.1): s.append(LN(f"M {r*x:.1f} {h/2-r*0.1:.1f} q {r*0.06:.1f} {r*0.3:.1f} 0 {r*0.55*L_:.1f}", "#CFC9BF", 1.3))
    for i in range(o.get("wrinkles", 0)):
        y = -r*0.62 + i*r*0.12
        s.append(LN(f"M {-r*0.38:.1f} {y:.1f} Q 0 {y-r*0.06:.1f} {r*0.38:.1f} {y:.1f}", shade(sk, 0.7), 1.4))
    ex = r*0.34; ey = -r*0.05; erx = r*0.15; ery = r*0.11
    eyes = o.get("eyes", "lid"); look = o.get("look", 2)
    for sx in (-1, 1):
        x = sx*ex
        if eyes == "closed":
            s.append(LN(f"M {x-erx:.1f} {ey:.1f} Q {x:.1f} {ey+ery*1.2:.1f} {x+erx:.1f} {ey:.1f}", OL, 2.4))
        else:
            s.append(E(x, ey, erx, ery, "#FFFFFF", 1.8))
            s.append(f'<circle cx="{x+look:.1f}" cy="{ey+1:.1f}" r="{r*0.055:.1f}" fill="{OL}"/>')
            if eyes in ("lid", "lazy", "sad"):
                k = {"lid": 0.15, "lazy": 0.45, "sad": 0.1}[eyes]
                yl = ey - ery + ery*2*k
                s.append(f'<path d="M {x-erx-1:.1f} {ey-ery-1.5:.1f} L {x+erx+1:.1f} {ey-ery-1.5:.1f} L {x+erx+1:.1f} {yl:.1f} L {x-erx-1:.1f} {yl:.1f} Z" fill="{sk}"/>')
                s.append(LN(f"M {x-erx-1.5:.1f} {yl:.1f} L {x+erx+1.5:.1f} {yl:.1f}", OL, 3))
        if o.get("glasses"):
            s.append(E(x, ey, erx*1.55, erx*1.4, "none", 1.8))
        b = o.get("brows", "flat"); by = ey - ery - r*0.13; bcol = o.get("brow_col", OL); bw = o.get("brow_w", 2.4)
        d = {"flat": f"M {x-erx:.1f} {by:.1f} L {x+erx:.1f} {by-1:.1f}",
             "angry": f"M {x-sx*erx:.1f} {by+r*0.07:.1f} L {x+sx*erx:.1f} {by-r*0.03:.1f}",
             "sad": f"M {x-sx*erx:.1f} {by-r*0.06:.1f} L {x+sx*erx:.1f} {by+r*0.03:.1f}",
             "up": f"M {x-erx:.1f} {by-r*0.03:.1f} Q {x:.1f} {by-r*0.11:.1f} {x+erx:.1f} {by-r*0.03:.1f}"}[b]
        s.append(LN(d, bcol, bw))
        t = o.get("tears", 0)
        if (t == 1 and sx == -1) or t == 2:
            s.append(f'<path d="M {x:.1f} {ey+ery+2:.1f} q {r*0.06:.1f} {r*0.12:.1f} 0 {r*0.17:.1f} q {-r*0.06:.1f} {-r*0.05:.1f} 0 {-r*0.17:.1f} Z" fill="#9CCBE8" stroke="#5A8DB3" stroke-width="1.2"/>')
    if o.get("glasses"): s.append(LN(f"M {-ex+erx*1.55:.1f} {ey:.1f} L {ex-erx*1.55:.1f} {ey:.1f}", OL, 1.8))
    # nose: simple J line
    s.append(LN(f"M {r*0.02:.1f} {-r*0.02:.1f} L {r*0.02:.1f} {r*0.24:.1f} Q {r*0.02:.1f} {r*0.32:.1f} {-r*0.09:.1f} {r*0.3:.1f}", OL, 2))
    if o.get("blush"):
        for sx in (-1, 1): s.append(f'<ellipse cx="{sx*r*0.55:.1f}" cy="{r*0.3:.1f}" rx="{r*0.12:.1f}" ry="{r*0.07:.1f}" fill="#E7998A" opacity="0.55"/>')
    if o.get("mole"): s.append(f'<circle cx="{r*0.45:.1f}" cy="{r*0.38:.1f}" r="{r*0.035:.1f}" fill="{OL}"/>')
    my = r*0.55; m = o.get("mouth", "smile"); mw = r*0.16; mc = "#7E3A33"
    if m == "smile":  s.append(LN(f"M {-mw:.1f} {my-1:.1f} Q 0 {my+r*0.1:.1f} {mw:.1f} {my-1:.1f}", OL, 2.2))
    elif m == "flat": s.append(LN(f"M {-mw*0.7:.1f} {my:.1f} L {mw*0.7:.1f} {my:.1f}", OL, 2.2))
    elif m == "frown": s.append(LN(f"M {-mw:.1f} {my+r*0.05:.1f} Q 0 {my-r*0.06:.1f} {mw:.1f} {my+r*0.05:.1f}", OL, 2.2))
    elif m == "smirk": s.append(LN(f"M {-mw*0.7:.1f} {my+1:.1f} Q {mw*0.2:.1f} {my+3:.1f} {mw:.1f} {my-r*0.06:.1f}", OL, 2.2))
    elif m == "open": s.append(E(0, my+1, r*0.07, r*0.09, mc, 1.8))
    elif m == "shout": s.append(P(f"M {-mw:.1f} {my-r*0.03:.1f} L {mw:.1f} {my-r*0.03:.1f} Q {mw*0.7:.1f} {my+r*0.17:.1f} 0 {my+r*0.17:.1f} Q {-mw*0.7:.1f} {my+r*0.17:.1f} {-mw:.1f} {my-r*0.03:.1f} Z", mc, 1.8))
    elif m == "cry": s.append(P(f"M {-mw:.1f} {my+r*0.07:.1f} Q 0 {my-r*0.1:.1f} {mw:.1f} {my+r*0.07:.1f} Q 0 {my+r*0.02:.1f} {-mw:.1f} {my+r*0.07:.1f} Z", mc, 1.8))
    elif m == "grin":
        s.append(P(f"M {-mw*1.1:.1f} {my-r*0.03:.1f} L {mw*1.1:.1f} {my-r*0.03:.1f} Q {mw*0.8:.1f} {my+r*0.15:.1f} 0 {my+r*0.15:.1f} Q {-mw*0.8:.1f} {my+r*0.15:.1f} {-mw*1.1:.1f} {my-r*0.03:.1f} Z", mc, 1.8))
        s.append(f'<path d="M {-mw*0.95:.1f} {my-r*0.02:.1f} h {mw*0.8:.1f} v {r*0.05:.1f} h {-mw*0.8:.1f} Z M {mw*0.15:.1f} {my-r*0.02:.1f} h {mw*0.8:.1f} v {r*0.05:.1f} h {-mw*0.8:.1f} Z" fill="#fff"/>')
    if o.get("mustache"):
        mcol = o.get("must_col", OL); t = o.get("must_t", 1.0)
        s.append(P(f"M {-r*0.26:.1f} {my-r*0.04:.1f} Q {-r*0.13:.1f} {my-r*(0.12+0.05*t):.1f} 0 {my-r*0.1:.1f} Q {r*0.13:.1f} {my-r*(0.12+0.05*t):.1f} {r*0.26:.1f} {my-r*0.04:.1f} Q 0 {my-r*0.07:.1f} {-r*0.26:.1f} {my-r*0.04:.1f} Z", mcol, 1.2))
    if o.get("nose_pin"): s.append(f'<circle cx="{r*0.1:.1f}" cy="{r*0.3:.1f}" r="{r*0.035:.1f}" fill="#E2B04A" stroke="{OL}" stroke-width="0.8"/>')
    if o.get("front"): s.append(o["front"])
    return "".join(s)

def hair(r, col="#2A221D", style="plain"):
    h = r*2.05; t = -h/2
    if style == "side":
        return P(f"M {-r*1.0:.1f} {-r*0.05:.1f} L {-r*1.0:.1f} {t+r*0.55:.1f} Q {-r*1.0:.1f} {t-r*0.08:.1f} 0 {t-r*0.08:.1f} Q {r*1.0:.1f} {t-r*0.08:.1f} {r*1.0:.1f} {t+r*0.55:.1f} L {r*1.0:.1f} {-r*0.1:.1f} "
                 f"Q {r*0.86:.1f} {t+r*0.5:.1f} {r*0.1:.1f} {t+r*0.4:.1f} Q {-r*0.3:.1f} {t+r*0.55:.1f} {-r*0.55:.1f} {t+r*0.36:.1f} Q {-r*0.85:.1f} {t+r*0.5:.1f} {-r*1.0:.1f} {-r*0.05:.1f} Z", col, 2.2)
    if style == "slick":
        return (P(f"M {-r*1.0:.1f} {-r*0.1:.1f} L {-r*1.0:.1f} {t+r*0.55:.1f} Q {-r*1.0:.1f} {t-r*0.05:.1f} 0 {t-r*0.05:.1f} Q {r*1.0:.1f} {t-r*0.05:.1f} {r*1.0:.1f} {t+r*0.55:.1f} L {r*1.0:.1f} {-r*0.1:.1f} Q {r*0.8:.1f} {t+r*0.55:.1f} 0 {t+r*0.5:.1f} Q {-r*0.8:.1f} {t+r*0.55:.1f} {-r*1.0:.1f} {-r*0.1:.1f} Z", col, 2.2) +
                "".join(LN(f"M {r*x:.1f} {t+r*0.05:.1f} Q {r*(x+0.06):.1f} {t+r*0.25:.1f} {r*(x+0.04):.1f} {t+r*0.45:.1f}", "#5A504A", 1.3) for x in (-0.45, -0.15, 0.15)))
    if style == "spiky":
        pts = [(-1.0, -0.1), (-1.08, -0.62), (-0.82, -0.75), (-0.92, -1.15), (-0.45, -0.95), (-0.35, -1.3), (0.02, -1.0), (0.3, -1.32),
               (0.45, -0.95), (0.9, -1.12), (0.82, -0.75), (1.08, -0.6), (1.0, -0.1), (0.8, -0.52), (0.2, -0.6), (-0.25, -0.52), (-0.8, -0.52)]
        return P("M " + " L ".join(f"{r*x:.1f} {r*y:.1f}" for x, y in pts) + " Z", col, 2.2)
    if style == "bun":
        return E(r*0.55, t+r*0.05, r*0.3, r*0.27, col, 2.2) + hair(r, col, "plain")
    return P(f"M {-r*1.0:.1f} {-r*0.05:.1f} L {-r*1.0:.1f} {t+r*0.55:.1f} Q {-r*1.0:.1f} {t-r*0.08:.1f} 0 {t-r*0.08:.1f} Q {r*1.0:.1f} {t-r*0.08:.1f} {r*1.0:.1f} {t+r*0.55:.1f} L {r*1.0:.1f} {-r*0.05:.1f} "
             f"Q {r*0.86:.1f} {t+r*0.48:.1f} {r*0.3:.1f} {t+r*0.42:.1f} Q 0 {t+r*0.5:.1f} {-r*0.3:.1f} {t+r*0.42:.1f} Q {-r*0.86:.1f} {t+r*0.48:.1f} {-r*1.0:.1f} {-r*0.05:.1f} Z", col, 2.2)
def tupi(r, col="#F2EEE6"):
    t = -r*1.025
    return P(f"M {-r*0.9:.1f} {t+r*0.38:.1f} Q {-r*0.85:.1f} {t-r*0.12:.1f} 0 {t-r*0.14:.1f} Q {r*0.85:.1f} {t-r*0.12:.1f} {r*0.9:.1f} {t+r*0.38:.1f} Q 0 {t+r*0.26:.1f} {-r*0.9:.1f} {t+r*0.38:.1f} Z", col, 2.2)
def side_white(r):
    return (P(f"M {-r*1.0:.1f} {r*0.15:.1f} Q {-r*1.12:.1f} {-r*0.4:.1f} {-r*0.86:.1f} {-r*0.62:.1f} L {-r*0.8:.1f} {r*0.1:.1f} Z", "#ECE8E1", 1.8) +
            P(f"M {r*1.0:.1f} {r*0.15:.1f} Q {r*1.12:.1f} {-r*0.4:.1f} {r*0.86:.1f} {-r*0.62:.1f} L {r*0.8:.1f} {r*0.1:.1f} Z", "#ECE8E1", 1.8))
def police_cap(r):
    t = -r*1.025
    return (P(f"M {-r*1.02:.1f} {t+r*0.5:.1f} L {-r*1.1:.1f} {t+r*0.0:.1f} Q 0 {t-r*0.45:.1f} {r*1.1:.1f} {t+r*0.0:.1f} L {r*1.02:.1f} {t+r*0.5:.1f} Z", "#4E5763", 2.2) +
            P(f"M {-r*1.04:.1f} {t+r*0.48:.1f} L {r*1.04:.1f} {t+r*0.48:.1f} L {r*0.95:.1f} {t+r*0.66:.1f} L {-r*0.95:.1f} {t+r*0.66:.1f} Z", "#23252A", 2) +
            E(0, t+r*0.18, r*0.1, r*0.1, "#D8B24E", 1.4))
def cap_back(r, col="#5A8F66"):
    t = -r*1.025
    return (P(f"M {r*0.35:.1f} {t+r*0.1:.1f} Q {r*1.0:.1f} {t-r*0.25:.1f} {r*1.38:.1f} {t+r*0.05:.1f} Q {r*1.05:.1f} {t+r*0.25:.1f} {r*0.6:.1f} {t+r*0.3:.1f} Z", shade(col, 0.8), 2) +
            P(f"M {-r*1.0:.1f} {t+r*0.62:.1f} L {-r*1.0:.1f} {t+r*0.4:.1f} Q {-r*1.0:.1f} {t-r*0.12:.1f} 0 {t-r*0.12:.1f} Q {r*1.0:.1f} {t-r*0.12:.1f} {r*1.0:.1f} {t+r*0.4:.1f} L {r*1.0:.1f} {t+r*0.62:.1f} Q 0 {t+r*0.45:.1f} {-r*1.0:.1f} {t+r*0.62:.1f} Z", col, 2.2))
def gam_band(r):
    t = -r*1.025
    return (P(f"M {-r*1.03:.1f} {t+r*0.62:.1f} Q 0 {t+r*0.42:.1f} {r*1.03:.1f} {t+r*0.62:.1f} L {r*1.02:.1f} {t+r*0.36:.1f} Q 0 {t+r*0.14:.1f} {-r*1.02:.1f} {t+r*0.36:.1f} Z", "url(#gam)", 2) +
            P(f"M {r*1.0:.1f} {t+r*0.48:.1f} q {r*0.35:.1f} {r*0.04:.1f} {r*0.42:.1f} {r*0.32:.1f} q {-r*0.26:.1f} {-r*0.04:.1f} {-r*0.42:.1f} {-r*0.16:.1f} Z", "url(#gam)", 1.6))

# ------------------------------------------------------------- body: tiny torso, stick limbs
def stick(x0, y0, x1, y1, col=OL, w=3.2):
    return LN(f"M {x0:.1f} {y0:.1f} L {x1:.1f} {y1:.1f}", col, w)
def sleeve_arm(x0, y0, x1, y1, col, w=6):
    return LN(f"M {x0:.1f} {y0:.1f} L {x1:.1f} {y1:.1f}", OL, w+3.6) + LN(f"M {x0:.1f} {y0:.1f} L {x1:.1f} {y1:.1f}", col, w)

def person(c):
    """Feet at y=0. Head bottom sits on shoulders."""
    H, r, sk = c["H"], c["r"], c["skin"]; hh = r*2.05
    leg = c.get("leg", H*0.3); torso = c.get("torso", H*0.25)
    hip = -leg; sh = hip - torso; hy = sh - hh/2 + r*0.18
    tw, bw = c.get("tw", r*0.48), c.get("bw", r*0.5); lx = c.get("leg_x", r*0.22)
    s = [c.get("back", "")]
    # legs + feet
    if not c.get("nolegs"):
        s.append(stick(-lx, hip, -lx, -4) + stick(lx, hip, lx, -4))
        fc = c.get("feet", "#2A221D")
        s.append(E(-lx-4, -3, 7, 3.6, fc, 1.6) + E(lx+4, -3, 7, 3.6, fc, 1.6))
    low = c.get("lower")
    if low == "lungi":
        hem = c.get("hem", -leg*0.2); fl = c.get("flare", 3)
        s.append(P(f"M {-bw:.1f} {hip-4:.1f} L {bw:.1f} {hip-4:.1f} L {bw+fl:.1f} {hem:.1f} L {-bw-fl:.1f} {hem:.1f} Z", c["lower_fill"], 2.2))
    elif low == "pants":
        s.append(P(f"M {-bw:.1f} {hip-4:.1f} L {bw:.1f} {hip-4:.1f} L {lx+4:.1f} -6 L 1.5 -6 L 0 {hip+leg*0.3:.1f} L -1.5 -6 L {-lx-4:.1f} -6 Z", c["lower_fill"], 2.2))
    elif low == "shorts":
        y2 = hip + leg*0.35
        s.append(P(f"M {-bw:.1f} {hip-4:.1f} L {bw:.1f} {hip-4:.1f} L {bw+2:.1f} {y2:.1f} L 1.5 {y2:.1f} L 0 {hip+6:.1f} L -1.5 {y2:.1f} L {-bw-2:.1f} {y2:.1f} Z", c["lower_fill"], 2.2))
    elif low == "saree":
        s.append(P(f"M {-bw:.1f} {hip-6:.1f} L {bw:.1f} {hip-6:.1f} L {bw+6:.1f} -5 L {-bw-6:.1f} -5 Z", c["lower_fill"], 2.2))
        s.append(R(-bw-6, -12, (bw+6)*2, 7, c.get("border", "#3F7D55"), 0, 1.8))
    # torso
    belly = c.get("belly", 0)
    s.append(P(f"M {-tw:.1f} {sh:.1f} L {tw:.1f} {sh:.1f} L {bw+belly:.1f} {hip:.1f} Q 0 {hip+belly*0.5:.1f} {-bw-belly:.1f} {hip:.1f} Z", c["shirt"], 2.2))
    if c.get("front0"): s.append(c["front0"].format(sh=sh, hip=hip, hy=hy))
    # arms: sleeve then stick-forearm in skin? reference: arms are thin sleeve-coloured lines with round hands
    al = c.get("arm_l", (-tw-6, hip+6)); ar = c.get("arm_r", (tw+6, hip+6)); sc = c.get("sleeve", c["shirt"] if not c["shirt"].startswith("url") else "#888")
    bare = c.get("bare_arms", False)
    for x0, (x1, y1) in ((-tw+1, al), (tw-1, ar)):
        s.append(sleeve_arm(x0, sh+4, x1, y1, sk if bare else sc, c.get("arm_w", 5)))
        s.append(E(x1, y1+3, 4.6, 4.6, sk, 1.8))
    if c.get("front"): s.append(c["front"].format(sh=sh, hip=hip, hy=hy))
    global LAST_HY, LAST_R; LAST_HY, LAST_R = hy, r
    s.append(f'<g transform="translate({c.get("hx",0)} {hy:.1f}) rotate({c.get("tilt",0)})">{head(c["face"])}</g>')
    if c.get("over"): s.append(c["over"].format(sh=sh, hip=hip, hy=hy))
    return "".join(s)

def esc(s): return s.replace("{", "{{").replace("}", "}}").replace("{{sh}}", "{sh}").replace("{{hip}}", "{hip}").replace("{{hy}}", "{hy}")

SK = dict(hashem="#D9B28C", jalil="#D6A881", parul="#E8CDB0", kamal="#EBD5BA", roni="#E0BD98", shanto="#E8CDB0", police="#CFA27C")

def patches():
    def pt(x, y, w, h, col):
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}" stroke="{OL}" stroke-width="1.3"/><rect x="{x+2}" y="{y+2}" width="{w-4}" height="{h-4}" fill="none" stroke="#F1ECE3" stroke-width="0.9" stroke-dasharray="2 2"/>'
    return pt(-22, "{hip}+14", 11, 10, "#9A876A")  # replaced below

def hashem(face=None, pose="stand", **kw):
    r = 44; f = dict(r=r, skin=SK["hashem"], beard="#F1EEE8", beard_len=1.0, mustache=True, must_col="#F1EEE8", wrinkles=3,
                     brows="sad", brow_col="#E4E0D8", eyes="lid", mouth="flat", look=-1, front=side_white(r) + tupi(r))
    if face: f.update(face)
    c = dict(H=300, r=r, skin=SK["hashem"], leg=86, torso=72, tw=19, bw=20, shirt="#ECE5D5", sleeve="#ECE5D5", lower="lungi",
             lower_fill="url(#lunH)", hem=-22, feet="#6E5038", face=f, arm_l=(-30, -84), arm_r=(32, -120), tilt=4,
             back='<path d="M 40 -118 L 46 -2" stroke="#3A2E26" stroke-width="7" stroke-linecap="round"/><path d="M 40 -118 L 46 -2" stroke="#7A5638" stroke-width="4" stroke-linecap="round"/>',
             front0=esc('<path d="M -19 {sh} L -6 {sh} L -14 {hip} L -21 {hip} Z" fill="url(#gam)" stroke="#3A2E26" stroke-width="1.5"/>'
                        '<rect x="-20" y="-78" width="10" height="9" fill="#9A876A" stroke="#3A2E26" stroke-width="1.2"/>'
                        '<rect x="6" y="-50" width="10" height="9" fill="#B07A55" stroke="#3A2E26" stroke-width="1.2"/>'
                        '<rect x="-10" y="-34" width="9" height="8" fill="#7D9566" stroke="#3A2E26" stroke-width="1.2"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def hashem_young(o=None, **kw):
    r = 42; f = dict(r=r, skin=SK["hashem"], beard="#2A221D", beard_len=0.15, mustache=True, must_col="#2A221D", eyes="open", mouth="smile",
                     front=hair(r) + gam_band(r)); f.update(o or {})
    c = dict(H=330, r=r, skin=SK["hashem"], leg=96, torso=82, tw=20, bw=20, shirt="#ECE5D5", bare_arms=True, lower="lungi",
             lower_fill="url(#lunH)", hem=-24, feet="#6E5038", face=f, arm_l=(-30, -92), arm_r=(28, -186),
             front=esc('<path d="M 10 -190 L 80 -232 L 84 -225 L 14 -183 Z" fill="#8A5E37" stroke="#3A2E26" stroke-width="1.8"/>'
                       '<path d="M 76 -230 L 90 -204 L 82 -200 L 70 -224 Z" fill="#6A665F" stroke="#3A2E26" stroke-width="1.8"/>'
                       '<rect x="-20" y="-88" width="10" height="9" fill="#9A876A" stroke="#3A2E26" stroke-width="1.2"/>'
                       '<rect x="6" y="-58" width="10" height="9" fill="#B07A55" stroke="#3A2E26" stroke-width="1.2"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def jalil(face=None, **kw):
    r = 48; f = dict(r=r, skin=SK["jalil"], eyes="lazy", brows="flat", mouth="smirk", mustache=True, must_t=0.2, front=hair(r, style="slick"))
    if face: f.update(face)
    c = dict(H=330, r=r, skin=SK["jalil"], leg=92, torso=86, tw=22, bw=24, belly=6, shirt="url(#shirtJ)", sleeve="#D9853A", lower="lungi",
             lower_fill="url(#lunJ)", hem=-58, feet="#3D7FC4", face=f, arm_l=(-34, -88), arm_r=(34, -88),
             front0=esc('<rect x="5" y="{sh}" width="1" height="1" fill="none"/>'),
             front=esc('<rect x="6" y="-160" width="12" height="11" fill="#C97A30" stroke="#3A2E26" stroke-width="1.4"/><rect x="8" y="-168" width="8" height="10" fill="#FFFDF8" stroke="#3A2E26" stroke-width="1.2"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def parul(face=None, **kw):
    r = 42; f = dict(r=r, skin=SK["parul"], brows="angry", mouth="frown", nose_pin=True, mole=True, blush=True, eyes="lid", look=2,
                     front=hair(r, style="bun"))
    c = dict(H=300, r=r, skin=SK["parul"], leg=92, torso=70, tw=18, bw=19, shirt="#3F7D55", sleeve="#3F7D55", lower="saree",
             lower_fill="url(#sari)", border="#3F7D55", feet="#B08A4A", face=f, arm_l=(-28, -92), arm_r=(30, -132),
             front=esc('<path d="M 19 -96 L -4 -162 L -19 -160 L -22 -124 L -12 -132 L 10 -86 Z" fill="url(#sari)" stroke="#3A2E26" stroke-width="1.8"/>'
                       '<path d="M 34 -128 L 44 -148" stroke="#7A5638" stroke-width="2.5"/><ellipse cx="48" cy="-158" rx="12" ry="14" fill="#E3C26F" stroke="#3A2E26" stroke-width="1.8"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def kamal(face=None, **kw):
    r = 44; f = dict(r=r, skin=SK["kamal"], stubble=True, eyes="lid", brows="flat", mouth="flat", front=hair(r, style="side"))
    if face: f.update(face)
    c = dict(H=345, r=r, skin=SK["kamal"], leg=104, torso=86, tw=19, bw=19, shirt="#A9C3DC", sleeve="#A9C3DC", lower="pants",
             lower_fill="#3B3B42", feet="#1E1B18", face=f, arm_l=(-28, -100), arm_r=(28, -100),
             front=esc('<path d="M 16 -186 L -22 -112" stroke="#5A3E26" stroke-width="3.5"/><rect x="-38" y="-118" width="26" height="22" fill="#6E4D31" stroke="#3A2E26" stroke-width="1.8"/>'
                       '<rect x="-19" y="-108" width="38" height="5" fill="#1E1B18"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def roni(face=None, **kw):
    r = 40; f = dict(r=r, skin=SK["roni"], eyes="lazy", brows="angry", mouth="smirk", look=3, front=hair(r, style="spiky"))
    if face: f.update(face)
    c = dict(H=320, r=r, skin=SK["roni"], leg=100, torso=76, tw=16, bw=16, shirt="#2A2824", sleeve="#2A2824", lower="pants",
             lower_fill="#5C7FA8", feet="#F4F1EA", face=f, arm_l=(-26, -100), arm_r=(26, -140),
             front=esc('<path d="M -3 -160 L 5 -160 L 0 -150 L 6 -150 L -4 -136 L -1 -147 L -7 -147 Z" fill="#E3B23C" stroke="#3A2E26" stroke-width="1"/>'
                       '<rect x="20" y="-150" width="10" height="17" fill="#1E1F22" stroke="#3A2E26" stroke-width="1.4"/><rect x="22" y="-148" width="6" height="12" fill="#72C3E6"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def shanto(face=None, **kw):
    r = 40; f = dict(r=r, skin=SK["shanto"], eyes="open", brows="up", mouth="grin", blush=True, look=-2, front=hair(r) + cap_back(r))
    c = dict(H=235, r=r, skin=SK["shanto"], leg=62, torso=54, tw=14, bw=15, shirt="#E3B23C", sleeve="#E3B23C", lower="shorts",
             lower_fill="#7A6A55", feet="#3D7FC4", face=f, arm_l=(-22, -60), arm_r=(22, -60), leg_x=7)
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

def police(face=None, **kw):
    r = 45; f = dict(r=r, skin=SK["police"], eyes="lid", brows="angry", brow_w=3, mouth="flat", mustache=True, must_t=2.0, stubble=True,
                     front=hair(r) + police_cap(r))
    c = dict(H=345, r=r, skin=SK["police"], leg=104, torso=90, tw=23, bw=22, shirt="#5E6774", sleeve="#5E6774", lower="pants",
             lower_fill="#4C5560", feet="#1E1B18", face=f, arm_l=(-32, -104), arm_r=(34, -150),
             front=esc('<rect x="-22" y="-108" width="44" height="6" fill="#1E1B18"/><path d="M -14 -186 l 4 -3 l 4 3 l -4 7 Z" fill="#D8B24E" stroke="#3A2E26" stroke-width="1"/>'
                       '<path d="M 32 -150 L 54 -160 L 56 -154 L 34 -144 Z" fill="#2B2B2E" stroke="#3A2E26" stroke-width="1.4"/><ellipse cx="55" cy="-157" rx="3" ry="4.5" fill="#F6E7A0" stroke="#3A2E26" stroke-width="1.2"/>'))
    c.update({k:v for k,v in kw.items() if k!="face_kw"})
    if "face_kw" in kw: c["face"]=dict(c["face"], **kw["face_kw"])
    if locals().get("face"): c["face"]=dict(c["face"], **locals()["face"])
    return person(c)

# ------------------------------------------------------------- scenes (16:9, 1280x720)
def vignette(id_):
    return (f'<radialGradient id="{id_}" cx="50%" cy="48%" r="70%"><stop offset="55%" stop-color="#000" stop-opacity="0"/>'
            f'<stop offset="100%" stop-color="#0B0806" stop-opacity="0.78"/></radialGradient>')
def bubble(x, y, text, w=None, tail="down"):
    w = w or (len(text)*15 + 40); h = 52
    return (f'<g transform="translate({x} {y})"><path d="M {-w/2} 0 h {w} a 18 18 0 0 1 0 0 v {h} h {-w/2+14} l -10 14 l -4 -14 h {-w/2+-0} Z" fill="none"/>'
            f'<rect x="{-w/2}" y="0" width="{w}" height="{h}" rx="18" fill="#FBF6EC" stroke="{OL}" stroke-width="3"/>'
            f'<path d="M -12 {h-1.5} L 0 {h+16} L 10 {h-1.5}" fill="#FBF6EC" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>'
            f'<rect x="-11" y="{h-4}" width="20" height="5" fill="#FBF6EC"/>'
            f'<text x="0" y="{h/2+9}" text-anchor="middle" font-family="Hind Siliguri, Noto Sans Bengali, sans-serif" font-weight="700" font-size="26" fill="{OL}">{text}</text></g>')
def place(svg_inner, x, y, sc=1.0, flip=False):
    return f'<g transform="translate({x} {y}) scale({-sc if flip else sc} {sc})">{svg_inner}</g>'

def scene_tea():
    bg = ['<rect x="0" y="0" width="1280" height="720" fill="#D9C7A6"/>',
          '<rect x="0" y="0" width="1280" height="250" fill="#E8DFC9"/>']
    for i in range(6): bg.append(R(470+i*140, 40, 100, 80, "#5E7489", 0, 2.5))
    bg.append('<rect x="440" y="140" width="840" height="300" fill="#B8613E"/>')
    for row in range(10):
        off = 0 if row % 2 == 0 else 40
        for col in range(23):
            bg.append(f'<rect x="{440+col*80-off}" y="{140+row*30}" width="78" height="28" fill="#C0694A" stroke="#8E4A33" stroke-width="1.5"/>')
    bg.append('<rect x="0" y="440" width="1280" height="280" fill="#D8C29C"/>')
    # stall
    bg += [R(0, 120, 470, 330, "#4E9A93", 0, 3), *[LN(f"M {x} 120 L {x} 450", "#3F8079", 2) for x in range(30, 470, 40)],
           P("M -10 120 L 490 120 L 460 80 L -10 80 Z", "#8E9AA0", 3), R(30, 88, 300, 30, "#F4EFE6", 4, 2.5),
           f'<text x="180" y="111" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="700" font-size="22" fill="#A23A30">কালুর চা ঘর</text>',
           R(20, 300, 430, 16, "#8A5E37", 0, 2.5)]
    for i, col in enumerate(("#E8B04A", "#C9702E", "#E8B04A")):
        bg.append(R(230+i*60, 245, 44, 55, "#BFD9DB", 4, 2.5) + R(230+i*60, 240, 44, 9, "#C23B30", 2, 2) +
                  "".join(f'<circle cx="{240+i*60+dx}" cy="{270+dy}" r="7" fill="{col}" stroke="{OL}" stroke-width="1.2"/>' for dx, dy in ((4, 0), (20, 10), (8, 20))))
    bg.append(P("M 60 300 L 70 245 L 150 245 L 160 300 Z", "#6E4D31") + E(110, 228, 30, 22, "#A9AFB3") + P("M 138 224 L 175 205 L 170 214 L 140 232 Z", "#A9AFB3"))
    # bench + card table
    bg.append(R(520, 520, 300, 14, "#8A5E37", 0, 2.5) + R(535, 534, 10, 60, "#6E4D31", 0, 2) + R(795, 534, 10, 60, "#6E4D31", 0, 2))
    bg.append(R(820, 500, 300, 12, "#3F7D55", 0, 2.5) + R(840, 512, 10, 82, "#6E4D31", 0, 2) + R(1090, 512, 10, 82, "#6E4D31", 0, 2))
    for i in range(6): bg.append(f'<rect x="{870+i*36}" y="{490+(i%2)*3}" width="22" height="9" fill="#FBF6EC" stroke="{OL}" stroke-width="1.4" transform="rotate({(i-3)*5} {881+i*36} 495)"/>')
    figs = place(jalil(dict(eyes="lazy", mouth="smile")), 690, 610, 1.45) + place(roni(dict(eyes="lazy")), 1010, 610, 1.3)
    figs += place(hashem(dict(brows="sad", mouth="frown", eyes="sad")), 300, 680, 1.55)
    txt = bubble(470, 70, "জলিল, পড়ায় মন দে বাপ।")
    return bg, figs, txt

def scene_night():
    bg = ['<rect width="1280" height="720" fill="#2E3446"/>']
    for x, y in ((150, 80), (420, 50), (900, 90), (1150, 60), (700, 40)): bg.append(f'<circle cx="{x}" cy="{y}" r="2" fill="#EDE6C8"/>')
    bg.append(E(1080, 120, 40, 40, "#EDE6C8", 0))
    bg.append(P("M 120 220 L 1160 220 L 1220 300 L 60 300 Z", "#7E8A93"))
    bg.append(R(120, 300, 1040, 300, "#8D7A62", 0, 3))
    for x in range(140, 1160, 40): bg.append(LN(f"M {x} 300 L {x} 600", "#7A6852", 2))
    bg.append(R(250, 360, 120, 240, "#5A4632", 0, 3) + R(860, 370, 140, 110, "#3B3A40", 0, 3))
    for x in (885, 910, 935, 960, 985): bg.append(LN(f"M {x} 370 L {x} 480", "#26252A", 3))
    bg.append('<rect x="0" y="600" width="1280" height="120" fill="#5B4E3D"/>')
    bg.append('<radialGradient id="lamp" cx="610" cy="470" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F6C86A" stop-opacity="0.55"/><stop offset="1" stop-color="#F6C86A" stop-opacity="0"/></radialGradient>')
    bg.append('<rect width="1280" height="720" fill="url(#lamp)"/>')
    # chair, stool, kupi, notebook
    bg.append(R(470, 470, 120, 14, "#8A5E37", 0, 2.5) + R(475, 380, 12, 210, "#7A5232", 0, 2) + R(573, 484, 12, 106, "#7A5232", 0, 2) + R(478, 484, 10, 106, "#7A5232", 0, 2))
    bg.append(R(640, 520, 90, 12, "#8A5E37", 0, 2.5) + R(650, 532, 8, 58, "#6E4D31", 0, 2) + R(712, 532, 8, 58, "#6E4D31", 0, 2))
    bg.append(P("M 662 520 L 668 488 L 692 488 L 698 520 Z", "#8A8F96") + P("M 680 488 Q 672 470 680 455 Q 688 470 680 488 Z", "#F6B84A", 1.5))
    figs = place(hashem(dict(eyes="lid", brows="sad", mouth="flat", look=3)), 535, 600, 1.5)
    figs += '<g transform="translate(610 400) rotate(-8) scale(1.2)"><rect x="0" y="0" width="54" height="40" fill="#8A5E37" stroke="#3A2E26" stroke-width="2.2"/><rect x="5" y="4" width="44" height="32" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.2"/>' + "".join(f'<path d="M 10 {12+i*7} h 32" stroke="#9A8C74" stroke-width="1.2"/>' for i in range(3)) + '</g>'
    txt = (f'<text x="640" y="680" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-size="30" font-weight="600" fill="#F3EAD3">খালি রাতে কুপির আলোয় আব্বা খাতাটা খুইলা লেখতো।</text>')
    return bg, figs, txt

def scene_dinner():
    bg = ['<rect width="1280" height="720" fill="#C8D0B6"/>']
    for x in range(0, 1280, 70): bg.append(LN(f"M {x} 0 L {x} 470", "#B5BEA2", 2))
    bg.append(R(120, 120, 130, 350, "#6E4D31", 0, 3) + E(232, 300, 5, 5, "#C9A15A", 1.5))
    bg.append(R(1000, 110, 180, 120, "#5E7489", 0, 3) + "".join(LN(f"M {x} 110 L {x} 230", "#3E4F5F", 3) for x in (1036, 1072, 1108, 1144)))
    bg.append(E(860, 80, 40, 40, "#F4EFE6", 3) + LN("M 860 80 L 860 55 M 860 80 L 878 88", OL, 3) + E(860, 80, 3, 3, OL, 0))
    bg.append('<rect x="0" y="470" width="1280" height="250" fill="#B4614A"/>')
    # floor mat + plates
    bg.append(R(330, 560, 620, 60, "#D9B44A", 6, 2.5) + "".join(LN(f"M {x} 562 L {x} 618", "#B8932F", 2) for x in range(350, 950, 30)))
    bg.append(E(560, 588, 46, 14, "#E6E2DA", 2.5) + E(560, 584, 30, 8, "#F7F3EA", 1.5) + E(760, 588, 46, 14, "#E6E2DA", 2.5) + E(760, 584, 30, 8, "#F7F3EA", 1.5))
    figs = place(kamal(dict(brows="angry", mouth="shout", eyes="lid")), 470, 670, 1.5)
    figs += place(hashem(dict(brows="sad", mouth="flat", eyes="sad", look=-3)), 880, 670, 1.5, flip=True)
    txt = bubble(470, 40, "আব্বা, একটু চুপ থাকেন না!", w=420)
    return bg, figs, txt

def scene_svg(key, fn, label):
    bg, figs, txt = fn()
    d = DEFS.replace('id="', f'id="{key}_') + vignette(f"{key}_vig")
    body = ("".join(bg) + figs + txt).replace("url(#", f"url(#{key}_").replace(f"url(#{key}_lamp)", "url(#lamp)")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720" role="img" aria-label="{label}">'
            f"<defs>{d}</defs>{body}<rect width=\"1280\" height=\"720\" fill=\"url(#{key}_vig)\"/></svg>")

FIGS = [("hashem", "হাশেম মিয়া", hashem), ("jalil", "জলিল", jalil), ("parul", "পারুল", parul), ("kamal", "কামাল", kamal),
        ("roni", "রনি", roni), ("shanto", "শান্ত", shanto), ("police", "পুলিশ", police), ("hashem_young", "হাশেম মিয়া যুবক বয়সে", hashem_young)]
HEADS = [("h_hope", "আশার হাসি", lambda: hashem(dict(mouth="smile", brows="up", eyes="closed"))),
         ("h_silent", "কষ্ট চেপে নীরবতা", lambda: hashem(dict(mouth="flat", eyes="sad", look=-3))),
         ("h_worry", "দুশ্চিন্তা", lambda: hashem(dict(mouth="frown", eyes="open"))),
         ("h_last", "শেষ নিঃশ্বাস", lambda: hashem(dict(mouth="open", eyes="closed"))),
         ("j_angry", "বিরক্ত", lambda: jalil(dict(mouth="shout", brows="angry", eyes="lid"))),
         ("j_cry", "অনুশোচনার কান্না", lambda: jalil(dict(mouth="cry", brows="sad", eyes="closed", tears=2))),
         ("k_snap", "ক্লান্ত রাগ", lambda: kamal(dict(mouth="shout", brows="angry"))),
         ("k_regret", "অনুশোচনা", lambda: kamal(dict(mouth="frown", brows="sad", eyes="sad", look=-3))),
         ("r_scared", "থানায় ভীত", lambda: roni(dict(mouth="open", brows="up", eyes="open"))),
         ("r_sorry", "ক্ষমা চাওয়া", lambda: roni(dict(mouth="cry", brows="sad", eyes="sad", tears=1)))]
SCENES = [("scene_tea", "দৃশ্য: চায়ের দোকানে জলিল", scene_tea), ("scene_night", "দৃশ্য: রাতে খাতা লেখা", scene_night),
          ("scene_dinner", "দৃশ্য: আব্বা, একটু চুপ থাকেন না", scene_dinner)]

def fig_svg(key, label, fn):
    d = DEFS.replace('id="', f'id="{key}_')
    inner = fn().replace("url(#", f"url(#{key}_")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -400 200 410" width="200" height="410" role="img" aria-label="{label}">'
            f"<defs>{d}</defs>{inner}</svg>")
def head_svg(key, label, fn):
    d = DEFS.replace('id="', f'id="{key}_')
    inner = fn().replace("url(#", f"url(#{key}_")
    y0 = LAST_HY - LAST_R*1.55
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-75 {y0:.0f} 150 160" width="150" height="160" role="img" aria-label="{label}">'
            f"<defs>{d}</defs>{inner}</svg>")

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, n, fn in FIGS: open(f"{out}/{k}.svg", "w", encoding="utf-8").write(fig_svg(k, n, fn))
    for k, n, fn in HEADS: open(f"{out}/{k}.svg", "w", encoding="utf-8").write(head_svg(k, n, fn))
    for k, n, fn in SCENES: open(f"{out}/{k}.svg", "w", encoding="utf-8").write(scene_svg(k, fn, n))
    html = "<html><head><link href='https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@600;700&display=swap' rel='stylesheet'></head><body style='background:#F3EBDD;margin:0;padding:12px'><div style='display:flex;align-items:flex-end;gap:4px;border-bottom:3px solid #333'>"
    html += "".join(f"<img src='{k}.svg' width='170'>" for k, *_ in FIGS)
    html += "</div><div style='display:flex;gap:6px;margin:8px 0'>" + "".join(f"<img src='{k}.svg' width='120'>" for k, *_ in HEADS) + "</div>"
    html += "<div style='display:flex;gap:8px'>" + "".join(f"<img src='{k}.svg' width='460'>" for k, *_ in SCENES) + "</div></body></html>"
    open(f"{out}/preview.html", "w", encoding="utf-8").write(html)
