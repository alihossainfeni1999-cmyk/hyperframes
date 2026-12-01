"""Generate animated captions (captions/captions.ass) for the 30-second Short.

Style: Inter Display Black Italic, white with a thick black outline and soft
shadow, one colored keyword per scene, words popping in one by one, plus a
small per-scene effect (glitch shake, color flash, blur-in, bounce).
Rendered by ffmpeg's `ass` filter (libass) in build_short.sh.
"""
from pathlib import Path

# ASS colors are &HBBGGRR&
WHITE = "&HFFFFFF&"
YELLOW = "&H40D6FF&"
RED = "&H3B3BFF&"
BLUE = "&HFFA33B&"
GOLD = "&H3CC8FF&"

HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display Black,118,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,-1,0,0,100,100,2,0,1,9,7,2,60,60,470,1
Style: Sub,Inter Display Black,62,&H00000000,&H00000000,&H0040D6FF,&H0040D6FF,-1,-1,0,0,100,100,3,0,3,14,0,2,60,60,360,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ts(sec):
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def pop(word, delay, color=WHITE, extra=""):
    """One word that pops in at `delay` ms: invisible -> 118% -> 100%."""
    return (
        "{\\alpha&HFF&\\fscx40\\fscy40\\1c" + color
        + f"\\t({delay},{delay + 1},\\alpha&H00&)"
        + f"\\t({delay},{delay + 150},\\fscx118\\fscy118)"
        + f"\\t({delay + 150},{delay + 260},\\fscx100\\fscy100)"
        + extra + "}" + word + " "
    )


def line(start, end, text, style="Cap", lead=""):
    return f"Dialogue: 0,{ts(start)},{ts(end)},{style},,0,0,0,,{{\\fad(0,180)\\blur1.2{lead}}}{text.rstrip()}"


def build():
    ev = []
    gap = 170  # ms between words

    # 1 IS IT REAL? — "REAL?" in red with a glitch shake
    shake = "".join(
        f"\\t({700 + i * 60},{760 + i * 60},\\frz{a})" for i, a in enumerate([7, -7, 5, -4, 0])
    )
    ev.append(line(0.15, 4.95, pop("IS", 0) + pop("IT", gap) + pop("REAL?", 2 * gap, RED, shake)))

    # 2 NOT A VIDEO — "VIDEO" in yellow, line slides up into place
    ev.append(line(5.15, 9.95, pop("NOT", 0) + pop("A", gap) + pop("VIDEO", 2 * gap, YELLOW),
                   lead="\\move(540,1500,540,1450,0,260)\\an2"))

    # 3 REBUILT EVERY TIME — words flip down like puzzle pieces landing, "REBUILT" gold
    flip = "\\frx-90\\t({d},{e},\\frx0)"
    ev.append(line(10.15, 14.95,
                   pop("REBUILT", 0, GOLD, flip.format(d=0, e=260))
                   + pop("EVERY", gap, WHITE, flip.format(d=gap, e=gap + 260))
                   + pop("TIME", 2 * gap, WHITE, flip.format(d=2 * gap, e=2 * gap + 260))))

    # 4 BLUE... OR RED? — real colors; the line flashes blue/red like the glitching shirt
    flash = "".join(
        f"\\t({900 + i * 180},{990 + i * 180},\\3c{c})" for i, c in enumerate([BLUE, RED, BLUE, RED, "&H000000&"])
    )
    ev.append(line(15.15, 19.95,
                   pop("BLUE...", 0, BLUE) + pop("OR", 2 * gap) + pop("RED?", 3 * gap, RED),
                   lead=flash))

    # 5 NEVER HAPPENED — eerie blur-in, "NEVER" in red
    ev.append(line(20.15, 24.95, pop("NEVER", 0, RED) + pop("HAPPENED", gap),
                   lead="\\blur18\\t(0,600,\\blur1.2)"))

    # 6 WHICH ONE? — bounce, then a yellow "COMMENT BELOW" tag
    bounce = "\\t(500,650,\\fscy88)\\t(650,800,\\fscy100)"
    ev.append(line(25.15, 29.95, pop("WHICH", 0, YELLOW) + pop("ONE?", gap, WHITE, bounce)))
    ev.append(
        f"Dialogue: 1,{ts(26.2)},{ts(29.95)},Sub,,0,0,0,,"
        "{\\fad(120,180)\\fscx60\\fscy60\\t(0,160,\\fscx110\\fscy110)\\t(160,260,\\fscx100\\fscy100)}"
        "COMMENT BELOW"
    )
    return HEADER + "\n".join(ev) + "\n"


if __name__ == "__main__":
    out = Path(__file__).with_name("captions.ass")
    out.write_text(build(), encoding="utf-8")
    print(f"Wrote {out}")
