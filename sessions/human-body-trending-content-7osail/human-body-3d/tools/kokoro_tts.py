"""Free narration with Kokoro-82M (Apache-2.0).

Usage: ttsenv/bin/python kokoro_tts.py script.json out_dir voice [speed] [ids...]
Writes <id>.wav (24 kHz mono) per scene; skips files that already exist.
"""
import json, os, sys, time
import numpy as np
import soundfile as sf
from kokoro import KPipeline

script, out, voice = sys.argv[1], sys.argv[2], sys.argv[3]
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
only = set(sys.argv[5:])
os.makedirs(out, exist_ok=True)
pipe = KPipeline(lang_code=voice[0])  # 'a' = American, 'b' = British
SR = 24000
gap = np.zeros(int(SR * 0.18), dtype=np.float32)  # short natural pause between sentences

for s in json.load(open(script)):
    if only and s['id'] not in only:
        continue
    dst = os.path.join(out, s['id'] + '.wav')
    if os.path.exists(dst):
        continue
    t = time.time()
    parts = []
    for _, _, audio in pipe(s['text'], voice=voice, speed=speed, split_pattern=r'(?<=[.!?])\s+'):
        a = audio.numpy() if hasattr(audio, 'numpy') else np.asarray(audio)
        parts += [a.astype(np.float32), gap]
    wav = np.concatenate([np.zeros(int(SR * 0.1), np.float32)] + parts)
    sf.write(dst, wav, SR)
    print(f"{s['id']} {len(wav) / SR:.1f}s in {time.time() - t:.0f}s", flush=True)
