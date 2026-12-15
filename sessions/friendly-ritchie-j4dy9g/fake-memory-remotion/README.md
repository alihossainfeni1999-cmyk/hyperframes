# Fake Memory Short (Remotion)

30-second 9:16 Short for Factomind 3D: "Your favorite memory? It might be partly fake."

## Structure

- `src/FakeMemoryShort.tsx`: the full video, six 5-second scenes in a `<Series>` plus the music bed
- `src/scenes/Scene1Hook.tsx` … `Scene6WhichOne.tsx`: one file per scene (Flow clip, narration line, animated caption). Each is also registered on its own in the **FakeMemory-Scenes** folder, so it can be previewed and edited separately in Studio.
- `src/Caption.tsx`: caption font, colors, and the word pop-in animation
- `src/SceneMedia.tsx`: plays a scene's clip and cuts its sentence out of the voiceover
- `src/timing.ts`: scene length, narration timings, and the music ducking curve

Assets live in `public/`: `clips/clip1-6.mp4` (Google Flow), `audio/voiceover.mp3`, `audio/music.mp3`, `fonts/`.

## Commands

```bash
npm i
npm run dev            # Remotion Studio
npm run render:short   # render, then normalize loudness to -14 LUFS -> ../final/fake_memory_short_remotion.mp4
```

To swap a clip, replace `public/clips/clipN.mp4`. To change a caption, edit the words in that scene's file.
