"""Thumbnail (1280x720) and Shorts cover (1080x1920) from clean renders.
Usage: python3 make_thumbnail.py <heart_frame.jpg> <cover_frame.jpg> <out_dir>"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
heart, coverf, out = sys.argv[1:4]
FONT = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
NAVY = (4, 10, 26); YEL = (255, 210, 63); WHITE = (255, 255, 255); CYAN = (70, 230, 255)

def text(d, xy, s, size, fill, anchor="la", stroke=10):
    f = ImageFont.truetype(FONT, size)
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    return f

# ---- 16:9 thumbnail
im = Image.open(heart).convert("RGB")
crop = im.crop((0, 380, 1080, 1480)).resize((720, 733))
th = Image.new("RGB", (1280, 720), NAVY)
grad = Image.linear_gradient("L").rotate(90).resize((1280, 720))
th.paste(Image.new("RGB", (1280, 720), (10, 40, 80)), (0, 0), grad.point(lambda v: int(v * 0.6)))
glow = Image.new("RGB", (1280, 720), (0, 0, 0)); gd = ImageDraw.Draw(glow)
gd.ellipse((560, 60, 1240, 700), fill=(120, 20, 30)); glow = glow.filter(ImageFilter.GaussianBlur(90))
th = Image.blend(th, Image.eval(Image.composite(glow, th, Image.new("L", th.size, 255)), lambda v: v), 0.0)
th.paste(glow, (0, 0), Image.new("L", th.size, 110))
mask = Image.linear_gradient("L").rotate(-90).resize((720, 733)).point(lambda v: min(255, int(v * 2.2)))
th.paste(crop, (560, -6), mask)
d = ImageDraw.Draw(th)
text(d, (60, 150), "HIDDEN", 150, WHITE, stroke=12)
text(d, (60, 315), "DIVE", 170, YEL, stroke=12)
text(d, (60, 490), "MODE", 170, YEL, stroke=12)
d.rectangle((64, 670, 330, 676), fill=CYAN)
th.save(f"{out}/thumbnail-1280x720.jpg", quality=92)

# ---- 9:16 cover
cv = Image.open(coverf).convert("RGB")
shade = Image.linear_gradient("L").resize((1080, 1920)).point(lambda v: int(max(0, 255 - v * 2.4) * 0.85))
cv.paste(Image.new("RGB", cv.size, NAVY), (0, 0), shade)
d = ImageDraw.Draw(cv)
text(d, (540, 140), "YOUR BODY'S", 92, WHITE, "ma", 10)
text(d, (540, 250), "HIDDEN", 170, WHITE, "ma", 14)
text(d, (540, 430), "DIVE MODE", 150, YEL, "ma", 14)
cv.save(f"{out}/cover-1080x1920.jpg", quality=92)
print("ok")
