# Factomind 3D — The Mammalian Dive Reflex (YouTube Short)

**Question:** What happens in your first 60 seconds underwater?
**Deliverable:** `output/factomind-dive-reflex-short.mp4` (1080×1920, 9:16, 30 fps, H.264 High + AAC 48 kHz, 44.0 s)
**SEO, thumbnail text, pinned comment, sources:** [`SEO_PACKAGE.md`](SEO_PACKAGE.md)

## Script (ElevenLabs "Michael – Deep Documentary Narrator", eleven_v4, take 2)

> Put your face in cold water… and your heart slows down. On purpose. Nerves in your face send an alarm straight to your brainstem. It fires back through the vagus nerve, and your heartbeat can drop by ten to twenty-five percent. Blood vessels in your arms and legs squeeze shut, rerouting oxygen-rich blood to your heart and brain. Your spleen contracts, pushing a reserve of red blood cells into your bloodstream. But that burning urge to breathe? It's not from running out of oxygen. It's carbon dioxide building up in your blood. Soon, your diaphragm starts to spasm, begging for air. This is the mammalian dive reflex. The same survival system seals and whales rely on. And it's still wired inside you.

## Storyboard (times after pause-tightening)

| Time (s) | Shot | Picture | Camera |
|---|---|---|---|
| 0.00–1.85 | A plunge | Realistic face breaks the water surface; splash, bubbles, god rays | Underwater, looking up at the face, slow dolly in |
| 1.85–4.75 | B heart | Skin dissolves to hologram; heart beats, ECG monitor 80→72 BPM; flash on "On purpose" | Dolly through the chest wall to the heart |
| 4.75–8.35 | C trigeminal | Cyan signals run from the face branches (V1/V2/V3) to the brainstem, which lights up | Macro orbit from 3/4 front to profile |
| 8.35–10.50 | D1 vagus | Yellow pulses descend both vagus nerves to the heart | Tilt down, tracking the signal |
| 10.50–14.05 | D2 heart drop | Heart macro, BPM falls to 62, "−10–25%" callout | Macro orbit |
| 14.05–17.10 | E1 limbs | Full-body hologram; limb arteries constrict and dim; flow particles slow | Wide orbit |
| 17.10–20.35 | E2 reroute | Core arteries, heart and brain brighten | Push in to chest and head |
| 20.35–22.90 | F spleen | Spleen contracts in pulses; red cells stream down the splenic vein | Orbit to the left flank |
| 22.90–24.95 | F2 cells | Micro: inside a vein, a flood of red blood cells | Forward tracking |
| 24.95–28.60 | G urge | Lungs glow "burning"; O₂ vs CO₂ gauges | Front, then low-angle tilt |
| 28.60–31.40 | H CO₂ | Micro: darker deoxygenated cells, CO₂ molecules multiplying | Forward tracking |
| 31.40–35.20 | I diaphragm | Diaphragm spasms (synced thumps and camera shake) | Low angle under the lungs |
| 35.20–37.95 | J1 title | Whole network lit; "THE MAMMALIAN DIVE REFLEX" | Low hero orbit |
| 37.95–41.10 | J2 seals | Diver hologram; seal and whale silhouettes overhead | Looking up toward the surface |
| 41.10–44.00 | K wired | Nerves pulse, push to the heart, end card | Push in |

## Pipeline (all local, CPU only)

```bash
# 1. Anatomy: BodyParts3D (DBCLS, CC BY-SA 2.1 JP) -> decimated GLB
#    download partof_/isa_BP3D_4.0_obj_99.zip + *_element_parts.txt from
#    https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ into $BP3D
python3 -I tools/build_anatomy.py $BP3D ../../remotion-3d/public/dive-reflex/anatomy.glb

# 2. Timeline shared by animation and sound (shots, heartbeats, spasms, nerve pulses)
python3 tools/gen_timeline.py ../../remotion-3d/src/dive/timeline.json

# 3. Voice: tighten pauses, then captions mapped through the cuts
python3 tools/tighten_vo.py ../../voiceovers/dive-reflex-take2.mp3 ../../remotion-3d/public/dive-reflex/vo.wav tools/vo.cuts.json
python3 tools/make_captions.py tools/vo.cuts.json tools/words_take2.txt ../../remotion-3d/public/dive-reflex/captions.json

# 4. Sound design + mix (-14 LUFS)
python3 tools/mix_audio.py ../../remotion-3d/src/dive/timeline.json ../../remotion-3d/public/dive-reflex/vo.wav ../../remotion-3d/public/dive-reflex/mix.wav

# 5. Render (from remotion-3d/). Preview in the Studio with `npm run dev`, composition "DiveReflex".
npx remotion render DiveReflex out/dive-raw.mp4 --gl=swangle --concurrency=4 --muted --crf=12 --props='{"audioFile":""}'

# 6. Finish: bloom + mux + final export
tools/finish.sh ../../remotion-3d/out/dive-raw.mp4 ../../remotion-3d/public/dive-reflex/mix.wav output/factomind-dive-reflex-short.mp4
```

Thumbnail + cover: render clean frames 300 and 1265 (`clean: true` prop hides HUD/captions), then
`python3 tools/make_thumbnail.py f0300.jpg f1265.jpg output/`.

Contact-sheet stills for QC: `node tools/stills.mjs <outDir> <frame> [frame…]`, run from `remotion-3d/`.

## QC results (final MP4)
- 1080×1920, 30 fps, 1320 frames, 44.0 s, H.264 High, AAC 48 kHz stereo, 61 MB
- No black frames (blackdetect), no frozen frames >0.5 s (freezedetect), no silences >0.4 s
- Loudness −13.9 LUFS integrated, −1.5 dBTP peak
- Captions cross-checked against Whisper word timings (±0.1 s)

## Notes
- Bloom is applied in FFmpeg (step 6). In-browser post-processing outputs black frames under software WebGL (SwiftShader).
- Code: `remotion-3d/src/dive/`. `Body.tsx` holds the anatomy, nerves and organ animation. `Worlds.tsx` holds the underwater scenes, vessel interior and marine mammals. `camera.ts` defines the camera move for every shot. `Hud.tsx` draws the ECG, labels and gauges.
