"""Generates output/subtitles.srt from src/subtitles/cues.ts (single source of truth)."""
import re, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, "src/subtitles/cues.ts"), encoding="utf-8").read()
cues = re.findall(r"\{start: ([\d.]+), end: ([\d.]+), text: '((?:[^'\\]|\\.)*)'", src)
def ts(x):
    x = float(x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
out = []
for i, (a, b, t) in enumerate(cues, 1):
    t = t.replace("\\n", "\n").replace("**", "")
    out.append(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n")
os.makedirs(os.path.join(root, "output"), exist_ok=True)
open(os.path.join(root, "output/subtitles.srt"), "w", encoding="utf-8").write("\n".join(out))
print(f"wrote output/subtitles.srt ({len(cues)} cues)")
