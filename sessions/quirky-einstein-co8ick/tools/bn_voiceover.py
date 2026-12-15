"""Bengali voiceover + word timings for HyperFrames.

Reads a script (one sentence/phrase per line), speaks each line with the
offline Coqui VITS Bengali voice, joins the lines with a short pause, and
writes:
  <out>.wav             the voiceover
  <out>.transcript.json word timings in HyperFrames transcript format
                        ([{id, text, start, end}]), importable with
                        `hyperframes transcribe <out>.transcript.json`

Line timings are measured exactly; word timings inside a line are spread
in proportion to each word's length, so the caption text is always the
exact script text (no recognition errors).
"""
import argparse
import json
import os
import sys

import numpy as np
import soundfile as sf

MODELS = "/opt/bn-tts/models"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="UTF-8 text file, one line per phrase")
    ap.add_argument("-o", "--out", required=True, help="output path without extension, e.g. assets/audio/voice")
    ap.add_argument("-v", "--voice", choices=["female", "male"], default="female")
    ap.add_argument("--pause", type=float, default=0.35, help="silence between lines, seconds")
    ap.add_argument("--lead", type=float, default=0.2, help="silence before the first line, seconds")
    a = ap.parse_args()

    lines = [l.strip() for l in open(a.script, encoding="utf-8") if l.strip()]
    if not lines:
        sys.exit("script is empty")

    from TTS.utils.synthesizer import Synthesizer

    m = os.path.join(MODELS, f"tts_models--bn--custom--vits_{a.voice}")
    synth = Synthesizer(tts_checkpoint=os.path.join(m, "model_file.pth"),
                        tts_config_path=os.path.join(m, "config.json"), use_cuda=False)
    sr = synth.output_sample_rate

    chunks = [np.zeros(int(a.lead * sr), dtype=np.float32)]
    t = a.lead
    words, lines_out = [], []
    for li, line in enumerate(lines):
        wav = np.asarray(synth.tts(line, split_sentences=False), dtype=np.float32)
        # trim leading/trailing near-silence so timings hug the speech
        idx = np.where(np.abs(wav) > 0.02)[0]
        if len(idx):
            wav = wav[max(idx[0] - int(0.03 * sr), 0): idx[-1] + int(0.05 * sr)]
        dur = len(wav) / sr
        toks = line.split()
        weights = [max(len(w.strip("।,.!?;:\"'()")), 1) for w in toks]
        total = sum(weights)
        cur = t
        for w, wt in zip(toks, weights):
            d = dur * wt / total
            words.append({"id": f"w{len(words)}", "text": w,
                          "start": round(cur, 3), "end": round(cur + d, 3)})
            cur += d
        lines_out.append({"line": li, "text": line, "start": round(t, 3), "end": round(t + dur, 3)})
        chunks.append(wav)
        t += dur
        chunks.append(np.zeros(int(a.pause * sr), dtype=np.float32))
        t += a.pause

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sf.write(a.out + ".wav", np.concatenate(chunks), sr)
    with open(a.out + ".transcript.json", "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=1)
    with open(a.out + ".lines.json", "w", encoding="utf-8") as f:
        json.dump(lines_out, f, ensure_ascii=False, indent=1)
    print(f"{a.out}.wav  {t:.2f}s  {len(lines)} lines  {len(words)} words")


if __name__ == "__main__":
    main()
