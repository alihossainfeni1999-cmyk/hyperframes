# REVIEW — বাংলার ছয় ঋতু

Render: `renders/bangla-chhoy-ritu-3d.mp4` · 1920×1080 · 30 fps · 36 s · H.264 + AAC · −16.2 LUFS.
Earlier cut-paper renders: `bangla-chhoy-ritu-v2.mp4` (ElevenLabs voice), `bangla-chhoy-ritu.mp4` (v1).

## 3D version (current)
- `compositions/village3d.html`: a low-poly Three.js (r159, `lib/three.min.js`) diorama island
  with the hut, mango tree, date palm and paddy field; the camera makes one slow arc round it
  and closes in, then eases back for the end title. Every frame is `render(t)` from timeline
  time (scene code in `tools/scene3d.js`, inlined by `build.py`); rain, ripples, smoke, birds
  and butterflies are pure functions of t; random placement uses a fixed seed.
- Seasons: palette re-tint as before; rain + storm clouds + puddles + girl with red umbrella;
  kash flowers + white clouds; paddy grows, turns gold and sways, sheaves; scene fog, fog banks,
  hut smoke, sap pot; blossom, cuckoo, butterflies; mangoes return at the end.
- Render took 8 m 25 s in software GL (about 0.47 s a frame).
- `python3 tools/build.py paper` switches back to the flat cut-paper film.
- Weakest: butterflies read as orange discs; the palm is cut by the right edge in late shots.

## v2 changes
- Voice: ElevenLabs `eleven_v4`, voice Girija (3DF5lO2rtqNp6A9emuj0), one take, 411 credits.
  Source kept at `assets/audio/eleven/girija.mp3`; the offline voice is `voice-offline.wav`.
  Line timings come from the pauses in the take (silencedetect −38 dB, 0.3 s); comma
  phrases are timed from the pauses inside each line; words inside a phrase by length.
- Visuals: slow camera push (1.00 → 1.06), summer birds, lightning + puddle ripples + a girl
  with a red umbrella in the monsoon, drifting autumn clouds, soft blurred winter fog with
  hut smoke, spring butterflies.

## Creative calls
- Storyline ক (one courtyard, six seasons) built as one locked cut-paper frame that
  re-colours itself; ঋতু palettes and shots are in `SPEC.md`.
- Not built: খ (the journey of a cup of tea) and গ (the letters of Ekushey), see `STORYLINES.md`.
- Spring shows mango blossom (মুকুল) on the same tree instead of a separate শিমুল tree, so
  the film ends where it began: blossom becomes mangoes again.
- Captions are the spoken lines, broken at commas; the season cards carry the name and its
  two months, which the voice does not say.

## Measured vs looked at
- `hyperframes check`: passes (3 size warnings kept, below).
- Looked at frames 0, 1.4, 6, 9.5, 10, 14, 19, 19.5, 24, 28.5, 30.9, 34, 35.
- Loudness after normalising (v2): −16.2 LUFS integrated, −1.5 dBFS peak. Measured, not heard:
  nobody has listened to the voice, the music or the seam at ~30 s where the music was
  extended.
- The winter line of the ElevenLabs take was run back through Whisper large-v3 and matched
  the script; the other lines were not.
- Word timings inside each phrase are estimated from word length (line and comma-phrase
  timings come from the pauses).

## Weakest shot
- v1's stripe fog is fixed in v2. Now weakest: হেমন্ত has the least motion (paddy does not
  sway; sheaves are small). With more time: a farmer cutting paddy, swaying stalks.

## Warnings kept
- `composition_file_too_large`, `timeline_track_too_dense`: the courtyard is one continuous
  frame on purpose (the rain lines make the file long), and captions are one track.

## Editing
Change `script.txt`, make a new voice (ElevenLabs, or offline:
`bn-voiceover script.txt -o assets/audio/voice -v female`, which also writes the timings), then
`python3 tools/build.py`. Hand edits to the generated HTML are overwritten by `build.py`.
