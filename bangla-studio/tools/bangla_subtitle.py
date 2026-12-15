"""বাংলা ভয়েসওভার থেকে SRT সাবটাইটেল বানায়।
ব্যবহার: python3 tools/bangla_subtitle.py voice.mp3  -> voice.srt
"""
import sys, pathlib, subprocess
import numpy as np
from faster_whisper import WhisperModel

root = pathlib.Path(__file__).resolve().parent.parent
audio = pathlib.Path(sys.argv[1])
size = sys.argv[2] if len(sys.argv) > 2 else "small"
model = WhisperModel(size, device="cpu", compute_type="int8", download_root=str(root / "models"))
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(audio), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                     check=True, capture_output=True).stdout
wave = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segs, _ = model.transcribe(wave, language="bn", vad_filter=True)

def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"

out = audio.with_suffix(".srt")
with open(out, "w", encoding="utf-8") as f:
    for i, s in enumerate(segs, 1):
        f.write(f"{i}\n{ts(s.start)} --> {ts(s.end)}\n{s.text.strip()}\n\n")
print("saved", out)
