# Why Does Hitting Your Funny Bone Feel Like a Shock? — Factomind 3D Short

HyperFrames project · 1080×1920 · 30 fps · 38 s · English + Bengali captions from one composition.

## Files
| Path | What it is |
|---|---|
| `index.html` | The composition (generated from `tools/index.template.html` by `tools/build_index.py`; editing it directly also works) |
| `tools/build_index.py` | Caption text + timings for both languages (`*word*` = gold highlight) |
| `assets/flow/` | Google Flow clips, renamed by scene |
| `assets/audio/` | Tap / pulse SFX (synthesised with ffmpeg) and an empty narration placeholder |
| `assets/fonts/` | Hind Siliguri 700 (Bengali, OFL) and Inter 700 (OFL) |
| `cover/` | `cover-en.png` (ELBOW ZAP), `cover-bn.png` (কনুইয়ে ঝটকা), source `cover.html` |
| `renders/` | `funny-bone-en.mp4`, `funny-bone-bn.mp4` |

## Commands (run in this folder)
```bash
python3 tools/build_index.py                     # after changing captions/template
npx --yes hyperframes@0.9.56 check               # lint + layout + safe-zone check
npx --yes hyperframes@0.9.56 preview             # Studio preview (Variables panel: Caption language)
npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --variables '{"lang":"en"}' -o renders/funny-bone-en.mp4
npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --variables '{"lang":"bn"}' -o renders/funny-bone-bn.mp4
node tools/render_cover.cjs                      # covers
```

## Adding a recorded voice
Put the file in `assets/audio/` and render with
`--variables '{"lang":"bn","narrationSrc":"assets/audio/voice-bn.mp3"}'`.
Then shift the caption timings in `tools/build_index.py` to the real audio and rebuild.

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
