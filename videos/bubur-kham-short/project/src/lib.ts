import TL from './timeline.json';
export type Line = { scene: number; i: number; k: 'n' | 'd'; who: string | null; t: string; s: number; e: number; q?: [number, number, string][] };
export const LINES = TL.lines as unknown as Line[];
export const SCENES = TL.scenes as { id: number; label: string; start: number; end: number }[];
export const linesOf = (id: number) => LINES.filter((l) => l.scene === id);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeIO = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const backOut = (p: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
/** eased progress of t between a and b */
export const prog = (t: number, a: number, b: number, fn = easeIO) => fn(clamp((t - a) / Math.max(0.0001, b - a)));
/** pop-in 0..1 over dur after at, (and optional fade out) */
export const popIn = (t: number, at: number, dur = 0.35) => backOut(clamp((t - at) / dur));
export const fadeWin = (t: number, a: number, b: number, f = 0.25) => clamp(Math.min((t - a) / f, (b - t) / f));
/** pseudo-random deterministic */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const W = 1920, H = 1080;
