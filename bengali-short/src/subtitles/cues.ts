// Bengali subtitle cues. `**word**` marks an emotional word (rendered yellow).
// Times are seconds on the global 50 s timeline and follow the generated voice timings.
export interface Cue {start: number; end: number; text: string; who?: 'narrator' | 'rafiq' | 'mother' | 'title'}

export const CUES: Cue[] = [
  {start: 0.15, end: 3.6, text: 'সেদিন মা আর ছেলে দুজনেই\n**মিথ্যা** বলেছিল।', who: 'narrator'},
  {start: 3.65, end: 6.15, text: 'অথচ কেউ কাউকে\n**ঠকাতে** চায়নি।', who: 'narrator'},
  {start: 7.81, end: 9.8, text: 'আম্মা, চিন্তা কইরো না।', who: 'rafiq'},
  {start: 9.8, end: 11.78, text: 'তোমার পোলা **রাজার হালে** আছে!', who: 'rafiq'},
  {start: 11.8, end: 15.1, text: 'আজকে **বিরিয়ানি** খাইলাম,\nএখন এসির নিচে শুইয়া আছি।', who: 'rafiq'},
  {start: 26.0, end: 28.55, text: 'শুইনা খুব **শান্তি** লাগলো বাবা।', who: 'mother'},
  {start: 28.7, end: 30.6, text: 'আমিও অনেক **ভালো** আছি।', who: 'mother'},
  {start: 30.62, end: 32.7, text: 'এইমাত্র **মাছ** দিয়া\nভাত খাইলাম।', who: 'mother'},
  {start: 32.78, end: 34.5, text: 'তুই নিজের **খেয়াল** রাখিস।', who: 'mother'},
  {start: 43.28, end: 46.95, text: 'তুমিও **মিথ্যা** বললা, আম্মা…\nআমিও।', who: 'rafiq'},
  {start: 47.3, end: 50.0, text: 'দুজনেই **মিথ্যা** বলেছিল,\nশুধু দুজনকে **ভালো রাখার** জন্য।', who: 'title'},
];
