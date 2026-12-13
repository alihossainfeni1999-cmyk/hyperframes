import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet, TinHouseSet, Rain } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX } from '../Inserts';
import { camLerp } from '../Stage';
import { SchoolBag, Rickshaw, WEnv, Hurricane } from '../Props';
import { clamp, prog, lerp } from '../lib';
import { B, Q, BG, BU, BK, AB, AM, Chula, lin, qs, qe, cold } from './c';

/* tin room with the bed; bag position animated by caller */
const Room: React.FC<{ f: number; rain?: boolean; night?: boolean; bag?: React.ReactNode; stove?: boolean }> = ({ f, rain = true, night, bag, stove }) => (
  <g>
    <RoomSet f={f} tin window door={!stove} rain={rain} night={night} />
    {stove && <Chula x={1470} />}
    <Chouki x={880} w={520} />
    {bag}
  </g>
);

export const S2: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4), B(L, 5)];
  const k = seg(t, b);
  // 2.1 age 14, dream goes under the bed
  if (k <= 0) {
    const mid = sub(L[0], 0.45);
    const bx = mv(t, mid + 0.4, mid + 2.2, 1120, 760), by = mv(t, mid + 0.4, mid + 2.2, 790, 898);
    const placing = t > mid;
    return {
      set: <Room f={f} />,
      actors: [BK(470, { pose: 'sitGround', armR: 'hold', itemR: 'notebook', expr: placing ? 'worry' : 'neutral', look: 1, lookY: placing ? 0.5 : 0.2 }), BG(placing ? 1200 : 1180, { flip: true, armR: placing && t < mid + 2.4 ? 'give' : 'down', expr: placing ? 'sad' : 'neutral', look: placing ? -1 : 0, lookY: placing ? 0.8 : 0, s: 1.05 })],
      front: t < mid + 0.4 ? <SchoolBag x={1205} y={800} s={0.42} /> : <SchoolBag x={bx} y={by} s={0.5} rot={0} />,
      fx: <KText t={t} at={sub(L[0], 0.12)} until={mid + 0.3} text="বুবু — বয়স ১৪" x={820} y={560} size={58} bg="#fffaf0" color="#1b120c" />,
      cam: camLerp(t, 0, L[0].e, { z: 1.25, x: 1080, y: 620 }, { z: 1.45, x: 940, y: 720 }),
    };
  }
  // 2.2 Gazipur tin house in rain
  if (k === 1) return {
    set: <TinHouseSet f={f} rain hens={false} />,
    actors: [BK(1120, { flip: true, expr: 'sad', look: 0.6, lookY: -0.3 })],
    front: <Rickshaw x={1500} s={0.75} covered />,
    cam: camLerp(t, b[1], b[2], { z: 1.12, x: 940, y: 560 }, { z: 1 }),
  };
  // 2.3 abba coughs; rickshaw idle; cold stove
  if (k === 2) {
    const half = sub(L[2], 0.5);
    if (t < half) return {
      set: <TinHouseSet f={f} rain hens={false} />,
      actors: [BK(1000, { expr: 'worry', look: 1 }), AB(1240, { flip: true, armR: 'chest', cough: t > 45.0 && t < 47.4, expr: 'tired', look: 0.6, s: 1 })],
      front: <Rickshaw x={1560} s={0.8} covered />,
      fx: <SFX t={t} at={45.2} dur={2.0} text="খুক খুক…" x={1120} y={470} size={54} />,
      cam: camLerp(t, b[2], half, { z: 1.35, x: 1360, y: 660 }, { z: 1.45, x: 1380, y: 680 }),
    };
    return {
      set: <Room f={f} stove />,
      actors: [BK(1080, { pose: 'sitGround', expr: 'sad', look: 1, lookY: 0.5 }), AM(1300, { pose: 'sitGround', expr: 'worry', look: 0.8, lookY: 0.6 })],
      fx: <SFX t={t} at={half + 0.5} dur={2.2} text="চুলা ঠান্ডা" x={1520} y={700} size={46} rot={-4} />,
      cam: camLerp(t, half, L[2].e + 0.4, { z: 1.3, x: 1340, y: 720 }, { z: 1.2, x: 1300, y: 680 }),
      over: cold(0.12),
    };
  }
  // 2.4 she comes home, puts bag under the bed; amma asks; she answers
  if (k === 3) {
    const w = walk(t, b[3] + 0.2, sub(L[3], 0.18), 1620, 1180);
    const put0 = sub(L[3], 0.2), put1 = put0 + 1.4;
    const bagNode = t < put0 ? null : <SchoolBag x={mv(t, put0, put1, 1120, 760)} y={mv(t, put0, put1, 800, 898)} s={0.5} />;
    return {
      set: <Room f={f} />,
      actors: [
        BK(220, { pose: 'sitGround', armR: 'hold', itemR: 'notebook', expr: t > qs(L, 3, 1) - 0.2 ? 'shock' : 'neutral', look: 1, lookY: 0.2 }),
        AB(980, { pose: 'sit', y: 880, expr: 'tired', look: 1 }),
        AM(420, { expr: t > qs(L, 3, 0) - 0.5 ? 'worry' : 'neutral', look: 1 }),
        BG(w.x, { flip: true, walking: w.walking, s: 1.05, expr: t > qs(L, 3, 1) - 0.2 ? 'sad' : 'tired', itemR: t < put0 ? 'bag' : undefined, armR: t < put0 ? 'hold' : 'down' }),
      ],
      front: bagNode,
      says: [...Q(L, 3, 0, 'amma'), ...Q(L, 3, 1, 'bubu')],
      cam: camLerp(t, b[3], L[3].e, { z: 1.05, x: 980, y: 560 }, { z: 1.15, x: 880, y: 600 }),
    };
  }
  // 2.5 abba silent, coughs, goes out
  if (k === 4) {
    const go = sub(L[4], 0.45);
    const w = walk(t, go, go + 2.6, 980, 1640);
    return {
      set: <Room f={f} bag={<SchoolBag x={760} y={898} s={0.5} />} />,
      actors: [
        BK(220, { pose: 'sitGround', expr: 'sad', look: 1, lookY: 0.3 }),
        AM(420, { expr: 'sad', look: 1 }),
        BG(1180, { flip: true, s: 1.05, expr: 'sad', look: -0.8 }),
        AB(w.x, { pose: t < go ? 'sit' : 'stand', y: t < go ? 880 : 900, walking: w.walking, armR: 'chest', cough: t > go - 0.4, expr: 'tired', flip: false, op: clamp(1 - lin(w.x, 1560, 1640)) }),
      ],
      fx: <SFX t={t} at={go - 0.3} dur={2.6} text="খুক খুক…" x={Math.min(w.x, 1480)} y={470} size={50} />,
      cam: camLerp(t, b[4], b[5], { z: 1.1, x: 960, y: 560 }, { z: 1.05, x: 1080, y: 560 }),
    };
  }
  // 2.6 little brother; the bag gathers dust; next month: first envelope
  const env = sub(L[5], 0.66);
  if (t < env) {
    const dust = lin(t, sub(L[5], 0.3), env - 0.2);
    return {
      set: <Room f={f} rain={false} bag={<SchoolBag x={760} y={898} s={0.5} dust={dust} />} />,
      actors: [BK(1240, { flip: true, look: -1, lookY: 0.7, expr: 'worry' })],
      fx: <KText t={t} at={sub(L[5], 0.04)} until={sub(L[5], 0.3)} text="ভাই — ক্লাস সিক্স" x={1240} y={560} size={50} bg="#fffaf0" color="#1b120c" />,
      cam: t < sub(L[5], 0.3) ? camLerp(t, b[5], sub(L[5], 0.3), { z: 1.1, x: 1100, y: 600 }, { z: 1.2, x: 1060, y: 640 }) : camLerp(t, sub(L[5], 0.3), env, { z: 1.6, x: 800, y: 820 }, { z: 2.3, x: 770, y: 850 }),
    };
  }
  const give = lin(t, env + 0.4, env + 1.6);
  return {
    set: <Room f={f} rain={false} night />,
    actors: [BK(1120, { flip: true, armR: give > 0.5 ? 'give' : 'down', expr: 'shock', look: -0.4, lookY: 0.6 }), BU(830, { armR: 'give', expr: 'smile', look: 1 })],
    fx: <g><Hurricane x={700} y={732} f={f} s={0.8} /><WEnv x={lerp(950, 1020, give)} y={lerp(650, 690, give)} s={0.28} /><KText t={t} at={env + 0.2} text="প্রথম খাম" x={960} y={330} size={60} bg="#fffaf0" color="#1b120c" /></g>,
    cam: camLerp(t, env, L[5].e + 1, { z: 1.25, x: 980, y: 640 }, { z: 1.4, x: 980, y: 660 }),
  };
};
