import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX, IconCard, Icons } from '../Inserts';
import { camLerp } from '../Stage';
import { FactorySet, SewTable, WEnv, Notes, Hurricane, Spot, SchoolBag } from '../Props';
import { clamp, prog, lerp, popIn, rnd } from '../lib';
import { B, Q, BU, BK, AM, X, OUT, BN, lin, qs, qe, warm } from './c';

const NightRoom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <RoomSet f={f} tin window door night />
    <Chouki x={880} w={520} />
    <SchoolBag x={760} y={898} s={0.5} dust={1} />
    <Hurricane x={700} y={732} f={f} s={0.8} />
  </g>
);

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

export const S3: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4), B(L, 5)];
  const k = seg(t, b);
  // 3.1 factory, 7am -> 10pm
  if (k <= 0) {
    const sp = lin(t, sub(L[0], 0.3), L[0].e);
    return {
      set: <FactorySet f={f} clockH={7} spin={sp * 15} night={sp > 0.6} />,
      actors: [X('w1', 380, { pose: 'sit', s: 0.95 }), BU(960, { pose: 'sit', armR: 'hold', armL: 'hold', expr: sp > 0.7 ? 'tired' : 'neutral', lookY: 0.6 }), X('rinaW', 1520, { pose: 'sit', s: 0.95, armR: 'hold', armL: 'hold', lookY: 0.6 })],
      front: <g><SewTable x={420} f={f} s={0.95} cloth="#f1948a" /><SewTable x={1000} f={f} /><SewTable x={1560} f={f} s={0.95} cloth="#f7dc6f" /></g>,
      fx: <g>
        <SFX t={t} at={b[0] + 0.6} dur={3} text="খটখট খটখট" x={700} y={470} size={48} rot={-6} />
        <KText t={t} at={L[0].s + 0.3} until={sub(L[0], 0.55)} text="সকাল ৭টা" x={1700} y={560} size={46} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={sub(L[0], 0.6)} text="রাত ১০টা" x={1700} y={560} size={46} bg="#1d2a6b" color="#fff" />
      </g>,
      cam: camLerp(t, 0, L[0].e, { z: 1 }, { z: 1.1, x: 1100, y: 560 }),
    };
  }
  // 3.2 needle marks, tired eyes; first salary
  if (k === 1) {
    const mid = sub(L[1], 0.45);
    if (t < mid) return {
      set: <FactorySet f={f} clockH={22} night />,
      actors: [BU(960, { pose: 'sit', armR: 'hold', armL: 'hold', expr: 'tired', lookY: 0.6 })],
      front: <SewTable x={1000} f={f} />,
      fx: <g>{[0, 1, 2].map((i) => <circle key={i} cx={1010 + i * 14} cy={662 + (i % 2) * 8} r={3} fill="#c0392b" opacity={lin(t, b[1] + 0.6 + i * 0.3, b[1] + 0.9 + i * 0.3)} />)}</g>,
      cam: camLerp(t, b[1], mid, { z: 1.6, x: 980, y: 560 }, { z: 2.1, x: 975, y: 590 }),
    };
    const op = lin(t, mid + 0.6, mid + 1.6);
    return {
      set: <Spot glow="#6b5236" />,
      fx: <g>
        <WEnv x={960} y={480} s={1.6} open={op} fat={1} rot={-3} />
        <KText t={t} at={sub(L[1], 0.7)} text="প্রথম মাসের বেতন: ৪,২০০ টাকা" x={960} y={860} size={60} bg="#fffaf0" color="#1b120c" />
      </g>,
      cam: camLerp(t, mid, L[1].e + 0.4, { z: 1.05 }, { z: 1.12 }),
      vignette: 0.6,
    };
  }
  // 3.3 month-end; envelope to me, not to amma
  if (k === 2) {
    const w = walk(t, b[2] + 0.2, sub(L[2], 0.35), 1700, 860);
    const giveT = sub(L[2], 0.55);
    const has = t < giveT + 0.6;
    return {
      set: <NightRoom f={f} />,
      actors: [
        AM(420, { expr: 'smile', look: 1, armR: t > giveT - 1.2 && t < giveT ? 'give' : 'down' }),
        BK(1180, { flip: true, expr: t > giveT ? 'shock' : 'neutral', armR: t > giveT + 0.3 ? 'hold' : 'down', look: -1 }),
        BU(w.x, { flip: w.walking || t < giveT - 1.4, walking: w.walking, expr: 'smile', armR: has ? 'give' : 'down', look: t > giveT - 1.4 ? 1 : -0.6 }),
      ],
      fx: has ? <WEnv x={w.x + (t > giveT - 1.4 ? 70 : -70)} y={640} s={0.22} /> : <WEnv x={1150} y={790} s={0.2} rot={-8} />,
      says: Q(L, 2, 0, 'bubu'),
      cam: camLerp(t, b[2], L[2].e, { z: 1.05, x: 1000, y: 560 }, { z: 1.25, x: 1000, y: 620 }),
    };
  }
  // 3.4 counting
  if (k === 3) {
    const n = Math.min(7, 1 + Math.floor(lin(t, b[3] + 0.2, qs(L, 3) - 0.2) * 7));
    return {
      set: <NightRoom f={f} />,
      actors: [BU(820, { expr: 'smile', look: 1 }), BK(1120, { flip: true, armR: 'hold', armL: 'hold', expr: t > qs(L, 3) - 0.3 ? 'happy' : 'neutral', lookY: 0.7, look: -0.2 })],
      fx: <g>
        <Notes x={1080} y={840} s={0.24} n={n} spread={1.2} />
        <SFX t={t} at={b[3] + 0.4} dur={1.5} text="এক… দুই… তিন…" x={1220} y={480} size={40} rot={4} />
      </g>,
      says: Q(L, 3, 0, 'bhai'),
      cam: camLerp(t, b[3], L[3].e, { z: 1.45, x: 1000, y: 640 }, { z: 1.55, x: 1000, y: 650 }),
    };
  }
  // 3.5 her smile; folds the empty envelope into her aanchal
  if (k === 4) {
    const fold = lin(t, sub(L[4], 0.75), L[4].e + 0.6);
    return {
      set: <NightRoom f={f} />,
      actors: [BU(860, { expr: 'smile', armR: 'chest', look: 1 }), BK(1120, { flip: true, armR: 'hold', itemR: 'money', expr: 'happy', look: -1 })],
      fx: <WEnv x={lerp(900, 872, fold)} y={lerp(640, 620, fold)} s={lerp(0.22, 0.15, fold)} fold={fold} rot={-10} />,
      says: Q(L, 4, 0, 'bubu'),
      cam: camLerp(t, b[4], L[4].e + 1.5, { z: 1.3, x: 960, y: 620 }, { z: 1.7, x: 900, y: 600 }),
      over: warm(0.1),
    };
  }
  // 3.6 every month: envelopes with dates; book list grows; she takes back the empty one
  const back = sub(L[5], 0.62);
  if (t < back) {
    const n = Math.floor(lin(t, b[5] + 0.3, back - 0.4) * 12) + 1;
    return {
      set: <Spot glow="#5b4636" />,
      fx: <g>
        {Array.from({ length: n }).map((_, i) => {
          const x = 330 + (i % 6) * 252, y = 300 + Math.floor(i / 6) * 250;
          const p = popIn(t, b[5] + 0.3 + i * ((back - 0.7 - b[5]) / 12), 0.3);
          return <g key={i} transform={`translate(${x} ${y}) scale(${p})`}><WEnv x={0} y={0} s={0.74} rot={(rnd(i) - 0.5) * 8} date={`৩১ ${MONTHS[i]}`} /></g>;
        })}
        <KText t={t} at={sub(L[5], 0.22)} text="আর আমার বইয়ের তালিকা লম্বা হইতে থাকে" x={960} y={890} size={44} bg="#fffaf0" color="#1b120c" />
        {Array.from({ length: Math.floor(lin(t, sub(L[5], 0.22), back) * 7) }).map((_, i) => <rect key={i} x={1700 - (i % 2) * 8} y={980 - i * 34} width={170} height={30} rx={4} fill={['#2980b9', '#c0392b', '#27ae60', '#8e44ad', '#e67e22'][i % 5]} stroke={OUT} strokeWidth={3} />)}
      </g>,
      vignette: 0.5,
    };
  }
  const take = lin(t, back + 0.3, back + 1.6);
  return {
    set: <NightRoom f={f} />,
    actors: [BU(860, { armR: 'give', expr: 'smile', look: 1 }), BK(1120, { flip: true, armR: take < 0.5 ? 'give' : 'hold', itemR: take > 0.5 ? 'money' : undefined, expr: 'neutral', look: -1 })],
    fx: <g>
      <WEnv x={lerp(1040, 950, take)} y={650} s={0.22} open={1} />
      <KText t={t} at={sub(L[5], 0.86)} text="?" x={860} y={430} size={110} color="#fff3c4" />
    </g>,
    cam: camLerp(t, back, L[5].e + 1, { z: 1.4, x: 980, y: 620 }, { z: 1.8, x: 920, y: 600 }),
  };
};
