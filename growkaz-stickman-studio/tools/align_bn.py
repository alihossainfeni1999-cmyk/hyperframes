"""tools/align_bn.py — align a Bengali script onto Whisper word timings, even when Whisper wrote the
Bengali speech in another Indic script (e.g. Devanagari) or with odd spellings.

  python tools/align_bn.py --project projects/my-video --raw timeline/whisper_raw.json [--script input/script.txt]

Both sides are reduced to a phonetic consonant skeleton (Devanagari is shifted into the Bengali block,
aspirated/unaspirated and sibilant pairs are merged, vowel signs dropped), matched character by character
with difflib, and each script word takes the time span of its matched characters. Gaps are interpolated.
"""
import argparse, difflib, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import load_json, sentences_from_words, write_timeline

MERGE = {'খ': 'ক', 'ঘ': 'গ', 'ছ': 'চ', 'ঝ': 'জ', 'ঠ': 'ট', 'ঢ': 'ড', 'থ': 'ত', 'ধ': 'দ', 'ফ': 'প', 'ভ': 'ব',
         'শ': 'স', 'ষ': 'স', 'ণ': 'ন', 'য': 'জ', 'ড়': 'র', 'ঢ়': 'র', 'ৎ': 'ত', 'ঞ': 'ন', 'ঙ': 'ন', 'ং': 'ন', '঵': 'ব'}


def to_bengali(s):
    # the Devanagari block maps letter-for-letter onto the Bengali block 0x80 higher
    return ''.join(chr(ord(ch) + 0x80) if 0x0900 <= ord(ch) <= 0x097F else ch for ch in s)


NUKTA, DDA, DDHA, YA = '\u09bc', '\u09a1', '\u09a2', '\u09af'


def skeleton(s):
    res = []
    for ch in to_bengali(s):
        o = ord(ch)
        if ch == NUKTA:               # ড়/ঢ় -> র ; য় (glide) -> dropped
            if res and res[-1] in ('ড', 'জ') and res[-1:] and res[-1] == 'জ': res.pop()
            elif res and res[-1] == 'ড': res[-1] = 'র'
            continue
        if o in (0x09DC, 0x09DD): res.append('র'); continue
        if o == 0x09DF: continue
        if 0x0985 <= o <= 0x0994: res.append('অ'); continue
        if 0x0995 <= o <= 0x09B9 or o in (0x09CE, 0x0982):
            res.append(MERGE.get(ch, ch))
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--project', required=True)
    ap.add_argument('--raw', default='timeline/whisper_raw.json')
    ap.add_argument('--script', default=None)
    a = ap.parse_args()
    cfg = load_json(os.path.join(a.project, 'config.json'))
    raw = load_json(os.path.join(a.project, a.raw))
    script = a.script or os.path.join(a.project, cfg['script'])
    toks = re.findall(r'\S+', open(script, encoding='utf-8').read())

    A, Aw = [], []                    # script chars + owning token index
    for i, t in enumerate(toks):
        for c in skeleton(t): A.append(c); Aw.append(i)
    B, Bt = [], []                    # whisper chars + time of each char
    for w in raw:
        sk = skeleton(w['word'])
        n = len(sk)
        for k, c in enumerate(sk):
            B.append(c); Bt.append(w['start'] + (w['end'] - w['start']) * (k + 0.5) / max(1, n))
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    hits = [[] for _ in toks]
    matched = 0
    for blk in sm.get_matching_blocks():
        if blk.size < 2: continue     # single-char hits are noise
        for k in range(blk.size):
            hits[Aw[blk.a + k]].append(Bt[blk.b + k]); matched += 1
    times = [None] * len(toks)
    for i, h in enumerate(hits):
        if len(h) >= 1: times[i] = [min(h), max(h)]
    # enforce monotonic order: drop hits that go backwards
    last = -1
    for i, tm in enumerate(times):
        if tm is None: continue
        if tm[0] < last - 0.05: times[i] = None; continue
        last = tm[1]
    # interpolate gaps
    n, t_first, t_last = len(toks), raw[0]['start'], raw[-1]['end']
    i = 0
    while i < n:
        if times[i] is not None: i += 1; continue
        j = i
        while j < n and times[j] is None: j += 1
        t0 = times[i - 1][1] if i > 0 else t_first
        t1 = times[j][0] if j < n else t_last
        span = max(0.05, t1 - t0) / (j - i)
        for k in range(i, j): times[k] = [t0 + span * (k - i), t0 + span * (k - i + 1)]
        i = j
    # widen each word to start a little before its first matched char and close gaps < 0.25 s
    words = []
    for k, (t, (s, e)) in enumerate(zip(toks, times)):
        s = max(0.0, s - 0.08); e = max(e + 0.08, s + 0.12)
        words.append({'word': t, 'start': round(s, 3), 'end': round(e, 3)})
    for k in range(len(words) - 1):
        if words[k + 1]['start'] - words[k]['end'] < 0.25: words[k]['end'] = max(words[k]['start'] + 0.05, min(words[k]['end'], words[k + 1]['start']))
        if words[k]['end'] > words[k + 1]['start']: words[k]['end'] = words[k + 1]['start']
    pct = 100 * matched / max(1, len(A))
    covered = sum(1 for h in hits if h)
    print(f'skeleton alignment: {matched}/{len(A)} chars matched ({pct:.0f}%), {covered}/{len(toks)} words anchored')
    write_timeline(os.path.join(a.project, 'timeline'), words, sentences_from_words(words), 'whisper:small+align_bn')


if __name__ == '__main__':
    main()
