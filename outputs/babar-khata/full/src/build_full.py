import sys, json, re, subprocess
import numpy as np
sys.path.insert(0, '.')
import draw as D, lib
from scenes import SC
from shots import S as SHOTS, INK, INK2

CH = json.load(open('lines.json'))
GAP_AFTER = [4.2] + [2.0]*8 + [0]          # pause after each chapter (after the hook: title card)
T0 = 0.8; END_CARD = 8.0
TITLES = ["", "আব্বার কাঁধ", "দুই পোলা", "ভাইজানের সংসার", "বুড়া বাপের প্যাঁচাল", "থানার রাত", "ঘড়ি থাইমা গেল", "বাবার খাতা", "শেষ পাতা", "নতুন সকাল"]
BN = "০১২৩৪৫৬৭৮৯"; bn = lambda n: "".join(BN[int(c)] for c in str(n))

# ---- absolute line times
chs = []; t = T0; L = {}
for c, ch in enumerate(CH):
    chs.append(dict(i=c, start=round(t, 3), dur=ch['dur'], file=ch['file'], title=TITLES[c]))
    for i, ln in enumerate(ch['lines']):
        L[f"{c+1}.{i}"] = dict(a=round(t + ln['a'], 3), b=round(t + ln['b'], 3), text=ln['text'], ch=c)
    t += ch['dur'] + GAP_AFTER[c]
VO_END = t - GAP_AFTER[-1]
TOTAL = round(VO_END + END_CARD, 2)
order = list(L)

def at(line, sub=None, end=False):
    ln = L[line]
    if sub is None: return ln['b'] if end else ln['a']
    if sub == "end": return ln['b']
    k = ln['text'].find(sub); assert k >= 0, (line, sub)
    if end: k += len(sub)
    return round(ln['a'] + (ln['b'] - ln['a']) * k / len(ln['text']), 3)
def tref(x):
    """(line, sub) -> time ; None sub -> line start."""
    return at(x[0], x[1]) if x else None

# ---- envelopes per chapter (24 fps)
env = []
for ch in chs:
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", ch['file'], "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    n = len(x)//1000; r = np.sqrt((x[:n*1000].reshape(n, 1000)**2).mean(1)); r = r/(np.percentile(r, 95)+1e-9)
    env.append([round(float(v), 2) for v in np.clip(r, 0, 1.5)])

# ---- shots -> timeline
shots = []
for k, (l0, l1, scene, cam, o) in enumerate(SHOTS):
    assert scene in SC, scene
    shots.append(dict(l0=l0, l1=l1, scene=scene, a=L[l0]['a'], b=L[l1]['b'], cam=cam, o=o))
# coverage check
cov = []
for s in shots:
    i0, i1 = order.index(s['l0']), order.index(s['l1']); cov += order[i0:i1+1]
assert cov == order, [x for x in order if x not in cov]
for k, s in enumerate(shots):
    s['from'] = 0 if k == 0 else (shots[k-1]['b'] + s['a'])/2
    s['to'] = (s['b'] + shots[k+1]['a'])/2 if k + 1 < len(shots) else VO_END + 1.0
# title card inside the gap after the hook: cut shots at the gap
hook_end = L["1.5"]['b']; ch2 = chs[1]['start']
for s in shots:
    if s['l1'] == "1.5": s['to'] = hook_end + 0.6
    if s['l0'] == "2.0": s['from'] = ch2 - 0.7
title_mid = dict(a=hook_end + 0.3, b=ch2 - 0.4)

def head(scene, a):
    return lib.ACTORS[f"{scene}_{a}"]['head']
def campos(s):
    c = s['cam']
    if c is None: return [640, 360, 1.0, 1.08]
    if c[0] == "a":
        x, y = head(s['scene'], c[1]); return [x, y + 40, c[2], c[3]]
    return list(c)
def parse_at(v):
    """'name@line:sub' -> (name, time)"""
    if isinstance(v, str) and "@" in v:
        n, r = v.split("@"); ln, sub = r.split(":", 1); return n, at(ln, sub)
    return v, None

T_shots = []
for s in shots:
    o = s['o']; sc = s['scene']
    d = dict(scene=sc, a=round(s['from'], 3), b=round(s['to'], 3), va=s['a'], vb=s['b'], cam=campos(s), pose={}, fx={}, speak=[], state={})
    for act, v in o.get('pose', {}).items():
        n, tt = parse_at(v); d['pose'][f"{sc}_{act}"] = [n, tt]
    for act, v in o.get('fx', {}).items():
        n, tt = parse_at(v); d['fx'][f"{sc}_{act}"] = [n, tt]
    for sp in o.get('speak', []):
        act, line, f, to = sp[:4]; kind = sp[4] if len(sp) > 4 else ""
        a = at(line, f)
        if to and ":" in str(to): b = at(*to.split(":"), end=True)
        elif to: b = at(line, to, end=True)
        else: b = L[line]['b']
        d['speak'].append(dict(who=f"{sc}_{act}", a=a, b=b, kind=kind, ch=L[line]['ch']))
    for k, v in o.get('state', {}).items():
        if isinstance(v, tuple):
            mode = v[0]; tt = None
            if len(v) > 1 and v[1]:
                tt = at(v[1][0], v[1][1]) if isinstance(v[1], tuple) else None
            if k == "phone": d['state'][k] = [L[v[0]]['a'], L[v[0]]['b']]; continue
            if k == "book": d['state'][k] = at(v[0], v[1]); continue
            if mode in ("stop", "start") and tt is None:
                tt = at(v[1][0], v[1][1]) if v[1][1] else L[v[1][0]]['a'] + 0.6
            d['state'][k] = [mode, tt]
        else: d['state'][k] = v
    if 'bubble' in o:
        bid, line, sub, du = o['bubble']; d['bubble'] = [f"{sc}_{bid}", at(line, sub), du]
    if 'post' in o:
        for line, poses in o['post'].items():
            d['post'] = [L[line]['b'] - 0.1, {f"{sc}_{a}": v for a, v in poses.items()}]
    if 'page' in o:
        p = dict(o['page']); revs = []
        for r in (p.get('rev') or []):
            line, p0, p1 = r[:3]; side = r[3] if len(r) > 3 else "L"
            revs.append([L[line]['a'], L[line]['b'], p0, p1, side])
        p['rev'] = revs; d['page'] = p
    T_shots.append(d)
# speak on 5.15 shout: Kamal regretful + Abba hurt after the shout ends
# ---- scene blocks (consecutive shots on the same scene)
blocks = []
for d in T_shots:
    if blocks and blocks[-1]['scene'] == d['scene'] and abs(blocks[-1]['b'] - d['a']) < 0.01: blocks[-1]['b'] = d['b']
    else: blocks.append(dict(scene=d['scene'], a=d['a'], b=d['b']))
blocks.append(dict(scene="title", a=round(VO_END + 0.6, 2), b=TOTAL + 1))
blocks[-2]['b'] = max(blocks[-2]['b'], VO_END + 0.6)

# ---- subtitles: sentence / comma chunks, boundaries snapped to quiet frames
def chunks(text):
    out = []
    for sent in [p.strip() for p in re.split(r"(?<=[।!?])\s+", text) if p.strip()]:
        if len(sent) > 40 and "," in sent[:-1]:
            ws = sent.split(); acc = 0; best = None
            for j, w in enumerate(ws[:-1]):
                acc += len(w) + 1
                if w.endswith(",") and (best is None or abs(acc - len(sent)/2) < abs(best[1] - len(sent)/2)): best = (j, acc)
            if best: out += [" ".join(ws[:best[0]+1]), " ".join(ws[best[0]+1:])]; continue
        out.append(sent)
    return out
subs = []
for lid, ln in L.items():
    parts = chunks(ln['text']); e = env[ln['ch']]; c0 = chs[ln['ch']]['start']
    tot = sum(len(p) for p in parts); acc = 0; t_prev = ln['a']
    for j, p in enumerate(parts):
        acc += len(p)
        if j + 1 < len(parts):
            tb = ln['a'] + (ln['b'] - ln['a']) * acc / tot
            fi = int((tb - c0) * 24); best = None
            for f in range(max(0, fi - 12), min(len(e), fi + 13)):
                if e[f] < 0.08 and (best is None or abs(f - fi) < abs(best - fi)): best = f
            if best is not None: tb = c0 + best / 24
        else: tb = ln['b']
        subs.append(dict(a=round(t_prev - 0.05, 2), b=round(tb + 0.12, 2), t=p)); t_prev = tb
for k in range(len(subs) - 1):
    subs[k]['b'] = min(subs[k]['b'], subs[k+1]['a'] - 0.02)

cards = [dict(a=round(c['start'] - 1.3, 2), b=round(c['start'] + 2.6, 2), n=bn(c['i']), t=c['title']) for c in chs[1:]]
TL = dict(total=TOTAL, blocks=blocks, shots=T_shots, subs=subs, env=env, ch=[dict(start=c['start'], dur=c['dur']) for c in chs],
          actors={k: dict(head=v['head'], vars=v['vars'], scene=v['scene']) for k, v in lib.ACTORS.items()}, cards=cards, title_mid=title_mid,
          ink=INK, ink2=INK2, vo_end=VO_END, pend_stop=at('7.10','দেয়ালঘড়িটাও'), pend_start=L['10.8']['a']+0.6)
json.dump(TL, open("timeline.json", "w"), ensure_ascii=False)

def prefix(key, s):
    return s.replace('id="', f'id="{key}_').replace("url(#", f"url(#{key}_").replace('href="#', f'href="#{key}_')
used = {b['scene'] for b in blocks}
layers = ""
for key, body in SC.items():
    if key not in used: continue
    layers += (f'<svg class="sc" id="S_{key}" viewBox="0 0 1280 720" width="1280" height="720" style="display:none">'
               f'<defs>{prefix(key, D.DEFS + lib.EXTRA_DEFS + D.vignette("vig"))}</defs><g id="cam_{key}">{prefix(key, body)}</g>'
               f'<rect width="1280" height="720" fill="url(#{key}_vig)"/></svg>')
html = open("template.html", encoding="utf-8").read().replace("/*TL*/", json.dumps(TL, ensure_ascii=False)).replace("<!--LAYERS-->", layers)
open("full.html", "w", encoding="utf-8").write(html)
print("total", TOTAL, "shots", len(T_shots), "blocks", len(blocks), "unused", set(SC) - used, "html MB", round(len(html)/1e6, 1))
