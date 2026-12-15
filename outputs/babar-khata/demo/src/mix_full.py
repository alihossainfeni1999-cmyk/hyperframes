import json, subprocess, sys
TL = json.load(open("timeline.json")); T = TL["total"]; C = TL["cues"]
B = {b["scene"]: b for b in TL["blocks"]}
inp = []; flt = []; labs = []
def add(path): inp.extend(["-i", path]); return len(inp)//2  # video is input 0
def bed(name, a, b, db, fade=0.8):
    k = add(f"norm/{name}.wav"); L = f"b{len(labs)}"; ln = b - a
    flt.append(f"[{k}:a]aloop=loop=-1:size=2e9,atrim=0:{ln:.2f},afade=t=in:d={fade},afade=t=out:st={max(0,ln-fade):.2f}:d={fade},volume={db}dB,adelay={int(a*1000)}:all=1[{L}]"); labs.append(L)
def hit(name, at, db, dur=None):
    k = add(f"norm/{name}.wav"); L = f"b{len(labs)}"
    tr = f"atrim=0:{dur},afade=t=out:st={dur-0.5}:d=0.5," if dur else ""
    flt.append(f"[{k}:a]{tr}volume={db}dB,adelay={int(at*1000)}:all=1[{L}]"); labs.append(L)
# voice bus
vl = []
for s in TL["segs"]:
    k = add(f"norm/v{s['i']:02d}.wav"); flt.append(f"[{k}:a]aformat=channel_layouts=stereo,adelay={int(s['start']*1000)}:all=1[v{s['i']}]"); vl.append(f"[v{s['i']}]")
flt.append("".join(vl) + f"amix=inputs={len(vl)}:normalize=0,apad=whole_dur={T}[vo]")
flt.append("[vo]asplit=2[vomix][vosc]")
# music: starts 0.3s, ducked under voice
k = add("norm/bgm.wav")
flt.append(f"[{k}:a]atempo=0.97,afade=t=in:d=2.5,afade=t=out:st={T-3.6:.2f}:d=3.2,volume=-15dB,adelay=300:all=1,apad=whole_dur={T}[bg]")
flt.append("[bg][vosc]sidechaincompress=threshold=0.03:ratio=4:attack=60:release=700:makeup=1[bgd]")
# ambiences per scene
bed("clock", B["pillow"]["from"], B["pillow"]["to"] + 0.4, -13)
bed("field", B["field"]["from"], B["field"]["to"] + 0.4, -19)
bed("tea", B["tea"]["from"], B["tea"]["to"] + 0.4, -20)
bed("night", B["night"]["from"], B["night"]["to"] + 0.4, -18)
bed("clock", B["dinner"]["from"], B["dinner"]["to"] + 0.4, -20)
bed("night", B["night2"]["from"], B["night2"]["to"] + 0.4, -18)
# spot effects
hit("page", C["book"] - 0.2, -5)
hit("boom", TL["segs"][5]["end"] - 0.05, -7)
hit("pencil", C["note"], -12, 5.5)
hit("boom", B["title"]["from"] + 0.2, -10)
flt.append("[vomix][bgd]" + "".join(f"[{l}]" for l in labs) + f"amix=inputs={2+len(labs)}:normalize=0,atrim=0:{T},alimiter=limit=0.95,loudnorm=I=-15:TP=-1.5:LRA=11[aout]")
out = sys.argv[1] if len(sys.argv) > 1 else "babar_khata_demo_final.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "video_ali.mp4", *inp, "-filter_complex", ";".join(flt),
                "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], check=True)
