"""Build src/timeline.json: scene start times + phrase-level caption timings aligned to speech.

Phrases (split at punctuation) are mapped onto speech segments found with silencedetect,
proportionally by character count, so captions follow the actual voice pacing.
"""
import json, re, subprocess

INTRO = 0.8        # seconds before first voice
GAP = 0.7          # gap between scenes
CHAPTER_PAD = 1.2  # extra breathing room around chapter cards
OUTRO = 5.0

d = json.load(open('script.json'))
t = INTRO
scenes = []
for s in d:
    f = f"public/voc/{s["id"]}.wav"
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    # speech segments = gaps between silences
    segs, cur = [], 0.0
    for a, b in zip(starts, ends + [dur] * (len(starts) - len(ends))):
        if a - cur > 0.12:
            segs.append([cur, a])
        cur = b
    if dur - cur > 0.12:
        segs.append([cur, dur])
    lead = segs[0][0] if segs else 0
    # phrases
    phrases = [p.strip() for p in re.split(r'(?<=[,.;?!])\s+', s['text']) if p.strip()]
    # distribute phrases over total speech time proportionally, then snap to segment boundaries
    speech = [(a, b) for a, b in segs]
    total_sp = sum(b - a for a, b in speech) or dur
    total_ch = sum(len(p) for p in phrases)

    def at(frac):  # map speech-fraction -> clip time
        rem = frac * total_sp
        for a, b in speech:
            if rem <= b - a:
                return a + rem
            rem -= b - a
        return speech[-1][1] if speech else dur

    caps, acc = [], 0
    for p in phrases:
        a = at(acc / total_ch)
        acc += len(p)
        b = at(acc / total_ch)
        caps.append([round(t + a, 3), round(t + b, 3), p])
    chapter = s['visual'] == 'chapter'
    if chapter:
        t += CHAPTER_PAD * 0.5
        for c in caps:
            c[0] += CHAPTER_PAD * 0.5
            c[1] += CHAPTER_PAD * 0.5
    scenes.append({'id': s['id'], 'visual': s['visual'], 'label': s['label'], 'sub': s['sub'], 'start': round(t, 3), 'dur': round(dur, 3), 'lead': round(lead, 3), 'caps': caps})
    t += dur + GAP + (CHAPTER_PAD * 0.5 if chapter else 0)
total = t + OUTRO
json.dump({'scenes': scenes, 'total': round(total, 2)}, open('src/timeline.json', 'w'), indent=1)
print('scenes', len(scenes), 'total', round(total / 60, 2), 'min')
