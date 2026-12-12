# মায়ের কাছে প্রবাসীর মিথ্যা — 2D Bengali emotional short

50 s · 1080×1920 (9:16) · 30 fps · 1500 frames · H.264 + AAC.
Everything is code: React + Remotion compose layered SVG characters, backgrounds and a virtual camera;
Python builds the audio mix and the Bengali lip-sync data; FFmpeg encodes.

```
assets/
  characters/rafiq|mother/   SVG character sheets (expressions, visemes, poses) + seated full-body SVGs
  backgrounds/  props/       (backgrounds & props are React/SVG components in src/components)
  audio/voices/              the 4 voice files (see "Voice files")
  audio/music|sfx/           music & SFX are synthesised by audio/process.py -> audio/mix.wav
  fonts/                     Noto Sans Bengali (700/800) for correct Bengali shaping
src/
  characters/rig.tsx         reusable layered SVG rig (Person, Head, Arm, Hand, Mouth/visemes, tears, anchol)
  characters/expressions.ts  Rafiq (7) and Mother (6) expression sets + cross-fade blending
  characters/acting.ts       per-character acting script (keyframes, blinks, breathing, tears, lip-sync lookup)
  components/                DubaiRoom, VillageHome, Table, RicePlate, Bread, WaterBottle
  animations/                easing/keyframe toolkit, virtual Camera (push-ins, parallax, hand-held drift)
  scenes/Scenes.tsx          scene composition + one camera move per scene
  subtitles/                 cues.ts (single source of truth), Subtitles.tsx
  timeline.ts  Film.tsx      master timeline & composition
audio/process.py             voices -> timeline, music, ambience, SFX, ducking, lip-sync JSON
scripts/                     render.mjs · make_srt.py · qc.py · export-sheets.tsx
output/                      preview.mp4 · final.mp4 · subtitles.srt · qc_report.json
render.bat                   one-click Windows render
```

## Setup (Windows 11)

1. Install **Node.js 20+**, **Python 3.10+** and **FFmpeg** (all on `PATH`).
2. Double-click **`render.bat`** (or run it in a terminal). It installs npm packages, builds audio + lip-sync,
   writes `output/subtitles.srt`, renders `output/preview.mp4` and then `output/final.mp4`.

Manual steps:

```bat
npm install
pip install numpy scipy
python audio\process.py        :: audio/mix.wav + src/lipsync.json
python scripts\make_srt.py     :: output/subtitles.srt
npm run dev                    :: live preview in Remotion Studio
node scripts\render.mjs preview
node scripts\render.mjs final
python scripts\qc.py           :: automated checks -> output/qc_report.json
```

Remotion downloads its own headless Chrome on first use. If that is blocked, set
`BROWSER_EXECUTABLE` to any Chrome/Chromium path. **Hardware:** everything is 2D vector work on the CPU —
no GPU needed. Rendering uses 2–3 parallel tabs (`CONCURRENCY`), which fits 12 GB RAM; lower it to `1`
if memory gets tight.

## Voice files

The four voices in `assets/audio/voices/` are text-to-speech lines (Bengali) generated with ElevenLabs
voices (narrator "Hamim", Rafiq "Tarikur Rahman", mother "Jahanara"). To replace them with your own
recordings keep these names and edit the word timings in `audio/words.json`
(`[word, start_s, end_s]`, used for lip-sync and subtitles):

| file | content | length |
|---|---|---|
| `narrator.mp3` | সেদিন মা আর ছেলে দুজনেই মিথ্যা বলেছিল। অথচ কেউ কাউকে ঠকাতে চায়নি। | ≈ 6.0 s |
| `rafiq_lie.mp3` | আম্মা, চিন্তা কইরো না। … এখন এসির নিচে শুইয়া আছি। | ≈ 7.3 s |
| `mother_lie.mp3` | শুইনা খুব শান্তি লাগলো বাবা। … তুই নিজের খেয়াল রাখিস। | ≈ 8.4 s |
| `rafiq_whisper.mp3` | তুমিও মিথ্যা বললা, আম্মা… আমিও। | ≈ 3.7 s |

Placement times are in `audio/process.py` (`T = dict(...)`) and `src/timeline.ts`.

## How it works

* **Characters** – one rig, two `Look`s. Separate groups for head, neck, torso, hair, ears, brows, upper/lower lids,
  pupils, mouth, upper arm, forearm, hand + fingers, legs, clothing, saree/anchol and tear effects, each with its own
  pivot (shoulder, elbow, neck). Arm positions use forward kinematics, so the phone, bread and anchol stay glued to the hand.
* **Acting** – anticipation (phone dips before it lifts, inhale before the lie), eased keyframes, breathing,
  irregular blinking, head tilt/drift, eyebrow & lid changes, cross-faded expressions, trembling lips,
  tears that run down the cheek and fall onto the plate.
* **Lip-sync** – `audio/process.py` maps each Bengali word's time span (from the TTS word timestamps) to a viseme
  sequence derived from its letters (vowels, matras, labials ম প ফ ব ভ, dentals/alveolars, velars, inherent vowel),
  then scales mouth opening by the audio envelope. Only the speaking character's mouth moves, only while
  its own line plays; silence → closed lips.
* **Sound** – procedural piano + strings (no licensed audio), ceiling fan, Dubai traffic, rural birds, notification,
  record/send ticks, fabric, breathing. Music is ducked under dialogue; phone-filtered playback of the messages.
* **Subtitles** – Noto Sans Bengali Bold, white with yellow emphasis words, dark outline, max 2 lines, kept above the
  platform UI zone; `output/subtitles.srt` is generated from the same cue list.

## Re-using for future stories

`src/characters/rig.tsx` is story-agnostic: define a `Look`, an `Expr` set and an acting function that returns a
`Pose` for a given time, then place `<Person/>` inside any background and `<Camera/>`.
`audio/process.py` (`word_to_visemes`) is the reusable Bengali viseme mapper.
