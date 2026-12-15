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


def vertical(src, out):
    """9:16 cover (1080x1920): title on top, Motaleb vs Bablu stacked, tag at the bottom."""
    VW, VH = 1080, 1920
    base = Image.open(src).convert("RGB")
    bw, bh = base.size
    # blurred, darkened full-bleed background
    s = max(VW / bw, VH / bh)
    bg = base.resize((round(bw * s), round(bh * s)), Image.LANCZOS)
    x0 = (bg.width - VW) // 2
    bg = bg.crop((x0, 0, x0 + VW, VH)).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg, Image.new("RGB", (VW, VH), (10, 8, 6)), 0.55)

    PH = 620                                   # panel height
    def panel(box):                            # box in base-image fractions (x0, y0, x1, y1)
        bx = tuple(round(v * (bw if i % 2 == 0 else bh)) for i, v in enumerate(box))
        return base.crop(bx).resize((VW, PH), Image.LANCZOS)
    top = panel((0.0, 0.26, 0.53, 0.94))       # Motaleb, shouting
    bot = panel((0.47, 0.24, 1.0, 0.92))       # Bablu with the phone
    y_top = 430; y_bot = y_top + PH + 40
    bg.paste(top, (0, y_top)); bg.paste(bot, (0, y_bot))
    d = ImageDraw.Draw(bg)
    for y in (y_top, y_bot):
        d.rectangle((0, y, VW, y + PH), outline=(0, 0, 0), width=8)
    # yellow lightning strip between the panels
    yb = y_top + PH
    d.rectangle((0, yb, VW, yb + 40), fill=(255, 214, 10))
    zig = [(0, yb + 40)] + [(x, yb + (6 if (x // 60) % 2 else 34)) for x in range(0, VW + 60, 60)] + [(VW, yb + 40)]
    d.polygon(zig, fill=(20, 16, 12))
    vs = font("anek-bangla", 700, 120)
    t = "বনাম"; tw = text_w(d, t, vs)
    d.ellipse((VW / 2 - 150, yb - 110, VW / 2 + 150, yb + 150), fill=(214, 40, 40), outline=(0, 0, 0), width=8)
    outlined(d, (VW / 2 - tw / 2, yb - 92), t, vs, (255, 255, 255), (0, 0, 0), 6)

    title = font("anek-bangla", 700, 132)
    for line, y in (("চায়ের কাপে", 18), ("ঝড়!", 190)):
        lw = text_w(d, line, title)
        outlined(d, (VW / 2 - lw / 2 + 7, y + 8), line, title, (0, 0, 0), (0, 0, 0), 14)
        outlined(d, (VW / 2 - lw / 2, y), line, title, (255, 214, 10), (0, 0, 0), 14)

    sub = font("hind-siliguri", 700, 60)
    txt = "এক কাপ চা, হাজারটা মতামত"
    tw = text_w(d, txt, sub); bx = d.textbbox((0, 0), txt, font=sub[0]); th = bx[3] - bx[1]
    py = y_bot + PH + 46
    d.rounded_rectangle((VW / 2 - tw / 2 - 30, py - 14, VW / 2 + tw / 2 + 30, py + th + 40), radius=20,
                        fill=(214, 40, 40), outline=(0, 0, 0), width=6)
    outlined(d, (VW / 2 - tw / 2, py - bx[1] + 6), txt, sub, (255, 255, 255), (0, 0, 0), 4)
    bg.save(out, quality=92)
    print("saved", out)


def cover_4x3(src, out, cx=0.52):
    """4:3 cover (1440x1080) for the 4:3 video: centre crop of the base image, title across the top."""
    CW, CH = 1440, 1080
    base = Image.open(src).convert("RGB")
    s = CH / base.height
    img = base.resize((round(base.width * s), CH), Image.LANCZOS)
    x0 = min(max(round(img.width * cx - CW / 2), 0), img.width - CW)
    img = img.crop((x0, 0, x0 + CW, CH))
    # dark band at the top for the title
    shade = Image.new("L", (CW, CH), 0)
    ImageDraw.Draw(shade).rectangle((0, 0, CW, 250), fill=200)
    shade = shade.filter(ImageFilter.GaussianBlur(70))
    img = Image.composite(Image.new("RGB", (CW, CH), (8, 6, 4)), img, shade)
    d = ImageDraw.Draw(img)
    title = font("anek-bangla", 700, 150)
    t = "চায়ের কাপে ঝড়!"; tw = text_w(d, t, title)
    outlined(d, (CW / 2 - tw / 2 + 8, 14 + 9), t, title, (0, 0, 0), (0, 0, 0), 14)
    outlined(d, (CW / 2 - tw / 2, 14), t, title, (255, 214, 10), (0, 0, 0), 14)
    sub = font("hind-siliguri", 700, 56)
    txt = "এক কাপ চা, হাজারটা মতামত"
    tw = text_w(d, txt, sub); bx = d.textbbox((0, 0), txt, font=sub[0]); th = bx[3] - bx[1]
    py = CH - th - 80
    d.rounded_rectangle((CW / 2 - tw / 2 - 30, py - 14, CW / 2 + tw / 2 + 30, py + th + 38), radius=20,
                        fill=(214, 40, 40), outline=(0, 0, 0), width=6)
    outlined(d, (CW / 2 - tw / 2, py - bx[1] + 6), txt, sub, (255, 255, 255), (0, 0, 0), 4)
    img.save(out, quality=93)
    print("saved", out)
