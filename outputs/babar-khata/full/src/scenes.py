"""Scene library: key -> SVG body (camera content)."""
import draw as D
from lib import *

SC = {}
def H_old(f, **b): return D.hashem(f, **b)
def H_young(f, **b): return D.hashem_young(f, **b)
def J(f, **b): return D.jalil(f, **b)
def K(f, **b): return D.kamal(f, **b)
def Rn(f, **b): return D.roni(f, **b)
def Sh(f, **b): return D.shanto(f, **b)
def Pa(f, **b): return D.parul(f, **b)
def Po(f, **b): return D.police(f, **b)
def kidJ(f, **b): return kid(f, shirt="#5E6497", hairst="slick", **b)
def kidK(f, **b): return kid(f, shirt="#A9C3DC", hairst="side", **b)
def friend(f, **b): return man(dict(dict(eyes="lazy", mouth="smirk"), **f), shirt="#7E5AA8", lower="lungi", lower_fill="url(#lunH)", hairst="spiky", **b)
def puller(f, **b): return man(f, shirt="#D9853A", lower="lungi", lower_fill="url(#lunJ)", skin="#B98A62", **b)
def boss_(f, **b): return boss(f, **b)

SAD = dict(brows="sad", eyes="sad", mouth="frown")
CRY = dict(brows="sad", eyes="sad", mouth="cry", tears=2)
NOPLOW = dict(front="", arm_r=(30, -92))
LUNGI_SIT = '<ellipse cx="0" cy="-12" rx="52" ry="16" fill="url(#lunJ)" stroke="#3A2E26" stroke-width="2.2"/>'

# ---------------------------------------------------------------- hook / notebook
SC["book"] = bg_table() + open_book() + dust(18, 150, 1130, 100, 620, 11)
SC["cover"] = bg_table() + cover_book() + dust(14, 300, 1000, 150, 560, 12)
SC["floorcry"] = (bg_room(True) + pillow(False) + SUNBEAM +
    actor("floorcry", "j", J, 560, 650, 1.5, face=dict(CRY, eyes="closed"), talk="cry",
          body=dict(leg=22, hem=-2, arm_l=(-22, -40), arm_r=(22, -40), over=LUNGI_SIT + book_open_small(0, -52, 0, 0.9)), blink=False) +
    dust(20, 600, 1180, 100, 520, 13))
SC["clock"] = bg_clockroom(True) + dust(24, 300, 1000, 80, 600, 14)
SC["clock_dark"] = bg_clockroom(False) + dust(16, 300, 1000, 80, 600, 15)
SC["clock_abba"] = (bg_clockroom(True) + chair(610, 560) +
    actor("clock_abba", "a", H_young, 590, 556, 1.25, face=dict(mouth="smile", eyes="lid", front=D.tupi(42)),
          body=dict(front="", arm_r=(46, -262), arm_l=(-30, -92))) + chair_front(610, 560) + dust(20, 300, 1000, 80, 600, 16))
SC["clock_kamal"] = (bg_clockroom(True) + chair(610, 560) +
    actor("clock_kamal", "k", K, 590, 556, 1.2, face=dict(eyes="lid", mouth="smile", brows="flat"),
          body=dict(arm_r=(44, -290), arm_l=(-28, -100))) + chair_front(610, 560) + dust(20, 300, 1000, 80, 600, 17))

# ---------------------------------------------------------------- chapter 2
SC["funeral"] = (bg_yard("grey") +
    actor("funeral", "a", H_young, 640, 640, 1.4, face=dict(SAD, eyes="sad"), body=NOPLOW, talk="grin") +
    actor("funeral", "kj", kidJ, 470, 650, 1.25, face=dict(CRY, mouth="frown", tears=1), blink=True) +
    actor("funeral", "kk", kidK, 800, 650, 1.15, face=dict(CRY, mouth="frown", tears=2), flip=True) + leaves(6, 21))
SC["field"] = (bg_field() + actor("field", "y", H_young, 640, 640, 1.55, face={}) +
    '<g id="sweat"><path d="M 0 0 q 5 9 0 13 q -5 -4 0 -13 Z" fill="#9CCBE8" stroke="#5A8DB3" stroke-width="1.2"/></g>' + birds(4))
SC["eid"] = (bg_yard("day") +
    actor("eid", "a", H_young, 640, 640, 1.4, face=dict(mouth="smile", eyes="lid"), body=NOPLOW) +
    actor("eid", "kj", lambda f, **b: kid(f, shirt="#E04F5F", hairst="slick", **b), 450, 650, 1.25, face=dict(mouth="grin", brows="up"), talk="grin") +
    actor("eid", "kk", lambda f, **b: kid(f, shirt="#3FA7D6", hairst="side", **b), 830, 650, 1.15, face=dict(mouth="grin", brows="up"), flip=True) +
    birds(3) + leaves(6, 22))
NIGHT_BG = "".join(D.scene_night()[0])
SC["kupi_young"] = (NIGHT_BG + stars(8, 31) + FLICK +
    actor("kupi_young", "a", H_young, 535, 600, 1.45, face=dict(eyes="lid", mouth="flat", look=3, front=D.tupi(42)), body=dict(front="", arm_r=(40, -150)), talk="grin") +
    '<g transform="translate(610 400) rotate(-8) scale(1.2)"><rect x="0" y="0" width="54" height="40" fill="#8A5E37" stroke="#3A2E26" stroke-width="2.2"/><rect x="5" y="4" width="44" height="32" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.2"/></g>' +
    '<g id="pencil"><path d="M 0 0 L 26 -26 L 31 -21 L 5 5 Z" fill="#E8B04A" stroke="#3A2E26" stroke-width="2"/><path d="M 0 0 L 5 5 L -3 3 Z" fill="#3A2E26"/></g>' +
    actor("kupi_young", "kk", kidK, 880, 600, 1.2, face=dict(eyes="open", brows="up", mouth="flat", look=-2), flip=True) + flies(10))
SC["kupi"] = (NIGHT_BG + stars(8, 32) + FLICK +
    actor("kupi", "h", H_old, 535, 600, 1.5, face=dict(eyes="lid", brows="sad", mouth="frown", look=3), body=dict(back="", arm_r=(40, -120)),
          extra={"tear": dict(face=dict(tears=1))}) +
    '<g transform="translate(610 400) rotate(-8) scale(1.2)"><rect x="0" y="0" width="54" height="40" fill="#8A5E37" stroke="#3A2E26" stroke-width="2.2"/><rect x="5" y="4" width="44" height="32" fill="#F3EAD3" stroke="#3A2E26" stroke-width="1.2"/></g>' +
    '<g id="tear"><path d="M 0 0 q 4 7 0 10 q -4 -3 0 -10 Z" fill="#9CCBE8" stroke="#5A8DB3" stroke-width="1"/></g>' +
    '<g id="pencil"><path d="M 0 0 L 26 -26 L 31 -21 L 5 5 Z" fill="#E8B04A" stroke="#3A2E26" stroke-width="2"/><path d="M 0 0 L 5 5 L -3 3 Z" fill="#3A2E26"/></g>' + flies(10))
SC["kupi_talk"] = (NIGHT_BG + stars(8, 33) + FLICK +
    actor("kupi_talk", "k", K, 430, 610, 1.5, face=dict(eyes="lid", mouth="smile", brows="flat")) +
    actor("kupi_talk", "h", H_old, 830, 610, 1.5, face=dict(eyes="lid", brows="flat", mouth="smile", look=-3), flip=True) + flies(14))

# ---------------------------------------------------------------- chapter 3
TEA_BG = "".join(D.scene_tea()[0])
SC["tea_cards"] = (TEA_BG + steam(96, 205) +
    actor("tea_cards", "j", J, 690, 610, 1.45, face=dict(eyes="lazy", mouth="smile"), talk="grin", body=dict(arm_r=(40, -140), over=f'<g transform="translate(46 -150) rotate(-20)"><rect x="-8" y="-12" width="16" height="22" fill="#FBF6EC" stroke="#3A2E26" stroke-width="1.4"/><rect x="0" y="-14" width="16" height="22" fill="#FBF6EC" stroke="#3A2E26" stroke-width="1.4"/></g>')) +
    actor("tea_cards", "f", friend, 1010, 610, 1.3, face={}, talk="grin", flip=True))
SC["tea"] = (TEA_BG + steam(96, 205) +
    actor("tea", "h", H_young, 300, 680, 1.5, face=dict(brows="sad", mouth="frown", eyes="sad", front=D.tupi(42)), body=NOPLOW, talk="grin") +
    actor("tea", "j", J, 690, 610, 1.45, face=dict(eyes="lazy", mouth="smile"), talk="grin") +
    actor("tea", "f", friend, 1010, 610, 1.3, face={}, talk="grin") +
    bubble("b_tea", 470, 70, "জলিল, পড়ায় মন দে বাপ।", 380))
SC["cow"] = (bg_yard("day") + f'<g>{R(1000, 440, 16, 120, "#6E4D31", 2, 2.5)}{LN("M 1008 470 Q 960 520 900 560", "#C9A15A", 3)}</g>' +
    actor("cow", "a", H_young, 380, 640, 1.45, face=dict(SAD, front=D.tupi(42)), body=NOPLOW, talk="grin", extra={"angry": dict(face=dict(brows="angry", mouth="flat"), talk="grin")}) +
    actor("cow", "j", J, 820, 640, 1.45, face=dict(eyes="lazy", mouth="smirk"), talk="grin", flip=True,
          body=dict(arm_r=(40, -140), over=money(46, -146, -10) + '<circle cx="-36" cy="-80" r="4" fill="none" stroke="#E2B04A" stroke-width="2.5"/><circle cx="-28" cy="-78" r="4" fill="none" stroke="#E2B04A" stroke-width="2.5"/>')) +
    leaves(5, 23))
SC["jalil_alone"] = (bg_yard("dusk") + actor("jalil_alone", "j", J, 640, 650, 1.55, face=dict(SAD, eyes="sad", mouth="frown")) + leaves(6, 24))
SC["ail"] = (bg_field("dusk") +
    actor("ail", "h", H_old, 520, 640, 1.45, face=dict(eyes="closed", brows="sad", mouth="open"), body=dict(arm_l=(-8, -170)), blink=False) +
    actor("ail", "k", K, 900, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="frown", look=-3), flip=True,
          body=dict(arm_r=(36, -150), over=paper(42, -158, 10))) + birds(3))
SC["office_peon"] = (bg_office() +
    actor("office_peon", "b", boss_, 560, 660, 1.3, face=dict(brows="flat", mouth="flat"), talk="open") + desk_front() +
    actor("office_peon", "k", K, 1000, 650, 1.4, face=dict(eyes="lid", mouth="flat"), flip=True,
          body=dict(arm_r=(40, -130), over='<g transform="translate(44 -128)">' + E(0, 0, 34, 8, "#C9CDD2", 2) + R(-20, -22, 16, 20, "#FBF6EC", 2, 1.6) + R(4, -22, 16, 20, "#FBF6EC", 2, 1.6) + '</g>')) + steam(1060, 450, 2))
SC["head"] = (bg_yard("dusk") +
    actor("head", "k", K, 560, 600, 1.4, face=dict(eyes="sad", brows="sad", mouth="frown", look=2), body=dict(leg=62, arm_l=(-30, -66), arm_r=(30, -66))) +
    actor("head", "h", H_old, 690, 620, 1.4, face=dict(eyes="sad", brows="sad", mouth="flat", look=-3), flip=True,
          body=dict(back="", arm_r=(82, -232))) + leaves(5, 25))

# ---------------------------------------------------------------- chapter 4
SC["office_scold"] = (bg_office() +
    actor("office_scold", "b", boss_, 440, 650, 1.4, face=dict(brows="angry", mouth="shout", eyes="lid", look=3), talk="shout", body=dict(arm_r=(64, -200))) +
    actor("office_scold", "k", K, 860, 650, 1.4, face=dict(eyes="sad", brows="sad", mouth="frown", look=-3), flip=True, body=dict(tilt=8)))
SC["family"] = (bg_yard("day") +
    actor("family", "j", J, 330, 640, 1.4, face=dict(eyes="lazy", mouth="smile")) +
    actor("family", "p", Pa, 520, 640, 1.4, face=dict(brows="flat", mouth="smile")) +
    actor("family", "r", Rn, 760, 640, 1.3, face=dict(eyes="lazy", mouth="smirk")) +
    actor("family", "s", Sh, 940, 640, 1.3, face={}, talk="grin") + birds(3) + leaves(5, 26))
SC["office_desk"] = (bg_office() +
    actor("office_desk", "k", K, 640, 660, 1.35, face=dict(eyes="lid", mouth="flat", look=2), body=dict(arm_r=(30, -170), over=phone(32, -176, 10))) +
    desk_front(380, 900, 480))
STRING = "".join(f'<circle class="bulb" data-p="{i*0.7:.1f}" cx="{40+i*62}" cy="{132+12*((i%2))}" r="6" fill="#F6D36A" stroke="#3A2E26" stroke-width="1.4"/>' for i in range(20))
SC["mor"] = (TEA_BG + tint("night") + glow(240, 260, 380, "#F6C86A", 0.35, "mglow") + LN("M 20 128 Q 640 160 1260 128", "#3A2E26", 2) + STRING +
    actor("mor", "r", Rn, 690, 610, 1.4, face=dict(eyes="lazy", mouth="smirk", look=0), talk="grin", body=dict(arm_r=(26, -160), arm_l=(-20, -160), over=phone(10, -170, 0))) +
    actor("mor", "s", Sh, 980, 610, 1.4, face=dict(eyes="lazy", mouth="grin", brows="flat"), talk="grin", body=dict(arm_r=(18, -112), over=phone(14, -118, 0))) +
    glow(700, 380, 120, "#72C3E6", 0.25, "pglow"))
SC["yard_roni"] = (bg_yard("day") +
    actor("yard_roni", "h", H_old, 360, 640, 1.45, face=dict(brows="sad", mouth="flat", eyes="lid", look=3)) +
    actor("yard_roni", "r", Rn, 760, 640, 1.35, face=dict(eyes="lazy", mouth="smirk", look=-3), talk="grin", flip=True,
          extra={"laugh": dict(face=dict(mouth="grin", eyes="closed"))}) +
    actor("yard_roni", "p", Pa, 1060, 600, 1.15, face=dict(brows="angry", mouth="frown", look=-3), flip=True) + leaves(5, 27))
SC["thana_night"] = bg_thana() + tint("night") + glow(640, 160, 300, "#F6E7A0", 0.4, "tlamp") + flies(8, 0, 1280, 300, 560, 41)

# ---------------------------------------------------------------- chapter 5
SC["veranda_walk"] = (bg_yard("day") +
    actor("veranda_walk", "h", H_old, 300, 640, 1.45, face=dict(brows="sad", mouth="flat", eyes="lid"), body=dict(tilt=10)) + leaves(6, 28) + birds(2))
DIN_BG = "".join(D.scene_dinner()[0])
FAN = ('<g id="cfan">' + E(640, 30, 16, 12, "#6E7680", 2) + "".join(f'<path transform="rotate({a} 640 30)" d="M 640 30 L 780 18 Q 792 30 780 42 Z" fill="#8C949C" stroke="#3A2E26" stroke-width="2"/>' for a in (0, 120, 240)) + '</g>'
       + LN("M 640 0 L 640 22", "#3A2E26", 4))
SWITCH = R(300, 330, 60, 80, "#F1EEE8", 4, 2.5) + R(312, 344, 14, 22, "#3A2E26", 2, 1.5) + R(334, 344, 14, 22, "#3A2E26", 2, 1.5)
SC["fanroom"] = (DIN_BG + FAN + SWITCH +
    actor("fanroom", "h", H_old, 880, 670, 1.5, face=dict(brows="flat", mouth="flat", eyes="lid", look=-3), flip=True) +
    actor("fanroom", "j", J, 380, 670, 1.45, face=dict(eyes="lazy", mouth="smirk", look=3), talk="open", extra={"roll": dict(face=dict(eyes="closed", mouth="smirk"), talk="open")}))
SC["fanroom_abba"] = (DIN_BG + FAN + SWITCH +
    actor("fanroom_abba", "h", H_old, 430, 670, 1.5, face=dict(brows="sad", mouth="frown", eyes="sad", look=-3), flip=True, body=dict(arm_l=(-60, -250))))
SC["dinner_shanto"] = (DIN_BG +
    actor("dinner_shanto", "s", Sh, 470, 670, 1.5, face=dict(eyes="lazy", mouth="smirk", brows="flat"), talk="grin") +
    actor("dinner_shanto", "h", H_old, 880, 670, 1.5, face=dict(brows="sad", mouth="flat", eyes="sad", look=-3), flip=True))
SC["wall"] = (bg_wall_split() + FLICK +
    actor("wall", "h", H_old, 300, 560, 1.3, face=dict(brows="sad", mouth="open", eyes="closed"), body=dict(back="", leg=40, arm_l=(-6, -126)), blink=False,
          extra={"gam": dict(face=dict(mouth="flat", eyes="sad"), body=dict(over=gamcha_mouth(4, -124)))}) +
    actor("wall", "p", Pa, 960, 560, 1.25, face=dict(brows="angry", mouth="frown", eyes="lid", look=-3), body=dict(leg=40), flip=True, talk="shout"))
SC["veranda_q"] = (bg_yard("dusk") + chair(640, 470) +
    actor("veranda_q", "h", H_old, 640, 520, 1.35, face=dict(brows="sad", mouth="flat", eyes="sad"), body=dict(back="", leg=40, hem=-4)) +
    chair_front(640, 470) + stick_prop(720, 540, 14) + leaves(6, 29))
SC["dinner"] = (DIN_BG +
    actor("dinner", "k", K, 470, 670, 1.5, face=dict(brows="flat", mouth="flat"),
          extra={"vs": dict(face=dict(brows="angry", mouth="shout")), "vs2": dict(face=dict(brows="angry", mouth="open")),
                 "vr": dict(face=dict(brows="sad", eyes="sad", mouth="frown", look=-3))}) +
    actor("dinner", "h", H_old, 880, 670, 1.5, face=dict(brows="sad", mouth="flat", eyes="sad", look=-3), flip=True,
          extra={"vh": dict(face=dict(brows="sad", mouth="frown", eyes="closed", look=-3)), "soft": dict(face=dict(brows="sad", mouth="smile", eyes="sad", look=-3), talk="open")}) +
    bubble("b_din", 470, 130, "আব্বা, একটু চুপ থাকেন না!", 420))
SC["quiet"] = bg_yard("dusk") + chair(640, 470) + chair_front(640, 470) + stick_prop(720, 540, 14) + leaves(8, 30) + birds(2)
SC["door_torch"] = (bg_yard("night") + stars(10, 34) +
    '<radialGradient id="tch" cx="0" cy="0" r="1"><stop offset="0" stop-color="#FFF6C8" stop-opacity="0.85"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient>'
    '<ellipse id="torch" cx="480" cy="420" rx="120" ry="90" fill="url(#tch)"/>')
SC["police_yard"] = (bg_yard("night", door_open=True) + stars(10, 35) + chair(860, 470) +
    actor("police_yard", "h", H_old, 860, 520, 1.3, face=dict(brows="sad", mouth="flat", eyes="sad", look=-3), body=dict(back="", leg=40, hem=-4), flip=True,
          extra={"chest": dict(body=dict(arm_l=(4, -94)), face=dict(eyes="closed", mouth="frown"))}) + chair_front(860, 470) +
    actor("police_yard", "po", Po, 230, 650, 1.45, face={}, talk="open") +
    actor("police_yard", "j", J, 480, 620, 1.4, face=dict(eyes="open", brows="up", mouth="flat", look=-3), flip=True, talk="open",
          body=dict(arm_l=(-14, -96), arm_r=(14, -96))) +
    actor("police_yard", "p", Pa, 660, 650, 1.3, face=dict(CRY), talk="cry", body=dict(arm_r=(14, -176), arm_l=(-14, -176))) +
    '<polygon points="290,420 520,330 560,520" fill="#FFF6C8" opacity="0.18"/>')

# ---------------------------------------------------------------- chapter 6
SC["bus"] = bg_road("dawn") + bus()
SC["thana"] = (bg_thana() +
    actor("thana", "j", J, 420, 640, 1.45, face=dict(CRY, mouth="frown"), talk="cry") +
    actor("thana", "k", K, 820, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="frown", look=-3), flip=True,
          extra={"pay": dict(body=dict(arm_r=(56, -120), over=money(62, -124, 0)))}))
SC["chair_empty"] = (bg_yard("day") + chair(640, 470) + chair_front(640, 470) + stick_prop(720, 640, 80) +
    actor("chair_empty", "k", K, 220, 650, 1.35, face=dict(eyes="open", brows="up", mouth="open", look=3)) +
    actor("chair_empty", "r", Rn, 380, 650, 1.2, face=dict(eyes="sad", brows="sad", mouth="frown", look=3)) + leaves(6, 31))

# ---------------------------------------------------------------- chapter 7
LYING = dict(back="", arm_l=(-24, -90), arm_r=(24, -90))
SC["sickbed"] = (bg_room(True) + pillow(False) + SUNBEAM +
    actor("sickbed", "h", H_old, 990, 380, 1.35, face=dict(eyes="closed", brows="sad", mouth="frown"), body=LYING, rot=-84, blink=False) +
    blanket(780, 350, 1010, 440) + E(840, 372, 9, 9, D.SK["hashem"], 2) +
    actor("sickbed", "p", Pa, 400, 650, 1.35, face=dict(brows="flat", mouth="flat", eyes="lid", look=3)))
SC["sickbed_k"] = (bg_room(True) + pillow(False) + SUNBEAM +
    actor("sickbed_k", "h", H_old, 990, 380, 1.35, face=dict(eyes="sad", brows="sad", mouth="flat", look=-3), body=LYING, rot=-84, talk="open") +
    blanket(780, 350, 1010, 440) +
    actor("sickbed_k", "k", K, 520, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="frown", tears=1, look=3), talk="cry",
          body=dict(arm_r=(70, -150)), extra={"cry": dict(face=dict(mouth="cry", tears=2))}) +
    E(633, 433, 9, 9, D.SK["hashem"], 2))
VAN_FRONT = LN("M 944 404 L 972 372", "#5A5A5A", 5) + LN("M 962 368 L 990 376", "#2A2824", 6)
PEDAL_BACK = ('<g id="pedalB" data-cx="940" data-cy="510" data-hx="932" data-hy="398">'
    '<path id="legB" d="" fill="none" stroke="#3A2E26" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>'
    '<ellipse id="footB" rx="7" ry="3.6" fill="#2A221D" stroke="#3A2E26" stroke-width="1.6" opacity="0.75"/></g>')
PEDAL_FRONT = ('<g id="pedalF">' + E(940, 510, 9, 9, "#6A6A6A", 2) +
    '<path id="crank" d="" stroke="#4A4A4A" stroke-width="4" stroke-linecap="round"/>'
    '<path id="legA" d="" fill="none" stroke="#3A2E26" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
    '<ellipse id="footA" rx="7" ry="3.6" fill="#2A221D" stroke="#3A2E26" stroke-width="1.6"/></g>')
SC["van"] = (bg_road("dusk") + van() + PEDAL_BACK +
    actor("van", "pu", puller, 936, 506, 1.1, face=dict(eyes="lid", look=-3), flip=True, body=dict(nolegs=True, arm_l=(-52, -98), arm_r=(-44, -94)), blink=False) + VAN_FRONT + PEDAL_FRONT +
    actor("van", "k", K, 400, 472, 1.1, face=dict(CRY, mouth="frown", tears=2, look=3), body=dict(leg=24, arm_l=(-30, -50), arm_r=(60, -40))) +
    actor("van", "h", H_old, 700, 462, 1.05, face=dict(eyes="closed", brows="sad", mouth="flat"), body=LYING, rot=-86, blink=False) +
    blanket(540, 418, 712, 470))
# ---- janaza: a crowd of distinct mourners, each with their own face
import random as _rnd
SKINS = ["#D6A881", "#C99A72", "#B98A62", "#E0BD98", "#A87B55", "#D9B28C", "#8E6444", "#C4916A"]
SHIRTS = ["#F1EEE8", "#ECE5D5", "#E6E0D2", "#C9D6DE", "#BFC4B8", "#D8CBB0", "#9AA6B2", "#F4F0E6", "#B7A58A", "#7E8F9C"]
def mourner(rnd, age, look):
    r = rnd.uniform(38, 46); sk = rnd.choice(SKINS)
    hc = {"old": "#E4E0D8", "mid": rnd.choice(["#2A221D", "#4A4440", "#77716A"]), "young": "#2A221D"}[age]
    hat = age == "old" or rnd.random() < 0.55
    front = D.side_white(r) if (age == "old" and rnd.random() < 0.6) else D.hair(r, hc, style=rnd.choice(["plain", "side", "slick", "spiky"] if age == "young" else ["plain", "side"]))
    if hat: front += D.tupi(r, rnd.choice(["#F2EEE6", "#E9E2CF", "#F7F5F0", "#DCD6C8"]))
    f = dict(r=r, skin=sk, front=front, brows="sad", brow_col=("#E4E0D8" if age == "old" else "#2A221D"),
             eyes=rnd.choice(["sad", "sad", "lid", "closed"]), mouth=rnd.choice(["frown", "flat", "frown"]), look=look)
    if age == "old": f.update(beard=rnd.choice(["#F1EEE8", "#E4E0D8", "#CFC9BF"]), beard_len=rnd.uniform(0.6, 1.2), mustache=rnd.random() < 0.7, must_col="#F1EEE8", wrinkles=rnd.choice([2, 3]))
    elif age == "mid":
        k = rnd.random()
        if k < 0.45: f.update(beard=rnd.choice(["#2A221D", "#4A4440"]), beard_len=rnd.uniform(0.3, 0.8), mustache=True)
        elif k < 0.75: f.update(mustache=True, must_t=rnd.uniform(0.8, 1.4))
        else: f.update(stubble=True)
        f["wrinkles"] = rnd.choice([0, 1])
    else:
        if rnd.random() < 0.4: f["stubble"] = True
    if rnd.random() < 0.15: f["glasses"] = True
    if rnd.random() < 0.18 and f["eyes"] != "closed": f["tears"] = rnd.choice([1, 2])
    shirt = rnd.choice(SHIRTS)
    pose = rnd.random()
    arms = (dict(arm_l=(-12, -128), arm_r=(12, -128)) if pose < 0.4 else
            dict(arm_l=(-6, -98), arm_r=(6, -98)) if pose < 0.6 else {})
    lower = rnd.choice(["lungi", "lungi", "pants"])
    H = rnd.uniform(300, 345) if age != "young" else rnd.uniform(310, 340)
    c = dict(H=H, r=r, skin=sk, leg=H*0.3, torso=H*0.26, tw=19 + rnd.uniform(-1, 3), bw=20 + rnd.uniform(-1, 3), shirt=shirt, sleeve=shirt,
             lower=lower, lower_fill=rnd.choice(["url(#lunH)", "url(#lunJ)"]) if lower == "lungi" else rnd.choice(["#4A4A52", "#5E5648", "#3E4A5A"]),
             hem=-30, feet="#2A221D", belly=rnd.choice([0, 0, 0, 6, 10]) if age != "young" else 0, face=f, arm_l=(-30, -96), arm_r=(30, -96))
    c.update(arms)
    def mk(face, **b):
        cc = dict(c, **b); cc["face"] = dict(c["face"], **{k: v for k, v in face.items()})
        return D.person(cc)
    return mk
def mourn_kid(rnd, look, shirt):
    hs = rnd.choice(["side", "slick", "plain"])
    def mk(face, **b):
        return kid(dict(dict(brows="sad", eyes="sad", mouth="frown", look=look, skin=rnd_k), **face), shirt=shirt, hairst=hs, **b)
    rnd_k = rnd.choice(SKINS[:6])
    return mk
JAN = bg_yard("grey")
rnd = _rnd.Random(77)
# back row, standing behind the khatia (lower legs hidden by it)
ages_back = ["old", "mid", "young", "mid", "old", "mid"]
for i, x in enumerate((360, 440, 520, 760, 840, 920)):
    JAN += actor("janaza", f"b{i}", mourner(rnd, ages_back[i], 3 if x < 640 else -3), x + rnd.uniform(-10, 10), 560 + rnd.uniform(-6, 6), 0.78)
JAN += actor("janaza", "kk", K, 640, 556, 0.85, face=dict(CRY, eyes="closed", tears=2), body=dict(arm_l=(-12, -112), arm_r=(12, -112)), blink=False)
# the khatia with the shrouded body
JAN += (R(470, 560, 340, 30, "#8A5E37", 3, 3) + R(486, 590, 12, 46, "#6E4D31", 0, 2) + R(782, 590, 12, 46, "#6E4D31", 0, 2) +
        P("M 482 560 Q 494 506 640 502 Q 786 506 798 560 Z", "#F7F5F0", 3) + LN("M 530 532 Q 640 520 750 532", "#DCD6C8", 2) +
        P("M 470 548 L 810 548 L 810 562 L 470 562 Z", "#3F7D55", 2.2))
# side groups, two rows each
ages = ["old", "mid", "young", "mid", "old", "young", "mid", "old"]
for side, xs in ((-1, (70, 190, 310)), (1, (970, 1090, 1210))):
    for j, x in enumerate(xs):
        JAN += actor("janaza", f"s{side+1}{j}", mourner(rnd, ages[(j + side + 3) % 8], 3*-side), x + rnd.uniform(-12, 12), 610 + rnd.uniform(-8, 8), 0.85)
JAN += actor("janaza", "c0", mourn_kid(rnd, 3, "#A9C3DC"), 420, 650, 0.95)
JAN += actor("janaza", "c1", mourn_kid(rnd, -3, "#E3B23C"), 870, 652, 0.95)
for side, xs in ((-1, (20, 150, 280)), (1, (1000, 1130, 1260))):
    for j, x in enumerate(xs):
        JAN += actor("janaza", f"f{side+1}{j}", mourner(rnd, ages[(j*3 + side + 5) % 8], 3*-side), x + rnd.uniform(-10, 10), 712 + rnd.uniform(-6, 6), 1.0)
SC["janaza"] = JAN + birds(3)
SC["night_empty"] = bg_yard("night") + stars(14, 36) + chair(640, 470) + chair_front(640, 470) + stick_prop(720, 640, 80) + flies(14)
SC["shanto_night"] = (bg_room(False) + pillow(False) + MOON +
    actor("shanto_night", "s", Sh, 760, 650, 1.35, face=dict(eyes="sad", brows="sad", mouth="frown", look=3), talk="open") +
    actor("shanto_night", "p", Pa, 1000, 650, 1.3, face=dict(eyes="sad", brows="sad", mouth="frown", look=-3), flip=True) + dust(16, 640, 1180, 100, 520, 18))
SC["pillow_find"] = (bg_room(True) + pillow(True) + SUNBEAM +
    actor("pillow_find", "k", K, 480, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="flat", look=3), body=dict(arm_r=(90, -140))) + dust(20, 600, 1180, 100, 520, 19))

# ---------------------------------------------------------------- chapter 8
JBOOK = dict(arm_l=(-22, -132), arm_r=(22, -132), over=book_open_small(0, -150, 0, 1.0))
SC["reading"] = (bg_room(True) + pillow(False) + SUNBEAM +
    actor("reading", "j", J, 560, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="flat", look=0), body=JBOOK, talk="open",
          extra={"cry": dict(face=dict(CRY), talk="cry"), "nob": dict(face=dict(CRY), body=dict(arm_l=(-34, -88), arm_r=(34, -88), over=""))}) +
    actor("reading", "k", K, 880, 650, 1.45, face=dict(eyes="sad", brows="sad", mouth="frown", look=-3), flip=True,
          extra={"shock": dict(face=dict(eyes="open", brows="up", mouth="open", look=-3)),
                 "cry": dict(face=dict(CRY, eyes="closed")),
                 "hold": dict(face=dict(CRY, eyes="closed"), body=dict(arm_l=(12, -150), arm_r=(-12, -150), over=book_closed(-34, -190, 8, 0.6)))}) +
    dust(16, 600, 1180, 100, 520, 20))
SC["roni_bed"] = (bg_room(True) + pillow(False) + SUNBEAM +
    actor("roni_bed", "r", Rn, 760, 600, 1.4, face=dict(eyes="closed", brows="sad", mouth="cry", tears=2), body=dict(leg=20, tilt=12, arm_l=(-56, -146), arm_r=(56, -146)), blink=False) +
    dust(16, 600, 1180, 100, 520, 21))

# ---------------------------------------------------------------- chapter 10
SC["school"] = (bg_road("morning") +
    '<g id="walkers">' +
    actor("school", "r", Rn, 480, 640, 1.2, face=dict(eyes="lid", mouth="smile", brows="flat", look=3), body=dict(arm_r=(30, -100))) +
    actor("school", "j", J, 640, 640, 1.35, face=dict(eyes="lid", mouth="smile"), body=dict(arm_l=(-36, -92), arm_r=(36, -92))) +
    actor("school", "s", Sh, 790, 640, 1.25, face=dict(eyes="open", mouth="grin", look=3), body=dict(arm_l=(-24, -66))) + '</g>' + birds(3))
SC["shop"] = (bg_shop() +
    actor("shop", "j", J, 760, 570, 1.4, face=dict(eyes="lid", mouth="smile"), talk="open",
          extra={"give": dict(face=dict(eyes="lid", mouth="smile", look=-3), body=dict(arm_l=(-74, -150), over=money(-80, -154, 0)), talk="open")}) +
    shop_counter() +
    actor("shop", "k", K, 260, 650, 1.45, face=dict(eyes="open", brows="up", mouth="smile", look=3)))
SC["fan_eid"] = (DIN_BG + FAN +
    actor("fan_eid", "k", K, 470, 670, 1.5, face=dict(brows="flat", mouth="flat", eyes="lid", look=3), extra={"smile": dict(face=dict(mouth="smile", eyes="lid", look=3))}) +
    actor("fan_eid", "s", Sh, 880, 670, 1.5, face=dict(eyes="open", mouth="flat", look=-3), flip=True, talk="grin",
          extra={"smile": dict(face=dict(mouth="grin", eyes="closed", look=-3), talk="open")}))
SC["title"] = bg_title() + embers(40)
