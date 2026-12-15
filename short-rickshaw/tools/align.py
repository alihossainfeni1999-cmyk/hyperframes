"""Spread the one ElevenLabs take into a ~1 minute timeline.

    python3 tools/align.py

Cuts voice/story.mp3 at the 9 longest pauses (10 lines), places each line on the timeline
with HOLD seconds of breathing room after it, and writes assets/audio/voice.wav and
assets/audio/timeline.json ({duration, lines, words}). Words inside a line (or a comma
phrase) are spread by length, an estimate.
"""
import json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
LEAD, HOLD, TAIL = 1.2, 2.0, 4.0
HOLDS = {2: 2.6, 3: 2.4, 5: 2.8, 6: 2.4, 7: 2.4, 8: 2.0}   # extra room after the art, bell, rain, UNESCO, lamp

lines = [l.strip() for l in open("script.txt", encoding="utf-8") if l.strip() and not l.startswith("##")]
src = "voice/story.mp3"
err = subprocess.run(["ffmpeg", "-v", "info", "-i", src, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)],
               [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]))
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                           capture_output=True, text=True).stdout)
s0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
s1 = sil[-1][0] if sil and sil[-1][1] > dur - 0.05 else dur
inner = [(a, b) for a, b in sil if a > s0 + 0.05 and b < s1 - 0.05]
cuts = sorted(sorted(inner, key=lambda x: x[1] - x[0], reverse=True)[: len(lines) - 1])
assert len(cuts) == len(lines) - 1, (len(cuts), len(lines))
bounds, a = [], s0
for x, y in cuts:
    bounds.append((a, x)); a = y
bounds.append((a, s1))

out = {"lines": [], "words": []}
t = LEAD
filters, inputs = [], ["-i", src]
for i, (text, (a, b)) in enumerate(zip(lines, bounds)):
    a0, b0 = max(a - 0.06, 0), min(b + 0.12, dur)        # keep breaths at the edges
    start = t + (a - a0)
    out["lines"].append({"text": text, "start": round(start, 3), "end": round(start + (b - a), 3)})
    within = [(x, y) for x, y in inner if a < x and y < b and (x, y) not in cuts]
    phrases = [p.strip() for p in re.split(r"(?<=,)\s+", text)]
    within = sorted(sorted(within, key=lambda x: x[1] - x[0], reverse=True)[: len(phrases) - 1])
    segs = []
    if len(within) == len(phrases) - 1:
        c = a
        for x, y in within:
            segs.append((c, x)); c = y
        segs.append((c, b))
    else:
        phrases, segs = [text], [(a, b)]
    for ph, (sa, sb) in zip(phrases, segs):
        toks = ph.split(); wts = [max(len(k.strip("।,")), 1) for k in toks]; tot = sum(wts); c = sa
        for tok, wt in zip(toks, wts):
            d = (sb - sa) * wt / tot
            out["words"].append({"id": f"w{len(out['words'])}", "text": tok,
                                 "start": round(start + c - a, 3), "end": round(start + c - a + d, 3)})
            c += d
    ms = int(t * 1000)
    filters.append(f"[0:a]atrim={a0:.3f}:{b0:.3f},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,"
                   f"afade=t=in:d=0.03,afade=t=out:st={b0 - a0 - 0.05:.3f}:d=0.05,adelay={ms}|{ms}[l{i}]")
    t += (b0 - a0) + HOLDS.get(i, HOLD)
total = round(t - HOLDS.get(len(lines) - 1, HOLD) + TAIL, 2)
out["duration"] = total
filters.append("".join(f"[l{i}]" for i in range(len(lines))) + f"amix=inputs={len(lines)}:normalize=0,apad=whole_dur={total}[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]",
                "-t", str(total), "assets/audio/voice.wav"], check=True)
json.dump(out, open("assets/audio/timeline.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("duration", total)
for l in out["lines"]:
    print(f"{l['start']:6.2f} {l['end']:6.2f}  {l['text']}")
