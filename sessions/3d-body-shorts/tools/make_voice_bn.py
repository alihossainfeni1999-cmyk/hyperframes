"""Bangla voiceover + word captions for the Short (Google Translate TTS voice).

Output: public/short/bn/voice.wav and src/short/captions_bn.json
Section start times match the English version (see SECTIONS in src/short/Short.tsx).
"""
import json, os, re, subprocess, urllib.parse, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'public', 'short', 'bn')
TMP = os.path.join(OUT, 'tmp')
TOTAL = 60.0
BASE_TEMPO = float(os.environ.get('VOICE_TEMPO', '1.15'))  # 1.0 = original speed
WINDOW_END = [6.0, 15.0, 24.0, 32.0, 40.0, 50.0, 59.0]  # each line must finish before this

LINES = [
    (0.3,  "এই পাঁচটি অঙ্গ ছাড়াও আপনি বেঁচে থাকতে পারেন!"),
    (6.0,  "পাঁচ নম্বরে, অ্যাপেনডিক্স। এটা ফুলে গেলে ডাক্তাররা কেটে ফেলেন, আর মানুষ স্বাভাবিক জীবন কাটায়।"),
    (15.0, "চার নম্বরে, পিত্তথলি। এটা না থাকলে, লিভার সরাসরি অন্ত্রে পিত্ত পাঠিয়ে দেয়।"),
    (24.0, "তিন নম্বরে, প্লীহা। এটা রক্ত পরিষ্কার করে। এটা হারালে, লিভার এর কিছু কাজ করে নেয়।"),
    (32.0, "দুই নম্বরে, একটি কিডনি। বাকি কিডনিটা আকারে বড় হয়ে বাড়তি কাজ সামলে নেয়।"),
    (40.0, "আর এক নম্বরে, একটি পুরো ফুসফুস। শুধু একটি ফুসফুস দিয়েও মানুষ শ্বাস নিতে, হাঁটতে আর বেঁচে থাকতে পারে।"),
    (50.0, "আপনার শরীরে আছে ব্যাকআপ। কিন্তু দয়া করে, পরীক্ষা করতে যাবেন না!"),
]


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def tts(text, mp3):
    # the endpoint takes ~200 characters per request: split on sentence ends, then join the pieces
    pieces = [p.strip() for p in re.split(r'(?<=[।!?])\s+', text) if p.strip()]
    parts = []
    for i, p in enumerate(pieces):
        url = 'https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=bn&q=' + urllib.parse.quote(p)
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        f = f'{mp3}.{i}.mp3'
        open(f, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
        parts.append(f)
    lst = mp3 + '.txt'
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
                    '-ar', '44100', mp3.replace('.mp3', '.wav')], check=True)


os.makedirs(TMP, exist_ok=True)
words, inputs, filters = [], [], []
for i, (start, text) in enumerate(LINES):
    base = os.path.join(TMP, f'line{i}.mp3')
    tts(text, base)
    wav = base.replace('.mp3', '.wav')
    d = dur(wav)
    room = WINDOW_END[i] - start - 0.2
    tempo = max(BASE_TEMPO, d / room)  # overall pace, faster still if a line would overrun its section
    assert tempo <= 1.3, f'line {i} too long even at 1.3x ({d:.1f}s > {room:.1f}s): shorten it'
    if tempo != 1.0:
        fast = wav.replace('.wav', '_fast.wav')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', f'atempo={tempo:.3f}', fast], check=True)
        wav, d = fast, dur(fast)
    print(f'line {i}: {start:5.1f}s + {d:.2f}s  (tempo {tempo:.2f}, room {room:.1f}s)')
    toks = text.split()
    w = [len(re.sub(r'[\s।,!?]', '', t)) + 2 + (4 if t[-1] in '।,!?' else 0) for t in toks]
    t, total, span = start + 0.05, sum(w), d - 0.15
    for tok, wt in zip(toks, w):
        step = span * wt / total
        words.append({'text': tok, 'startMs': round(t * 1000), 'endMs': round((t + step) * 1000),
                      'timestampMs': None, 'confidence': None, 'line': i})
        t += step
    inputs += ['-i', wav]
    filters.append(f'[{i}:a]adelay={int(start * 1000)}:all=1,apad[a{i}]')

n = len(LINES)
fc = ';'.join(filters) + ';' + ''.join(f'[a{i}]' for i in range(n)) + \
    f'amix=inputs={n}:normalize=0,atrim=0:{TOTAL},loudnorm=I=-16:TP=-3:LRA=11[v]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, '-map', '[v]', '-ar', '44100',
                os.path.join(OUT, 'voice.wav')], check=True)
subprocess.run(['rm', '-rf', TMP])
json.dump(words, open(os.path.join(ROOT, 'src', 'short', 'captions_bn.json'), 'w'), ensure_ascii=False, indent=1)
print(len(words), 'words')
