"""থাম্বনেল: AI ছবির উপর বাংলা শিরোনাম বসায় (AI বাংলা অক্ষর ঠিকমতো লেখে না, তাই লেখাটা এখানে)।
    python3 thumbnail.py motion/thumb_base.png  → out/thumbnail.jpg (1280×720)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, "fonts")
W, H = 1280, 720


def font(fam, w, size):
    """(bengali, latin) pair: the Bengali subset has no ! , ? etc., so those go in the Latin face."""
    return tuple(ImageFont.truetype(f"{F}/{fam}-{sub}-{w}-normal.woff", size, layout_engine=ImageFont.Layout.RAQM)
                 for sub in ("bengali", "latin"))


def runs(text):
    out = []
    for ch in text:
        k = 0 if ("\u0980" <= ch <= "\u09ff" or ch in "\u200c\u200d") else 1
        if ch == " " and out: k = out[-1][0]
        if out and out[-1][0] == k: out[-1][1] += ch
        else: out.append([k, ch])
    return out


def text_w(draw, text, fnt):
    return sum(draw.textlength(t, font=fnt[k]) for k, t in runs(text))


def outlined(draw, xy, text, fnt, fill, stroke, sw):
    x, y = xy
    for k, t in runs(text):
        draw.text((x, y), t, font=fnt[k], fill=fill, stroke_width=sw, stroke_fill=stroke)
        x += draw.textlength(t, font=fnt[k])


def main(src, out):
    img = Image.open(src).convert("RGB")
    # cover-crop to 16:9 at 1280x720
    s = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x0, y0 = (img.width - W) // 2, (img.height - H) // 2
    img = img.crop((x0, y0, x0 + W, y0 + H))

    # soft dark wash behind the title, top-left
    shade = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shade).ellipse((-380, -300, 820, 360), fill=185)
    shade = shade.filter(ImageFilter.GaussianBlur(90))
    img = Image.composite(Image.new("RGB", (W, H), (8, 6, 4)), img, shade)

    d = ImageDraw.Draw(img)
    title = font("anek-bangla", 700, 118)
    sub = font("hind-siliguri", 700, 44)
    # drop shadow, then the yellow title with a thick black outline
    for dx, dy in ((6, 7),):
        outlined(d, (44 + dx, 18 + dy), "চায়ের কাপে ঝড়!", title, (0, 0, 0), (0, 0, 0), 12)
    outlined(d, (44, 18), "চায়ের কাপে ঝড়!", title, (255, 214, 10), (0, 0, 0), 12)
    # subtitle on a red tag
    txt = "এক কাপ চা, হাজারটা মতামত"
    bx = d.textbbox((0, 0), txt, font=sub[0])
    tw, th = text_w(d, txt, sub), bx[3] - bx[1]
    px, py = 54, 175
    d.rounded_rectangle((px - 18, py - 8, px + tw + 22, py + th + 26), radius=14, fill=(214, 40, 40), outline=(0, 0, 0), width=4)
    outlined(d, (px, py - bx[1] + 4), txt, sub, (255, 255, 255), (0, 0, 0), 3)

    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out, quality=92)
    print("saved", out)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "motion", "thumb_base.png"),
         os.path.join(HERE, "out", "thumbnail.jpg"))
