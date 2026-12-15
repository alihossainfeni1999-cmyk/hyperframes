import React from 'react';
import { SceneFn, walk } from '../scenes/u';
import { Void } from '../Sets';
import { ShedOut, ShedIn, Frocks, Receipt } from '../Sets3';
import { Hurricane, SewTable, Khata } from '../Props';
import { KText, SFX } from '../Inserts';
import { clamp } from '../lib';
import { lin } from '../scenes/c';
import { JS, LK, JM, AM, RH, X, QQ, ss, se, sb, pick, Scissors, Acts, CU, withCU } from './k';

/* the five machines; run = machines running */
export const Machines: React.FC<{ f: number; run: boolean }> = ({ f, run }) => (
  <g>{[260, 620, 960, 1300, 1660].map((x, i) => <SewTable key={x} x={x} f={f + i * 3} run={run} s={0.9} cloth={['#e74c3c', '#f1c40f', '#27ae60', '#e67e22', '#5dade2'][i]} />)}</g>
);
export const SewCast = (t: number, o: { luckyExpr?: any; jamExpr?: any; jamLook?: number; jamStand?: boolean; jamX?: number; luckyLook?: number; luckyStand?: boolean } = {}) => [
  X('sharmin', 260, { pose: 'sit', s: 0.9, armR: 'hold', armL: 'hold', lookY: 0.6, expr: 'tired' }),
  X('rahela', 620, { pose: 'sit', s: 0.9, armR: 'hold', armL: 'hold', lookY: 0.6 }),
  LK(960, { pose: o.luckyStand ? 'stand' : 'sit', s: 0.9, armR: o.luckyStand ? 'down' : 'hold', armL: o.luckyStand ? 'down' : 'hold', lookY: o.luckyLook !== undefined ? 0 : 0.6, look: o.luckyLook, expr: o.luckyExpr ?? 'tired' }),
  X('apa', 1300, { pose: 'sit', s: 0.9, armR: 'hold', armL: 'hold', lookY: 0.6 }),
  JM(o.jamX ?? 1660, { pose: o.jamStand ? 'stand' : 'sit', s: 0.9, armR: o.jamStand ? 'down' : 'hold', armL: o.jamStand ? 'down' : 'hold', lookY: o.jamLook !== undefined ? 0 : 0.8, look: o.jamLook, expr: o.jamExpr ?? 'tired', flip: true }),
];

export const S7: SceneFn = (t, f, L) => {
  const q1 = QQ(L, 1);
  return withCU(t, [[ss(L, 3, 2) + 0.2, ss(L, 3, 2) + 2.2, () => CU({ c: 'lucky', f, t, expr: 'shock', look: -1, bg: ['#6a6a5a', '#1c1f24'] })]], () => pick(t, [
    // 7.0 outside Rahima khala's shed; khatkhat; eye to the crack
    [0, () => {
      const w = walk(t, ss(L, 0, 0), ss(L, 0, 3), 1700, 1000);
      const peek = t > ss(L, 0, 3);
      return {
        set: <ShedOut f={f} />,
        actors: [JS(w.x, { flip: true, walking: w.walking, expr: peek ? 'shock' : 'worry', look: -1, tilt: peek ? -8 : 0 }), AM(Math.min(1880, w.x + 380), { flip: true, walking: w.walking, armR: 'hold', expr: 'neutral' })],
        front: <Hurricane x={Math.min(1880, w.x + 380) - 58} y={790} f={f} s={0.7} />,
        fx: <g>
          <KText t={t} at={ss(L, 0, 1) + 1.8} until={se(L, 0, 1) + 0.3} text="৫টা পুরান সেলাই মেশিন" x={960} y={140} size={52} bg="#fffaf0" color="#1b120c" />
          {t > ss(L, 0, 2) && <SFX t={t} at={ss(L, 0, 2)} dur={20} text={Math.floor(t * 3) % 2 ? 'খটখট খটখট' : 'খটখট…'} x={760} y={420} size={56} rot={-6} />}
        </g>,
      };
    }],
    // 7.1 inside: five machines, five women
    [sb(L, 1, 0), () => {
      const hiL = t > ss(L, 1, 1) && t < se(L, 1, 2);
      const smile = t > ss(L, 1, 5);
      return {
        set: <ShedIn f={f} />,
        actors: [...SewCast(t, { luckyExpr: smile ? 'happy' : 'tired', luckyLook: smile ? 1 : undefined }), RH(1130, { flip: true, armR: 'hold', itemR: 'notebook', expr: 'neutral', look: -1, s: 0.95 })],
        front: <g><Machines f={f} run={t < ss(L, 1, 4)} /><Frocks x={1130} y={1050} s={1.2} /></g>,
        says: q1,
        fx: <g>
          {hiL && <circle cx={960} cy={520} r={150} fill="none" stroke="#ffe7a8" strokeWidth={8} opacity={0.6 + 0.3 * Math.sin(f / 4)} />}
          <KText t={t} at={ss(L, 1, 0) + 0.2} until={se(L, 1, 0) + 0.3} text="৫টা মেশিন · ৫জন মহিলা" x={960} y={140} size={52} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={ss(L, 1, 2) + 3} until={se(L, 1, 2)} text="আঙুলে কাপড় প্যাঁচানো" x={960} y={140} size={52} bg="#fff3c4" color="#1b120c" />
          <SFX t={t} at={ss(L, 1, 0)} dur={ss(L, 1, 4) - ss(L, 1, 0)} text="খটখট" x={420} y={560} size={44} />
        </g>,
      };
    }],
    // 7.2 the corner machine: Jamila
    [sb(L, 2, 0), () => {
      const rev = t > ss(L, 2, 1) + 2.6;
      return {
        set: <ShedIn f={f} />,
        actors: SewCast(t, { jamLook: rev ? -0.3 : undefined, jamExpr: rev ? 'neutral' : 'tired' }),
        front: <Machines f={f} run />,
        fx: <g>
          <circle cx={1660} cy={520} r={160} fill="none" stroke="#ffe7a8" strokeWidth={8} opacity={clamp((t - ss(L, 2, 0)) / 0.6)} />
          <KText t={t} at={ss(L, 2, 1) + 2.6} text="জমিলা চাচি" x={1500} y={220} size={60} bg="#fffaf0" color="#c0392b" />
        </g>,
      };
    }],
    // 7.3 door burst open; machines stop; scissors fall; lantern down; packet
    [sb(L, 3, 0), () => {
      const a = ss(L, 3, 0);
      const w = walk(t, a, a + 1.3, -150, 420);
      const aw = walk(t, a + 1.5, ss(L, 3, 3) + 0.6, -300, 160);
      const stop = t > ss(L, 3, 1);
      const give = t > ss(L, 3, 5) + 1.2;
      const fall = lin(t, ss(L, 3, 2), ss(L, 3, 2) + 0.4);
      const down = t > ss(L, 3, 3) + 0.6;
      if (t > ss(L, 3, 6) - 0.2) return {
        set: <Void />,
        vignette: 0.85,
        fx: <g>
          {Array.from({ length: 14 }).map((_, i) => t > ss(L, 3, 6) + i * 0.18 && <Receipt key={i} x={280 + (i % 5) * 340} y={340 + Math.floor(i / 5) * 225} rot={(i % 3 - 1) * 3} n={i + 1} amt={['১৪,০০০', '১৩,০০০', '১৫,০০০', '১৪,০০০', '১২,০০০', '১৬,০০০', '১৪,০০০', '১৩,০০০', '১৫,০০০', '১৪,০০০', '১৩,০০০', '১৪,০০০', '১৬,০০০', '১২,০০০'][i]} s={1.12} />)}
          <KText t={t} at={ss(L, 3, 6) + 0.2} text="১৪ মাস" x={960} y={140} size={80} bg="#fffaf0" color="#c0392b" />
        </g>,
      };
      const cast = SewCast(t, { luckyStand: give || t > ss(L, 3, 5), luckyExpr: 'shock', luckyLook: -1, jamLook: -1, jamExpr: 'shock' });
      const seated = cast.filter((a) => a.pose === 'sit'), standing = cast.filter((a) => a.pose !== 'sit');
      return {
        set: <g><ShedIn f={f} /><Acts f={f} a={seated} /><Machines f={f} run={!stop} /></g>,
        actors: [
          ...standing,
          JS(give ? 760 : w.x, { walking: w.walking, expr: 'shock', armR: t < a + 1.4 ? 'reach' : give ? 'reach' : 'down' }),
          AM(aw.x, { walking: aw.walking, armR: down ? 'down' : 'hold', expr: 'sad' }),
        ],
        front: <g>
          <Hurricane x={down ? aw.x + 90 : aw.x + 58} y={down ? 900 : 790} f={f} s={0.7} />
          {t > ss(L, 3, 2) && <Scissors x={1010} y={680 + 200 * fall} rot={fall * 200} s={1.2} />}
          {give && <g transform="translate(860 640)"><rect x={-40} y={-30} width={80} height={60} rx={8} fill="#dfe6e9" opacity={0.9} stroke="#2b1d14" strokeWidth={3} /></g>}
        </g>,
        fx: <g>
          <SFX t={t} at={a} dur={1.2} text="ধড়াম!" x={260} y={400} size={70} />
          <KText t={t} at={ss(L, 3, 1) + 0.2} until={se(L, 3, 1) + 0.6} text="খটখট থাইমা গেল" x={960} y={140} size={52} bg="#fffaf0" color="#1b120c" />
          <SFX t={t} at={ss(L, 3, 2) + 0.3} dur={1.2} text="ঝন!" x={1100} y={820} size={56} />
          <KText t={t} at={ss(L, 3, 4)} until={se(L, 3, 4) + 0.3} text="…" x={960} y={160} size={90} color="#fff3c4" />
        </g>,
      };
    }],
  ]));
};
