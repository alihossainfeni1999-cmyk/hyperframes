"""Voiceover + word captions for any timeline-based Short.

  python3 tools/voice.py src/night/timeline.json en   -> Kokoro (am_michael)
  python3 tools/voice.py src/night/timeline.json bn   -> Google Bangla voice

Line i starts at sections[i] (+0.3 s for the first) and must end before sections[i+1].
Writes public/<name>/<lang>/voice.wav and src/<name>/captions_<lang>.json
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TL_PATH, LANG = sys.argv[1], sys.argv[2]
NAME = os.path.basename(os.path.dirname(os.path.abspath(TL_PATH)))
TL = json.load(open(TL_PATH))
OUT = os.path.join(ROOT, 'public', NAME, LANG)
TMP = os.path.join(OUT, 'tmp')
BASE_TEMPO = {'en': 1.08, 'bn': 1.2}[LANG]
if os.environ.get('LINES_DIR'):
    BASE_TEMPO = float(os.environ.get('VOICE_TEMPO', '1.0'))  # recorded voice: keep its natural pace
MAX_TEMPO = 1.3
SR = 44100


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def trim(src, dst):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
                    '-ar', str(SR), '-ac', '1', dst], check=True)


_K = None
def tts_en(text, wav):
    global _K
    import soundfile as sf
    from kokoro_onnx import Kokoro
    kd = os.path.join(ROOT, 'tools', 'kokoro')
    if _K is None:
        _K = Kokoro(os.path.join(kd, 'kokoro-v1.0.onnx'), os.path.join(kd, 'voices-v1.0.bin'))
    audio, sr = _K.create(text, voice=os.environ.get('VOICE', 'am_michael'), speed=1.0, lang='en-us')
    sf.write(wav + '.raw.wav', audio, sr)
    trim(wav + '.raw.wav', wav)


def tts_bn(text, wav):
    pieces = [p.strip() for p in re.split(r'(?<=[।!?])\s+', text) if p.strip()]
    parts = []
    for i, p in enumerate(pieces):
        url = 'https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=bn&q=' + urllib.parse.quote(p)
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        f = f'{wav}.{i}.mp3'
        open(f, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
        parts.append(f)
    lst = wav + '.txt'
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, wav + '.raw.wav'], check=True)
    trim(wav + '.raw.wav', wav)


os.makedirs(TMP, exist_ok=True)
secs, lines = TL['sections'][LANG], TL['lines'][LANG]
words, inputs, filters, report = [], [], [], []
for i, text in enumerate(lines):
    start = secs[i] + (0.3 if i == 0 else 0.15)
    room = secs[i + 1] - start - 0.25
    wav = os.path.join(TMP, f'line{i}.wav')
    if os.environ.get('LINES_DIR'):  # pre-recorded voice, already cut into line0.wav, line1.wav ...
        trim(os.path.join(ROOT, os.environ['LINES_DIR'], f'line{i}.wav'), wav)
    else:
        (tts_en if LANG == 'en' else tts_bn)(text, wav)
    d0 = dur(wav)
    if os.environ.get('MEASURE'):
        print(f'{LANG} line {i}: raw {d0:.2f}s -> at {BASE_TEMPO}x {d0 / BASE_TEMPO:.2f}s'); continue
    tempo = max(BASE_TEMPO, d0 / room)
    if tempo > MAX_TEMPO:
        sys.exit(f'line {i} too long: {d0:.1f}s needs {tempo:.2f}x for a {room:.1f}s slot. Shorten: {text}')
    fast = wav.replace('.wav', '_t.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', f'atempo={tempo:.4f}', fast], check=True)
    d = dur(fast)
    report.append(f'line {i}: {start:5.2f}s + {d:5.2f}s  tempo {tempo:.2f}  slot {room:.1f}s')
    toks = text.split()
    w = [len(re.sub(r'[\s।,!?.:]', '', t)) + 2 + (4 if t[-1] in '।,!?.:' else 0) for t in toks]
    t, total, span = start + 0.04, sum(w), d - 0.12
    for tok, wt in zip(toks, w):
        step = span * wt / total
        words.append({'text': tok, 'startMs': round(t * 1000), 'endMs': round((t + step) * 1000),
                      'timestampMs': None, 'confidence': None, 'line': i})
        t += step
    inputs += ['-i', fast]
    filters.append(f'[{i}:a]adelay={int(start * 1000)}:all=1,apad[a{i}]')

if os.environ.get('MEASURE'):
    sys.exit(0)
n = len(lines)
fc = ';'.join(filters) + ';' + ''.join(f'[a{i}]' for i in range(n)) + f"amix=inputs={n}:normalize=0,atrim=0:{TL['duration'][LANG]}[v]"
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, '-map', '[v]', '-ar', str(SR), '-ac', '1',
                os.path.join(OUT, 'voice.wav')], check=True)
subprocess.run(['rm', '-rf', TMP])
json.dump(words, open(os.path.join(ROOT, 'src', NAME, f'captions_{LANG}.json'), 'w'), ensure_ascii=False, indent=1)
print('\n'.join(report)); print(len(words), 'words')
