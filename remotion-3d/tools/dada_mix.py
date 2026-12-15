"""Mix 'Dadar Tiner Thala': voices on their cues, two looped music beds (sad -> hopeful), SFX."""
import json, subprocess, sys
from pathlib import Path

P = Path(sys.argv[1]) / "public/dada-thala"
T = json.loads((P / "timing.json").read_text())
S = T["scenes"]; lead = T["lead"]; total = T["total"] / T["fps"]
st = lambda i: S[i - 1]["start"] / T["fps"]
n = lambda i: S[i - 1]["narr"]

ins, f, labels = [], [], []
NIN = [0]
def add(path, at, vol=1.0, norm=None, extra=""):
    k = NIN[0]; NIN[0] += 1
    ins.extend(["-i", str(path)])
    ms = max(0, int(at * 1000))
    chain = f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo"
    if norm is not None:
        chain += f",loudnorm=I={norm}:TP=-2,aresample=44100"
    chain += f"{extra},adelay={ms}|{ms},volume={vol}[a{k}]"
    f.append(chain); labels.append(f"[a{k}]")

# voices (each normalised so narrator and characters sit at the same level)
voice_labels_start = len(labels)
for s in S:
    i = s["i"]
    add(P / f"n{i:02d}.wav", st(i) + lead, 1.0, norm=-17)
    if s["dlgAt"] is not None:
        add(P / f"d{i:02d}.wav", st(i) + s["dlgAt"], 1.0, norm=-16)
voices = labels[voice_labels_start:]
f.append("".join(voices) + f"amix=inputs={len(voices)}:normalize=0,apad=whole_dur={total + 1},asplit[voice][sc]")
labels = []

# music beds: sad until scene 25, hopeful after, 4 s crossfade
cut = st(25)
k = NIN[0]; NIN[0] += 2
ins += ["-stream_loop", "-1", "-i", str(P / "raw/musicSad.mp3"), "-stream_loop", "-1", "-i", str(P / "raw/musicHope.mp3")]
ka, kb = k, k + 1
f.append(f"[{ka}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{cut + 2},afade=t=in:d=2,afade=t=out:st={cut - 2}:d=4[ms]")
f.append(f"[{kb}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{total - cut + 3},afade=t=in:d=4,afade=t=out:st={total - cut - 3}:d=3,adelay={int((cut - 2) * 1000)}|{int((cut - 2) * 1000)}[mh]")
f.append("[ms][mh]amix=inputs=2:normalize=0,loudnorm=I=-30:TP=-8,aresample=44100,volume=0.4[mus]")
f.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=600[duck]")

R = P / "raw"
sfx = []
for i in (2, 4, 18):
    sfx.append(("sfx_morning", st(i) + 0.2, 0.5))
for i in (3, 7, 11, 13, 14, 15, 25):
    for j in range(3):
        sfx.append(("sfx_crickets", st(i) + 0.1 + j * 1.0, 0.3))
sfx.append(("sfx_glass", st(7) + lead + n(7) * 0.65, 0.8))
sfx.append(("sfx_glass", st(10) + lead + n(10) * 0.25, 0.5))
sfx.append(("sfx_spoon", st(23) + lead + n(23) * 0.62 + 0.4, 0.8))
for c in (0.55, 0.62, 0.85):
    sfx.append(("sfx_cough", st(17) + lead + n(17) * c - 0.1, 0.6))
dur17 = S[16]["frames"] / T["fps"]
j = 0.0
while j < dur17:
    sfx.append(("sfx_rain", st(17) + j, 0.55)); j += 2.8
sfx.append(("sfx_wind", st(5) + 0.3, 0.45))
sfx.append(("sfx_wind", st(23) + lead + n(23) * 0.4, 0.6))
for j in range(8):
    sfx.append(("sfx_scrub", st(20) + 0.6 + j * 0.62, 0.45))
for name, at, vol in sfx:
    add(R / f"{name}.mp3", at, vol, extra=",afade=t=in:d=0.08")
f.append("[voice][duck]" + "".join(labels) + f"amix=inputs={2 + len(labels)}:normalize=0:duration=first,atrim=0:{total},afade=t=out:st={total - 2.5}:d=2.5,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
cmd = ["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", ";".join(f), "-map", "[out]", "-ar", "48000", str(P / "mix.wav")]
subprocess.run(cmd, check=True)
print("mixed", round(total, 2), "s,", len(sfx), "sfx")
