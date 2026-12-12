// Master timeline (seconds). 50 s total, 30 fps, 1500 frames.
// Scene 1 runs 0.3 s longer than the brief so the narrator finishes naturally
// (the TTS narration is 5.96 s); every other boundary follows the brief.
export const FPS = 30;
export const TOTAL = 50;
export const S = {
  s1a: [0, 3.3],        // hook: Rafiq's tired eyes + dry bread -> room
  s1b: [3.3, 6.2],      // hard cut: mother + plate of plain rice
  s2: [6.2, 16.5],      // Rafiq's lie
  s3: [16.5, 24.5],     // mother's silent pain
  s4: [24.5, 37.5],     // mother's lie
  s5: [37.5, 47.0],     // climax
  s6: [47.0, 50.0],     // split screen + closing text
} as const;

export const A = {      // audio cue times (match audio/process.py)
  narrator: 0.15,
  rafiqLie: 7.65,
  msgPlay: 17.35,
  motherLie: 26.0,
  motherPlay: 38.0,
  rafiqWhisper: 43.2,
};
