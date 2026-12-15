# Quality-control report — মায়ের কাছে প্রবাসীর মিথ্যা

## Automated checks (`python scripts/qc.py` → `output/qc_report.json`)
| check | result |
|---|---|
| Final video | 1080×1920, H.264, 30 fps, **1500 frames = 50.0 s**, AAC audio |
| Preview video | 540×960, same frame count / audio |
| Black / empty frames | none (blackdetect, both files) |
| Audio clipping | 0 clipped samples; peak −1.1 dB |
| Bengali text vs. the brief | all 5 text blocks match the brief letter-for-letter (cue list ≙ dialogue) |
| Subtitle layout | max 2 lines/cue, ≤ 28 chars/line |
| Subtitle ↔ voice timing | worst offset 0.10 s (cue boundaries follow the TTS word timestamps) |

## Manual inspection (stills from every scene + a contact sheet of the finished MP4, every 2 s)
Checked and corrected during production: extreme-close-up framing and bread visibility (scene 1), phone/hand alignment
(scenes 2–5: phone rotates with the forearm), sitting pose and leg crossing, arms crossing in an X when holding the phone
(now a V), hands hanging over the table edge (now resting on the table), anchol not visible while wiping (cloth now follows
the hand), tear drop falling from chin to plate (now clearly visible), faces cut off in the split screen (re-centred),
black first frame (removed — frame 0 is the hook), subtitle covering the plate (mother lines moved up), late subtitle
cue in scene 2 (re-timed).

## Deviations from the brief
* **Scene 1 is 0.3 s longer** (0:00–0:06.2) because the generated narration is 5.96 s; scene 2 therefore starts at
  0:06.2. Total length is exactly 50.0 s.
* Scene 5 plays only the last ≈ 3.8 s of the mother's message on Rafiq's phone so his whispered line fits before 0:47.
* Scene 3 has no dialogue: Rafiq's message is heard only as a very quiet, muffled phone playback with fan and traffic.

## Known limitations — please read
* **I could not listen to the audio.** Levels, clipping and timing are verified programmatically; the *quality* of the
  voices (pronunciation, emotion, whether the mother's voice sounds "soft and affectionate") is unverified. The mother's
  voice ("Jahanara") is the only old-female Bengali voice in the library and is described as raspy/wry — audition it and
  swap it if it does not fit. Voices are TTS, not human recordings.
* **Lip-sync is word-timing + letter-derived visemes**, scaled by the audio envelope — not true forced phoneme alignment.
  It reads correctly (mouth only moves while its character speaks) but individual syllables may be off by a few frames.
* **Character views:** only the *front seated* view and a fake three-quarter turn (features shifted by `yaw`) exist.
  **Side profile, back view and standing poses were not built**, and the 3/4 view is not a true re-draw of the head.
  Hands are simple (palm + capsule fingers), not individually articulated.
* The characters are flat-shaded vector illustrations; they are consistent, but they are not hand-drawn quality.
* Music is procedurally synthesised piano/strings (original, no licence issues) — it is simpler than a recorded score.
  SFX (fan, traffic, birds) are synthetic noise-based approximations.
* Not tested on Windows 11 / RTX 3050 here (rendered in a Linux container, ≈ 2 min for the full render on 4 cores);
  `render.bat` is untested on Windows.
* Platform-safe-zone placement of subtitles is a judgement call (bottom ≈ 370 px kept clear except the closing text).
