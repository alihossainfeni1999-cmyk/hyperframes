import sys
OL = "#2A2620"   # outline
SW = 3

def P(d, fill, sw=SW, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{OL}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def E(cx, cy, rx, ry, fill, sw=SW, extra=""):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{OL}" stroke-width="{sw}" {extra}/>'
def C(cx, cy, r, fill, sw=SW, extra=""):
    return E(cx, cy, r, r, fill, sw, extra)
def L(x1, y1, x2, y2, col=OL, w=SW, extra=""):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" {extra}/>'
def G(inner, tr=""):
    return f'<g transform="{tr}">{inner}</g>' if tr else f"<g>{inner}</g>"

def darker(hexc, f=0.78):
    h = hexc.lstrip("#"); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return "#%02x%02x%02x" % (int(r*f), int(g*f), int(b*f))

# ---------------------------------------------------------------- head
def head(o):
    """Head centred at (0,0). o: dict of options."""
    r = o.get("r", 40); sk = o["skin"]; s = []
    hb = o.get("hair_back")
    if hb: s.append(hb)
    s.append(E(-r*0.97, 6, 8, 12, sk)); s.append(E(r*0.97, 6, 8, 12, sk))
    s.append(E(0, 0, r*0.95, r*1.05, sk))
    if o.get("stubble"):
        s.append(f'<path d="M {-r*0.8} {r*0.25} Q 0 {r*1.45} {r*0.8} {r*0.25} Q 0 {r*0.75} {-r*0.8} {r*0.25} Z" fill="{darker(sk,0.86)}" opacity="0.8"/>')
    if o.get("beard"):
        bc = o["beard"]; big = o.get("beard_big", 1.0)
        s.append(P(f"M {-r*0.93} {-r*0.05} Q {-r*0.95} {r*(0.9+0.4*big)} 0 {r*(1.15+0.35*big)} Q {r*0.95} {r*(0.9+0.4*big)} {r*0.93} {-r*0.05} "
                   f"Q {r*0.7} {r*0.55} {r*0.35} {r*0.42} Q 0 {r*0.62} {-r*0.35} {r*0.42} Q {-r*0.7} {r*0.55} {-r*0.93} {-r*0.05} Z", bc))
    if o.get("wrinkles"):
        for i, y in enumerate((-r*0.55, -r*0.43)):
            s.append(f'<path d="M {-r*0.35} {y} Q 0 {y-5} {r*0.35} {y}" fill="none" stroke="{darker(sk,0.7)}" stroke-width="2" stroke-linecap="round"/>')
    ex = r*0.36; ey = -r*0.02
    eyes = o.get("eyes", "open")
    for sx in (-1, 1):
        x = sx*ex
        if o.get("dark_circles"):
            s.append(f'<path d="M {x-10} {ey+11} Q {x} {ey+18} {x+10} {ey+11}" fill="none" stroke="{darker(sk,0.62)}" stroke-width="2.5" stroke-linecap="round"/>')
        if eyes == "closed":
            s.append(f'<path d="M {x-9} {ey+2} Q {x} {ey+9} {x+9} {ey+2}" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
        elif eyes == "happy":
            s.append(f'<path d="M {x-9} {ey+4} Q {x} {ey-6} {x+9} {ey+4}" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
        else:
            s.append(E(x, ey, 8.5, 10, "#FFFFFF", 2.2))
            dx = o.get("look", 0)
            s.append(f'<circle cx="{x+dx}" cy="{ey+1.5}" r="5.2" fill="{OL}"/><circle cx="{x+dx+1.8}" cy="{ey-0.8}" r="1.6" fill="#fff"/>')
            if eyes == "lazy":
                s.append(f'<path d="M {x-10} {ey-11} L {x+10} {ey-11} L {x+10} {ey+1} Q {x} {ey-2} {x-10} {ey+1} Z" fill="{sk}"/>')
                s.append(f'<path d="M {x-9.5} {ey+0.5} Q {x} {ey-2.5} {x+9.5} {ey+0.5}" fill="none" stroke="{OL}" stroke-width="2.6" stroke-linecap="round"/>')
        b = o.get("brows", "flat"); by = ey - 17; bw = 3.6 if o.get("thick_brows") else 3
        bcol = o.get("brow_col", OL)
        if b == "flat":   d = f"M {x-10} {by} Q {x} {by-3} {x+10} {by}"
        elif b == "angry": d = f"M {x-10*sx} {by+5} L {x+10*sx} {by-3}"
        elif b == "sad":  d = f"M {x-10*sx} {by-5} L {x+10*sx} {by+2}"
        elif b == "up":   d = f"M {x-10} {by-2} Q {x} {by-10} {x+10} {by-2}"
        s.append(f'<path d="{d}" fill="none" stroke="{bcol}" stroke-width="{bw}" stroke-linecap="round"/>')
        if o.get("tears") and sx == -1 or (o.get("tears") == 2):
            s.append(f'<path d="M {x+4} {ey+12} Q {x+9} {ey+22} {x+4} {ey+26} Q {x-1} {ey+22} {x+4} {ey+12} Z" fill="#7FB3D9" stroke="#4A7FA8" stroke-width="1.5"/>')
    s.append(f'<path d="M -2 {r*0.12} Q 4 {r*0.33} -4 {r*0.36}" fill="none" stroke="{darker(sk,0.6)}" stroke-width="2.6" stroke-linecap="round"/>')
    if o.get("blush"):
        for sx in (-1, 1):
            s.append(f'<ellipse cx="{sx*r*0.55}" cy="{r*0.3}" rx="8" ry="5" fill="#E07A6A" opacity="0.45"/>')
    my = r*0.56; m = o.get("mouth", "smile"); mc = "#7A2E26"
    if m == "smile":  s.append(f'<path d="M -12 {my-2} Q 0 {my+9} 12 {my-2}" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
    elif m == "flat": s.append(f'<path d="M -10 {my} L 10 {my}" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
    elif m == "frown": s.append(f'<path d="M -11 {my+4} Q 0 {my-5} 11 {my+4}" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
    elif m == "smirk": s.append(f'<path d="M -10 {my+1} Q 3 {my+3} 13 {my-6}" fill="none" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
    elif m == "open":  s.append(E(0, my+2, 8, 9, mc, 2.5))
    elif m == "shout": s.append(P(f"M -14 {my-4} Q 0 {my-8} 14 {my-4} Q 10 {my+14} 0 {my+14} Q -10 {my+14} -14 {my-4} Z", mc, 2.5))
    elif m == "grin":
        s.append(P(f"M -15 {my-4} Q 0 {my-2} 15 {my-4} Q 12 {my+12} 0 {my+12} Q -12 {my+12} -15 {my-4} Z", mc, 2.5))
        gap = o.get("tooth_gap")
        if gap:
            s.append(f'<path d="M -12 {my-3} L -2 {my-3} L -2 {my+3} L -12 {my+2} Z M 2 {my-3} L 12 {my-3} L 12 {my+2} L 2 {my+3} Z" fill="#fff"/>')
        else:
            s.append(f'<path d="M -12 {my-3} L 12 {my-3} L 11 {my+3} L -11 {my+3} Z" fill="#fff"/>')
    elif m == "cry":
        s.append(P(f"M -13 {my+6} Q 0 {my-8} 13 {my+6} Q 0 {my+2} -13 {my+6} Z", mc, 2.5))
    if o.get("mustache"):
        mcol = o.get("mustache_col", OL); t = o.get("mustache_thick", 1)
        s.append(f'<path d="M -16 {my-3} Q -8 {my-12-3*t} 0 {my-8} Q 8 {my-12-3*t} 16 {my-3} Q 8 {my-7} 0 {my-5} Q -8 {my-7} -16 {my-3} Z" fill="{mcol}" stroke="{OL}" stroke-width="1.5"/>')
    if o.get("nose_pin"):
        s.append(f'<circle cx="7" cy="{r*0.33}" r="2.6" fill="#E8B83A" stroke="{OL}" stroke-width="1"/>')
    if o.get("betel"):
        s.append(f'<path d="M -6 {my+3} Q 0 {my+6} 6 {my+3}" fill="none" stroke="#A3332B" stroke-width="2"/>')
    hf = o.get("hair_front")
    if hf: s.append(hf)
    if o.get("top"): s.append(o["top"])
    return "".join(s)

# hair helpers (head-local coordinates, r=40 default)
def hair_side_white(r=40):
    c = "#EDEAE3"
    return (P(f"M {-r*0.95} {-r*0.05} Q {-r*1.05} {-r*0.6} {-r*0.6} {-r*0.72} L {-r*0.75} {-r*0.2} Z", c, 2) +
            P(f"M {r*0.95} {-r*0.05} Q {r*1.05} {-r*0.6} {r*0.6} {-r*0.72} L {r*0.75} {-r*0.2} Z", c, 2))
def tupi(r=40, col="#F7F4EC"):
    return (P(f"M {-r*0.78} {-r*0.62} Q {-r*0.7} {-r*1.18} 0 {-r*1.2} Q {r*0.7} {-r*1.18} {r*0.78} {-r*0.62} Q 0 {-r*0.78} {-r*0.78} {-r*0.62} Z", col) +
            f'<path d="M {-r*0.5} {-r*0.85} Q 0 {-r*0.95} {r*0.5} {-r*0.85}" fill="none" stroke="#C9C2B2" stroke-width="2" stroke-dasharray="3 4"/>')
def hair_black_full(r=40, part=False, col="#1F1B18"):
    if part:
        return P(f"M {-r*0.95} {r*0.05} Q {-r*1.1} {-r*1.15} {-r*0.1} {-r*1.12} Q {r*0.9} {-r*1.15} {r*0.98} {-r*0.1} "
                 f"Q {r*0.75} {-r*0.55} {r*0.1} {-r*0.62} Q {-r*0.15} {-r*0.85} {-r*0.3} {-r*0.6} Q {-r*0.75} {-r*0.5} {-r*0.95} {r*0.05} Z", col)
    return P(f"M {-r*0.97} {r*0.05} Q {-r*1.12} {-r*1.15} 0 {-r*1.15} Q {r*1.12} {-r*1.15} {r*0.97} {r*0.05} "
             f"Q {r*0.8} {-r*0.55} {r*0.2} {-r*0.62} Q 0 {-r*0.5} {-r*0.25} {-r*0.64} Q {-r*0.8} {-r*0.55} {-r*0.97} {r*0.05} Z", col)
def hair_slick(r=40, col="#141210"):
    return (P(f"M {-r*0.96} {r*0.0} Q {-r*1.05} {-r*1.12} 0 {-r*1.14} Q {r*1.05} {-r*1.12} {r*0.96} {r*0.0} Q {r*0.85} {-r*0.6} 0 {-r*0.66} Q {-r*0.85} {-r*0.6} {-r*0.96} {r*0.0} Z", col) +
            "".join(f'<path d="M {x} {-r*1.08} Q {x+6} {-r*0.85} {x+4} {-r*0.68}" fill="none" stroke="#4A4540" stroke-width="2"/>' for x in (-18, -4, 10)))
def hair_spiky(r=40, col="#141210"):
    pts = [(-r*0.97, r*0.05), (-r*1.15, -r*0.7), (-r*0.75, -r*0.85), (-r*0.85, -r*1.35), (-r*0.35, -r*1.05), (-r*0.25, -r*1.55),
           (r*0.1, -r*1.1), (r*0.35, -r*1.55), (r*0.5, -r*1.0), (r*0.95, -r*1.3), (r*0.85, -r*0.8), (r*1.15, -r*0.65), (r*0.97, r*0.05),
           (r*0.8, -r*0.5), (r*0.2, -r*0.6), (-r*0.3, -r*0.5), (-r*0.8, -r*0.5)]
    return P("M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z", col)
def cap_backwards(r=44, col="#3F7D4E"):
    return (P(f"M {r*0.2} {-r*0.85} Q {r*0.9} {-r*1.25} {r*1.35} {-r*1.0} Q {r*1.1} {-r*0.82} {r*0.55} {-r*0.72} Z", darker(col, 0.8)) +
            P(f"M {-r*0.95} {-r*0.35} Q {-r*1.0} {-r*1.2} 0 {-r*1.2} Q {r*1.0} {-r*1.2} {r*0.95} {-r*0.35} Q 0 {-r*0.55} {-r*0.95} {-r*0.35} Z", col) +
            f'<circle cx="0" cy="{-r*1.17}" r="4" fill="{darker(col,0.7)}"/>' +
            P(f"M {-r*0.3} {-r*0.5} Q {-r*0.1} {-r*0.3} {-r*0.45} {-r*0.18}", "none", 2.5))
def police_cap(r=40):
    return (P(f"M {-r*0.98} {-r*0.45} L {-r*1.05} {-r*1.05} Q 0 {-r*1.5} {r*1.05} {-r*1.05} L {r*0.98} {-r*0.45} Z", "#4A525C") +
            P(f"M {-r*1.0} {-r*0.48} Q 0 {-r*0.62} {r*1.0} {-r*0.48} L {r*0.9} {-r*0.3} Q 0 {-r*0.4} {-r*0.9} {-r*0.3} Z", "#1E1F22") +
            C(0, -r*0.85, 7, "#E0B84A", 2))
def gamchha_head(r=40):
    return (P(f"M {-r*1.0} {-r*0.45} Q 0 {-r*0.75} {r*1.0} {-r*0.45} L {r*0.98} {-r*0.72} Q 0 {-r*1.02} {-r*0.98} {-r*0.72} Z", "url(#gam_y)") +
            P(f"M {r*0.95} {-r*0.6} q 18 4 22 20 q -14 -2 -22 -8 Z", "url(#gam_y)", 2))
def bun(r=40, col="#1F1B18"):
    return C(r*0.55, -r*0.95, r*0.36, col) + P(f"M {-r*0.97} {r*0.1} Q {-r*1.1} {-r*1.15} 0 {-r*1.12} Q {r*1.1} {-r*1.15} {r*0.97} {r*0.1} Q {r*0.7} {-r*0.6} 0 {-r*0.62} Q {-r*0.7} {-r*0.6} {-r*0.97} {r*0.1} Z", col)

# ---------------------------------------------------------------- body pieces
def arm(x0, y0, x1, y1, sleeve, skin, sleeve_len=0.35, w=17):
    """Arm from shoulder (x0,y0) to hand (x1,y1)."""
    sx = x0 + (x1-x0)*sleeve_len; sy = y0 + (y1-y0)*sleeve_len
    out = [L(x0, y0, x1, y1, OL, w+6), L(x0, y0, x1, y1, skin, w)]
    if sleeve:
        out += [L(x0, y0, sx, sy, OL, w+12), L(x0, y0, sx, sy, sleeve, w+6)]
    out.append(C(x1, y1+4, w*0.62, skin, 2.5))
    return "".join(out)

def legs(xl, xr, ytop, ybot, col, w=18):
    return L(xl, ytop, xl, ybot, OL, w+6) + L(xl, ytop, xl, ybot, col, w) + L(xr, ytop, xr, ybot, OL, w+6) + L(xr, ytop, xr, ybot, col, w)

def feet(xl, xr, y, col, kind="sandal"):
    if kind == "shoe":
        return E(xl-6, y-6, 19, 9, col) + E(xr+6, y-6, 19, 9, col)
    if kind == "sneaker":
        return (P(f"M {xl-24} {y} Q {xl-26} {y-16} {xl-8} {y-17} L {xl+10} {y-12} Q {xl+14} {y} {xl+8} {y} Z", col) +
                P(f"M {xr+24} {y} Q {xr+26} {y-16} {xr+8} {y-17} L {xr-10} {y-12} Q {xr-14} {y} {xr-8} {y} Z", col) +
                L(xl-24, y-3, xl+12, y-3, "#C23B30", 3) + L(xr-12, y-3, xr+24, y-3, "#C23B30", 3))
    return (E(xl-5, y-3, 18, 5, col, 2) + E(xr+5, y-3, 18, 5, col, 2))

def figure(H, inner, w=240):
    """Wrap a figure drawn with feet at y=0, top near -H, in a fixed-scale svg."""
    return inner

def svg(key, inner, label, defs="", vb_w=300, vb_h=560, px_w=None):
    pw = px_w or vb_w*0.62; ph = vb_h*0.62
    return (f'<svg viewBox="{-vb_w/2} {-vb_h+20} {vb_w} {vb_h}" width="{pw:.0f}" height="{ph:.0f}" role="img" aria-label="{label}">'
            f"<defs>{defs}</defs>{inner}</svg>")

def check(id_, base, line, size=12, op=0.55):
    return (f'<pattern id="{id_}" width="{size}" height="{size}" patternUnits="userSpaceOnUse">'
            f'<rect width="{size}" height="{size}" fill="{base}"/>'
            f'<rect width="{size}" height="{size/3:.1f}" fill="{line}" opacity="{op}"/><rect width="{size/3:.1f}" height="{size}" fill="{line}" opacity="{op}"/></pattern>')

# ---------------------------------------------------------------- characters
DEFS = (check("lun_h", "#3E6B6A", "#6E9C8F", 14) + check("lun_j", "#4B4F8A", "#7F84BE", 14) +
        check("gam_y", "#F4EFE6", "#B23A3A", 10, 0.75) +
        '<pattern id="dots_j" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#D9822B"/>'
        '<circle cx="5" cy="5" r="3" fill="#F2C14E"/><circle cx="14" cy="13" r="2.5" fill="#9E4E14"/></pattern>'
        '<pattern id="sari" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#B83A78"/>'
        '<circle cx="11" cy="11" r="3" fill="#E77FB0"/></pattern>')

def patch(x, y, w, h, col, rot=0):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}" stroke="{OL}" stroke-width="2"/>'
            f'<rect x="{x+3}" y="{y+3}" width="{w-6}" height="{h-6}" fill="none" stroke="#F4EFE6" stroke-width="1.5" stroke-dasharray="3 3"/></g>')

def hashem_old(expr=None):
    sk = "#8D5A3B"; r = 40
    H = 420; hy = -H + r*1.1; sh = hy + r + 18; hip = -H*0.47
    s = []
    # stick (behind hand)
    s.append(L(78, sh+70, 92, 0, "#6B4A2E", 8) )
    s.append(feet(-22, 22, 0, "#6B4A2E"))
    s.append(legs(-20, 20, hip+40, -6, sk, 15))
    # lungi
    s.append(P(f"M -44 {hip-10} L 44 {hip-10} L 52 -26 Q 0 -18 -52 -26 Z", "url(#lun_h)"))
    s.append(patch(-38, hip+30, 24, 22, "#8C7A5B", -8) + patch(12, hip+70, 22, 20, "#A06A48", 6) + patch(-20, -70, 20, 18, "#6E8A5A", -4))
    s.append(L(-44, hip-4, 44, hip-4, darker("#3E6B6A", 0.7), 4))
    # fatua torso (slight stoop: shoulders rounded)
    s.append(P(f"M -46 {sh} Q -56 {sh+40} -48 {hip+10} L 48 {hip+10} Q 56 {sh+40} 46 {sh} Q 0 {sh-14} -46 {sh} Z", "#EDE6D6"))
    s.append(L(0, sh-4, 0, sh+40, "#B9AE98", 2))
    for i in range(3): s.append(C(0, sh+10+i*12, 2.4, "#B9AE98", 1))
    s.append(P(f"M -14 {hip-30} h 20 v 18 h -20 Z", "#E2D9C5", 2))  # pocket
    # gamchha over left shoulder
    s.append(P(f"M -50 {sh+4} Q -30 {sh-12} -8 {sh-4} L -26 {sh+90} L -46 {sh+86} Z", "url(#gam_y)", 2.5))
    # arms
    s.append(arm(-46, sh+8, -62, hip+18, "#EDE6D6", sk, 0.42, 15))
    s.append(arm(46, sh+8, 76, sh+66, "#EDE6D6", sk, 0.42, 15))
    s.append(L(84, sh+50, 74, sh+82, "#6B4A2E", 8))  # stick over hand
    s.append(L(0, sh-14, 0, hy+r-4, OL, 26) + L(0, sh-14, 0, hy+r-4, sk, 20))  # neck
    o = dict(r=r, skin=sk, beard="#F2EFE8", beard_big=1.0, mustache=True, mustache_col="#F2EFE8", wrinkles=True,
             brows="sad", brow_col="#EDEAE3", thick_brows=True, mouth="smile", hair_front=hair_side_white(r), top=tupi(r))
    if expr: o.update(expr)
    s.append(G(head(o), f"translate(4 {hy+6}) rotate(6)"))
    return "".join(s)

def hashem_young():
    sk = "#8D5A3B"; r = 40
    H = 480; hy = -H + r*1.1; sh = hy + r + 18; hip = -H*0.47
    s = []
    s.append(feet(-22, 22, 0, "#6B4A2E"))
    s.append(legs(-20, 20, hip+40, -6, sk, 16))
    s.append(P(f"M -44 {hip-10} L 44 {hip-10} L 52 -30 Q 0 -22 -52 -30 Z", "url(#lun_h)"))
    s.append(patch(-38, hip+30, 24, 22, "#8C7A5B", -8) + patch(12, hip+70, 22, 20, "#A06A48", 6) + patch(-20, -76, 20, 18, "#6E8A5A", -4))
    s.append(L(-44, hip-4, 44, hip-4, darker("#3E6B6A", 0.7), 4))
    # vest
    s.append(P(f"M -40 {sh} Q -50 {sh+40} -44 {hip+10} L 44 {hip+10} Q 50 {sh+40} 40 {sh} Q 0 {sh+22} -40 {sh} Z", "#EDE6D6"))
    # plough over right shoulder
    s.append(P(f"M 20 {sh-14} L 118 {sh-60} L 124 {sh-50} L 26 {sh-2} Z", "#8A5A32", 2.5))
    s.append(P(f"M 112 {sh-58} L 132 {sh-20} L 120 {sh-16} L 104 {sh-50} Z", "#5E5A55", 2.5))
    s.append(arm(-40, sh+8, -58, hip+16, None, sk, 0.0, 17))
    s.append(arm(40, sh+8, 52, sh-14, None, sk, 0.0, 17))
    s.append(L(0, sh-4, 0, hy+r-4, OL, 26) + L(0, sh-4, 0, hy+r-4, sk, 20))
    o = dict(r=r, skin=sk, beard="#1F1B18", beard_big=0.2, mustache=True, mustache_col="#1F1B18",
             brows="flat", thick_brows=True, mouth="smile", hair_front=hair_black_full(r), top=gamchha_head(r))
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def jalil(expr=None):
    sk = "#9A6440"; r = 41
    H = 470; hy = -H + r*1.1; sh = hy + r + 16; hip = -H*0.45; knee = -110
    s = []
    s.append(feet(-26, 26, 0, "#3D7FC4"))
    s.append(legs(-24, 24, hip+20, -6, sk, 19))
    s.append(P(f"M -64 {hip-6} L 64 {hip-6} L 60 {knee} Q 0 {knee+10} -60 {knee} Z", "url(#lun_j)"))
    s.append(P(f"M -62 {knee-14} Q 0 {knee-2} 62 {knee-14} L 60 {knee} Q 0 {knee+10} -60 {knee} Z", darker("#4B4F8A", 0.85)))
    # shirt with belly
    s.append(P(f"M -50 {sh} Q -62 {sh+30} -66 {sh+80} Q -76 {hip+10} -58 {hip+20} Q 0 {hip+44} 58 {hip+20} Q 76 {hip+10} 66 {sh+80} Q 62 {sh+30} 50 {sh} Q 0 {sh-12} -50 {sh} Z", "url(#dots_j)"))
    s.append(P(f"M -16 {sh-8} L 0 {sh+18} L 16 {sh-8}", "none", 2.5))
    s.append(L(0, sh+18, 0, hip+34, "#9E4E14", 2))
    s.append(P(f"M 14 {sh+26} h 26 v 26 h -26 Z", "#C9701F", 2))  # pocket
    s.append(P(f"M 18 {sh+14} h 16 v 18 h -16 Z", "#FFFDF8", 2) + C(26, sh+22, 3, "#C23B30", 0))  # cards
    s.append(arm(-52, sh+10, -80, hip+8, "#D9822B", sk, 0.4, 19))
    s.append(arm(52, sh+10, 80, hip+8, "#D9822B", sk, 0.4, 19))
    s.append(L(0, sh-6, 0, hy+r-4, OL, 30) + L(0, sh-6, 0, hy+r-4, sk, 24))
    o = dict(r=r, skin=sk, eyes="lazy", brows="flat", mouth="smirk", mustache=True, mustache_thick=0.3, betel=True,
             hair_front=hair_slick(r), blush=False)
    if expr: o.update(expr)
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def parul():
    sk = "#A06A48"; r = 39
    H = 418; hy = -H + r*1.1; sh = hy + r + 16; hip = -H*0.46
    s = []
    s.append(E(-18, -4, 16, 5, "#C9A15A", 2) + E(18, -4, 16, 5, "#C9A15A", 2))
    # saree skirt
    s.append(P(f"M -46 {hip-10} L 46 {hip-10} Q 60 -60 58 -8 L -58 -8 Q -60 -60 -46 {hip-10} Z", "url(#sari)"))
    s.append(P(f"M -58 -24 L 58 -24 L 58 -8 L -58 -8 Z", "#3F8F5A", 2.5))
    s.append(L(-58, -18, 58, -18, "#E8B83A", 2))
    # pleats
    for x in (-6, 6, 18): s.append(L(x, hip+10, x+4, -26, darker("#B83A78", 0.75), 2))
    # blouse + torso
    s.append(P(f"M -42 {sh} Q -52 {sh+40} -46 {hip-4} L 46 {hip-4} Q 52 {sh+40} 42 {sh} Q 0 {sh-12} -42 {sh} Z", "#3F8F5A"))
    # anchal across from right hip to left shoulder
    s.append(P(f"M 46 {hip-6} L -10 {sh-6} L -44 {sh+2} L -50 {sh+60} L -30 {sh+40} L 30 {hip+20} Z", "url(#sari)"))
    s.append(P(f"M -44 {sh+2} L -50 {sh+60} L -40 {sh+52} L -34 {sh+4} Z", "#3F8F5A", 2))
    s.append(arm(-44, sh+8, -62, hip+10, "#3F8F5A", sk, 0.28, 15))
    s.append(arm(44, sh+8, 66, sh+40, "#3F8F5A", sk, 0.28, 15))
    for sx, hx, hy2 in ((-1, -60, hip-6), (1, 62, sh+30)):
        for i, c in enumerate(("#C23B30", "#E8B83A", "#2E7DBA", "#C23B30")):
            s.append(f'<ellipse cx="{hx}" cy="{hy2+i*4}" rx="10" ry="3" fill="none" stroke="{c}" stroke-width="2.5"/>')
    # hand fan
    s.append(L(70, sh+40, 92, sh+6, "#8A5A32", 4) + E(100, sh-14, 22, 26, "#E9C46A", 2.5))
    s.append(f'<path d="M 100 {sh+12} L 100 {sh-40} M 82 {sh-2} L 118 {sh-26} M 82 {sh-26} L 118 {sh-2}" stroke="#B08A3A" stroke-width="1.5"/>')
    s.append(L(0, sh-6, 0, hy+r-4, OL, 24) + L(0, sh-6, 0, hy+r-4, sk, 18))
    o = dict(r=r, skin=sk, brows="angry", mouth="frown", nose_pin=True, look=2, hair_front=bun(r))
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def kamal(expr=None):
    sk = "#8F6145"; r = 39
    H = 500; hy = -H + r*1.1; sh = hy + r + 18; hip = -H*0.47
    s = []
    s.append(feet(-18, 18, 0, "#1E1B18", "shoe"))
    s.append(P(f"M -34 {hip} L 34 {hip} L 30 -8 L 6 -8 L 0 {hip+60} L -6 -8 L -30 -8 Z", "#3A3A40"))
    s.append(P(f"M -38 {sh} Q -44 {sh+40} -36 {hip+6} L 36 {hip+6} Q 44 {sh+40} 38 {sh} Q 0 {sh-10} -38 {sh} Z", "#A9C4E0"))
    s.append(P(f"M -12 {sh-6} L 0 {sh+12} L 12 {sh-6}", "#DDE8F3", 2.5))
    s.append(L(0, sh+12, 0, hip, "#7E9BBA", 2))
    s.append(P(f"M -36 {hip} h 72 v 8 h -72 Z", "#1E1B18", 2) + f'<rect x="-6" y="{hip}" width="12" height="8" fill="#C9A15A"/>')
    # bag strap + bag
    s.append(L(34, sh+2, -40, hip+30, "#5A3E26", 6))
    s.append(P(f"M -62 {hip+20} h 44 v 40 h -44 Z", "#6B4A2E") + L(-62, hip+32, -18, hip+32, OL, 2))
    s.append(arm(-38, sh+8, -54, hip+10, "#A9C4E0", sk, 0.85, 15))
    s.append(arm(38, sh+8, 54, hip+6, "#A9C4E0", sk, 0.85, 15))
    s.append(P(f"M 48 {hip+8} h 22 v 16 h -22 Z", "#FFFFFF", 2) + f'<path d="M 59 {hip+11} v 10 M 54 {hip+16} h 10" stroke="#3F8F5A" stroke-width="2.5"/>')
    s.append(L(0, sh-6, 0, hy+r-4, OL, 22) + L(0, sh-6, 0, hy+r-4, sk, 16))
    o = dict(r=r, skin=sk, stubble=True, dark_circles=True, brows="flat", mouth="flat", hair_front=hair_black_full(r, part=True))
    if expr: o.update(expr)
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def roni():
    sk = "#9A6440"; r = 37
    H = 440; hy = -H + r*1.1; sh = hy + r + 16; hip = -H*0.47
    s = []
    s.append(feet(-17, 17, 0, "#F4F1EA", "sneaker"))
    s.append(P(f"M -28 {hip} L 28 {hip} L 26 -12 L 4 -12 L 0 {hip+50} L -4 -12 L -26 -12 Z", "#5C7FA8"))
    s.append(P(f"M -22 -80 l 12 -3 l -2 7 Z M 12 -120 l 12 2 l -4 6 Z", "#DCE6F0", 1.5))
    s.append(P(f"M -32 {sh} Q -38 {sh+40} -32 {hip+14} L 32 {hip+14} Q 38 {sh+40} 32 {sh} Q 0 {sh-10} -32 {sh} Z", "#26241F"))
    s.append(P(f"M -8 {sh+34} L 6 {sh+34} L -2 {sh+52} L 10 {sh+52} L -6 {sh+74} L -1 {sh+56} L -10 {sh+56} Z", "#E3B23C", 1.5))
    s.append(arm(-32, sh+8, -46, hip+12, "#26241F", sk, 0.32, 13))
    s.append(arm(32, sh+8, 40, sh+56, "#26241F", sk, 0.32, 13))
    s.append(P(f"M 32 {sh+40} h 18 v 30 h -18 Z", "#1E1F22", 2) + f'<rect x="35" y="{sh+44}" width="12" height="20" fill="#6FC3E8"/>')
    # earphones
    s.append(f'<path d="M {-r*0.97} {hy+14} Q -30 {sh+20} 8 {sh+30} Q 30 {sh+30} 40 {sh+42} M {r*0.97} {hy+14} Q 30 {sh+8} 8 {sh+30}" fill="none" stroke="#F4F1EA" stroke-width="2.5"/>')
    s.append(L(0, sh-6, 0, hy+r-4, OL, 20) + L(0, sh-6, 0, hy+r-4, sk, 14))
    o = dict(r=r, skin=sk, brows="angry", mouth="smirk", look=2, hair_front=hair_spiky(r))
    h = head(o) + C(-r*0.97, 14, 5, "#F4F1EA", 1.5) + C(r*0.97, 14, 5, "#F4F1EA", 1.5)
    s.append(G(h, f"translate(0 {hy})"))
    return "".join(s)

def shanto():
    sk = "#9A6440"; r = 42
    H = 330; hy = -H + r*1.1; sh = hy + r + 12; hip = -H*0.42
    s = []
    s.append(feet(-14, 14, 0, "#3D7FC4"))
    s.append(legs(-14, 14, hip+20, -6, sk, 13))
    s.append(P(f"M -28 {hip-4} L 28 {hip-4} L 32 {hip+46} L 3 {hip+46} L 0 {hip+24} L -3 {hip+46} L -32 {hip+46} Z", "#7A6A55"))
    s.append(P(f"M -30 {sh} Q -36 {sh+30} -30 {hip+4} L 30 {hip+4} Q 36 {sh+30} 30 {sh} Q 0 {sh-8} -30 {sh} Z", "#E3B23C"))
    s.append(C(0, sh+34, 13, "#FFFDF8", 2) + f'<circle cx="-4" cy="{sh+31}" r="2" fill="{OL}"/><circle cx="4" cy="{sh+31}" r="2" fill="{OL}"/><path d="M -5 {sh+38} Q 0 {sh+43} 5 {sh+38}" fill="none" stroke="{OL}" stroke-width="2"/>')
    s.append(arm(-30, sh+6, -44, hip+4, "#E3B23C", sk, 0.32, 12))
    s.append(arm(30, sh+6, 44, hip+4, "#E3B23C", sk, 0.32, 12))
    s.append(L(0, sh-4, 0, hy+r-4, OL, 18) + L(0, sh-4, 0, hy+r-4, sk, 12))
    o = dict(r=r, skin=sk, brows="up", mouth="grin", tooth_gap=True, blush=True, look=-2,
             hair_front=hair_black_full(r) + cap_backwards(r))
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def police():
    sk = "#8D5A3B"; r = 40
    H = 490; hy = -H + r*1.1; sh = hy + r + 16; hip = -H*0.47
    s = []
    s.append(feet(-20, 20, 0, "#1E1B18", "shoe"))
    s.append(P(f"M -38 {hip} L 38 {hip} L 34 -8 L 6 -8 L 0 {hip+60} L -6 -8 L -34 -8 Z", "#4A525C"))
    s.append(P(f"M -48 {sh} Q -56 {sh+40} -44 {hip+6} L 44 {hip+6} Q 56 {sh+40} 48 {sh} Q 0 {sh-12} -48 {sh} Z", "#5B6470"))
    s.append(P(f"M -12 {sh-6} L 0 {sh+12} L 12 {sh-6}", "#4A525C", 2.5))
    s.append(P(f"M -40 {sh+20} h 24 v 18 h -24 Z M 16 {sh+20} h 24 v 18 h -24 Z", "#4F5863", 2))
    s.append(P(f"M -34 {sh+8} l 6 -4 l 6 4 l -6 10 Z", "#E0B84A", 1.5))
    s.append(P(f"M -44 {hip} h 88 v 10 h -88 Z", "#1E1B18", 2) + f'<rect x="-7" y="{hip}" width="14" height="10" fill="#C9A15A"/>')
    for sx in (-1, 1): s.append(P(f"M {sx*48} {sh-2} l {sx*-22} 2 l 0 8 l {sx*22} -2 Z", "#4A525C", 2))
    s.append(arm(-48, sh+8, -64, hip+8, "#5B6470", sk, 0.45, 18))
    s.append(arm(48, sh+8, 70, sh+60, "#5B6470", sk, 0.45, 18))
    s.append(P(f"M 62 {sh+54} L 96 {sh+38} L 100 {sh+48} L 66 {sh+64} Z", "#2B2B2E", 2) + E(99, sh+43, 5, 8, "#F7E7A1", 2))
    s.append(P(f"M -76 {hip+8} h 24 v 30 h -24 Z", "#FFFDF8", 2))
    s.append(L(0, sh-6, 0, hy+r-4, OL, 28) + L(0, sh-6, 0, hy+r-4, sk, 22))
    o = dict(r=r, skin=sk, brows="angry", mouth="flat", mustache=True, mustache_thick=1.6, thick_brows=True,
             hair_front=hair_black_full(r), top=police_cap(r))
    s.append(G(head(o), f"translate(0 {hy})"))
    return "".join(s)

def head_only(fn_opts):
    return fn_opts

# expression heads -------------------------------------------------
def hashem_head(expr):
    r = 40; sk = "#8D5A3B"
    o = dict(r=r, skin=sk, beard="#F2EFE8", mustache=True, mustache_col="#F2EFE8", wrinkles=True, brows="sad",
             brow_col="#EDEAE3", thick_brows=True, hair_front=hair_side_white(r), top=tupi(r))
    o.update(expr)
    return head(o)
def jalil_head(expr):
    r = 41; sk = "#9A6440"
    o = dict(r=r, skin=sk, mustache=True, mustache_thick=0.3, hair_front=hair_slick(r)); o.update(expr); return head(o)
def kamal_head(expr):
    r = 39; sk = "#8F6145"
    o = dict(r=r, skin=sk, stubble=True, dark_circles=True, hair_front=hair_black_full(r, part=True)); o.update(expr); return head(o)
def roni_head(expr):
    r = 37; sk = "#9A6440"
    o = dict(r=r, skin=sk, hair_front=hair_spiky(r)); o.update(expr); return head(o)

def head_svg(inner, label):
    return (f'<svg viewBox="-70 -90 140 160" width="130" height="149" role="img" aria-label="{label}">'
            f"<defs>{DEFS.replace('id=\"', 'id=\"h')}</defs>{inner}</svg>")

CHARS = [
    ("hashem", "হাশেম মিয়া", "বাবা · ৭৩ বছর", hashem_old),
    ("jalil", "জলিল", "বড় ছেলে · ৪৩", jalil),
    ("parul", "পারুল", "জলিলের বউ · ৩৭", parul),
    ("kamal", "কামাল", "ছোট ছেলে · ৩৫", kamal),
    ("roni", "রনি", "নাতি · ১৬", roni),
    ("shanto", "শান্ত", "নাতি · ১২", shanto),
    ("police", "পুলিশ", "ছোট ভূমিকা", police),
]

EXPR = [
    ("হাশেম মিয়া", "আশার হাসি", hashem_head, dict(mouth="smile", brows="up", eyes="happy")),
    ("হাশেম মিয়া", "কষ্ট চেপে নীরবতা", hashem_head, dict(mouth="flat", brows="sad", look=-3)),
    ("হাশেম মিয়া", "দুশ্চিন্তা", hashem_head, dict(mouth="frown", brows="sad")),
    ("হাশেম মিয়া", "শেষ নিঃশ্বাস", hashem_head, dict(mouth="open", brows="sad", eyes="closed")),
    ("জলিল", "বিরক্ত", jalil_head, dict(mouth="shout", brows="angry", eyes="open")),
    ("জলিল", "অনুশোচনার কান্না", jalil_head, dict(mouth="cry", brows="sad", eyes="closed", tears=2)),
    ("কামাল", "ক্লান্ত রাগ", kamal_head, dict(mouth="shout", brows="angry")),
    ("কামাল", "অনুশোচনা", kamal_head, dict(mouth="frown", brows="sad", look=-3)),
    ("রনি", "থানায় ভীত", roni_head, dict(mouth="open", brows="up")),
    ("রনি", "ক্ষমা চাওয়া", roni_head, dict(mouth="cry", brows="sad", tears=1)),
]

def build():
    figs = []
    for key, name, sub, fn in CHARS:
        d = DEFS.replace('id="', f'id="{key}_').replace("url(#", f"url(#{key}_")
        inner = fn().replace("url(#", f"url(#{key}_")
        figs.append((key, name, sub, f'<svg viewBox="-150 -540 300 560" width="186" height="347" role="img" aria-label="{name}"><defs>{d}</defs>{inner}</svg>'))
    yo = DEFS.replace('id="', 'id="ys_').replace("url(#", "url(#ys_")
    young = f'<svg viewBox="-150 -540 300 560" width="186" height="347" role="img" aria-label="হাশেম মিয়া যুবক বয়সে"><defs>{yo}</defs>{hashem_young().replace("url(#", "url(#ys_")}</svg>'
    old = figs[0][3]
    heads = []
    for i, (who, what, fn, ex) in enumerate(EXPR):
        heads.append((who, what, f'<svg viewBox="-70 -95 140 165" width="128" height="151" role="img" aria-label="{who}: {what}">{fn(ex)}</svg>'))
    return figs, young, old, heads

if __name__ == "__main__":
    figs, young, old, heads = build()
    html = "<html><body style='background:#F3EBDD;margin:0;padding:20px'><div style='display:flex;align-items:flex-end;gap:20px'>"
    html += "".join(f"<div>{f[3]}<div>{f[1]}</div></div>" for f in figs)
    html += f"</div><div style='display:flex;gap:20px;align-items:flex-end'>{young}{old}</div><div style='display:flex;gap:10px;flex-wrap:wrap'>"
    html += "".join(f"<div>{h[2]}<div>{h[1]}</div></div>" for h in heads) + "</div></body></html>"
    open(sys.argv[1], "w", encoding="utf-8").write(html)
