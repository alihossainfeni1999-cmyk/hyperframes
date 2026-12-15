import draw as D, lib
from draw import R, E, P, LN
CRY = dict(brows="sad", eyes="sad", mouth="cry", tears=2)
def place(inner, x, y, sc, flip=False):
    return f'<g transform="translate({x} {y}) scale({-sc if flip else sc} {sc})">{inner}</g>'
HEAD = '<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@600;700&family=Galada&family=Tiro+Bangla&display=block" rel="stylesheet">'
CSS = """body{margin:0}#t{position:relative;width:1280px;height:720px;overflow:hidden;font-family:'Hind Siliguri'}
svg{position:absolute;inset:0}.big{position:absolute;font-family:'Hind Siliguri';font-weight:700;line-height:1;color:#FFD23F;
-webkit-text-stroke:10px #120D0A;paint-order:stroke fill;text-shadow:0 8px 0 #120D0A}
.tag{position:absolute;font-weight:700;color:#fff;background:#C62828;padding:6px 22px 12px;border-radius:10px;box-shadow:0 6px 0 #5A0F0F}
.hand{position:absolute;font-family:'Galada';color:#8A2E3A;line-height:1.35}"""
def page(svg, html):
    return f'<!DOCTYPE html><html><head><meta charset="utf-8">{HEAD}<style>{CSS}</style></head><body><div id="t"><svg viewBox="0 0 1280 720" width="1280" height="720"><defs>{D.DEFS}{lib.EXTRA_DEFS}<radialGradient id="glow" cx="0.3" cy="0.45" r="0.8"><stop offset="0" stop-color="#E9A25A"/><stop offset="0.55" stop-color="#7A3B1E"/><stop offset="1" stop-color="#1E0E08"/></radialGradient><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>{svg}<rect width="1280" height="720" fill="url(#vg)"/></svg>{html}</div></body></html>'

abba_cry = D.hashem(dict(CRY, look=2))
abba_sad = D.hashem(dict(brows="sad", eyes="sad", mouth="frown", look=3))
kamal_cry = D.kamal(dict(CRY, look=-3))
def book(x, y, sc, rot):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc})">' + P("M 0 0 Q -110 -16 -230 0 L -230 170 Q -110 156 0 172 Z", "#F5EDD8", 3) +
            P("M 0 0 Q 110 -16 230 0 L 230 170 Q 110 156 0 172 Z", "#F3EAD3", 3) + LN("M 0 0 L 0 172", "#B9AE95", 3) +
            "".join(LN(f"M {-215} {22+i*20} Q -110 {14+i*20} -15 {22+i*20}", "#D9CDB2", 1.4) + LN(f"M 15 {22+i*20} Q 110 {14+i*20} 215 {22+i*20}", "#D9CDB2", 1.4) for i in range(7)) + '</g>')

# A: crying Abba close-up + title
A = page('<rect width="1280" height="720" fill="url(#glow)"/>' + place(abba_cry, 330, 1210, 4.2) + book(940, 500, 1.25, -6),
         '<div class="big" style="right:46px;top:40px;font-size:150px">বাবার খাতা</div>'
         '<div class="tag" style="right:60px;top:220px;font-size:52px">শেষ পাতায় কী লেখা ছিল?</div>'
         '<div class="hand" style="left:690px;top:525px;font-size:44px;transform:rotate(-6deg)">আমি থাইমা গেলে…</div>')
# B: son crying reading the book, Abba sad behind
B = page('<rect width="1280" height="720" fill="url(#glow)"/>' + place(abba_sad, 1040, 1020, 2.5, flip=True) + place(kamal_cry, 390, 1080, 2.8) + book(420, 560, 1.15, 4),
         '<div class="big" style="left:40px;top:34px;font-size:120px">বাবা চলে যাওয়ার পর</div>'
         '<div class="tag" style="right:60px;top:200px;font-size:46px">খাতাটা খুললাম…</div>'
         '<div class="hand" style="left:178px;top:586px;font-size:30px;transform:rotate(4deg)">বাপ আমার, তোর দোষ না।</div>')
# C: big book page with handwritten last line, Abba small inset
C = page('<rect width="1280" height="720" fill="#2A1B12"/>' + book(600, 200, 2.2, -3) + '<circle cx="1110" cy="560" r="150" fill="url(#glow)" stroke="#FFD23F" stroke-width="8"/>' +
         '<clipPath id="cc"><circle cx="1110" cy="560" r="146"/></clipPath><g clip-path="url(#cc)">' + place(abba_cry, 1110, 1320, 3.6) + '</g>',
         '<div class="hand" style="left:640px;top:230px;font-size:46px;width:460px;transform:rotate(-3deg)">আমার কথা তোগো বিরক্ত লাগে, জানি।<br>আমি থাইমা গেলে…</div>'
         '<div class="big" style="left:40px;top:560px;font-size:120px">বাবার খাতা</div>'
         '<div class="tag" style="left:60px;top:40px;font-size:46px">শেষ পাতা</div>')
for k, h in (("A", A), ("B", B), ("C", C)): open(f"thumb/{k}.html", "w").write(h)
