import React from 'react';
import { A } from './u';
import { ActorSpec } from '../Puppet';
import { Line, clamp } from '../lib';

type O = Partial<ActorSpec>;
export const OUT = '#2b1d14';
export const BN = 'NotoBn';

/* cast (id = speaker id for bubbles) */
export const BG = (x: number, o: O = {}) => A('bubuG', x, { id: 'bubu', ...o });
export const BU = (x: number, o: O = {}) => A('bubu', x, { id: 'bubu', ...o });
export const BT = (x: number, o: O = {}) => A('bubuT', x, { id: 'bubu', ...o });
export const BK = (x: number, o: O = {}) => A('bhaiK', x, { id: 'bhai', ...o });
export const BH = (x: number, o: O = {}) => A('bhaiT', x, { id: 'bhai', ...o });
export const BJ = (x: number, o: O = {}) => A('bhai', x, { id: 'bhai', ...o });
export const BB = (x: number, o: O = {}) => A('bhaiB', x, { id: 'bhai', ...o });
export const AB = (x: number, o: O = {}) => A('abbaR', x, { id: 'abba', ...o });
export const AM = (x: number, o: O = {}) => A('ammaY', x, { id: 'amma', ...o });
export const AO = (x: number, o: O = {}) => A('amma', x, { id: 'amma', ...o });
export const MG = (x: number, o: O = {}) => A('manager', x, { id: 'manager', ...o });
export const SS = (x: number, o: O = {}) => A('shoshurG', x, { id: 'shoshur', ...o });
export const KH = (x: number, o: O = {}) => A('khalu', x, { id: 'khalu', ...o });
export const X = (c: string, x: number, o: O = {}) => A(c, x, { id: c + x, ...o });

/** shot boundary: a little before line i */
export const B = (L: Line[], i: number) => L[i].s - 0.3;

export type Say = { who: string; s: number; e: number; text: string; thought?: boolean; side?: 'up' | 'left' | 'right' };
/** quote k of line i, said by who; long quotes are split into sentence-sized bubbles timed by length */
export const Q = (L: Line[], i: number, k: number, who: string, o: Partial<Say> = {}): Say[] => {
  const q = L[i].q![k];
  const [s, e, text] = q;
  if ([...text].length <= 34) return [{ who, s, e, text, ...o }];
  const parts = text.split(/(?<=[।?!])\s+/).filter(Boolean);
  const merged: string[] = [];
  for (const p of parts) {
    if (merged.length && [...merged[merged.length - 1]].length + [...p].length < 30) merged[merged.length - 1] += ' ' + p;
    else merged.push(p);
  }
  const tot = merged.reduce((a, p) => a + [...p].length, 0);
  let acc = 0;
  return merged.map((p) => {
    const a = s + ((e - s) * acc) / tot;
    acc += [...p].length;
    const b = s + ((e - s) * acc) / tot;
    return { who, s: a, e: b - 0.05, text: p, ...o };
  });
};
/** time of quote k start / end */
export const qs = (L: Line[], i: number, k = 0) => L[i].q![k][0];
export const qe = (L: Line[], i: number, k = 0) => L[i].q![k][1];

export const warm = (op = 0.14) => <div style={{ position: 'absolute', inset: 0, background: `rgba(255,170,70,${op})`, pointerEvents: 'none' }} />;
export const cold = (op = 0.18) => <div style={{ position: 'absolute', inset: 0, background: `rgba(40,60,120,${op})`, pointerEvents: 'none' }} />;
export const memory = (op = 1) => <div style={{ position: 'absolute', inset: 0, background: 'rgba(150,100,40,0.22)', mixBlendMode: 'multiply', opacity: op, pointerEvents: 'none' }} />;

/** mud stove */
export const Chula: React.FC<{ x: number; y?: number; fire?: number; f?: number }> = ({ x, y = 900, fire = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-110 0 Q-120 -90 -60 -100 H60 Q120 -90 110 0 Z" fill="#a0613a" stroke={OUT} strokeWidth={4} />
    <ellipse cx={0} cy={-100} rx={70} ry={16} fill="#5a3520" stroke={OUT} strokeWidth={3} />
    <path d="M-40 0 Q-40 -50 0 -50 Q40 -50 40 0 Z" fill="#2b1a10" />
    {fire > 0 && <path d={`M-20 -4 Q-24 ${-30 - Math.sin(f) * 6} 0 -46 Q24 ${-30 + Math.sin(f * 1.3) * 6} 20 -4 Z`} fill="#f39c12" opacity={fire} />}
    {fire === 0 && <g fill="#888" opacity={0.6}><circle cx={-10} cy={-8} r={6} /><circle cx={10} cy={-6} r={5} /></g>}
    <path d="M70 -110 q20 -6 30 -20" stroke={OUT} strokeWidth={0} />
  </g>
);

/** tear drops on a screen-space face point */
export const Tears: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g>{[0, 1].map((k) => {
    const ph = ((t * 0.7 + k * 0.5) % 1);
    return <path key={k} transform={`translate(${x + (k ? 26 * s : -26 * s)} ${y + ph * 60 * s}) scale(${s})`} d="M0 -10 Q7 2 0 8 Q-7 2 0 -10 Z" fill="#7fc8f8" stroke="#2b6a9a" strokeWidth={1.5} opacity={1 - ph} />;
  })}</g>
);

export const lin = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.001, b - a));
