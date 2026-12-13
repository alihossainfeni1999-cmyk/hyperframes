"""Builds video/index.html (animated scenes as SVG+JS) and video/timeline.json.
Usage: python3 build_video.py [voice_dir]   (default: ../../voiceovers/kudhe-robot, needs sceneN.mp3 + sceneN.align.json)"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
from make_characters import DEFS, dadu_full, tuk_full
from make_motion import dadu_walk, tuk_walk, dadu_sit, tuk_sit

VOICE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'voiceovers', 'kudhe-robot')
PAD_IN, PAD_OUT = 0.7, 0.9
import glob
def find_audio(d, i):
    c = [p for p in glob.glob(os.path.join(d, f'scene{i}.*')) if p.rsplit('.', 1)[-1].lower() in ('mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac')]
    return sorted(c)[0]
SCRIPT = os.path.join(HERE, '..', '..', 'scripts', 'kudhe-robot-o-budo-dadu.md')
BLOCKS = re.findall(r'\*\*নারেশন:\*\*\n(.*?)(?=\n\n##|\n\n---)', open(SCRIPT, encoding='utf8').read(), re.S)
RED = 'url(#gRed)'

def red(s): return s.replace('r="11" fill="url(#gGlow)"', f'r="11" fill="{RED}"', 1)

# ---------- character symbols ----------
defs = []
def sym(id_, body): defs.append(f'<g id="{id_}">{body}</g>')
for i in range(8):
    sym(f'dw{i}', dadu_walk(i)); sym(f'tw{i}', tuk_walk(i)); sym(f'twn{i}', tuk_walk(i, 'smile', cracked=False, newEye=True))
for e in ('smile', 'talking', 'worried', 'crying', 'surprised'):
    sym(f'df_{e}', dadu_full('front', e)); sym(f'ds_{e}', dadu_sit(e))
    sym(f'tf_{e}', tuk_full('front', e)); sym(f'tfr_{e}', red(tuk_full('front', e)))
    sym(f'tfn_{e}', tuk_full('front', e, cracked=False, newEye=True)); sym(f'ts_{e}', tuk_sit(e))

# ---------- timeline + captions ----------
tl, t0, caps = [], 0.0, []
for i in range(1, 8):
    mp3 = find_audio(VOICE, i)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]))
    D = dur + PAD_IN + PAD_OUT
    tl.append({'i': i, 'start': t0, 'dur': D, 'voice_at': t0 + PAD_IN, 'voice_dur': dur})
    ap = os.path.join(VOICE, f'scene{i}.align.json')
    if os.path.exists(ap):
        al = json.load(open(ap))
        ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
        words, cur, cs = [], '', None
        for c, a, b in zip(ch, st, en):
            if c.isspace():
                if cur: words.append((cur, cs, pb)); cur = ''
            else:
                if not cur: cs = a
                cur += c; pb = b
        if cur: words.append((cur, cs, pb))
    else:  # no alignment (e.g. your own recording): spread the script's words over the audio by length
        ws = BLOCKS[i - 1].split(); wts = [len(w) + (4 if re.search(r'[।?!,]$', w) else 0) + 1 for w in ws]
        tot, acc, words = sum(wts), 0, []
        for w, wt in zip(ws, wts):
            words.append((w, dur * acc / tot, dur * (acc + wt - 1) / tot)); acc += wt
    seg, segs = [], []
    for w in words:
        seg.append(w)
        text = ' '.join(x[0] for x in seg)
        if re.search(r'[।?!,]$', w[0]) and len(text) > 14 or len(text) > 44:
            segs.append(seg); seg = []
    if seg: segs.append(seg)
    for sg in segs:
        text = ' '.join(x[0] for x in sg)
        if len(text) > 26:
            mid = len(text) // 2; cut = text.rfind(' ', 0, mid + 6)
            text = text[:cut] + '\n' + text[cut + 1:]
        caps.append({'t0': t0 + PAD_IN + sg[0][1], 't1': t0 + PAD_IN + sg[-1][2] + 0.25, 'text': text})
    t0 += D
total = t0
json.dump({'total': total, 'scenes': tl, 'caps': caps, 'fps': 24}, open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)

html = open(os.path.join(HERE, 'template.html'), encoding='utf8').read()
html = html.replace('/*DEFS*/', DEFS).replace('/*SYMBOLS*/', ''.join(defs)).replace('/*TL*/', json.dumps({'total': total, 'scenes': tl, 'caps': caps}, ensure_ascii=False))
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf8').write(html)
print('total', round(total, 1), 's;', len(caps), 'captions; html', len(html) // 1024, 'KB')
