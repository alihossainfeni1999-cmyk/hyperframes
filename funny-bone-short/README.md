# Why Does Hitting Your Funny Bone Feel Like a Shock? — Factomind 3D Short

HyperFrames project · 1080×1920 · 30 fps · 38 s · English + Bengali captions from one composition.

## Files
| Path | What it is |
|---|---|
| `index.html` | The composition (generated from `tools/index.template.html` by `tools/build_index.py`; editing it directly also works) |
| `tools/build_voice.py` | Places each narration sentence on its scene and writes word-synced captions to `tools/captions.json` |
| `tools/build_index.py` | Builds `index.html` from the template + `captions.json` (`*word*` = gold highlight) |
| `assets/flow/` | Google Flow clips, renamed by scene |
| `assets/audio/` | `vo-en.mp3` / `vo-bn.mp3` narration (ElevenLabs: Bill / Tanvir, eleven_v4), raw takes in `vo-raw/`, tap/pulse SFX and ambient pad (ffmpeg-synthesised) |
| `assets/fonts/` | Hind Siliguri 700 (Bengali, OFL) and Inter 700 (OFL) |
| `cover/` | `cover-en.png` (ELBOW ZAP), `cover-bn.png` (কনুইয়ে ঝটকা), source `cover.html` |
| `renders/` | `funny-bone-en.mp4`, `funny-bone-bn.mp4` |

## Commands (run in this folder)
```bash
python3 tools/build_voice.py && python3 tools/build_index.py   # after changing voice placement/captions/template
npx --yes hyperframes@0.9.56 check               # lint + layout + safe-zone check
npx --yes hyperframes@0.9.56 preview             # Studio preview (Variables panel: Caption language)
npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --variables '{"lang":"en","narrationSrc":"assets/audio/vo-en.mp3"}' -o renders/funny-bone-en.mp4
npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --variables '{"lang":"bn","narrationSrc":"assets/audio/vo-bn.mp3"}' -o renders/funny-bone-bn.mp4
node tools/render_cover.cjs                      # covers
```

## Voice
Narration is ElevenLabs (eleven_v4): English "Bill", Bengali "Tanvir". `tools/build_voice.py` cuts each take
in its silences and places the sentences on the scenes; captions follow the word timestamps.
To use another voice file, replace the take in `assets/audio/vo-raw/`, adjust SEGMENTS/CHUNKS and rebuild.
In Studio, set both variables together: Caption language and Narration audio file.

## Timeline
| Time | Clip | On screen |
|---|---|---|
| 0–1.9 | s1a elbow bump | tap SFX at 1.58 |
| 1.9–3.0 | s1b fingers react | match cut |
| 3–9 | s2 skin → cutaway | |
| 9–15 | s3 push-in on nerve | ULNAR NERVE label |
| 15–21 | s4 bump replay | gold pulse at the bump, 16.95–17.7 |
| 21–30 | s5 elbow → hand | little finger + ulnar half of ring finger lit |
| 30–37.4 | s6 split | HIT HERE / FEEL IT HERE |
| 37.4–38 | s1a tail | loops into the opening bump |
