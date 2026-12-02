"""story/shotplan.py — build story/shots.json from timeline/words.json.
Each shot is anchored to the script phrase it starts on; start = first word start - LEAD.
Run: python projects/earth-stops/story/shotplan.py
"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
words = json.load(open(os.path.join(P, 'timeline/words.json'), encoding='utf-8'))['words']
cfg = json.load(open(os.path.join(P, 'config.json'), encoding='utf-8'))
LEAD = 0.15
clean = lambda s: re.sub(r'[^ঀ-৿]', '', s)
W = [clean(w['word']) for w in words]

# (anchor phrase, id, set, scene, extra)
PLAN = [
 ('এই মুহূর্তে আপনি', 's01', 'room', 'Wide: YOU sits still on a chair by the big night window, city lights, slow push', {}),
 ('কিন্তু আসলে', 's02', 'room', 'bigFace YOU, calm -> eyes widen, faint speed streaks behind', {}),
 ('প্রচণ্ড গতিতে', 's03', 'space', 'Whip out to space: Earth spinning fast, speed lines', {'in': {'type': 'whip', 'dur': 0.35, 'dir': 1}}),
 ('পৃথিবী নিজের অক্ষে', 's04', 'space', 'Globe close, axis line + gold spin arrow drawing on', {}),
 ('বিষুবরেখার কাছে', 's05', 'space', 'Equator glows; tiny figure standing on the equator, motion trail', {}),
 ('ঘণ্টায় প্রায় এক', 's06', 'void', 'Readout counts up to ১৬৭০ km/h over a dark grid', {'bars': 'none'}),
 ('আর বাংলাদেশে', 's07', 'space', 'Globe pushes in to a pin on Bangladesh, readout ১৫০০ km/h', {}),
 ('একটা যাত্রীবাহী', 's08', 'blueprint', 'Compare bars: বিমান ৯০০ vs আপনি ১৫০০ km/h, plane icon', {'bars': 'none'}),
 ('তাহলে প্রশ্ন হলো', 's09', 'room', 'bigFace YOU thinking, room blurred', {}),
 ('এই ঘূর্ণন যদি', 's10', 'space', 'Globe spinning, camera slowly circling, tension', {}),
 ('মাত্র এক সেকেন্ডের', 's11', 'void', 'A clock hand ticks ONE second, label ১ সেকেন্ড', {}),
 ('থেমে যায়', 's12', 'space', 'FREEZE: globe stops dead, spin arrow snaps red, frozen particles', {'in': {'type': 'flash', 'dur': 0.4}, 'bars': 'scope'}),
 ('তাহলে কী হবে', 's13', 'title', 'Title card over the frozen Earth: যদি পৃথিবী ঘোরা থামিয়ে দেয়?', {'captions': False, 'bars': 'scope'}),
 ('পৃথিবী থামবে', 's14', 'street', 'Wide evening street, people walking; ground lurches (shake)', {'in': {'type': 'dip', 'dur': 0.4}}),
 ('কিন্তু তার উপরের', 's15', 'street', 'Medium: YOU and passers-by freeze, shocked, starting to tilt east', {}),
 ('মানুষ গাড়ি', 's16', 'street', 'Fast pan: people and a car slide/fly to the right (east), speed lines', {}),
 ('বাড়ি গাছপালা', 's17', 'street', 'Trees bend hard east, roof panels peel off', {}),
 ('সমুদ্রের পানি এমনকি', 's18', 'stormland', 'Water spray and wind streaks racing right', {}),
 ('সবকিছু আগের', 's19', 'space', 'Frozen globe, everything on it streaming east, big পূর্ব arrow', {}),
 ('ভাবুন চলন্ত বাস', 's20', 'bus', 'Bus interior: passengers incl. YOU and KID standing, city sliding past', {}),
 ('হঠাৎ ব্রেক', 's21', 'bus', 'Brake! everyone lurches forward, shake', {}),
 ('শুধু এবার', 's22', 'street', 'Bus at insane speed with speed lines, readout বাসের গতি ১৫০০ km/h', {}),
 ('সবচেয়ে ভয়ংকর', 's23', 'stormland', 'Establishing: dark storm sky over the city, howling wind', {'in': {'type': 'dip', 'dur': 0.3}}),
 ('পুরো বায়ুমণ্ডল', 's24', 'blueprint', 'Diagram: solid Earth stopped, atmosphere ring still racing round', {'bars': 'none'}),
 ('ফলে পৃথিবীর বুকে', 's25', 'stormland', 'Debris storm, lightning', {}),
 ('যার কাছে ইতিহাসের', 's26', 'blueprint', 'Compare bars: ঘূর্ণিঝড় (small) vs এই ঝড় (huge)', {'bars': 'none'}),
 ('এই বাতাস ভবন', 's27', 'stormland', 'Buildings tilt and crumble east', {}),
 ('বন উড়িয়ে', 's28', 'stormland', 'Forest ripped away, trees flying', {}),
 ('মাটির উপরের', 's29', 'stormland', 'Flattened wasteland, dust settling', {}),
 ('সমুদ্রও থেমে', 's30', 'coast', 'Establishing coastal city at night, sea starts to rise', {}),
 ('আকাশছোঁয়া ঢেউ', 's31', 'coast', 'A sky-high wave rears up behind the skyline', {}),
 ('উপকূলের শহরগুলো', 's32', 'coast', 'The wave sweeps over the city', {}),
 ('পৃথিবীর বেশিরভাগ', 's33', 'space', 'Dark Earth, city lights going out one by one', {}),
 ('প্রথম কয়েক', 's34', 'void', 'Line: সব শেষ fades in on black', {}),
 ('কিন্তু ধরা যাক', 's35', 'stormland', 'Calm after: YOU rises from rubble, dust drifting', {'in': {'type': 'dip', 'dur': 0.5}}),
 ('তারপর কী', 's36', 'stormland', 'bigFace YOU, confused, looking up', {}),
 ('তখন একটা দিন', 's37', 'space', 'Globe frozen with the sun: day side never turns; readout ১ দিন = ১ বছর', {}),
 ('পৃথিবীর একপাশে', 's38', 'split', 'Split world wipes in: left label ৬ মাস দিন', {}),
 ('অন্যপাশে টানা', 's39', 'split', 'Right side: ৬ মাস রাত', {}),
 ('দিনের দিকটা', 's40', 'split', 'Push into the scorching desert, heat shimmer, YOU shields eyes', {}),
 ('রাতের দিকটা', 's41', 'split', 'Push into the frozen side, snow, YOU shivers', {}),
 ('এরপর ঘটবে', 's42', 'space', 'Slow mysterious push on the globe', {}),
 ('ঘূর্ণনের কারণে', 's43', 'blueprint', 'Blueprint Earth bulging at the equator, dimension arrows', {'bars': 'none'}),
 ('আর এই ফোলা', 's44', 'blueprint', 'Ocean water highlighted in the bulge', {'bars': 'none'}),
 ('ঘূর্ণন থামলে সেই', 's45', 'space', 'Water flows to the poles (animated), arrows N and S', {}),
 ('দুই মেরুতে', 's46', 'space', 'Two polar oceans, labels', {}),
 ('আর মাঝখানে জেগে', 's47', 'space', 'A dry continent belts the equator', {}),
 ('অনেক বিজ্ঞানীর', 's48', 'lab', 'Lab: DOC by the globe model, thinking', {'in': {'type': 'dip', 'dur': 0.3}}),
 ('পৃথিবীর চৌম্বক', 's49', 'blueprint', 'Magnetic field lines around Earth, dimming', {'bars': 'none'}),
 ('এই অদৃশ্য ঢালটাই', 's50', 'space', 'Shield deflecting solar particles from the sun', {}),
 ('ঢাল দুর্বল হলে', 's51', 'space', 'Shield flickers, red particles get through', {}),
 ('তবে চিন্তার', 's52', 'lab', 'DOC smiles, reassuring gesture to YOU', {'in': {'type': 'fade', 'dur': 0.5}}),
 ('পৃথিবীকে হঠাৎ থামিয়ে', 's53', 'lab', 'DOC shakes head, crossed arms; YOU relieved', {}),
 ('হ্যাঁ পৃথিবী আসলেই', 's54', 'space', 'Earth and Moon, tidal pull lines, spin slowing gently', {}),
 ('কিন্তু এতই ধীরে', 's55', 'void', 'Readout: ১০০ বছরে +২ মিলিসেকেন্ড', {'bars': 'none'}),
 ('মানে এক সেকেন্ডের', 's56', 'blueprint', 'One-second bar with a tiny 0.002 sliver highlighted', {'bars': 'none'}),
 ('তাই পরের বার', 's57', 'room', 'Back in the room: YOU sits calmly again', {'in': {'type': 'dip', 'dur': 0.4}}),
 ('আপনি আসলে প্রচণ্ড', 's58', 'space', 'Pull out from Bangladesh to the spinning Earth in space', {}),
 ('আর এই ঘূর্ণনটাই', 's59', 'space', 'Day and night sweep across the globe', {}),
 ('সমুদ্রকে জায়গামতো', 's60', 'coast', 'Calm moonlit sea and city', {}),
 ('এক কথায়', 's61', 'rooftop', 'Rooftop at dusk: YOU sits, looking at the stars', {}),
 ('এই ঘূর্ণনটাই আমাদের বাঁচিয়ে', 's62', 'rooftop', 'Pull back: final line glows over the sky, fade out', {'bars': 'scope'}),
]

NOCAP = {'s06', 's07', 's08', 's11', 's12', 's13', 's22', 's24', 's26', 's34', 's37', 's38', 's39', 's43', 's44', 's46', 's47', 's49', 's54', 's55', 's56', 's59', 's62'}

def find(phrase, after):
    toks = [clean(t) for t in phrase.split()]
    for i in range(after, len(W) - len(toks) + 1):
        if all(W[i + k].startswith(toks[k]) for k in range(len(toks))): return i
    raise SystemExit(f'anchor not found: {phrase} (after word {after})')

idx, starts, k = [], [], 0
for ph, *_ in PLAN:
    k = find(ph, k); idx.append(k); starts.append(max(0.0, words[k]['start'] - LEAD)); k += 1
starts[0] = 0.0
dur = round(max(cfg['duration'], words[-1]['end']) + 1.5, 3)
shots = []
for n, (ph, sid, st, scene, extra) in enumerate(PLAN):
    end = starts[n + 1] if n + 1 < len(PLAN) else dur
    i0, i1 = idx[n], (idx[n + 1] if n + 1 < len(PLAN) else len(words))
    shot = {'id': sid, 'start': round(starts[n], 3), 'end': round(end, 3), 'line': ' '.join(w['word'] for w in words[i0:i1]), 'scene': scene, 'set': st,
            'bars': extra.get('bars'), 'in': extra.get('in', {'type': 'cut'})}
    if 'captions' in extra: shot['captions'] = extra['captions']
    if sid in NOCAP: shot['captions'] = False   # big on-screen text already shows these words
    shots.append(shot)
music = [{'start': 0, 'end': shots[12]['start'], 'mood': 'wonder', 'intensity': 0.35},
         {'start': shots[12]['start'], 'end': shots[22]['start'], 'mood': 'tension', 'intensity': 0.55},
         {'start': shots[22]['start'], 'end': shots[34]['start'], 'mood': 'epic', 'intensity': 0.85},
         {'start': shots[34]['start'], 'end': shots[51]['start'], 'mood': 'mystery', 'intensity': 0.5},
         {'start': shots[51]['start'], 'end': dur, 'mood': 'hopeful', 'intensity': 0.4}]
out = {'title': cfg['title'], 'duration': dur, 'shots': shots, 'music': music, 'sfx': []}
json.dump(out, open(os.path.join(HERE, 'shots.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ds = sorted(s['end'] - s['start'] for s in shots)
print(f'{len(shots)} shots, duration {dur}s, median {ds[len(ds)//2]:.2f}s, min {ds[0]:.2f}, max {ds[-1]:.2f}')
for s in shots: print(f"{s['id']} {s['start']:7.2f}-{s['end']:7.2f} {s['line'][:60]}")
