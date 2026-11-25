# Human Body 3D – "The Entire Human Body" (20-min explainer)

Remotion + Three.js video with a real transparent human body.

- `script.json` – full 41-scene English script (~2,800 words, ~20 min)
- `sessions.txt` – ElevenLabs session ids of generated voice clips
- `public/vo/` – voiceover clips s01–s11 (Ryan – American Documentary Narrator, ElevenLabs)
- `public/models/` – simplified anatomy GLBs built by `tools/build_models.py`
- `public/ai/` – two ElevenLabs Seedream reference images
- `src/` – Remotion composition (`Demo`), `three/RealBody.tsx` (glass body renderer)
- `blender/hero_shot.py` – Cycles hero-shot renderer (needs Blender with OIDN, e.g. `pip install bpy==5.3.0` on Python 3.13)
- `tools/flux_gen.py` – free local image generation (FLUX.1-schnell GGUF via stable-diffusion-cpp-python)

`public/sfx/pad.wav` is not committed (14 MB); regenerate it with the ffmpeg command in the session notes or replace with any ambient track.

## Render
```bash
npm i remotion@4.0.380 @remotion/cli@4.0.380 @remotion/three@4.0.380 three@0.170.0 @react-three/fiber@8.17.10 react@18.3.1 react-dom@18.3.1
npx remotion render src/index.ts Demo out/demo.mp4 --gl=angle
```

## Credits
3D anatomy: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan.

## Full video (20 min)
```bash
python3 tools/build_timeline.py      # scene timing from public/voc/*.wav (silence-trimmed voice)
python3 tools/mix_full.py out/full_mix.wav   # pro audio mix (-14 LUFS)
npx remotion render src/index.ts Full out/full.mp4 --gl=angle   # or render in --frames chunks
ffmpeg -i out/full.mp4 -i out/full_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k out/final.mp4
```
`src/words.json` = Whisper word timings used for the karaoke captions.
