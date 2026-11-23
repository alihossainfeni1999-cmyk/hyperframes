# REVIEW — বাংলার ছয় ঋতু

Render: `renders/bangla-chhoy-ritu.mp4` · 1920×1080 · 30 fps · 36.0 s · H.264 + AAC.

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
- Loudness after normalising: −18.0 LUFS integrated, −1.1 dBFS peak. Measured, not heard:
  nobody has listened to the voice, the music or the seam at ~30 s where the music was
  extended.
- Voice is the free offline Coqui VITS Bengali voice; its pronunciation was only checked
  roughly by running it back through Whisper.
- Word timings inside each line are estimated from word length (line timings are exact).

## Weakest shot
- শীত (21.4–26.5 s): the fog reads as pale horizontal stripes rather than mist. With more
  time: softer, blurred fog shapes that drift slowly, and breath/steam from the খেজুর রস pot.

## Warnings kept
- `composition_file_too_large`, `timeline_track_too_dense`: the courtyard is one continuous
  frame on purpose (the rain lines make the file long), and captions are one track.

## Editing
Change `script.txt`, re-run `bn-voiceover script.txt -o assets/audio/voice -v female`, then
`python3 tools/build.py`. Hand edits to the generated HTML are overwritten by `build.py`.
