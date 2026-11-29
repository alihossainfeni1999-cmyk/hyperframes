// Timings (seconds) measured from the ElevenLabs take (voiceovers/hypnic-jerk-take1.mp3)
// with ffmpeg silencedetect. Words inside a phrase are spread by character length.

export const FPS = 30;
// Outro call-to-action voice (voiceovers/hypnic-jerk-cta.mp3) is placed at CTA_START.
export const CTA_START = 32.2;
export const DURATION_S = 42;

export const PHRASES: { start: number; end: number; text: string }[] = [
  { start: 0.08, end: 1.59, text: "Ever felt like you're falling..." },
  { start: 2.1, end: 3.47, text: "right before you fall asleep?" },
  { start: 4.18, end: 5.71, text: "One second you're drifting off," },
  { start: 6.05, end: 8.02, text: "then your leg suddenly kicks you awake." },
  { start: 8.6, end: 10.45, text: "It's called — a hypnic jerk." },
  { start: 11.0, end: 13.49, text: "And roughly seventy percent of adults experience it." },
  { start: 14.15, end: 15.93, text: "The exact cause isn't certain," },
  { start: 16.34, end: 21.27, text: "though researchers suspect a brief nerve misfire in the brainstem as muscles relax." },
  { start: 21.83, end: 25.22, text: "Your brain may misread that sudden relaxation as falling," },
  { start: 25.52, end: 27.19, text: "sparking a harmless reflex." },
  { start: 27.74, end: 31.73, text: "Late caffeine, stress, or poor sleep can trigger it more often." },
  ...[
    { start: 0.05, end: 1.41, text: "Has this ever happened to you?" },
    { start: 1.98, end: 2.98, text: "Tell me in the comments." },
    { start: 3.41, end: 4.66, text: "And if you learned something new," },
    { start: 5.0, end: 8.45, text: "like this video and subscribe to Factomind 3D for more." },
  ].map((p) => ({ ...p, start: p.start + CTA_START, end: p.end + CTA_START })),
];

export type Word = { text: string; start: number; end: number };

export const WORDS: Word[] = PHRASES.flatMap((p) => {
  const words = p.text.split(/\s+/).filter((w) => w !== "—");
  const weights = words.map((w) => w.replace(/[^a-zA-Z0-9']/g, "").length + 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = p.start;
  return words.map((w, i) => {
    const d = ((p.end - p.start) * weights[i]) / total;
    const word = { text: w, start: acc, end: acc + d };
    acc += d;
    return word;
  });
});

export const wordTime = (needle: string, after = 0) =>
  WORDS.find((w) => w.start >= after && w.text.toLowerCase().includes(needle))?.start ?? after;

// Shot boundaries (seconds)
export const SHOTS = {
  stairs: [0, 1.1],
  bedClose: [1.1, 4.0],
  bedroom: [4.0, 8.6],
  xray: [8.6, 14.15],
  nerves: [14.15, 21.83],
  muscle: [21.83, 27.74],
  table: [27.74, 32.6],
  endCard: [32.6, DURATION_S],
} as const;

export const T_KICK = wordTime("kicks", 6); // leg kick in the bedroom shot
export const T_SPARK = wordTime("sparking", 25); // reflex contraction
