"""Add the 'FAKE MEMORY?!' headline to a 9:16 base image.

Usage: python3 thumbnail/make_thumbnail.py <base.png> <out.png>
"""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
W, H = 1080, 1920


def main(src_path, out_path):
    src = Image.open(src_path).convert("RGB")
    im = src.resize((W, int(src.height * W / src.width)), Image.LANCZOS).crop((0, 0, W, H))
    im = ImageEnhance.Contrast(im).enhance(1.10)
    im = ImageEnhance.Color(im).enhance(1.12)

    # darken the lower part so the headline reads on a phone
    mask = Image.new("L", (1, H))
    for y in range(H):
        mask.putpixel((0, y), int(max(0, (y - H * 0.58) / (H * 0.42)) * 220))
    im = Image.composite(Image.new("RGB", (W, H)), im, mask.resize((W, H)))

    draw = ImageDraw.Draw(im)

    def headline(text, y, size, fill):
        font = ImageFont.truetype(FONT, size)
        x = (W - draw.textlength(text, font=font)) / 2
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).text((x, y), text, font=font, fill=fill + (200,),
                                  stroke_width=24, stroke_fill=fill + (120,))
        glow = glow.filter(ImageFilter.GaussianBlur(18))
        im.paste(glow, (0, 0), glow)
        draw.text((x, y), text, font=font, fill=fill, stroke_width=14, stroke_fill=(0, 0, 0))

    headline("FAKE", 1320, 230, (255, 214, 64))
    headline("MEMORY?!", 1550, 200, (255, 255, 255))
    im.save(out_path, optimize=True)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
