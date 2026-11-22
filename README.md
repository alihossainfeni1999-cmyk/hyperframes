# 3D Body Science Shorts

3D animated YouTube Shorts made with **Three.js** (3D animation) and **Remotion** (captions, audio, video rendering), using real anatomical models from BodyParts3D.

## Finished video
- `exports/5-body-parts-short.mp4`: "5 Body Parts You Can Live Without" (60 s, 1080×1920)
- `exports/thumbnail_shorts.jpg`, `exports/thumbnail_youtube.jpg`: thumbnails

## Setup
```bash
npm install
npm run setup:voice   # downloads the Kokoro AI voice model (~350 MB) + Python packages
```

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Remotion Studio: live preview in the browser |
| `npm run voice` | Generate voiceover + captions (`tools/make_voice.py`, voice `am_michael`; `--voice af_heart` etc.) |
| `npm run render:short` | Render the Short to `out/short.mp4` |
| `npm run thumbnails` | Render both thumbnails |

## Project layout
- `src/short/`: the Short (scenes, captions, thumbnail, atlas preview)
- `public/models/`: organ models used in the Short
- `public/models/all/`: **all 934 body parts** (muscles, skeleton, brain, vessels, organs); see its README and `catalog.json`
- `tools/`: voice generation and model conversion scripts

## Credit (required)
3D models: BodyParts3D, © 2008 Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan
