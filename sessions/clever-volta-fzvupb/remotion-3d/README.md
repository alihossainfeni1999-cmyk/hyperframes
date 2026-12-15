# remotion-3d

3D animated videos with **Three.js** (via `@remotion/three` + React Three Fiber) and
**Remotion** for captions, audio and MP4 rendering.

## Commands

```bash
npm install
npm run dev            # Remotion Studio: live preview + scrubbing in the browser
npm run render         # 16:9  -> out/video.mp4  (composition "Main3D")
npm run render:short   # 9:16  -> out/short.mp4  (composition "Short3D")
npm run still          # single PNG frame, quick check
npm run typecheck
```

## Layout

| File | What it does |
| --- | --- |
| `src/Root.tsx` | Compositions: size, fps, duration |
| `src/Video.tsx` | Stacks the 3D scene, captions and audio |
| `src/scene/Scene.tsx` | Three.js scene (`<ThreeCanvas>`): meshes, lights, camera |
| `src/captions/Captions.tsx` | Word-by-word highlighted captions (`@remotion/captions`) |
| `public/captions.json` | Caption timings (Remotion `Caption[]` format) |
| `public/audio.mp3` | Soundtrack / voiceover (placeholder tone, replace it) |
| `remotion.config.ts` | Render settings incl. the WebGL (OpenGL) renderer |

## Rules for 3D in Remotion

- Animate from `useCurrentFrame()` only. Do **not** use r3f's `useFrame` or `THREE.Clock`:
  Remotion renders frames in parallel and out of order, so every frame must be computed
  from its frame number.
- Use `spring()` / `interpolate()` from `remotion` for easing.
- Load models/textures from `public/` with `staticFile()`; wrap async loads in
  `delayRender()` / `continueRender()` so the renderer waits for them.
- Black frames on a server without a GPU? Set `Config.setChromiumOpenGlRenderer("swangle")`
  in `remotion.config.ts`.

## Your own voiceover + captions

1. Drop your voiceover in `public/` (e.g. `voice.mp3`) and set `audioFile` in
   `src/Video.tsx` (or in the Studio props panel).
2. Generate word timings, e.g. with `@remotion/install-whisper-cpp`
   (`transcribe()` + `toCaptions()`), or convert an `.srt` with `parseSrt()` from
   `@remotion/captions`. Save as `public/captions.json`.
3. Set `durationInFrames` in `src/Root.tsx` to match the audio length.
