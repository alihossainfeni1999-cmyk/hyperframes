"""Build editing assets for the Factomind 3D 'bad memories' Short.
Outputs (in ../assets and ../edit): thumbnail with headline, synced SRT,
timeline CSV, caption/subtitle overlay PNGs and a 1080x1920 animatic MP4."""
import csv, subprocess, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, E = os.path.join(ROOT, "assets"), os.path.join(ROOT, "edit")
os.makedirs(E, exist_ok=True)
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
W, H, FPS = 1080, 1920, 30

# --- voiceover lines: (src_start, src_end, placed_at) in voiceover_raw.mp3 -> voiceover_35s_scene_synced.mp3
LINES = [(0.00, 3.20, 0.15), (4.20, 8.55, 5.30), (8.75, 12.20, 10.30), (12.60, 16.25, 15.30),
         (16.25, 20.10, 20.30), (20.40, 24.20, 25.30), (24.60, 27.30, 30.30)]
# subtitle cues: (text, src_time_of_first_word, line_index); timings measured with faster-whisper + silencedetect
CUES = [("That embarrassing moment from years ago?", 0.00, 0), ("Your brain still replays it.", 1.88, 0),
        ("Psychologists call part of this negativity bias.", 4.25, 1), ("Bad things grab attention.", 7.14, 1),
        ("For early humans, noticing danger fast", 8.80, 2), ("may have helped them survive.", 10.68, 2),
        ("Emotion can strengthen memories,", 12.67, 3), ("as the amygdala works with the hippocampus.", 14.04, 3),
        ("But vivid doesn't mean accurate.", 16.44, 4), ("Emotional memories can still be wrong.", 18.34, 4),
        ("And good memories can last too.", 20.46, 5), ("Laughter. Love. Big wins.", 22.33, 5),
        ("So your brain isn't against you.", 24.65, 6), ("It's just trying to protect you.", 25.86, 6)]
LINE_END = [3.08, 8.44, 12.11, 16.20, 20.01, 24.11, 27.17]  # last speech sample in source

SCENES = [  # file, caption, camera move, transition-out, sfx cues (abs seconds)
 ("scene1_hook.png", "STILL REPLAYING IT?", "fast push-in", "red flash", "0.0 reverse whoosh + glass shimmer; 1.5 muffled crowd laugh; 4.5 heartbeat thump"),
 ("scene2_negativity_bias.png", "NEGATIVITY BIAS", "slow push + drift up", "zoom-through", "5.0 low synth sweep; 7.1 soft alarm ping on 'Bad things'; 8.5 chime"),
 ("scene3_early_human.png", "DANGER = PRIORITY", "handheld drift right", "leaf wipe", "10.0 forest ambience; 12.0 twig snap; 13.5 distant low growl"),
 ("scene4_amygdala_hippocampus.png", "EMOTION STRENGTHENS MEMORY", "slow dolly-in", "glow dissolve", "15.0 electric hum; 16.5 data-pulse ticks; 18.5 bass rise"),
 ("scene5_vivid_not_accurate.png", "VIVID ≠ ACCURATE", "micro push-in", "glitch", "20.0 glass crack on 'vivid'; 22.0 digital glitch; 24.0 dust whoosh"),
 ("scene6_good_memories.png", "GOOD MEMORIES LAST TOO", "gentle crane-up", "light leak", "25.0 warm chime; 27.6 soft laughter + claps (muffled); music opens to major"),
 ("scene7_takeaway.png", "YOUR BRAIN PROTECTS YOU", "slow pull-back", "fade / loop", "30.0 soft riser; 34.3 sub hit + reversed shimmer (loops into scene 1)"),
]

def ts(t):
    ms = int(round(t * 1000)); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

# ---------- SRT ----------
cues = []
for i, (txt, s, li) in enumerate(CUES):
    off = LINES[li][2] - LINES[li][0]
    start = s + off
    if i + 1 < len(CUES) and CUES[i + 1][2] == li:
        end = CUES[i + 1][1] + off - 0.02
    else:
        end = LINE_END[li] + off + 0.35
    cues.append((start, end, txt))
with open(os.path.join(E, "subtitles.srt"), "w") as f:
    for i, (s, e, t) in enumerate(cues, 1):
        f.write(f"{i}\n{ts(s)} --> {ts(e)}\n{t}\n\n")

# ---------- timeline CSV ----------
with open(os.path.join(E, "timeline.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["scene", "start", "end", "image", "voiceover_in", "voiceover_out", "caption", "camera", "transition_out", "sfx"])
    for n, (img, cap, cam, tr, sfx) in enumerate(SCENES):
        s0, s1 = n * 5, n * 5 + 5
        li = LINES[n]; vin = li[2]; vout = LINE_END[n] - li[0] + li[2]
        w.writerow([n + 1, ts(s0), ts(s1), "assets/" + img, ts(vin), ts(vout), cap, cam, tr, sfx])

# ---------- overlays ----------
def text_png(path, text, size, y, color=(255, 255, 255), stroke=7, maxw=960, hl=None):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, size)
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = wd
    lines.append(cur)
    for k, ln in enumerate(lines):
        tw = d.textlength(ln, font=f)
        d.text(((W - tw) / 2, y + k * int(size * 1.18)), ln, font=f, fill=color, stroke_width=stroke, stroke_fill=(0, 0, 0))
    im.save(path)

ov = os.path.join(E, "overlays"); os.makedirs(ov, exist_ok=True)
for n, sc in enumerate(SCENES):
    text_png(f"{ov}/caption{n+1}.png", sc[1], 76, 250, color=(255, 214, 64), stroke=8)
for i, (s, e, t) in enumerate(cues):
    text_png(f"{ov}/sub{i+1:02}.png", t, 58, 1330)
text_png(f"{ov}/conceptual.png", "Conceptual animation", 34, 1780, color=(220, 220, 220), stroke=4)

# ---------- thumbnail ----------
th = Image.open(os.path.join(A, "thumbnail_base_no_text.png")).convert("RGB").resize((W, H), Image.LANCZOS)
d = ImageDraw.Draw(th); f = ImageFont.truetype(FONT, 150)
for k, (ln, col) in enumerate([("BAD", (255, 255, 255)), ("MEMORIES?!", (255, 214, 64))]):
    tw = d.textlength(ln, font=f)
    d.text(((W - tw) / 2, 150 + k * 175), ln, font=f, fill=col, stroke_width=12, stroke_fill=(0, 0, 0))
th.save(os.path.join(A, "thumbnail_final_1080x1920.jpg"), quality=93)

# ---------- animatic ----------
moves = ["1+0.0016*on", "1.08-0.0005*on", "1.06", "1+0.0009*on", "1+0.0005*on", "1.08-0.0004*on", "1.12-0.0008*on"]
xs = ["iw/2-(iw/zoom/2)"] * 7; ys = ["ih/2-(ih/zoom/2)"] * 7
xs[2] = "(iw-iw/zoom)*on/150"            # drift right
ys[1] = "(ih-ih/zoom)*(1-on/150)"        # drift up
ys[5] = "(ih-ih/zoom)*(1-on/150)"        # crane-up
inputs, fl = [], []
for n, sc in enumerate(SCENES):
    inputs += ["-i", os.path.join(A, sc[0])]
    fl.append(f"[{n}:v]scale=2160:3840,zoompan=z='{moves[n]}':x='{xs[n]}':y='{ys[n]}':d=150:s={W}x{H}:fps={FPS},format=yuv420p,setsar=1[v{n}]")
fl.append("".join(f"[v{n}]" for n in range(7)) + "concat=n=7:v=1:a=0[base]")
idx = 7; last = "base"; ovf = []
def add(png, s, e):
    global idx, last
    inputs.extend(["-i", png]); tag = f"o{idx}"
    fl.append(f"[{last}][{idx}:v]overlay=0:0:enable='between(t,{s:.2f},{e:.2f})'[{tag}]"); last = tag; idx += 1
for n in range(7): add(f"{ov}/caption{n+1}.png", n * 5 + 0.2, n * 5 + 4.9)
for i, (s, e, t) in enumerate(cues): add(f"{ov}/sub{i+1:02}.png", s, e)
add(f"{ov}/conceptual.png", 5.0, 10.0); add(f"{ov}/conceptual.png", 15.0, 20.0)
inputs += ["-i", os.path.join(A, "voiceover_35s_scene_synced.mp3")]
fl.append(f"[{last}]fade=t=in:st=0:d=0.3,fade=t=out:st=34.5:d=0.5[vout]")
cmd = ["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[vout]", "-map", f"{idx}:a",
       "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-r", str(FPS), "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "192k", "-t", "35", "-movflags", "+faststart", os.path.join(E, "animatic_preview_1080x1920.mp4")]
subprocess.run(cmd, check=True)
print("done")
