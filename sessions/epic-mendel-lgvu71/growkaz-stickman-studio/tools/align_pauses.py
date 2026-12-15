"""tools/align_pauses.py — word timings from the script + the pauses in the voiceover (no ASR needed).

  python tools/align_pauses.py --project projects/my-video [--noise -35] [--min-silence 0.15]

Works well for clean TTS narration (e.g. ElevenLabs), in any language: the script is split into phrases at
punctuation, the voiceover's silences are detected with ffmpeg, and a dynamic programme assigns phrase
boundaries to silences so each phrase's speaking time best matches its length in characters. Words inside a
phrase are spread over its speech time in proportion to their length.
"""
import argparse, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import load_json, sentences_from_words, write_timeline

ap = argparse.ArgumentParser()
ap.add_argument('--project', required=True)
ap.add_argument('--noise', default='-35')
ap.add_argument('--min-silence', type=float, default=0.15)
a = ap.parse_args()
cfg = load_json(os.path.join(a.project, 'config.json'))
audio = os.path.join(a.project, cfg['voiceover'])
toks = re.findall(r'\S+', open(os.path.join(a.project, cfg['script']), encoding='utf-8').read())

# silences
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', f'silencedetect=noise={a.noise}dB:d={a.min_silence}', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
total = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', log).group(3)) + 60 * int(re.search(r'Duration: (\d+):(\d+)', log).group(2))
sil = list(zip(ss, se + [total] * (len(ss) - len(se))))
speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
if sil and sil[0][0] < 0.05: sil = sil[1:]
speech_end = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
if sil and sil[-1][1] >= total - 0.05: sil = sil[:-1]
P = sil  # interior pauses

# phrases
units, cur = [], []
for i, t in enumerate(toks):
    cur.append(i)
    if re.search(r'[।?!,;:…]|\.\.\.$', t): units.append(cur); cur = []
if cur: units.append(cur)
strong = [bool(re.search(r'[।?!…]|\.\.\.$', toks[u[-1]])) for u in units]
clen = lambda i: len(re.sub(r'[^\w]', '', toks[i])) + 1
uchars = [sum(clen(i) for i in u) for u in units]
N, M = len(units), len(P)
speech_total = (speech_end - speech_start) - sum(e - s for s, e in P)
rate = speech_total / sum(uchars)

def speech_between(t0, t1):  # speaking time between t0 and t1 excluding pauses fully inside
    return (t1 - t0) - sum(max(0, min(e, t1) - max(s, t0)) for s, e in P)

# boundary b (after unit b, b=0..N-2) -> pause index or None. DP over (unit index i, pause j) = unit i ends at pause j.
INF = 1e18
starts = [speech_start] + [e for s, e in P]; ends = [s for s, e in P] + [speech_end]  # pause j closes at ends[j], next starts[j+1]
best = {(-1, -1): (0.0, None)}
order = [(-1, -1)]
K = 4
for i in range(N):
    for j in range(M + 1):
        if i == N - 1 and j != M: continue
        if j == M and i != N - 1: continue
        bc, bp = INF, None
        for k in range(max(-1, i - K), i):
            # units k+1..i form one group; inner boundaries unpaused (penalty if strong)
            inner = sum(3.0 if strong[b] else 0.4 for b in range(k + 1, i))
            exp = rate * sum(uchars[k + 1:i + 1])
            for l in range(max(-1, j - K), j):
                if (k, l) not in best: continue
                t0, t1 = starts[l + 1], ends[j]
                dur = speech_between(t0, t1)
                skipped = j - l - 1
                c = best[(k, l)][0] + (dur - exp) ** 2 / max(0.3, exp) + inner + skipped * 0.6
                if c < bc: bc, bp = c, (k, l)
        if bp is not None: best[(i, j)] = (bc, bp)
if (N - 1, M) not in best: sys.exit('alignment failed')
# backtrack
groups, node = [], (N - 1, M)
while node != (-1, -1):
    prev = best[node][1]; groups.append((prev[0] + 1, node[0], prev[1] + 1, node[1])); node = prev
groups.reverse()

times = [None] * len(toks)
for (u0, u1, l1, j) in groups:
    t0, t1 = starts[l1], ends[j]
    inner = [(s, e) for s, e in P if s >= t0 and e <= t1]
    # speech intervals in this group
    iv, cur0 = [], t0
    for s, e in inner: iv.append((cur0, s)); cur0 = e
    iv.append((cur0, t1))
    tot = sum(b - a_ for a_, b in iv)
    def at(x):  # x = speech seconds from group start -> absolute time
        for a_, b in iv:
            if x <= b - a_: return a_ + x
            x -= b - a_
        return t1
    ws = [i for u in units[u0:u1 + 1] for i in u]
    cw = sum(clen(i) for i in ws); acc = 0
    for i in ws:
        s = at(tot * acc / cw); acc += clen(i); e = at(tot * acc / cw); times[i] = (s, e)
words = [{'word': t, 'start': round(s, 3), 'end': round(e, 3)} for t, (s, e) in zip(toks, times)]
print(f'pause alignment: {N} phrases, {M} pauses, {len(groups)} groups, cost {best[(N - 1, M)][0]:.2f}')
write_timeline(os.path.join(a.project, 'timeline'), words, sentences_from_words(words), 'script+pauses')
