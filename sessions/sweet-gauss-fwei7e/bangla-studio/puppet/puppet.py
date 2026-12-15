"""২D পাপেট (কাটআউট) অ্যানিমেশন — হাত, পা, মাথা নড়ে; ঠোঁট কণ্ঠের সাথে মেলে; চোখের পলক।

একটা চরিত্র = আলাদা আলাদা অংশের ছবি (মাথা, শরীর, হাতের উপর/নিচ, লুঙ্গি, পায়ের নিচ, মুখের আকার)।
rig.json বলে দেয় কোন অংশ কোথায়, কোন জয়েন্টে ঘোরে। কোড প্রতি ফ্রেমে কোণ হিসাব করে ছবি বানায় — কোনো ক্রেডিট লাগে না।

    python3 puppet.py demo kalu voice.mp3 out.mp4 [--bg background.png] [--acts point,arms_up]
"""
import os, sys, json, math, subprocess, argparse
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
from cartoon_lipsync import audio_env  # noqa: E402

PART_NAMES = ["head", "torso", "upper_arm_l", "forearm_l", "upper_arm_r", "forearm_r", "lungi", "shin_l", "shin_r",
              "mouth_closed", "mouth_half", "mouth_wide"]


# ── cutting the parts sheet ──────────────────────────────────────────────────
def cut_sheet(char):
    """Split sheet.png into parts using rig.json 'boxes' (x0,y0,x1,y1 in sheet pixels)."""
    d = os.path.join(HERE, char); rig = json.load(open(os.path.join(d, "rig.json")))
    sheet = Image.open(os.path.join(d, "sheet.png")).convert("RGBA")
    os.makedirs(os.path.join(d, "parts"), exist_ok=True)
    for name, box in rig["boxes"].items():
        im = sheet.crop(box)
        a = np.asarray(im)[..., 3]
        lab, n = ndimage.label(a > 40)
        if n > 1:   # keep only the biggest blob inside the box (drop stray bits of neighbours)
            sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = 1 + int(np.argmax(sizes))
            arr = np.asarray(im).copy(); arr[..., 3] = np.where(lab == keep, arr[..., 3], 0); im = Image.fromarray(arr)
        im = im.crop(im.getbbox())
        if rig.get("mirror", {}).get(name): im = im.transpose(Image.FLIP_LEFT_RIGHT)
        im.save(os.path.join(d, "parts", f"{name}.png"))
    print("parts →", os.path.join(d, "parts"))


# ── rig ──────────────────────────────────────────────────────────────────────
class Puppet:
    def __init__(self, char):
        d = os.path.join(HERE, char)
        self.rig = json.load(open(os.path.join(d, "rig.json")))
        self.p = {n: Image.open(os.path.join(d, "parts", f"{n}.png")).convert("RGBA")
                  for n in PART_NAMES if os.path.exists(os.path.join(d, "parts", f"{n}.png"))}
        self.skin = tuple(self.rig.get("skin", (176, 110, 72)))

    def size(self, n): return self.p[n].size

    @staticmethod
    def place(canvas, img, pivot_img, pivot_world, angle):
        """Rotate img around its pivot (pixels in img) and paste so that pivot lands on pivot_world."""
        w, h = img.size; px, py = pivot_img
        pad = int(math.hypot(w, h)) + 4
        big = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
        big.paste(img, (pad - int(px), pad - int(py)))
        rot = big.rotate(angle, resample=Image.BICUBIC, center=(pad, pad))
        canvas.alpha_composite(rot, (int(pivot_world[0] - pad), int(pivot_world[1] - pad)))

    @staticmethod
    def rot(v, ang):
        a = math.radians(-ang); c, s = math.cos(a), math.sin(a)
        return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)

    def render(self, pose, mouth=0, blink=False, scale=1.0):
        """pose: dict of angles (deg, +ve = counter-clockwise) and offsets. Returns RGBA image of the character."""
        R = self.rig; S = 2600
        cv = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        hip = (S / 2 + pose.get("dx", 0), S * 0.62 + pose.get("dy", 0))
        lean = pose.get("lean", 0)
        tw, th = self.size("torso"); lw, lh = self.size("lungi")
        # torso pivot = bottom centre (waist); torso top/shoulders relative to that pivot, rotated by lean
        waist_piv = (tw * R["torso"]["waist"][0], th * R["torso"]["waist"][1])
        def T(fx, fy):  # point in torso image fraction → world
            v = (tw * fx - waist_piv[0], th * fy - waist_piv[1]); v = self.rot(v, lean); return (hip[0] + v[0], hip[1] + v[1])
        neck = T(*R["torso"]["neck"]); sh_l = T(*R["torso"]["shoulder_l"]); sh_r = T(*R["torso"]["shoulder_r"])
        # lungi hangs from the waist; shins hang from inside the lungi
        lung_piv = (lw * R["lungi"]["waist"][0], lh * R["lungi"]["waist"][1])
        knee_l = (hip[0] + lw * (R["lungi"]["knee_l"][0] - R["lungi"]["waist"][0]), hip[1] + lh * (R["lungi"]["knee_l"][1] - R["lungi"]["waist"][1]))
        knee_r = (hip[0] + lw * (R["lungi"]["knee_r"][0] - R["lungi"]["waist"][0]), hip[1] + lh * (R["lungi"]["knee_r"][1] - R["lungi"]["waist"][1]))
        def limb(upper, lower, shoulder, a1, a2, R1, R2):
            uw, uh = self.size(upper); piv_u = (uw * R1["top"][0], uh * R1["top"][1])
            elbow_rel = (uw * (R1["bottom"][0] - R1["top"][0]), uh * (R1["bottom"][1] - R1["top"][1]))
            e = self.rot(elbow_rel, a1); elbow = (shoulder[0] + e[0], shoulder[1] + e[1])
            fw, fh = self.size(lower); piv_f = (fw * R2["top"][0], fh * R2["top"][1])
            return [(self.p[upper], piv_u, shoulder, a1), (self.p[lower], piv_f, elbow, a1 + a2)]
        arm_l = limb("upper_arm_l", "forearm_l", sh_l, pose.get("sh_l", 0) + lean, pose.get("el_l", 0), R["upper_arm"], R["forearm"])
        arm_r = limb("upper_arm_r", "forearm_r", sh_r, pose.get("sh_r", 0) + lean, pose.get("el_r", 0), R["upper_arm"], R["forearm"])
        sw, shh = self.size("shin_l"); piv_s = (sw * R["shin"]["top"][0], shh * R["shin"]["top"][1])
        # paint back to front
        for arm in (arm_l, arm_r):                 # upper arms sit behind the vest
            img, piv, at, ang = arm[0]; self.place(cv, img, piv, at, ang)
        self.place(cv, self.p["shin_l"], piv_s, knee_l, pose.get("knee_l", 0))
        self.place(cv, self.p["shin_r"], piv_s, knee_r, pose.get("knee_r", 0))
        self.place(cv, self.p["lungi"], lung_piv, hip, lean * 0.3 + pose.get("lungi", 0))
        hw, hh = self.size("head"); neck_piv = (hw * R["head"]["neck"][0], hh * R["head"]["neck"][1])
        head_ang = lean + pose.get("head", 0)
        # head drawn on its own layer so the mouth and eyelids rotate with it
        head = self.p["head"].copy()
        mname = ["mouth_closed", "mouth_half", "mouth_wide"][mouth]
        if mname in self.p:
            m = self.p[mname]; mw = int(hw * R["head"]["mouth_w"]); m = m.resize((mw, int(m.height * mw / m.width)), Image.LANCZOS)
            mx, my = R["head"]["mouth"]; head.alpha_composite(m, (int(hw * mx - m.width / 2), int(hh * my - m.height / 2)))
        if blink:
            dr = ImageDraw.Draw(head)
            for ex, ey in R["head"]["eyes"]:
                rx, ry = hw * R["head"]["eye_rx"], hh * R["head"]["eye_ry"]; cx, cy = hw * ex, hh * ey
                dr.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=self.skin + (255,))
                dr.arc((cx - rx, cy - ry * 1.4, cx + rx, cy + ry * 0.6), 20, 160, fill=(40, 25, 20, 255), width=max(3, int(hw * 0.012)))
        self.place(cv, head, neck_piv, neck, head_ang)
        self.place(cv, self.p["torso"], waist_piv, hip, lean)
        for arm in (arm_l, arm_r):                 # forearms + hands in front, so gestures over the chest show
            img, piv, at, ang = arm[1]; self.place(cv, img, piv, at, ang)
        cv = cv.crop(cv.getbbox())
        if scale != 1.0: cv = cv.resize((int(cv.width * scale), int(cv.height * scale)), Image.LANCZOS)
        return cv


# ── acting: poses over time ──────────────────────────────────────────────────
def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

POSES = {   # angles in degrees, +ve = counter-clockwise on screen. "_l" = arm on screen-left, "_r" = screen-right.
    # screen-left arm: raise outward = -ve sh, bend hand up/in = +ve el.  screen-right arm: the mirror (+ve sh, -ve el).
    "idle":    dict(sh_l=-6, el_l=6, sh_r=6, el_r=-6),
    "explain": dict(sh_l=-18, el_l=100, sh_r=18, el_r=-100),
    "point":   dict(sh_l=-100, el_l=8, sh_r=6, el_r=-6, lean=4, head=4),
    "arms_up": dict(sh_l=-150, el_l=-15, sh_r=150, el_r=15, head=-5),
    "shrug":   dict(sh_l=-35, el_l=115, sh_r=35, el_r=-115, head=8),
    "chest":   dict(sh_l=-6, el_l=6, sh_r=18, el_r=-130),
    "wave":    dict(sh_l=-6, el_l=6, sh_r=155, el_r=-25),
}


def act(t, dur, acts, env_v, seed=0):
    """Blend through the list of named poses across the line; add talking wobble, breathing and weight shift."""
    n = len(acts); seg = dur / n; i = min(n - 1, int(t / seg)); u = (t - i * seg) / seg
    a, b = POSES[acts[i]], POSES[acts[min(n - 1, i + 1)]] if u > 0.75 else POSES[acts[i]]
    k = ease((u - 0.75) / 0.25) if u > 0.75 else 0
    ramp = ease(t / 0.35)   # ease in from idle at the start of the line
    keys = set(a) | set(b) | set(POSES["idle"])
    pose = {}
    for key in keys:
        va = a.get(key, POSES["idle"].get(key, 0)); vb = b.get(key, POSES["idle"].get(key, 0)); vi = POSES["idle"].get(key, 0)
        pose[key] = vi + ((va + (vb - va) * k) - vi) * ramp
    r = np.random.default_rng(seed)
    ph = r.uniform(0, 6.28, 6)
    talk = env_v
    pose["head"] = pose.get("head", 0) + 3.5 * math.sin(t * 2.1 + ph[0]) + 4 * talk * math.sin(t * 9 + ph[1])
    pose["el_l"] = pose.get("el_l", 0) + 12 * talk * (0.5 + 0.5 * math.sin(t * 6 + ph[2]))
    pose["el_r"] = pose.get("el_r", 0) - 12 * talk * (0.5 + 0.5 * math.sin(t * 5.3 + ph[3]))
    pose["dy"] = 6 * math.sin(t * 2.4)                       # breathing
    pose["dx"] = 10 * math.sin(t * 0.9 + ph[4])              # weight shift
    pose["knee_l"] = 4 * math.sin(t * 0.9 + ph[4]); pose["knee_r"] = -4 * math.sin(t * 0.9 + ph[4])
    pose["lungi"] = 1.5 * math.sin(t * 0.9 + ph[4])
    return pose


def mouth_states(audio, fps):
    env, dur = audio_env(audio, fps)                         # 0 / 0.55 / 1
    return [0 if v == 0 else (1 if v < 1 else 2) for v in env], dur


def demo(char, audio, out, bg=None, acts=("explain",), fps=25, W=1920, H=1080, height=0.92, x=0.5):
    P = Puppet(char)
    mouths, dur = mouth_states(audio, fps)
    back = Image.open(bg).convert("RGB").resize((W, H)) if bg else Image.new("RGB", (W, H), (40, 60, 90))
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps),
                          "-i", "-", "-i", audio, "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", out],
                         stdin=subprocess.PIPE)
    n = int(dur * fps) + 1; ref_h = None
    for f in range(n):
        t = f / fps; m = mouths[min(f, len(mouths) - 1)]
        pose = act(t, dur, list(acts), 1.0 if m else 0.0)
        ch = P.render(pose, mouth=m, blink=(f % 97) < 3)
        if ref_h is None: ref_h = ch.height                   # keep scale fixed even when arms go up
        s = H * height / ref_h
        ch = ch.resize((int(ch.width * s), int(ch.height * s)), Image.BILINEAR)
        fr = back.copy().convert("RGBA")
        fr.alpha_composite(ch, (int(W * x - ch.width / 2), int(H - ch.height + H * 0.02)))
        p.stdin.write(fr.convert("RGB").tobytes())
    p.stdin.close(); p.wait(); print("saved", out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["cut", "pose", "demo"]); ap.add_argument("char")
    ap.add_argument("audio", nargs="?"); ap.add_argument("out", nargs="?"); ap.add_argument("--bg"); ap.add_argument("--acts", default="explain")
    ap.add_argument("--pose", default="idle")
    a = ap.parse_args()
    if a.cmd == "cut": cut_sheet(a.char)
    elif a.cmd == "pose":
        im = Puppet(a.char).render(dict(POSES[a.pose])); bg = Image.new("RGBA", im.size, (255, 0, 255, 255)); bg.alpha_composite(im)
        bg.convert("RGB").save(a.out or f"/tmp/pose_{a.pose}.jpg"); print(im.size)
    else: demo(a.char, a.audio, a.out, a.bg, a.acts.split(","))
