"""Shrink measured pauses in the voice-over so the Short stays under 45 s.
Gaps come from ffmpeg silencedetect (-40 dB, >=0.3 s). Each gap keeps KEEP s of
room tone, split evenly around its centre, so no breath tail or onset is clipped."""
import re, subprocess, sys
src, dst = sys.argv[1], sys.argv[2]
KEEP = 0.24
out = subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af","silencedetect=n=-40dB:d=0.3","-f","null","-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src]))
# leading silence: start speech 0.08 s before first sound
lead = 0.0
first = subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af","silencedetect=n=-45dB:d=0.1","-f","null","-"],capture_output=True,text=True).stderr
m = re.search(r"silence_start: 0[\s\S]*?silence_end: ([\d.]+)", first)
if m: lead = max(0.0, float(m.group(1)) - 0.08)
segs, cur = [], lead
cuts = []
for s, e in zip(starts, ends):
    if s <= lead + 0.01: continue
    keep_a = s + KEEP/2; keep_b = e - KEEP/2
    if keep_b - keep_a <= 0.02: continue
    segs.append((cur, keep_a)); cuts.append((keep_a, keep_b)); cur = keep_b
segs.append((cur, dur))
parts = "".join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-0.012:.3f}:d=0.012[s{i}];" for i,(a,b) in enumerate(segs))
fc = parts + "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[o]"
subprocess.run(["ffmpeg","-hide_banner","-y","-i",src,"-filter_complex",fc,"-map","[o]","-ar","48000","-ac","2",dst],check=True,capture_output=True)
import json; json.dump({"lead":lead,"cuts":cuts}, open(sys.argv[3] if len(sys.argv) > 3 else dst+".cuts.json","w"), indent=1)
print("lead", lead, "cuts", len(cuts), "removed", sum(b-a for a,b in cuts)+lead)
