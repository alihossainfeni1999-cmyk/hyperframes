"""Walk cycles (8 frames) + improved sitting poses for Rahim Dadu and Tuktuk.
Run after make_characters.py:  python3 make_motion.py && node render_characters.mjs && python3 make_gifs.sh"""
import math, os
from make_characters import (INK, SK, DEFS, tube, line, hand, sandal, sleeve, dadu_head, tuk_head, svg)

HERE = os.path.dirname(__file__)
WALK = os.path.join(HERE, 'characters', 'walk')
SIT = os.path.join(HERE, 'characters', 'sit')
BG = '#F6F0E4'
N = 8

def leg(hx, hy, ph, amp, lift, ground, bend):
    sw, cs = math.sin(ph), math.cos(ph)
    fx, fy = hx + amp * sw, ground - lift * max(0, cs)
    kx, ky = (hx + fx) / 2 + bend + 0.15 * lift * max(0, cs), (hy + fy) / 2 - 2
    return (hx, hy), (kx, ky), (fx, fy), sw

# ------------------------------------------------------------------ Dadu
def dadu_torso(hem=440):
    return (f'<path d="M100,336 L200,336 L208,{hem+12} Q150,{hem+24} 92,{hem+12} Z" fill="url(#pCheck)" {SK}/>'
            f'<path d="M104,206 Q150,190 196,206 L212,388 Q150,404 88,388 Z" fill="url(#gKurta)" {SK}/>'
            + line([(150, 196), (150, 330)], 3, '#BCAE8B') + ''.join(f'<circle cx="150" cy="{y}" r="2.6" fill="{INK}"/>' for y in (222, 250, 278, 306, 334)) + line([(100, 380), (150, 392), (200, 380)], 3, '#C9B98E')
            + f'<path d="M100,206 Q150,184 200,206 L206,250 Q150,236 94,250 Z" fill="url(#gShawl)" {SK}/>'
            f'<path d="M94,250 Q84,300 92,352 L116,352 Q112,300 124,246 Z" fill="url(#gShawl)" {SK}/><path d="M206,250 Q216,298 208,344 L186,344 Q190,298 176,246 Z" fill="url(#gShawl)" {SK}/>'
            + line([(96, 352), (96, 364), (104, 352), (104, 364), (112, 352), (112, 364)], 2.5, '#E7E2D5'))

def dadu_walk(i, expr='smile'):
    ph = 2 * math.pi * i / N
    bob = -4 * abs(math.sin(ph))
    s = ''
    legs = [leg(138, 430 + bob / 2, ph, 26, 14, 490, 6), leg(162, 430 + bob / 2, ph + math.pi, 26, 14, 490, 6)]
    for hip, knee, foot, sw in sorted(legs, key=lambda l: l[3]):
        s += tube([hip, knee, (foot[0], foot[1] - 6)], 12, 'url(#gSkin)') + sandal(foot[0] + 6, foot[1])
    lean = 3
    s += f'<g transform="translate(0,{bob}) rotate({lean} 150 440)">' + f'<g transform="translate(150,0) scale(.93,1) translate(-150,0)">{dadu_torso(436)}</g>'
    # arms
    swa = -math.sin(ph)
    hxl, hyl = 102 + 22 * swa, 326 - 5 * abs(swa)
    s += sleeve([(108, 226), (98 + 11 * swa, 282), (hxl, hyl)]) + hand(hxl, hyl + 3)
    swc = math.sin(ph)
    hxr, hyr = 224 + 12 * swc, 320
    s += sleeve([(192, 226), (208 + 6 * swc, 282), (hxr, hyr)])
    tipx, tipy = hxr + 22 + 10 * swc, 490 - 16 * max(0, math.cos(ph))
    s += line([(hxr, hyr - 4), (tipx, tipy)], 8, INK) + line([(hxr, hyr - 4), (tipx, tipy)], 4.5, '#9B6B3E')
    s += hand(hxr, hyr + 2)
    s += f'</g><g transform="translate(0,{bob * 1.3}) rotate({2.2 * math.sin(ph)} 150 175)">{dadu_head(expr, True)}</g>'
    return s

def dadu_sit(expr='smile'):
    s = ''
    # stool (side view)
    s += f'<rect x="96" y="408" width="124" height="22" rx="7" fill="#9B6B3E" {SK}/>' + line([(112, 430), (106, 504)], 9, '#9B6B3E') + line([(204, 430), (210, 504)], 9, '#9B6B3E') + line([(112, 480), (204, 480)], 5, '#7A5230')
    # far leg (slightly behind, darker) then near leg
    s += tube([(150, 398), (250, 398)], 22, 'url(#pCheck)') + tube([(250, 404), (254, 486)], 12, '#D9A073') + sandal(260, 494)
    s += tube([(140, 402), (232, 402)], 24, 'url(#pCheck)') + tube([(232, 410), (234, 490)], 13, 'url(#gSkin)') + sandal(240, 498)
    # leaning torso
    s += '<g transform="rotate(7 150 400)">'
    s += f'<path d="M100,336 L204,336 L214,408 Q150,420 92,408 Z" fill="url(#pCheck)" {SK}/>'
    s += f'<path d="M104,206 Q150,190 196,206 L212,400 Q150,414 88,400 Z" fill="url(#gKurta)" {SK}/>'
    s += line([(150, 196), (150, 330)], 3, '#BCAE8B') + ''.join(f'<circle cx="150" cy="{y}" r="2.6" fill="{INK}"/>' for y in (222, 250, 278, 306, 334)) + line([(100, 380), (150, 392), (200, 380)], 3, '#C9B98E')
    s += f'<path d="M100,206 Q150,184 200,206 L206,250 Q150,236 94,250 Z" fill="url(#gShawl)" {SK}/>'
    s += f'<path d="M94,250 Q84,300 92,352 L116,352 Q112,300 124,246 Z" fill="url(#gShawl)" {SK}/><path d="M206,250 Q216,298 208,344 L186,344 Q190,298 176,246 Z" fill="url(#gShawl)" {SK}/>'
    s += '</g>'
    # cane planted in front, both hands resting on the crook
    s += f'<path d="M248,500 L248,336 Q248,312 268,316" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M248,500 L248,336 Q248,312 268,316" fill="none" stroke="#9B6B3E" stroke-width="7" stroke-linecap="round"/>'
    s += sleeve([(126, 232), (150, 304), (236, 338)]) + sleeve([(194, 232), (214, 300), (250, 332)])
    s += hand(238, 340) + hand(250, 334)
    s += f'<g transform="translate(8,0) rotate(5 150 175)">{dadu_head(expr, True)}</g>'
    return s

# ------------------------------------------------------------------ Tuktuk
def tuk_torso(light='url(#gGlow)'):
    return (f'<rect x="106" y="176" width="88" height="154" rx="38" fill="url(#gMetal)" {SK}/>'
            '<path d="M122,186 Q116,250 124,312" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
            f'<circle cx="150" cy="220" r="19" fill="#1C2A32" {SK}/><circle cx="150" cy="220" r="11" fill="{light}"/><circle cx="146" cy="216" r="3.5" fill="#fff" opacity=".9"/>'
            f'<rect x="124" y="254" width="52" height="11" rx="5" fill="#7C929B" stroke="{INK}" stroke-width="2.5"/><path d="M130,259.5 h40" stroke="#4E626B" stroke-width="2"/>'
            '<rect x="130" y="276" width="40" height="30" rx="8" fill="none" stroke="#6C838D" stroke-width="3"/>'
            '<ellipse cx="170" cy="304" rx="13" ry="9" fill="#B8651F" opacity=".85"/><circle cx="116" cy="300" r="3" fill="#6C838D" stroke="#2B231D" stroke-width="1.5"/>')

def boot(x, y, tilt=0):
    return f'<g transform="rotate({tilt} {x} {y})"><path d="M{x-17},{y} Q{x},{y-14} {x+19},{y} L{x+19},{y+9} L{x-17},{y+9} Z" fill="#5A6C75" {SK}/></g>'

def mitt(x, y):
    return f'<circle cx="{x}" cy="{y}" r="11" fill="url(#gMetal)" {SK}/><path d="M{x-4},{y-8} q8,2 8,10" fill="none" stroke="{INK}" stroke-width="3"/>'

def tuk_walk(i, expr='smile', **kw):
    ph = 2 * math.pi * i / N
    bob = -7 * abs(math.sin(ph))
    wob = 4 * math.sin(ph)                       # waddle
    s = ''
    legs = [leg(138, 322 + bob / 2, ph, 24, 14, 392, 5), leg(162, 322 + bob / 2, ph + math.pi, 24, 14, 392, 5)]
    for hip, knee, foot, sw in sorted(legs, key=lambda l: l[3]):
        s += tube([hip, knee, (foot[0], foot[1] - 6)], 11, '#7C929B') + boot(foot[0] + 2, foot[1], -8 * max(0, math.cos(ph)))
    s += f'<g transform="translate(0,{bob}) rotate({wob} 150 330)">'
    swa = -math.sin(ph)
    s += tube([(114, 208), (104 + 6 * swa, 244), (108 + 20 * swa, 280)], 9, '#7C929B') + mitt(108 + 20 * swa, 284)
    s += tuk_torso()
    swb = math.sin(ph)
    s += tube([(186, 208), (196 + 6 * swb, 244), (192 + 20 * swb, 280)], 9, '#7C929B') + mitt(192 + 20 * swb, 284)
    s += f'</g><g transform="translate(0,{bob * 1.4}) rotate({-wob * 0.8} 150 160)">{tuk_head(expr, True, **kw)}</g>'
    return s

def tuk_sit(expr='smile'):
    s = ''
    # little crate to sit on, ground shadow
    s += '<ellipse cx="170" cy="470" rx="120" ry="10" fill="#000" opacity=".12"/>'
    s += f'<rect x="96" y="384" width="104" height="82" rx="8" fill="#B9854F" {SK}/><path d="M96,408 H200 M96,438 H200" stroke="{INK}" stroke-width="3"/><path d="M104,466 L192,386" stroke="#8C6234" stroke-width="3"/>'
    # legs forward and dangling over crate edge
    s += tube([(160, 380), (232, 378), (240, 430)], 11, '#7C929B') + boot(244, 438, 0)
    s += tube([(140, 380), (216, 372), (222, 424)], 11, '#6C838D') + boot(226, 432, 0)
    s += '<g transform="translate(0,56) rotate(-3 150 330)">'
    s += tube([(114, 208), (92, 260), (128, 296)], 9, '#7C929B') + mitt(130, 298)
    s += tuk_torso()
    s += tube([(186, 208), (208, 262), (176, 298)], 9, '#7C929B') + mitt(174, 300)
    s += f'<g transform="rotate(5 150 160)">{tuk_head(expr, True)}</g></g>'
    return s

def write(path, name, body, w=360, h=540, vb='0 0 300 520', bg=None):
    os.makedirs(path, exist_ok=True)
    open(os.path.join(path, name), 'w').write(svg(w, h, vb, body, bg))

if __name__ == '__main__':
    for who, wf, sf in (('dadu', dadu_walk, dadu_sit), ('tuktuk', tuk_walk, tuk_sit)):
        for i in range(N):
            write(WALK, f'{who}_walk_{i:02d}.svg', wf(i))
            write(WALK, f'{who}_walk_{i:02d}_bg.svg', wf(i), bg=BG)
        write(SIT, f'{who}_sit.svg', sf())
        write(SIT, f'{who}_sit_bg.svg', sf(), bg=BG)
        # motion sheet 1920x1080
        title = 'Rahim Dadu — Walk Cycle & Sitting' if who == 'dadu' else 'Tuktuk — Walk Cycle & Sitting'
        b = f'<text x="60" y="76" font-family="Arial,sans-serif" font-size="44" font-weight="700" fill="{INK}">{title}</text>'
        b += '<text x="60" y="112" font-family="Arial,sans-serif" font-size="22" fill="#7A6A5A">8-frame loop · body bob · opposite arm/leg swing · ' + ('cane taps ahead' if who == 'dadu' else 'waddle + head counter-tilt') + '</text>'
        for i in range(N):
            b += f'<g transform="translate({20 + i * 234},130) scale(.78)">{(dadu_walk if who == "dadu" else tuk_walk)(i)}</g>'
            b += f'<text x="{20 + i * 234 + 117}" y="560" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#7A6A5A">{i + 1}</text>'
        b += f'<g transform="translate(134,600) scale(.8)">{sf()}</g><text x="270" y="1068" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">SITTING</text>'
        b += f'<g transform="translate(574,600) scale(.8)">{sf("talking")}</g><text x="710" y="1068" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">SITTING · TALKING</text>'
        b += f'<g transform="translate(1014,600) scale(.8)">{sf("worried")}</g><text x="1150" y="1068" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">SITTING · WORRIED</text>'
        b += f'<g transform="translate(1454,600) scale(.8)">{sf("crying")}</g><text x="1590" y="1068" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="{INK}">SITTING · CRYING</text>'
        write(os.path.join(HERE, 'characters'), f'{who}_motion_sheet.svg', b, 1920, 1080, '0 0 1920 1080', BG)
