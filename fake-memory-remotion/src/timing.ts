import { interpolate } from "remotion";

export const FPS = 30;
export const SCENE_FRAMES = 5 * FPS; // every scene is 5 s
export const SCENE_COUNT = 6;
export const TOTAL_FRAMES = SCENE_FRAMES * SCENE_COUNT; // 30 s

/**
 * Where each narration sentence sits in public/audio/voiceover.mp3 (seconds),
 * measured with ffmpeg silencedetect. Sentence i plays at the start of scene i.
 */
export const VOICE_LINES: { start: number; end: number }[] = [
  { start: 0, end: 3.45 }, // Your favorite memory? It might be partly fake.
  { start: 3.45, end: 7.37 }, // Your brain doesn't replay memories like a video...
  { start: 7.37, end: 11.27 }, // Every time you remember, it stitches...
  { start: 11.27, end: 16.26 }, // And details can quietly shift. Blue... or red?
  { start: 16.26, end: 20.69 }, // In experiments, some people even "remembered"...
  { start: 20.69, end: 25.24 }, // So which memory are you totally sure about?...
];

const MUSIC_GAP = 0.3; // music level between sentences
const MUSIC_UNDER_VOICE = 0.11; // ducked level while the narrator speaks
const DUCK_RAMP = 6; // frames

/** Music volume at a composition frame: ducks under each voice line, fades out at the end. */
export const musicVolume = (frame: number) => {
  let level = MUSIC_GAP;
  VOICE_LINES.forEach((line, i) => {
    const start = i * SCENE_FRAMES;
    const end = start + Math.round((line.end - line.start) * FPS);
    const duck = interpolate(
      frame,
      [start - DUCK_RAMP, start, end, end + DUCK_RAMP],
      [MUSIC_GAP, MUSIC_UNDER_VOICE, MUSIC_UNDER_VOICE, MUSIC_GAP],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    level = Math.min(level, duck);
  });
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - 45, TOTAL_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return level * fadeOut;
};
