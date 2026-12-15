# REVIEW — বাংলার ছয় ঋতু (long, 3D)

Render: `renders/bangla-chhoy-ritu-long.mp4` (166 MB, CRF 16) and `renders/bangla-chhoy-ritu-long-share.mp4` (50 MB, CRF 24) · 1440×1080 (4:3) · 30 fps · 3 min 40 s · −16.1 LUFS, −1.4 dBFS peak. Rendered in about 52 min (3 workers, software GL).

## What it is
One low-poly 3D village island through a Bengali year: intro, six seasons (about 25–30 s
of narration each, 3 s music bridge between them), outro. 53 narrated lines, one camera
shot per line (`PLAN` in `tools/scene3d.js`), gliding 1.3 s between shots.

| Season | What is on screen |
| --- | --- |
| intro | dawn light, hut, mango tree, the island |
| গ্রীষ্ম | Pohela Boishakh bunting and a fair stall with a red halkhata ledger, cracked earth at noon, Kalboishakhi (storm clouds, lightning, swaying tree, flying leaves, green mangoes falling), Joishtho fruit basket (mango, jackfruit, litchi, jam) |
| বর্ষা | rain, pond fills, ripples, dinghy with a bamboo canopy, kadam flowers, girl with red umbrella, flooded field and farmer planting aman seedlings, steam from the stove |
| শরৎ | blue sky and white clouds, kash flowers, shiuli flowers under the tree, tal pitha on a mat, white-and-red festival bunting, tall green paddy |
| হেমন্ত | field turns gold, dew, farmer cutting paddy with a sickle, carrying a sheaf home, Nabanna pitha and payesh |
| শীত | fog, late pale sun, gachhi with the sap pot on the date palm, gur boiling, yellow mustard field, Poush Sankranti pitha, bonfire with people in shawls |
| বসন্ত | new light-green leaves, red shimul, mango blossom, cuckoo, woman in yellow sari with garland and bunting, warm Chaitra evening light |
| outro | back to Boishakh: blossom becomes mangoes, the camera pulls back, end title |

## Sound
- Voice: ElevenLabs `eleven_v4`, voice Girija, one take per section (8 takes, 2,460 credits).
  Line timings come from the longest pauses in each take; comma phrases from pauses inside a
  line; words inside a phrase by length (estimate).
- Music: one local MusicGen bed per season (`assets/audio/music/`), crossfaded at each season
  change; Boishakh's bed returns in the outro. Bed at 0.16 under the voice.
- Measured, not heard: nobody has listened to the voice or the music.

## Facts
Month pairs, Kalboishakhi, halkhata, Joishtho as madhumas, aman transplanting in Srabon and
harvest in Agrahayan, Nabanna, khejur ras and nolen gur, mustard in winter, Poush Sankranti
pitha, Pohela Falgun, shimul/palash, Chaitra Sankranti as the last day of the year: common
knowledge, not checked against a source here.

## Checked
- `hyperframes check`: passes (size warnings only).
- Every 0.5 s of the scene was run through `render(t)` in Node with a stub renderer: no errors.
- Looked at about 60 frames across the film; fixes made: field camera moved off the mango
  tree, boat rebuilt, shiuli made visible, palm shot re-framed, farmer framed while cutting,
  girl's path moved into her shot, steam reduced, kash row moved off the camera.

## Weakest
- Characters are simple and stiff (no faces, few poses).
- At the start of the bonfire line the Poush pitha mat is still fading out under the fire.
- The Sharat festival is shown only by bunting (no dhak drum on screen).
- "তাল" is mentioned but the palm on the island is a date palm; the shot shows tal pitha.

## Editing
`python3 tools/build.py` regenerates the HTML from `tools/scene3d.js` and the timings; a new
voice needs `python3 tools/long_align.py` first.
