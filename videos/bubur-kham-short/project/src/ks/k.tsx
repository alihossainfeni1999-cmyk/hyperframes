import React from 'react';
import { A } from '../scenes/u';
import { ActorSpec, Actor } from '../Puppet';
import { Line, clamp, popIn } from '../lib';
import { Shot } from '../Stage';
import { Say } from '../scenes/c';

type O = Partial<ActorSpec>;
export const OUT = '#2b1d14';
export const BN = 'NotoBn';

/* cast */
export const JS = (x: number, o: O = {}) => A('jsm', x, { id: 'jasim', ...o });
export const JW = (x: number, o: O = {}) => A('jsmW', x, { id: 'jasim', ...o });
export const LK = (x: number, o: O = {}) => A('lucky', x, { id: 'lucky', ...o });
export const LC = (x: number, o: O = {}) => A('luckyC', x, { id: 'lucky', ...o });
export const JM = (x: number, o: O = {}) => A('jamilaG', x, { id: 'jamila', ...o });
export const HL = (x: number, o: O = {}) => A('halim', x, { id: 'halim', ...o });
export const RH = (x: number, o: O = {}) => A('rahima', x, { id: 'rahima', ...o });
export const PL = (x: number, o: O = {}) => A('palash', x, { id: 'palash', ...o });
export const AM = (x: number, o: O = {}) => A('amma', x, { id: 'amma', ...o });
export const SUP = (x: number, o: O = {}) => A('manager', x, { id: 'sup', ...o });
export const X = (c: string, x: number, o: O = {}) => A(c, x, { id: c + x, ...o });

type LS = Line & { sents: [string, number, number][]; q?: [number, number, string, string][] };
/** sentence j of line i: start / end */
export const ss = (L: Line[], i: number, j: number) => (L[i] as LS).sents[j][1];
export const se = (L: Line[], i: number, j: number) => (L[i] as LS).sents[j][2];
/** shot boundary a little before sentence j of line i */
export const sb = (L: Line[], i: number, j: number) => ss(L, i, j) - 0.25;

/** every quote of line i as bubbles (speaker from the timeline), split into sentence-sized bubbles */
export const QQ = (L: Line[], i: number, o: Partial<Say> = {}, only?: number[]): Say[] => {
  const qs = ((L[i] as LS).q ?? []) as [number, number, string, string][];
  const out: Say[] = [];
  qs.forEach(([s, e, text, who], k) => {
    if (only && !only.includes(k)) return;
    if ([...text].length <= 34) { out.push({ who, s, e, text, ...o }); return; }
    const parts = text.split(/(?<=[।?!,])\s+/).filter(Boolean);
    const merged: string[] = [];
    for (const p of parts) {
      if (merged.length && [...merged[merged.length - 1]].length + [...p].length < 30) merged[merged.length - 1] += ' ' + p;
      else merged.push(p);
    }
    const tot = merged.reduce((a, p) => a + [...p].length, 0);
    let acc = 0;
    merged.forEach((p) => {
      const a = s + ((e - s) * acc) / tot;
      acc += [...p].length;
      const b = s + ((e - s) * acc) / tot;
      out.push({ who, s: a, e: b - 0.05, text: p, ...o });
    });
  });
  return out;
};
/** is someone speaking a quote now */
export const talkingNow = (says: Say[], who: string, t: number) => says.some((q) => q.who === who && t >= q.s && t <= q.e);

/** pick the last shot whose start <= t */
export const pick = (t: number, list: [number, () => Shot][]): Shot => {
  let fn = list[0][1];
  for (const [s, g] of list) if (t >= s) fn = g;
  return fn();
};

/** draw actors directly (for split panels) */
export const Acts: React.FC<{ a: ActorSpec[]; f: number }> = ({ a, f }) => <>{a.map((x, i) => <Actor key={i} {...x} frame={f} />)}</>;

/** split screen: two worlds side by side, each showing the 960px window centred on cx */
export const Split: React.FC<{ a: React.ReactNode; b: React.ReactNode; ax?: number; bx?: number; label?: [string, string] }> = ({ a, b, ax = 960, bx = 960, label }) => (
  <g>
    <defs>
      <clipPath id="spL"><rect x={0} y={0} width={954} height={1080} /></clipPath>
      <clipPath id="spR"><rect x={966} y={0} width={954} height={1080} /></clipPath>
    </defs>
    <g clipPath="url(#spL)"><g transform={`translate(${480 - ax} 0)`}>{a}</g></g>
    <g clipPath="url(#spR)"><g transform={`translate(${1440 - bx} 0)`}>{b}</g></g>
    <rect x={952} y={0} width={16} height={1080} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
    {label && <g fontFamily={BN} fontWeight={800} fontSize={34}>
      <rect x={30} y={1000} width={[...label[0]].length * 22 + 50} height={56} rx={28} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
      <text x={55} y={1040} fill="#1b120c">{label[0]}</text>
      <rect x={1890 - ([...label[1]].length * 22 + 50)} y={1000} width={[...label[1]].length * 22 + 50} height={56} rx={28} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
      <text x={1865} y={1040} textAnchor="end" fill="#1b120c">{label[1]}</text>
    </g>}
  </g>
);

/** dark silhouette filter (for the lantern figure in the dark) */
export const SilDefs = () => (
  <defs>
    <filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.05  0 0 0 0 0.09  0 0 0 1 0" /></filter>
  </defs>
);

/** multi-line card (html, screen space) */
export const Card: React.FC<{ t: number; at: number; until?: number; lines: string[]; top?: number; size?: number; bg?: string; color?: string; w?: number }> = ({ t, at, until = 1e9, lines, top = 380, size = 60, bg = '#fffaf0', color = '#1b120c', w = 1300 }) => {
  if (t < at || t > until) return null;
  const p = popIn(t, at, 0.4);
  const o = clamp((until - t) / 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 1920, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${p})`, maxWidth: w, background: bg, border: '5px solid #2b1d14', borderRadius: 30, padding: '24px 48px', fontFamily: BN, fontWeight: 800, fontSize: size, lineHeight: 1.45, color, textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.25)' }}>
        {lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
};

/** number row board: rows pop in at times */
export const Board: React.FC<{ t: number; rows: { at: number; l: string; v: string; c?: string; strike?: number }[]; x?: number; y?: number; w?: number }> = ({ t, rows, x = 960, y = 300, w = 1000 }) => (
  <g transform={`translate(${x - w / 2} ${y})`}>
    {rows.map((r, i) => {
      if (t < r.at) return null;
      const p = popIn(t, r.at, 0.35);
      return (
        <g key={i} transform={`translate(0 ${i * 130}) scale(${p})`}>
          <rect x={0} y={0} width={w} height={110} rx={22} fill="#fffaf0" stroke={OUT} strokeWidth={5} />
          <text x={40} y={72} fontFamily={BN} fontWeight={700} fontSize={50} fill="#3a2a1c">{r.l}</text>
          <text x={w - 40} y={74} textAnchor="end" fontFamily={BN} fontWeight={800} fontSize={58} fill={r.c ?? '#1b120c'}>{r.v}</text>
          {r.strike !== undefined && t > r.strike && <path d={`M${w - 380} 56 H${w - 380 + 350 * clamp((t - r.strike) / 0.4)}`} stroke="#c0392b" strokeWidth={10} strokeLinecap="round" />}
        </g>
      );
    })}
  </g>
);

/** scissors */
export const Scissors: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 L60 -10 M0 0 L60 10" stroke="#9aa0a8" strokeWidth={7} strokeLinecap="round" />
    <circle cx={-14} cy={-12} r={12} fill="none" stroke="#c0392b" strokeWidth={6} />
    <circle cx={-14} cy={12} r={12} fill="none" stroke="#c0392b" strokeWidth={6} />
  </g>
);

/** big open palm with fingertip marks */
export const Hand: React.FC<{ x: number; y: number; s?: number; skin?: string; marks?: number; wrap?: number; label?: string; flip?: boolean }> = ({ x, y, s = 1, skin = '#d9a77a', marks = 0, wrap = 0, label, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-90 40 Q-100 160 -40 220 H60 Q110 160 100 40 Z" fill={skin} stroke={OUT} strokeWidth={5} />
    {[-70, -25, 20, 62].map((fx, i) => <rect key={i} x={fx - 18} y={-120 + Math.abs(i - 1.5) * 18} width={38} height={180 - Math.abs(i - 1.5) * 18} rx={19} fill={skin} stroke={OUT} strokeWidth={5} />)}
    <rect x={-150} y={40} width={36} height={120} rx={18} transform="rotate(-35 -132 100)" fill={skin} stroke={OUT} strokeWidth={5} />
    {marks > 0 && [-70, -25].map((fx, i) => <g key={i}>{Array.from({ length: 7 }).map((_, k) => <circle key={k} cx={fx + 1 + ((k * 37) % 22) - 10} cy={-100 + Math.abs(i - 1.5) * 18 + ((k * 23) % 40)} r={3.6} fill="#3a1d12" opacity={marks} />)}</g>)}
    {wrap > 0 && [-70, -25].map((fx, i) => <g key={i} opacity={wrap}><rect x={fx - 22} y={-112 + Math.abs(i - 1.5) * 18} width={46} height={56} rx={14} fill="#f4efe2" stroke={OUT} strokeWidth={4} /><path d={`M${fx - 20} ${-94 + Math.abs(i - 1.5) * 18} h42 M${fx - 20} ${-76 + Math.abs(i - 1.5) * 18} h42`} stroke="#c9bfa8" strokeWidth={3} /></g>)}
    {label && <text x={0} y={290} transform={flip ? 'scale(-1 1)' : undefined} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff3c4" stroke={OUT} strokeWidth={8} paintOrder="stroke">{label}</text>}
  </g>
);

/** face close-up: a hard cut to one big face (no camera move). bg = colour of the place behind */
export const CU = (o: { c: string; f: number; t: number; expr?: any; talking?: boolean; look?: number; lookY?: number; armR?: any; x?: number; bg?: [string, string]; earring?: boolean; tears?: boolean; glow?: boolean; flip?: boolean; lamp?: boolean }): Shot => {
  const s = 3.6, x = o.x ?? 960;
  const top = headTopY(o.c, s);
  const y = 170 - top;
  return {
    set: <g>
      <defs><radialGradient id="cubg" cx="50%" cy="45%" r="70%"><stop offset="0" stopColor={(o.bg ?? ['#4a4038', '#15100c'])[0]} /><stop offset="1" stopColor={(o.bg ?? ['#4a4038', '#15100c'])[1]} /></radialGradient></defs>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#cubg)" />
      {o.glow && <g><defs><radialGradient id="cuglow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffcf6a" stopOpacity={0.45} /><stop offset="1" stopColor="#ffcf6a" stopOpacity={0} /></radialGradient></defs><rect x={0} y={0} width={1920} height={1080} fill="url(#cuglow)" transform={`translate(${o.flip ? -700 : 700} 300)`} /></g>}
    </g>,
    actors: [{ c: o.c, x, y, s, frame: o.f, flip: o.flip, expr: o.expr, talking: o.talking, look: o.look, lookY: o.lookY, armR: o.armR, earring: o.earring, id: 'cu' } as ActorSpec],
    fx: o.tears ? <g>{[0, 1].map((k) => { const ph = ((o.t * 0.6 + k * 0.5) % 1); return <path key={k} transform={`translate(${x + (k ? 80 : -80)} ${170 + 300 + ph * 160}) scale(3)`} d="M0 -10 Q7 2 0 8 Q-7 2 0 -10 Z" fill="#7fc8f8" stroke="#2b6a9a" strokeWidth={1.2} opacity={1 - ph} />; })}</g> : undefined,
    front: o.lamp ? <Hurricane x={x + 330} y={1000} s={1.8} f={o.f} /> : undefined,
    noBubble: true,
  };
};
import { headTop } from '../Puppet';
import { Hurricane } from '../Props';
const headTopY = (c: string, s: number) => headTop({ c, x: 0, y: 0, s, frame: 0 } as ActorSpec).y;
/** if t falls in a close-up window, return that shot; else the base shot */
export const withCU = (t: number, list: [number, number, () => Shot][], base: () => Shot): Shot => {
  for (const [a, b, g] of list) if (t >= a && t < b) return g();
  return base();
};
