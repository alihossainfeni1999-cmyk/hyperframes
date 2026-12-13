"""Generate 2D cartoon character sheets + transparent sprites (SVG) for
'Kudhe Robot o Budo Dadu'. Run: python3 make_characters.py then node render_characters.mjs"""
import os
OUT = os.path.join(os.path.dirname(__file__), 'characters')
INK = '#2B231D'
SK = f'stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
EXPRS = ['smile', 'talking', 'worried', 'crying', 'surprised']

def line(pts, w=7, col=INK):
    d = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

# ---------------- Rahim Dadu ----------------
def dadu_head(expr, tq=False):
    ox = 12 if tq else 0           # 3/4 view shifts features right
    skin, white = '#E9B98C', '#F4F1EA'
    s = f'<g>'
    s += f'<ellipse cx="86" cy="115" rx="14" ry="22" fill="{white}" {SK}/><ellipse cx="214" cy="115" rx="14" ry="22" fill="{white}" {SK}/>'
    s += f'<rect x="90" y="48" width="120" height="124" rx="40" fill="{skin}" {SK}/>'
    s += f'<path d="M104,62 Q150,36 196,62" fill="none" stroke="{white}" stroke-width="9" stroke-linecap="round"/>'
    # beard
    s += f'<path d="M96,132 Q100,214 {150+ox//2},224 Q200,214 204,132 Q180,158 {150+ox},156 Q120,158 96,132 Z" fill="{white}" {SK}/>'
    # glasses
    gy = 100
    for cx in (124 + ox, 176 + ox):
        s += f'<circle cx="{cx}" cy="{gy}" r="19" fill="#fff" fill-opacity=".55" stroke="{INK}" stroke-width="5"/>'
    s += line([(143 + ox, gy), (157 + ox, gy)], 4)
    # eyes / brows / mouth by expression
    pr = {'surprised': 6.5}.get(expr, 4.5)
    for cx in (124 + ox, 176 + ox):
        if expr == 'smile':
            s += f'<path d="M{cx-9},{gy+2} Q{cx},{gy-9} {cx+9},{gy+2}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
        else:
            s += f'<circle cx="{cx}" cy="{gy}" r="{pr}" fill="{INK}"/>'
    br = {'smile': (-2, -2), 'talking': (0, 0), 'worried': (6, -6), 'crying': (7, -7), 'surprised': (-8, -8)}[expr]
    for cx, sg in ((124 + ox, 1), (176 + ox, -1)):
        s += line([(cx - 17, gy - 30 + (br[0] * sg * -1 if expr in ('worried', 'crying') else br[1])), (cx + 17, gy - 30 + (br[0] * sg if expr in ('worried', 'crying') else br[1]))], 6, '#B9B4A8')
    nx = 150 + ox
    s += f'<ellipse cx="{nx}" cy="128" rx="9" ry="7" fill="#D79E73" {SK}/>'
    my = 168
    if expr == 'smile': s += f'<path d="M{nx-20},{my-4} Q{nx},{my+16} {nx+20},{my-4}" fill="#fff" {SK}/>'
    elif expr == 'talking': s += f'<ellipse cx="{nx}" cy="{my+2}" rx="13" ry="10" fill="#7A2E2E" {SK}/>'
    elif expr == 'worried': s += f'<path d="M{nx-16},{my+4} Q{nx-8},{my-6} {nx},{my+4} T{nx+16},{my+4}" fill="none" {SK}/>'
    elif expr == 'crying':
        s += f'<path d="M{nx-18},{my+8} Q{nx},{my-8} {nx+18},{my+8}" fill="none" {SK}/>'
        for cx in (124 + ox, 176 + ox): s += f'<path d="M{cx},{gy+20} q-6,18 0,28 q6,-10 0,-28z" fill="#6FB7E8" stroke="{INK}" stroke-width="3"/>'
    else: s += f'<ellipse cx="{nx}" cy="{my+4}" rx="10" ry="13" fill="#7A2E2E" {SK}/>'
    return s + '</g>'

def dadu_body(pose):
    robe, lungi, skin = '#8E949E', '#E8DFC8', '#E9B98C'
    s = ''
    if pose == 'sit':
        s += f'<rect x="100" y="400" width="100" height="22" rx="6" fill="#9B6B3E" {SK}/>' + line([(115, 422), (112, 500)], 8, '#9B6B3E') + line([(185, 422), (188, 500)], 8, '#9B6B3E')
        s += line([(140, 392), (232, 392), (236, 486)], 10, skin) + line([(160, 392), (252, 392), (256, 486)], 10, skin)
        s += f'<ellipse cx="240" cy="490" rx="20" ry="8" fill="{INK}"/><ellipse cx="260" cy="490" rx="20" ry="8" fill="{INK}"/>'
        s += f'<path d="M108,200 Q150,184 192,200 L204,392 L96,392 Z" fill="{robe}" {SK}/>'
        s += line([(112, 222), (96, 318), (150, 378)], 8, skin) + line([(188, 222), (204, 318), (236, 372)], 8, skin)
        return s
    legs = {'front': [((140, 330), (128, 478)), ((160, 330), (172, 478))],
            'walk': [((140, 330), (96, 474)), ((160, 330), (206, 468))],
            'tq': [((142, 330), (134, 478)), ((158, 330), (168, 478))]}[pose]
    s += f'<path d="M104,322 L196,322 L204,430 L96,430 Z" fill="{lungi}" {SK}/>'
    for (a, b) in legs:
        s += line([(a[0], 424), b], 9, skin)
        s += f'<ellipse cx="{b[0]+(8 if pose!="front" else 0)}" cy="{b[1]+6}" rx="20" ry="8" fill="{INK}"/>'
    s += f'<path d="M108,200 Q150,184 192,200 L204,336 L96,336 Z" fill="{robe}" {SK}/>'
    s += f'<path d="M150,196 L150,336" stroke="{INK}" stroke-width="3" fill="none"/>'
    if pose == 'walk':
        s += line([(112, 214), (126, 300)], 8, skin) + line([(188, 214), (214, 296)], 8, skin)
        s += line([(214, 296), (250, 482)], 7, '#7A5230')
    else:
        s += line([(112, 214), (96, 318)], 8, skin) + line([(188, 214), (210, 322)], 8, skin)
        s += line([(210, 322), (214, 486)], 7, '#7A5230') + f'<circle cx="210" cy="322" r="8" fill="{skin}" {SK}/>'
    return s

# ---------------- Tuktuk ----------------
def tuk_head(expr, tq=False, cracked=True, newEye=False):
    ox = 10 if tq else 0
    metal, rust = '#A9BEC6', '#B8651F'
    s = f'<g>'
    s += line([(150, 40), (150, 20)], 5) + f'<circle cx="150" cy="16" r="9" fill="#E84C3D" {SK}/>'
    s += f'<rect x="82" y="38" width="136" height="116" rx="38" fill="{metal}" {SK}/>'
    s += f'<ellipse cx="190" cy="52" rx="16" ry="9" fill="{rust}" opacity=".85"/><ellipse cx="96" cy="130" rx="10" ry="8" fill="{rust}" opacity=".8"/>'
    s += f'<rect x="96" y="54" width="108" height="84" rx="26" fill="#22313A" {SK}/>'
    ex = (128 + ox, 172 + ox); ey = 92
    glow = '#7FE3F0'; r = {'surprised': 17, 'worried': 13}.get(expr, 15)
    for i, cx in enumerate(ex):
        if expr == 'smile':
            s += f'<path d="M{cx-13},{ey+6} Q{cx},{ey-14} {cx+13},{ey+6}" fill="none" stroke="{glow}" stroke-width="7" stroke-linecap="round"/>'
        else:
            s += f'<circle cx="{cx}" cy="{ey}" r="{r}" fill="{glow}"/><circle cx="{cx+3}" cy="{ey-3}" r="4" fill="#fff"/>'
    if cracked and not newEye:
        cx = ex[0]; s += f'<path d="M{cx-16},{ey-14} l9,10 l-7,6 l10,8 l-6,10" fill="none" stroke="#0E161B" stroke-width="3.5" stroke-linejoin="round"/>'
    if newEye:
        s += f'<circle cx="{ex[0]}" cy="{ey}" r="{r}" fill="#46B5FF"/><circle cx="{ex[0]+3}" cy="{ey-3}" r="4" fill="#fff"/><circle cx="{ex[1]}" cy="{ey}" r="{r}" fill="#46B5FF"/><circle cx="{ex[1]+3}" cy="{ey-3}" r="4" fill="#fff"/>'
    if expr in ('worried', 'crying'):
        s += line([(ex[0] - 14, ey - 24), (ex[0] + 12, ey - 32)], 4, glow) + line([(ex[1] + 14, ey - 24), (ex[1] - 12, ey - 32)], 4, glow)
    mx, my = 150 + ox, 122
    if expr == 'smile': s += f'<path d="M{mx-16},{my-4} Q{mx},{my+12} {mx+16},{my-4}" fill="none" stroke="{glow}" stroke-width="5" stroke-linecap="round"/>'
    elif expr == 'talking': s += f'<ellipse cx="{mx}" cy="{my}" rx="11" ry="8" fill="{glow}"/>'
    elif expr == 'worried': s += f'<path d="M{mx-14},{my+2} Q{mx-7},{my-6} {mx},{my+2} T{mx+14},{my+2}" fill="none" stroke="{glow}" stroke-width="4.5" stroke-linecap="round"/>'
    elif expr == 'crying':
        s += f'<path d="M{mx-14},{my+6} Q{mx},{my-6} {mx+14},{my+6}" fill="none" stroke="{glow}" stroke-width="5" stroke-linecap="round"/>'
        for cx in ex: s += f'<path d="M{cx},{ey+18} q-6,16 0,24 q6,-8 0,-24z" fill="#6FB7E8" stroke="#fff" stroke-width="2"/>'
    else: s += f'<ellipse cx="{mx}" cy="{my}" rx="8" ry="10" fill="{glow}"/>'
    return s + '</g>'

def tuk_body(pose, light='#7FE3F0'):
    metal = '#B8CBD2'; s = ''
    if pose == 'sit':
        s += line([(135, 330), (205, 330), (205, 392)], 7) + line([(165, 330), (235, 330), (235, 392)], 7)
        s += f'<ellipse cx="208" cy="396" rx="16" ry="7" fill="{INK}"/><ellipse cx="238" cy="396" rx="16" ry="7" fill="{INK}"/>'
        s += line([(112, 205), (92, 262), (140, 300)], 6) + line([(188, 205), (206, 262), (180, 300)], 6)
    else:
        legs = {'front': [(138, 322, 128, 396), (162, 322, 172, 396)], 'walk': [(138, 322, 102, 392), (162, 322, 202, 388)],
                'tq': [(140, 322, 134, 396), (160, 322, 166, 396)]}[pose]
        for x1, y1, x2, y2 in legs:
            s += line([(x1, y1), (x2, y2)], 7) + f'<ellipse cx="{x2+4}" cy="{y2+5}" rx="16" ry="7" fill="{INK}"/>'
        if pose == 'walk': s += line([(112, 205), (124, 268)], 6) + line([(188, 205), (206, 262)], 6)
        else: s += line([(112, 205), (92, 270)], 6) + line([(188, 205), (208, 270)], 6)
    s += f'<rect x="108" y="176" width="84" height="150" rx="34" fill="{metal}" {SK}/>'
    s += f'<circle cx="150" cy="218" r="17" fill="#22313A" {SK}/><circle cx="150" cy="218" r="9" fill="{light}"/>'
    s += f'<rect x="124" y="252" width="52" height="10" rx="5" fill="#8CA3AC"/><ellipse cx="132" cy="296" rx="12" ry="8" fill="#B8651F" opacity=".85"/>'
    return s

def svg(w, h, vb, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{b}{body}</svg>'

def dadu_full(pose, expr='smile'):
    tq = pose == 'tq'; bp = 'front' if pose == 'sit' and False else pose
    return dadu_body(bp) + (f'<g transform="translate(0,{ -24 if pose=="sit" else 0})">' if False else '<g>') + dadu_head(expr, tq) + '</g>'

def tuk_full(pose, expr='smile', **kw):
    tq = pose == 'tq'
    return tuk_body(pose, '#FF5A4D' if expr in ('worried',) else '#7FE3F0') + f'<g transform="translate(0,{142 if False else 0})">' + tuk_head(expr, tq, **kw) + '</g>'

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    BG = '#F6F0E4'
    # ---- transparent sprites ----
    for pose in ('front', 'tq', 'walk', 'sit'):
        open(f'{OUT}/dadu_{pose}.svg', 'w').write(svg(360, 540, '0 0 300 520', dadu_full(pose)))
        open(f'{OUT}/tuktuk_{pose}.svg', 'w').write(svg(360, 540, '0 0 300 520', tuk_full(pose)))
    for e in EXPRS:
        open(f'{OUT}/dadu_head_{e}.svg', 'w').write(svg(360, 330, '60 0 180 240', dadu_head(e)))
        open(f'{OUT}/tuktuk_head_{e}.svg', 'w').write(svg(360, 340, '60 0 180 170', tuk_head(e)))
    open(f'{OUT}/tuktuk_head_neweye.svg', 'w').write(svg(360, 340, '60 0 180 170', tuk_head('smile', cracked=False, newEye=True)))
    # ---- model sheets (1920x1080) ----
    def sheet(name, title, fullfn, headfn, sub):
        b = f'<text x="60" y="80" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="{INK}">{title}</text>'
        b += f'<text x="60" y="118" font-family="Arial,sans-serif" font-size="24" fill="#7A6A5A">{sub}</text>'
        labels = ['FRONT', '3/4', 'WALKING', 'SITTING']
        for i, pose in enumerate(('front', 'tq', 'walk', 'sit')):
            x = 90 + i * 450
            b += f'<g transform="translate({x},150) scale(1.28)">{fullfn(pose)}</g>'
            b += f'<text x="{x+190}" y="860" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">{labels[i]}</text>'
        for i, e in enumerate(EXPRS):
            x = 60 + i * 370
            b += f'<g transform="translate({x},880) scale(.62)">{headfn(e)}</g>' if False else ''
        return b
    for who, title, sub, ff, hf, hv in (
        ('dadu', 'Rahim Dadu — Model Sheet', 'Age 70 · white beard · round glasses · grey chador · walking stick', dadu_full, dadu_head, '60 0 180 240'),
        ('tuktuk', 'Tuktuk — Model Sheet', 'Small rusty robot · cracked left eye (later: new blue eyes) · chest light', tuk_full, tuk_head, '60 0 180 170')):
        b = sheet(who, title, ff, hf, sub)
        # expression strip along the bottom
        for i, e in enumerate(EXPRS):
            x = 70 + i * 372
            sc, top, x0, y0 = (.7, 885, 80, 40) if who == 'dadu' else (.9, 885, 82, 16)
            b += f'<g transform="translate({x+30-x0*sc},{top-y0*sc}) scale({sc})">{hf(e)}</g>'
            b += f'<text x="{x+30+60*sc}" y="1062" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="{INK}">{e.upper()}</text>'
        open(f'{OUT}/{who}_sheet.svg', 'w').write(svg(1920, 1080, '0 0 1920 1080', b, BG))
