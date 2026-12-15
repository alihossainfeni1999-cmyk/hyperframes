import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX } from '../Inserts';
import { camLerp } from '../Stage';
import { Trunk, Khata, Spot, SchoolBag } from '../Props';
import { clamp, prog, lerp } from '../lib';
import { B, Q, BU, BH, lin, qs, qe, warm } from './c';

const DREAM = 'আমি বড় হইয়া শিক্ষক হমু।';

const Room: React.FC<{ f: number; open: number }> = ({ f, open }) => (
  <g>
    <RoomSet f={f} tin window door />
    <Chouki x={1200} w={460} />
    <SchoolBag x={1100} y={898} s={0.48} dust={1} />
    <Trunk x={560} s={0.9} open={open} />
  </g>
);

export const S4: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);
  // 4.1 open the trunk looking for a pen
  if (k <= 0) {
    const open = lin(t, sub(L[0], 0.25), sub(L[0], 0.45));
    const found = t > sub(L[0], 0.7);
    const w = walk(t, 0.2, sub(L[0], 0.22), 1300, 780);
    return {
      set: <Room f={f} open={open} />,
      actors: [BH(w.x, { flip: true, walking: w.walking, s: 0.92, armR: open > 0 ? (found ? 'hold' : 'give') : 'down', itemR: found ? 'notebook' : undefined, expr: found ? 'shock' : 'neutral', lookY: open > 0 ? 0.7 : 0 })],
      fx: <SFX t={t} at={sub(L[0], 0.28)} dur={1} text="ক্যাঁচ…" x={560} y={640} size={44} />,
      cam: camLerp(t, 0, L[0].e, { z: 1.1, x: 900, y: 600 }, { z: 1.4, x: 700, y: 680 }),
    };
  }
  // 4.2 the first page
  if (k === 1) {
    const p = lin(t, qs(L, 1) - 0.1, qe(L, 1));
    return {
      set: <Spot glow="#6b5236" />,
      fx: <g>
        <Khata x={960} y={520} s={1.15} lines={[{ t: 'আমি বড় হইয়া', p: p * 1.9, size: 50 }, { t: 'শিক্ষক হমু।', p: p * 1.9 - 0.9, size: 50 }]} date="ক্লাস সেভেন — বুবু" />
        <KText t={t} at={sub(L[1], 0.72)} text="নিচে তারিখ: বুবুর ক্লাস সেভেন" x={960} y={960} size={44} bg="#fffaf0" color="#1b120c" />
      </g>,
      cam: camLerp(t, b[1], L[1].e + 0.5, { z: 1.25, x: 720, y: 420 }, { z: 1.05, x: 900, y: 500 }),
      vignette: 0.5,
      over: warm(0.08),
    };
  }
  // 4.3 she walks in; a second of silence; takes it back
  if (k === 2) {
    const enter = walk(t, b[2] + 0.2, sub(L[2], 0.42), 1800, 1120);
    const takeT = sub(L[2], 0.6);
    const took = t > takeT;
    const toTrunk = walk(t, takeT + 0.4, takeT + 2.0, 1120, 900);
    const bx = took ? toTrunk.x : enter.x;
    const putDone = t > takeT + 2.2;
    return {
      set: <Room f={f} open={1 - lin(t, takeT + 2.2, takeT + 3.0)} />,
      actors: [
        BH(790, { pose: 'sitGround', armR: took ? 'down' : 'hold', itemR: took ? undefined : 'notebook', expr: took ? 'sad' : 'neutral', lookY: took ? 0 : 0.7, look: 1, s: 0.92 }),
        BU(bx, { flip: true, walking: enter.walking || toTrunk.walking, expr: t > sub(L[2], 0.35) && !took ? 'shock' : 'neutral', armR: took && !putDone ? 'hold' : 'down', itemR: took && !putDone ? 'notebook' : undefined, look: -0.6 }),
      ],
      says: Q(L, 2, 0, 'bubu'),
      cam: camLerp(t, b[2], L[2].e, { z: 1.1, x: 900, y: 600 }, { z: 1.2, x: 880, y: 620 }),
    };
  }
  // 4.4 "don't you hurt?"
  if (k === 3) return {
    set: <Room f={f} open={0} />,
    actors: [BH(790, { pose: 'sitGround', expr: 'sad', look: 1, lookY: -0.5, s: 0.92 }), BU(1010, { flip: true, expr: "neutral", look: -0.8, lookY: 0.4 })],
    says: Q(L, 3, 0, 'bhai'),
    cam: camLerp(t, b[3], b[4], { z: 1.45, x: 880, y: 640 }, { z: 1.55, x: 880, y: 650 }),
  };
  // 4.5 by the window
  const w = walk(t, b[4] + 0.1, b[4] + 1.6, 1010, 420);
  return {
    set: <Room f={f} open={0} />,
    actors: [BH(790, { pose: 'sitGround', expr: 'sad', look: -1, s: 0.92 }), BU(w.x, { flip: true, walking: w.walking, expr: 'smile', look: -1, lookY: -0.3 })],
    says: Q(L, 4, 0, 'bubu', { side: 'right' }),
    cam: camLerp(t, b[4], L[4].e + 1.2, { z: 1.2, x: 600, y: 600 }, { z: 1.55, x: 480, y: 560 }),
    over: warm(0.12),
  };
};
