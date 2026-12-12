"""Automated quality-control checks -> output/qc_report.json (+ printed summary)."""
import json, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = {}
def sh(*a): return subprocess.run(a, capture_output=True, text=True).stdout + ""

# 1 --- Bengali text vs the brief (spelling / completeness)
BRIEF = {
 "narrator": "সেদিন মা আর ছেলে দুজনেই মিথ্যা বলেছিল। অথচ কেউ কাউকে ঠকাতে চায়নি।",
 "rafiq": "আম্মা, চিন্তা কইরো না। তোমার পোলা রাজার হালে আছে! আজকে বিরিয়ানি খাইলাম, এখন এসির নিচে শুইয়া আছি।",
 "mother": "শুইনা খুব শান্তি লাগলো বাবা। আমিও অনেক ভালো আছি। এইমাত্র মাছ দিয়া ভাত খাইলাম। তুই নিজের খেয়াল রাখিস।",
 "rafiq_final": "তুমিও মিথ্যা বললা, আম্মা… আমিও।",
 "title": "দুজনেই মিথ্যা বলেছিল, শুধু দুজনকে ভালো রাখার জন্য।",
}
src = open(os.path.join(root, "src/subtitles/cues.ts"), encoding="utf-8").read()
cues = re.findall(r"\{start: ([\d.]+), end: ([\d.]+), text: '((?:[^'\\]|\\.)*)', who: '(\w+)'", src)
norm = lambda s: re.sub(r"[\s,।!?…\.]", "", s.replace("\\n", "").replace("**", ""))
got = {}
for a, b, t, w in cues:
    key = "rafiq_final" if (w == "rafiq" and float(a) > 40) else w
    got[key] = got.get(key, "") + t
R["subtitle_text_matches_brief"] = {k: norm(got.get(k, "")) == norm(v) for k, v in BRIEF.items()}
R["max_lines_per_cue"] = max(t.count("\\n") + 1 for _, _, t, _ in cues)
R["max_chars_per_line"] = max(len(l.replace("**", "")) for _, _, t, _ in cues for l in t.split("\\n"))

# 2 --- subtitle timing vs the TTS word timings
words = json.load(open(os.path.join(root, "audio/words.json"), encoding="utf-8"))
tl = json.load(open(os.path.join(root, "audio/report.json")))["timeline"]
off = {"rafiq_lie": tl["rafiq_lie"], "mother_lie": tl["mother_lie"], "rafiq_whisper": tl["rafiq_whisper"], "narrator": tl["narrator"]}
worst = 0
for k, o in off.items():
    ws = words[k]["words"]; first, last = ws[0][1] + o, ws[-1][2] + o
    cs = [c for c in cues if first - 0.6 <= float(c[0]) <= last + 0.6 and c[3] in {"narrator": "narrator", "rafiq_lie": "rafiq", "mother_lie": "mother", "rafiq_whisper": "rafiq"}[k]]
    if cs: worst = max(worst, abs(float(cs[0][0]) - first), abs(float(cs[-1][1]) - last))
R["subtitle_vs_voice_worst_offset_s"] = round(worst, 2)

# 3 --- audio
ar = json.load(open(os.path.join(root, "audio/report.json")))
R["audio"] = {"peak": round(ar["peak"], 3), "clipped_samples": ar["clipped_samples"], "duration_s": round(ar["duration"], 3)}

# 4 --- video
for name in ("preview", "final"):
    p = os.path.join(root, "output", name + ".mp4")
    if not os.path.exists(p): continue
    j = json.loads(sh("ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration", "-of", "json", p))
    v = [s for s in j["streams"] if s.get("width")][0]; a = [s for s in j["streams"] if not s.get("width")]
    bl = [l for l in subprocess.run(["ffmpeg", "-v", "info", "-i", p, "-vf", "blackdetect=d=0.2:pix_th=0.08", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr.splitlines() if "black_start" in l]
    vol = subprocess.run(["ffmpeg", "-i", p, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    mx = re.search(r"max_volume: (-?[\d.]+) dB", vol)
    R[name] = {"codec": v["codec_name"], "size": f'{v["width"]}x{v["height"]}', "fps": v["r_frame_rate"], "frames": v["nb_read_frames"],
               "audio_codec": a[0]["codec_name"] if a else None, "black_segments": bl, "audio_max_dB": float(mx.group(1)) if mx else None}
json.dump(R, open(os.path.join(root, "output/qc_report.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(R, indent=1, ensure_ascii=False))
