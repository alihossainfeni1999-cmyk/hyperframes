"""Join the per-section ElevenLabs takes into one voiceover and time every line.

    python3 tools/long_align.py

Reads  long/script.txt (## section headers, one line per phrase), long/voice/<section>.mp3
Writes assets/audio/long/voice.wav, assets/audio/long/timeline.json:
  {duration, sections: [{name, start, end}], lines: [{section, text, start, end}],
   words: [{id, text, start, end}]}

Line boundaries are the N-1 longest pauses in each take (N = lines in the section);
inside a line, the pause at each comma times the phrases; words inside a phrase are
spread by length.
"""
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
LEAD, GAP, TAIL = 1.0, 3.0, 6.0

secs, cur = {}, None
for raw in open("long/script.txt", encoding="utf-8"):
    l = raw.strip()
    if not l:
        continue
    if l.startswith("## "):
        cur = l[3:]
        secs[cur] = []
    else:
        secs[cur].append(l)


def silences(path, db=-38, d=0.18):
    err = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", f"silencedetect=noise={db}dB:d={d}",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(st, en))


def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True).stdout)


out = {"sections": [], "lines": [], "words": []}
t0 = LEAD
parts = []
for name, lines in secs.items():
    path = f"long/voice/{name}.mp3"
    dur = duration(path)
    sil = silences(path)
    speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    speech_end = sil[-1][0] if sil and sil[-1][1] > dur - 0.05 else dur
    inner = [(s, e) for s, e in sil if s > speech_start + 0.05 and e < speech_end - 0.05]
    cuts = sorted(sorted(inner, key=lambda x: x[1] - x[0], reverse=True)[: len(lines) - 1])
    if len(cuts) != len(lines) - 1:
        raise SystemExit(f"{name}: found {len(cuts)} pauses for {len(lines)} lines")
    bounds, a = [], speech_start
    for s, e in cuts:
        bounds.append((a, s))
        a = e
    bounds.append((a, speech_end))
    out["sections"].append({"name": name, "start": round(t0 + speech_start, 3), "end": round(t0 + speech_end, 3)})
    for text, (a, b) in zip(lines, bounds):
        out["lines"].append({"section": name, "text": text, "start": round(t0 + a, 3), "end": round(t0 + b, 3)})
        phrases = [p.strip() for p in re.split(r"(?<=,)\s+", text)]
        within = [(s, e) for s, e in inner if a < s and e < b and (s, e) not in cuts]
        within = sorted(sorted(within, key=lambda x: x[1] - x[0], reverse=True)[: len(phrases) - 1])
        if len(within) == len(phrases) - 1:
            segs, c = [], a
            for s, e in within:
                segs.append((c, s))
                c = e
            segs.append((c, b))
        else:
            phrases, segs = [text], [(a, b)]
        for ph, (sa, sb) in zip(phrases, segs):
            toks = ph.split()
            wts = [max(len(x.strip("।,")), 1) for x in toks]
            tot, c = sum(wts), sa
            for tok, wt in zip(toks, wts):
                d = (sb - sa) * wt / tot
                out["words"].append({"id": f"w{len(out['words'])}", "text": tok,
                                     "start": round(t0 + c, 3), "end": round(t0 + c + d, 3)})
                c += d
    parts.append((t0, path))
    t0 += dur + GAP

total = round(t0 - GAP + TAIL, 2)
out["duration"] = total
os.makedirs("assets/audio/long", exist_ok=True)
# place every take at its start time on one silent bed
inputs, filters = [], []
for i, (start, path) in enumerate(parts):
    inputs += ["-i", path]
    filters.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={int(start * 1000)}|{int(start * 1000)}[a{i}]")
mix = "".join(f"[a{i}]" for i in range(len(parts)))
filters.append(f"{mix}amix=inputs={len(parts)}:normalize=0,apad=whole_dur={total}[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[out]",
                "-t", str(total), "assets/audio/long/voice.wav"], check=True)
json.dump(out, open("assets/audio/long/timeline.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"voice.wav {total}s, {len(out['lines'])} lines, {len(out['words'])} words")
for s in out["sections"]:
    print(f"  {s['name']:8s} {s['start']:7.2f} – {s['end']:7.2f}")
