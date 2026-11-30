// Timings (seconds) measured from the ElevenLabs takes with ffmpeg silencedetect.
// Words inside a phrase are spread by character length.
//
// Language is chosen at render time with the env var REMOTION_LANG=bn (default: en).
//   en: voiceovers/hypnic-jerk-take1.mp3 + hypnic-jerk-cta.mp3 (CTA at CTA_START)
//   bn: voiceovers/hypnic-jerk-bn.mp3    + hypnic-jerk-bn-cta.mp3

export const LANG: "en" | "bn" = process.env.REMOTION_LANG === "bn" ? "bn" : "en";
export const FPS = 30;

type Phrase = { start: number; end: number; text: string };
const offset = (list: Phrase[], by: number) => list.map((p) => ({ ...p, start: p.start + by, end: p.end + by }));

const EN = {
  ctaStart: 32.2,
  duration: 42,
  phrases: [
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
  ],
  cta: [
    { start: 0.05, end: 1.41, text: "Has this ever happened to you?" },
    { start: 1.98, end: 2.98, text: "Tell me in the comments." },
    { start: 3.41, end: 4.66, text: "And if you learned something new," },
    { start: 5.0, end: 8.45, text: "like this video and subscribe to Factomind 3D for more." },
  ],
  shots: {
    stairs: [0, 1.1],
    bedClose: [1.1, 4.0],
    bedroom: [4.0, 8.6],
    xray: [8.6, 14.15],
    nerves: [14.15, 21.83],
    muscle: [21.83, 27.74],
    table: [27.74, 32.6],
    endCard: [32.6, 42],
  },
  // [needle, search-from seconds] for each visual cue
  cues: {
    kick: ["kicks", 6],
    hypnic: ["hypnic", 8],
    seventy: ["seventy", 10],
    misfire: ["misfire", 16],
    muscles: ["muscles", 18],
    relax: ["relax", 19],
    spark: ["sparking", 25],
    caffeine: ["caffeine", 27],
    stress: ["stress", 27],
    poor: ["poor", 27],
    sleep: ["sleep", 29],
    comment: ["comments", 32],
    like: ["like", 36],
    sub: ["subscribe", 32],
  },
};

const BN: typeof EN = {
  ctaStart: 38.6,
  duration: 50,
  phrases: [
    { start: 0.1, end: 2.79, text: "ঘুমিয়ে পড়ার ঠিক আগে কখনো মনে হয়েছে," },
    { start: 3.05, end: 4.33, text: "আপনি নিচে পড়ে যাচ্ছেন?" },
    { start: 5.05, end: 9.35, text: "ঘুম প্রায় এসে গেছে, আর হঠাৎ পা ঝাঁকি দিয়ে আপনাকে জাগিয়ে দিল।" },
    { start: 9.82, end: 11.43, text: "এর নাম — হিপনিক জার্ক।" },
    { start: 11.88, end: 14.79, text: "প্রায় সত্তর শতাংশ প্রাপ্তবয়স্ক মানুষের এটা হয়।" },
    { start: 15.24, end: 17.54, text: "এর সঠিক কারণ এখনো নিশ্চিত নয়।" },
    { start: 17.94, end: 19.36, text: "তবে গবেষকদের ধারণা," },
    { start: 19.7, end: 24.88, text: "পেশি শিথিল হওয়ার সময় ব্রেনস্টেমে স্নায়ুর একটা ক্ষণিক ভুল সংকেত তৈরি হয়।" },
    { start: 25.31, end: 29.27, text: "মস্তিষ্ক হয়তো এই হঠাৎ শিথিলতাকে পড়ে যাওয়া ভেবে ভুল করে," },
    { start: 29.63, end: 32.18, text: "আর তাতেই হয় একটা নিরীহ রিফ্লেক্স।" },
    { start: 32.56, end: 38.04, text: "রাতে দেরিতে ক্যাফেইন, মানসিক চাপ, বা কম ঘুম হলে এটা আরও বেশি হতে পারে।" },
  ],
  cta: [
    { start: 0.05, end: 1.66, text: "আপনার কি কখনো এমন হয়েছে?" },
    { start: 2.01, end: 2.75, text: "কমেন্টে জানান।" },
    { start: 3.1, end: 6.0, text: "আর নতুন কিছু শিখে থাকলে, ভিডিওটি লাইক করুন," },
    { start: 6.3, end: 8.07, text: "আর এমন আরও ভিডিওর জন্য" },
    { start: 8.27, end: 10.3, text: "Factomind 3D ফলো করুন।" },
  ],
  shots: {
    stairs: [0, 1.1],
    bedClose: [1.1, 4.0],
    bedroom: [4.0, 9.8],
    xray: [9.8, 15.24],
    nerves: [15.24, 25.31],
    muscle: [25.31, 32.56],
    table: [32.56, 38.4],
    endCard: [38.4, 50],
  },
  cues: {
    kick: ["ঝাঁকি", 5],
    hypnic: ["হিপনিক", 9],
    seventy: ["সত্তর", 11],
    misfire: ["ভুল", 19],
    muscles: ["পেশি", 19],
    relax: ["শিথিল", 19],
    spark: ["তাতেই", 29],
    caffeine: ["ক্যাফেইন", 32],
    stress: ["চাপ", 32],
    poor: ["কম", 32],
    sleep: ["ঘুম", 36],
    comment: ["কমেন্টে", 38],
    like: ["লাইক", 41],
    sub: ["ফলো", 38],
  },
};

const D = LANG === "bn" ? BN : EN;

export const CTA_START = D.ctaStart;
export const DURATION_S = D.duration;
export const PHRASES: Phrase[] = [...D.phrases, ...offset(D.cta, D.ctaStart)];

export type Word = { text: string; start: number; end: number };

export const WORDS: Word[] = PHRASES.flatMap((p) => {
  const words = p.text.split(/\s+/).filter((w) => w !== "—");
  const weights = words.map((w) => w.replace(/[^\p{L}\p{M}\p{N}']/gu, "").length + 1.5);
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

export const SHOTS = D.shots as unknown as {
  [K in keyof typeof EN.shots]: readonly [number, number];
};

export const CUES = Object.fromEntries(
  Object.entries(D.cues).map(([k, [needle, after]]) => [k, wordTime(needle as string, after as number)]),
) as Record<keyof typeof EN.cues, number>;

export const T_KICK = CUES.kick; // leg kick in the bedroom shot
export const T_SPARK = CUES.spark; // reflex contraction
