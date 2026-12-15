import { ActorSpec } from '../Puppet';
import { Line, clamp, lerp, easeIO } from '../lib';

export type SceneFn = (t: number, f: number, L: Line[]) => import('../Stage').Shot;

export const A = (c: string, x: number, o: Partial<ActorSpec> = {}): ActorSpec => ({ c, x, frame: 0, id: o.id ?? c.replace(/Y$|W$/, ''), ...o });

/** time at fraction of a line */
export const sub = (l: Line, fr: number) => l.s + (l.e - l.s) * fr;

/** walk helper: returns x and whether walking */
export const walk = (t: number, a: number, b: number, x0: number, x1: number) => {
  const p = clamp((t - a) / Math.max(0.001, b - a));
  return { x: lerp(x0, x1, p), walking: p > 0 && p < 1 };
};
export const mv = (t: number, a: number, b: number, v0: number, v1: number) => lerp(v0, v1, easeIO(clamp((t - a) / Math.max(0.001, b - a))));

/** returns index of last boundary <= t ; boundaries ascending */
export const seg = (t: number, bounds: number[]) => {
  let k = -1;
  for (let i = 0; i < bounds.length; i++) if (t >= bounds[i]) k = i;
  return k;
};
/** start of line minus small lead */
export const S = (L: Line[], i: number) => L[i].s - 0.25;
