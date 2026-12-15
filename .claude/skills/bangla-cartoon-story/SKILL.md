---
name: bangla-cartoon-story
description: Make an original Bangla 2D cartoon village-drama video (flat cartoon people with big heads and thin legs, village courtyard with red tin roof, first-person narrator in Bangla dialect, Bangla speech bubbles, emotional family story with a moral), 16:9 ~2 min. Use when the user asks for a Bangla cartoon story video, "এরকম ভিডিও বানাও", a new গল্প / নাটক in this style, or another episode like "মায়ের মাটির ব্যাংক".
---

# Bangla Cartoon Story

Template project: `remotion-3d/src/mayer-bank/` (composition `MayerBank`), assets in `remotion-3d/public/mayer-bank/`.
Talk to the user in **Bangla**. Always write a **new, original** story — never copy another channel's story, characters, watermark or exact scenes.

## Character rig v2 (default for new videos)

Use `remotion-3d/src/story2d/CharacterV2.tsx` + `SetsV2.tsx` (demo: composition `Story2DDemo`). More realistic proportions, cel shading, detailed eyes, patterned clothes:
`<Person2 kind="mother|bhabi|rafiq|brother|father|girl|boy" expr="neutral|smile|laugh|sad|cry|angry|shock|worried" arm="down|wave|point|phone|hold|reach|hips|feed|bag|pray|chin" talking walk tears headTilt facing size/>`.
Motion: `arm`/`armL` accept keyframes `[{t, pose}]` that blend over 0.4 s; `moveAlong(t, t0, t1, x0, x1)` gives an eased walk (x, walk phase, facing) with no foot sliding; `talking` adds head nods, brow lifts and an `explain` hand gesture; `hop` for jumping kids; breathing, weight shift, eye saccades, irregular blinks, gamcha/braid swing are automatic (demo: `MotionDemo`).
Render `<PatternDefs/>` once inside each `<svg>` (sari, lungi, gamcha, frock patterns). Background: `Courtyard2` (+ `Vignette2`). Add new looks to `LOOKS2`; port other sets from `mayer-bank/Sets.tsx` in the same detailed style when a story needs them.

## Pipeline

1. **Story** — If no idea is given, offer 3 one-line ideas (family, probashi, dowry, old parents, siblings, village honesty…). Write 12–16 scenes, one narration line each (1–2 sentences, ~6–10 s spoken), first-person narrator, light regional dialect (আমাগো, কইল, যামু) that TTS can still read. Some scenes have a quoted line → also shown as a speech bubble; the narrator speaks it too. End with a moral title card. Save to `bangla-stories/<slug>/script.md` (table: scene, visual, narration, bubble). Show the user the script before spending credits if they have not already approved a story.
2. **Voice (ElevenLabs)** — One flow per video (`creative_create_flow`). Generate each scene line separately with `creative_generate_speech`, `model_id: eleven_v3`, `generations_count: 1`, a Bangla voice from `creative_list_voices` with `languages: ["bn"]` (used so far: "Maksud Bangla - Informative" `6551pRDYAi5ZzvTYlIp6`). Audio tags like `[softly]`, `[sad]`, `[angry]`, `[crying]` before quotes. ~55–120 credits per line.
3. **Music + SFX** — `creative_generate_in_flow` node_type `music`, `eleven_music_v2_5`, 60 s instrumental (bansuri/dotara/strings, melancholic, loopable) ≈ 945 credits; looped with a 4 s crossfade. SFX (`eleven_text_to_sound_v2`, ~18 credits) come out 1–3 s long, so use them as accents (hen cluck, bus, coins, crickets), not long ambience. Check the music has no vocals with faster-whisper before using it.
4. **Download + trim** — `curl` the `content_url`s into `public/<slug>/`, trim silence with ffmpeg `silenceremove` (both ends), measure each duration.
5. **Scenes** — Copy `src/mayer-bank/` to `src/<slug>/`. Reuse:
   - `Character.tsx`: `<Person kind expr talking arm walk tears jewelry helmet hideLegs headTilt …/>` (kinds: mother, rafiq, brother, bhabi, boyRafiq, boyBrother — add new looks to `LOOKS`), `<Bubble …/>` for Bangla speech bubbles.
   - `Sets.tsx`: `Courtyard` (day / `night`), `NightRoom` (lantern + table), `Road` + `Bus`, `Dubai`, `Bedroom` (+ `bedContent`), `ShopFront`, `ClayBank`, `Lantern`, chickens, cow, palms.
   - In `Story.tsx` put the measured durations + text + quote into `LINES`; write one small scene component per line; set `FOCUS` points for the slow push-in. Scene length = narration + 0.4 s lead + 0.9 s tail; bubble pops when the quote starts (estimated from its character position).
   - Register the composition in `src/Root.tsx`. Bangla font: Hind Siliguri woff2 in `public/<slug>/fonts/`, loaded with `FontFace` + `delayRender`.
6. **QC** — `npx tsc --noEmit`, then stills at 75 % of each scene (`npx remotion still <Comp> out/x.png --frame=N --scale=0.25 --browser-executable=/opt/pw-browsers/chromium`), tile them into a contact sheet and look: characters not hidden by props, bubbles not covering faces, tails pointing at the speaker, Bangla text shaped correctly.
7. **Mix** — Python + ffmpeg: each voice line `adelay` to scene start + 0.4 s; music `loudnorm I=-31` and sidechain-ducked under the voice; SFX at their cue times; final `loudnorm I=-14 TP=-1.5` → `public/<slug>/mix.wav` (one `<Audio>` in the composition).
8. **Render** — `npx remotion render <Comp> out/<slug>.mp4 --browser-executable=/opt/pw-browsers/chromium --codec=h264 --crf=20 --concurrency=4` (~2 min video renders in a few minutes). Copy the MP4 to `bangla-stories/<slug>/`, commit, push, send it to the user.

## Style rules

- Warm muted palette, dark brown outlines (`INK`), soft vignette, slow push-in on every shot, 8-frame fades between scenes.
- Faces carry the emotion: smile / sad / angry / cry (animated tears) / shock; mouths animate only while that character's quote is spoken; everyone blinks.
- Keep one look per character for the whole video (same sari/shirt colours).
- No third-party watermark or channel name unless the user gives their own.
