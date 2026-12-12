// Small animation toolkit: easing, keyframe interpolation, noise-like natural motion.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
// overshoot used for anticipation / settle
export const backOut = (t: number) => {
  const c1 = 1.2, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export type Key<T = number> = [number, T]; // [seconds, value]

/** Eased keyframe interpolation (seconds). Holds first/last value outside range. */
export function keys(k: Key[], t: number, ease: (x: number) => number = easeInOut): number {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return lerp(v0, v1, ease((t - t0) / (t1 - t0 || 1)));
    }
  }
  return k[k.length - 1][1];
}

/** Smooth pseudo-random wobble in [-1,1], deterministic. */
export const wobble = (t: number, seed = 0) =>
  (Math.sin(t * 1.7 + seed * 12.9898) * 0.5 + Math.sin(t * 2.9 + seed * 78.233) * 0.3 + Math.sin(t * 5.3 + seed * 3.1) * 0.2);

/** Irregular natural blinking: returns eyelid closure 0 (open) .. 1 (closed). */
export function blink(t: number, seed = 0, closedRange?: [number, number][]): number {
  // blink events at irregular intervals
  const period = 3.1 + (seed % 3) * 0.37;
  const idx = Math.floor((t + seed) / period);
  const jitter = ((Math.sin(idx * 91.7 + seed) + 1) / 2) * 1.2; // 0..1.2s
  const start = idx * period - seed + jitter;
  const d = t - start;
  let b = 0;
  if (d >= 0 && d < 0.16) b = d < 0.07 ? d / 0.07 : 1 - (d - 0.07) / 0.09;
  return clamp(b);
}
