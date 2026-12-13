"""v2 - Rahim Dadu + Tuktuk: shaded 2D cartoon characters (SVG -> PNG via render_characters.mjs).
Run: python3 make_characters.py && node render_characters.mjs"""
import os
OUT = os.path.join(os.path.dirname(__file__), 'characters')
INK = '#2B231D'
EXPRS = ['smile', 'talking', 'worried', 'crying', 'surprised']
SK = f'stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'

DEFS = f'''<defs>
<radialGradient id="gSkin" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#F6D0A8"/><stop offset="1" stop-color="#D9A073"/></radialGradient>
<linearGradient id="gMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D6E5EA"/><stop offset=".6" stop-color="#A6BCC5"/><stop offset="1" stop-color="#7F98A3"/></linearGradient>
<linearGradient id="gShawl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A3A9B3"/><stop offset="1" stop-color="#6F7681"/></linearGradient>
<linearGradient id="gKurta" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FBF3DF"/><stop offset="1" stop-color="#E4D6B6"/></linearGradient>
<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#C9FAFF"/><stop offset="1" stop-color="#4FD0E2"/></radialGradient>
<radialGradient id="gBlue" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#BFE6FF"/><stop offset="1" stop-color="#2E8FE8"/></radialGradient>
<pattern id="pCheck" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#4F8A78"/><rect width="9" height="9" fill="#3E7261"/><rect x="9" y="9" width="9" height="9" fill="#3E7261"/><path d="M0,9H18M9,0V18" stroke="#EAD9A0" stroke-width="1.6"/></pattern>
</defs>'''

def tube(pts, w, col):
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w+7}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')

def line(pts, w=6, col=INK):
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

SLEEVE = '#EBDDBB'
def sleeve(pts):
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    cx, cy = x0 + (x1 - x0) * .72, y0 + (y1 - y0) * .72
    return tube(pts, 15, SLEEVE) + tube([(cx, cy), (x1, y1)], 17, '#D9C79A')

def hand(x, y, r=9, fill='url(#gSkin)'):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {SK}/>'

def sandal(x, y, flip=1):
    return f'<path d="M{x-20*flip},{y} Q{x},{y-12} {x+22*flip},{y} L{x+22*flip},{y+8} L{x-20*flip},{y+8} Z" fill="#7A4B26" {SK}/>'

# ============================ RAHIM DADU ============================
def dadu_head(expr, tq=False):
    ox = 13 if tq else 0
    white = '#F7F4EE'
    s = '<g>'
    # ears
    s += f'<ellipse cx="{88+ox//3}" cy="112" rx="13" ry="20" fill="url(#gSkin)" {SK}/><ellipse cx="{212+ox//3}" cy="112" rx="13" ry="20" fill="url(#gSkin)" {SK}/>'
    s += f'<path d="M80,100 q-10,6 -6,20 q8,0 12,-10z M220,100 q10,6 6,20 q-8,0 -12,-10z" fill="{white}" {SK}/>'
    # face
    s += f'<path d="M92,96 Q92,50 150,48 Q208,50 208,96 L208,128 Q208,170 150,172 Q92,170 92,128 Z" fill="url(#gSkin)" {SK}/>'
    # topi (skull cap)
    s += f'<path d="M96,74 Q100,34 150,30 Q200,34 204,74 Q150,60 96,74 Z" fill="#FFFFFF" {SK}/>'
    s += f'<path d="M110,66 Q150,54 190,66" fill="none" stroke="#CFC8B8" stroke-width="3"/><path d="M118,52 q10,-8 20,-10 M162,42 q12,2 22,10" fill="none" stroke="#CFC8B8" stroke-width="3"/>'
    # cheeks + wrinkles
    for cx in (112 + ox // 2, 188 + ox // 2):
        s += f'<ellipse cx="{cx}" cy="134" rx="12" ry="7" fill="#F0907A" opacity=".45"/>'
    s += line([(104 + ox // 2, 118), (110 + ox // 2, 124)], 2.5, '#B07A52') + line([(196 + ox // 2, 118), (190 + ox // 2, 124)], 2.5, '#B07A52')
    # beard + moustache
    nx = 150 + ox
    s += f'<path d="M96,124 Q94,206 {150+ox//2},222 Q206,206 204,124 Q196,150 {nx+30},152 Q{nx},140 {nx-30},152 Q104,150 96,124 Z" fill="{white}" {SK}/>'
    s += f'<path d="M{nx-34},150 Q{nx-16},134 {nx},146 Q{nx+16},134 {nx+34},150 Q{nx+16},162 {nx},154 Q{nx-16},162 {nx-34},150 Z" fill="{white}" {SK}/>'
    # glasses
    gy = 100
    for cx in (124 + ox, 176 + ox):
        s += f'<circle cx="{cx}" cy="{gy}" r="19" fill="#DFF3FF" fill-opacity=".5" stroke="{INK}" stroke-width="5"/><path d="M{cx-12},{gy-10} q6,-6 12,-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
    s += line([(143 + ox, gy), (157 + ox, gy)], 4) + line([(105 + ox, gy), (94, gy - 2)], 4) + line([(195 + ox, gy), (206, gy - 2)], 4)
    pr = 6.5 if expr == 'surprised' else 5
    for cx in (124 + ox, 176 + ox):
        if expr == 'smile':
            s += f'<path d="M{cx-9},{gy+3} Q{cx},{gy-9} {cx+9},{gy+3}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
        else:
            s += f'<circle cx="{cx}" cy="{gy}" r="{pr}" fill="{INK}"/><circle cx="{cx+2}" cy="{gy-2}" r="1.8" fill="#fff"/>'
    # brows
    tilt = {'smile': -3, 'talking': 0, 'worried': 8, 'crying': 10, 'surprised': -9}[expr]
    for cx, sg in ((124 + ox, 1), (176 + ox, -1)):
        yi, yo = gy - 31 - (tilt if expr in ('worried', 'crying') else 0) * 0 , gy - 31
        if expr in ('worried', 'crying'): a, b = gy - 36 - tilt // 2, gy - 28
        elif expr == 'surprised': a = b = gy - 42
        else: a = b = gy - 31 + (tilt if expr == 'smile' else 0)
        xi, xo = cx - 15 * sg, cx + 15 * sg
        pts = [(cx - 16, b if sg == 1 else a), (cx + 16, a if sg == 1 else b)] if expr in ('worried', 'crying') else [(cx - 16, a), (cx + 16, b)]
        s += f'<path d="M{pts[0][0]},{pts[0][1]} Q{cx},{min(pts[0][1],pts[1][1])-6} {pts[1][0]},{pts[1][1]}" fill="none" stroke="#BDB7A9" stroke-width="7" stroke-linecap="round"/>'
    # nose
    s += f'<ellipse cx="{nx}" cy="124" rx="10" ry="8" fill="#D9966B" {SK}/>'
    my = 176
    if expr == 'smile': s += f'<path d="M{nx-18},{my-8} Q{nx},{my+10} {nx+18},{my-8}" fill="#fff" {SK}/>'
    elif expr == 'talking': s += f'<ellipse cx="{nx}" cy="{my-2}" rx="13" ry="10" fill="#7A2E2E" {SK}/><path d="M{nx-8},{my-2} q8,7 16,0" fill="#E57373"/>'
    elif expr == 'worried': s += f'<path d="M{nx-15},{my-2} Q{nx-7},{my-10} {nx},{my-2} T{nx+15},{my-2}" fill="none" {SK}/>'
    elif expr == 'crying':
        s += f'<path d="M{nx-18},{my+2} Q{nx},{my-14} {nx+18},{my+2}" fill="none" {SK}/>'
        for cx in (124 + ox, 176 + ox): s += f'<path d="M{cx},{gy+20} q-7,18 0,30 q7,-12 0,-30z" fill="#6FB7E8" stroke="{INK}" stroke-width="3"/>'
    else: s += f'<ellipse cx="{nx}" cy="{my}" rx="10" ry="13" fill="#7A2E2E" {SK}/>'
    return s + '</g>'

def dadu_body(pose):
    lungi_leg, kurta, shawl = '#3E7261', 'url(#gKurta)', 'url(#gShawl)'
    s = ''
    if pose == 'sit':
        s += f'<rect x="96" y="402" width="112" height="22" rx="7" fill="#9B6B3E" {SK}/>' + line([(112, 424), (108, 502)], 8, '#9B6B3E') + line([(192, 424), (196, 502)], 8, '#9B6B3E')
        s += tube([(146, 396), (236, 396)], 22, 'url(#pCheck)') + tube([(236, 404), (238, 484)], 12, 'url(#gSkin)')
        s += sandal(242, 492)
        s += f'<path d="M104,206 Q150,190 196,206 L206,400 L94,400 Z" fill="url(#pCheck)" {SK}/>'
        s += f'<path d="M106,204 Q150,188 194,204 L210,384 L90,384 Z" fill="{kurta}" {SK}/>'
        s += f'<path d="M106,204 Q92,260 100,340 L120,340 Q112,270 126,204 Z" fill="{shawl}" {SK}/><path d="M194,204 Q210,260 202,342 L180,342 Q190,270 176,204 Z" fill="{shawl}" {SK}/>'
        s += sleeve([(110, 222), (98, 292), (160, 372)]) + hand(162, 374)
        s += sleeve([(190, 222), (206, 292), (200, 370)]) + hand(200, 374)
        return s
    gx = 12 if pose == 'walk' else 0
    legs = {'front': [(136, 128, 486), (164, 172, 486)], 'tq': [(138, 134, 486), (162, 168, 486)], 'walk': [(138, 106, 484), (164, 208, 478)]}[pose]
    for hx, fx, fy in legs:
        s += tube([(hx, 446), (fx, fy - 6)], 12, 'url(#gSkin)') + sandal(fx + (6 if pose == 'walk' else 0), fy)
    s += f'<path d="M100,336 L200,336 L208,456 Q150,468 92,456 Z" fill="url(#pCheck)" {SK}/>'
    s += f'<path d="M104,206 Q150,190 196,206 L212,388 Q150,404 88,388 Z" fill="{kurta}" {SK}/>'
    s += line([(150, 196), (150, 330)], 3, '#BCAE8B') + ''.join(f'<circle cx="150" cy="{y}" r="2.6" fill="{INK}"/>' for y in (222, 250, 278, 306, 334))
    s += line([(100, 380), (150, 392), (200, 380)], 3, '#C9B98E')
    # shawl draped over shoulders, hanging on both sides
    s += f'<path d="M100,206 Q150,184 200,206 L206,250 Q150,236 94,250 Z" fill="{shawl}" {SK}/>'
    s += f'<path d="M94,250 Q84,300 92,352 L116,352 Q112,300 124,246 Z" fill="{shawl}" {SK}/>'
    s += line([(96, 352), (96, 364), (104, 352), (104, 364), (112, 352), (112, 364)], 2.5, '#E7E2D5')
    if pose == 'walk':
        s += sleeve([(106, 224), (100, 282), (104, 326)]) + hand(104, 330)
        s += sleeve([(194, 224), (214, 280), (236, 318)])
        s += line([(240, 296), (268, 484)], 8, '#7A5230') + hand(238, 318)
    else:
        s += sleeve([(106, 224), (96, 288), (100, 332)]) + hand(100, 336)
        s += sleeve([(194, 224), (208, 284), (212, 322)])
        s += f'<path d="M216,488 L216,296 Q216,274 236,278" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M216,488 L216,296 Q216,274 236,278" fill="none" stroke="#9B6B3E" stroke-width="7" stroke-linecap="round"/>'
        s += hand(212, 326)
    return s

# ============================ TUKTUK ============================
def tuk_head(expr, tq=False, cracked=True, newEye=False):
    ox = 10 if tq else 0
    rust = '#B8651F'
    s = '<g>'
    s += line([(150, 38), (146, 18)], 5) + f'<circle cx="146" cy="14" r="10" fill="#FF6B5A" {SK}/><circle cx="143" cy="11" r="3" fill="#fff" opacity=".8"/>'
    # ear bolts
    s += f'<rect x="68" y="76" width="16" height="44" rx="7" fill="url(#gMetal)" {SK}/><rect x="216" y="76" width="16" height="44" rx="7" fill="url(#gMetal)" {SK}/>'
    s += f'<rect x="80" y="36" width="140" height="122" rx="40" fill="url(#gMetal)" {SK}/>'
    s += f'<path d="M96,48 Q150,38 196,48" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
    s += f'<ellipse cx="196" cy="54" rx="16" ry="9" fill="{rust}" opacity=".85"/><ellipse cx="92" cy="140" rx="11" ry="8" fill="{rust}" opacity=".8"/>'
    s += ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#6C838D" stroke="{INK}" stroke-width="1.5"/>' for x, y in ((92, 46), (208, 46), (92, 150), (208, 150)))
    s += f'<rect x="94" y="52" width="112" height="88" rx="28" fill="#1C2A32" {SK}/>'
    ex = (128 + ox, 172 + ox); ey = 92
    r = {'surprised': 17, 'worried': 13}.get(expr, 15)
    fill = 'url(#gGlow)'
    for i, cx in enumerate(ex):
        f = 'url(#gBlue)' if (newEye and i == 0) or newEye else fill
        if expr == 'smile':
            s += f'<path d="M{cx-14},{ey+7} Q{cx},{ey-15} {cx+14},{ey+7}" fill="none" stroke="#7FE3F0" stroke-width="8" stroke-linecap="round"/>'
            if newEye: s += f'<circle cx="{cx}" cy="{ey}" r="3" fill="#2E8FE8"/>'
        else:
            s += f'<circle cx="{cx}" cy="{ey}" r="{r}" fill="{f}"/><circle cx="{cx+4}" cy="{ey-4}" r="4.5" fill="#fff"/><circle cx="{cx-5}" cy="{ey+5}" r="2" fill="#fff" opacity=".7"/>'
    if cracked and not newEye:
        cx = ex[0]; s += f'<path d="M{cx-18},{ey-16} l10,11 l-8,7 l11,9 l-6,11" fill="none" stroke="#0A1115" stroke-width="3.5" stroke-linejoin="round"/>'
    if expr in ('worried', 'crying'):
        s += line([(ex[0] - 15, ey - 22), (ex[0] + 12, ey - 31)], 4.5, '#7FE3F0') + line([(ex[1] + 15, ey - 22), (ex[1] - 12, ey - 31)], 4.5, '#7FE3F0')
    for cx in (110 + ox, 190 + ox): s += f'<ellipse cx="{cx}" cy="118" rx="9" ry="5" fill="#FF8FA3" opacity=".55"/>'
    mx, my = 150 + ox, 122
    G = '#7FE3F0'
    if expr == 'smile': s += f'<path d="M{mx-17},{my-4} Q{mx},{my+13} {mx+17},{my-4}" fill="none" stroke="{G}" stroke-width="5.5" stroke-linecap="round"/>'
    elif expr == 'talking': s += f'<ellipse cx="{mx}" cy="{my}" rx="11" ry="8" fill="{G}"/>'
    elif expr == 'worried': s += f'<path d="M{mx-14},{my+2} Q{mx-7},{my-6} {mx},{my+2} T{mx+14},{my+2}" fill="none" stroke="{G}" stroke-width="4.5" stroke-linecap="round"/>'
    elif expr == 'crying':
        s += f'<path d="M{mx-14},{my+6} Q{mx},{my-7} {mx+14},{my+6}" fill="none" stroke="{G}" stroke-width="5" stroke-linecap="round"/>'
        for cx in ex: s += f'<path d="M{cx},{ey+18} q-6,17 0,25 q6,-8 0,-25z" fill="#6FB7E8" stroke="#fff" stroke-width="2"/>'
    else: s += f'<ellipse cx="{mx}" cy="{my}" rx="8" ry="10" fill="{G}"/>'
    # dangling wire near cracked side
    if cracked and not newEye: s += f'<path d="M82,70 q-16,2 -14,18 q2,8 -6,12" fill="none" stroke="#E8A33C" stroke-width="3.5" stroke-linecap="round"/>'
    return s + '</g>'

def tuk_body(pose, light='url(#gGlow)'):
    s = ''
    boot = lambda x, y: f'<path d="M{x-17},{y} Q{x},{y-14} {x+19},{y} L{x+19},{y+9} L{x-17},{y+9} Z" fill="#5A6C75" {SK}/>'
    mitt = lambda x, y: f'<circle cx="{x}" cy="{y}" r="11" fill="url(#gMetal)" {SK}/><path d="M{x-4},{y-8} q8,2 8,10" fill="none" stroke="{INK}" stroke-width="3"/>'
    if pose == 'sit':
        s += tube([(136, 328), (212, 328)], 11, '#7C929B') + tube([(164, 336), (240, 336)], 11, '#7C929B')
        s += boot(214, 336) + boot(242, 344)
        s += tube([(114, 208), (96, 262), (138, 300)], 9, '#7C929B') + mitt(140, 302)
        s += tube([(186, 208), (204, 262), (176, 300)], 9, '#7C929B') + mitt(176, 302)
    else:
        legs = {'front': [(138, 322, 128, 392), (162, 322, 172, 392)], 'tq': [(140, 322, 134, 392), (160, 322, 166, 392)], 'walk': [(138, 322, 102, 388), (162, 322, 204, 384)]}[pose]
        for x1, y1, x2, y2 in legs:
            s += tube([(x1, y1), (x2, y2 - 6)], 11, '#7C929B') + boot(x2 + 2, y2)
        if pose == 'walk':
            s += tube([(114, 208), (128, 262)], 9, '#7C929B') + mitt(130, 270) + tube([(186, 208), (208, 258)], 9, '#7C929B') + mitt(210, 262)
        else:
            s += tube([(114, 208), (94, 268)], 9, '#7C929B') + mitt(92, 274) + tube([(186, 208), (208, 268)], 9, '#7C929B') + mitt(210, 274)
    s += f'<rect x="106" y="176" width="88" height="154" rx="38" fill="url(#gMetal)" {SK}/>'
    s += f'<path d="M122,186 Q116,250 124,312" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
    s += f'<circle cx="150" cy="220" r="19" fill="#1C2A32" {SK}/><circle cx="150" cy="220" r="11" fill="{light}"/><circle cx="146" cy="216" r="3.5" fill="#fff" opacity=".9"/>'
    s += f'<rect x="124" y="254" width="52" height="11" rx="5" fill="#7C929B" stroke="{INK}" stroke-width="2.5"/><path d="M130,259.5 h40" stroke="#4E626B" stroke-width="2"/>'
    s += f'<rect x="130" y="276" width="40" height="30" rx="8" fill="none" stroke="#6C838D" stroke-width="3"/>'
    s += f'<ellipse cx="170" cy="304" rx="13" ry="9" fill="#B8651F" opacity=".85"/><circle cx="116" cy="300" r="3" fill="#6C838D" stroke="{INK}" stroke-width="1.5"/>'
    return s

def svg(w, h, vb, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{DEFS}{b}{body}</svg>'

def dadu_full(pose, expr='smile'):
    tq = pose == 'tq'
    body = dadu_body(pose)
    if tq: body = f'<g transform="translate(150,0) scale(.9,1) translate(-150,0)">{body}</g>'
    return body + dadu_head(expr, tq)

def tuk_full(pose, expr='smile', **kw):
    tq = pose == 'tq'
    light = 'url(#gGlow)'
    body = tuk_body(pose, light)
    if tq: body = f'<g transform="translate(150,0) scale(.92,1) translate(-150,0)">{body}</g>'
    if pose == 'sit':
        return f'<g transform="translate(0,64)">{body}{tuk_head(expr, tq, **kw)}</g>'
    return body + tuk_head(expr, tq, **kw)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    BG = '#F6F0E4'
    for pose in ('front', 'tq', 'walk', 'sit'):
        open(f'{OUT}/dadu_{pose}.svg', 'w').write(svg(360, 540, '0 0 300 520', dadu_full(pose)))
        open(f'{OUT}/tuktuk_{pose}.svg', 'w').write(svg(360, 540, '0 0 300 520', tuk_full(pose)))
    for e in EXPRS:
        open(f'{OUT}/dadu_head_{e}.svg', 'w').write(svg(360, 330, '60 14 180 230', dadu_head(e)))
        open(f'{OUT}/tuktuk_head_{e}.svg', 'w').write(svg(360, 340, '50 0 200 170', tuk_head(e)))
    open(f'{OUT}/tuktuk_head_neweye.svg', 'w').write(svg(360, 340, '50 0 200 170', tuk_head('smile', cracked=False, newEye=True)))
    open(f'{OUT}/tuktuk_front_neweye.svg', 'w').write(svg(360, 540, '0 0 300 520', tuk_full('front', cracked=False, newEye=True)))
    labels = ['FRONT', '3/4', 'WALKING', 'SITTING']
    for who, title, sub, ff, hf, sc, top, x0, y0 in (
        ('dadu', 'Rahim Dadu — Model Sheet', 'Age 70 · white topi & beard · round glasses · cream panjabi · grey shawl · green check lungi · walking stick', dadu_full, dadu_head, .72, 885, 80, 30),
        ('tuktuk', 'Tuktuk — Model Sheet', 'Small rusty robot · cracked left eye (new blue eyes after the lab) · chest light · wire dangling from ear', tuk_full, tuk_head, .9, 885, 68, 4)):
        b = f'<text x="60" y="80" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="{INK}">{title}</text>'
        b += f'<text x="60" y="118" font-family="Arial,sans-serif" font-size="24" fill="#7A6A5A">{sub}</text>'
        for i, pose in enumerate(('front', 'tq', 'walk', 'sit')):
            x = 90 + i * 450
            b += f'<g transform="translate({x},150) scale(1.28)">{ff(pose)}</g>'
            b += f'<text x="{x+190}" y="860" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">{labels[i]}</text>'
        for i, e in enumerate(EXPRS):
            x = 70 + i * 372
            b += f'<g transform="translate({x+30-x0*sc},{top-y0*sc}) scale({sc})">{hf(e)}</g>'
            b += f'<text x="{x+30+60*sc}" y="1062" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="{INK}">{e.upper()}</text>'
        open(f'{OUT}/{who}_sheet.svg', 'w').write(svg(1920, 1080, '0 0 1920 1080', b, BG))
