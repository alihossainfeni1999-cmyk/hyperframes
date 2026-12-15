import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { Wedding } from '../Sets';
import { KText } from '../Inserts';
import { camLerp } from '../Stage';
import { GateSet, Spot, WEnv } from '../Props';
import { clamp, popIn } from '../lib';
import { B, Q, BT, BU, BB, SS, KH, X, OUT, lin, qs, qe, warm, memory } from './c';

/* silhouettes of seated guests in front of the wedding stage */
const Crowd: React.FC<{ turn?: number }> = ({ turn = 0 }) => (
  <g>
    {Array.from({ length: 14 }).map((_, i) => {
      const x = 70 + i * 138 + (i % 2) * 30;
      const y = 1010 + (i % 3) * 18;
      return <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M-70 120 Q-70 20 0 14 Q70 20 70 120 Z" fill="#2a0a10" />
        <circle cx={turn * 8} cy={-30} r={42} fill="#2a0a10" />
        {i % 3 === 0 && <path d="M-44 -40 Q0 -100 44 -40 Z" fill="#3a0f18" />}
      </g>;
    })}
  </g>
);

const guests = (t: number, look = 1, ssExpr: any = 'neutral', khTalk = false) => [
  X('guestM', 300, { look, s: 0.97, id: 'guest' }),
  KH(170, { look, id: 'khalu' }),
  SS(430, { look, expr: ssExpr, id: 'shoshur' }),
];

export const S8: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4), B(L, 5)];
  const k = seg(t, b);

  // 8.1 the wedding morning: she comes with a box of sweets; nobody knows her
  if (k <= 0) {
    const w = walk(t, 0.4, sub(L[0], 0.45), 2050, 1180);
    const g1 = walk(t, sub(L[0], 0.5), sub(L[0], 0.75), 2100, 720);
    const g2 = walk(t, sub(L[0], 0.56), sub(L[0], 0.84), 2200, 720);
    const hes = t > sub(L[0], 0.78);
    return {
      set: <GateSet f={f} />,
      actors: [
        X('guestM', g2.x, { walking: g2.walking, flip: true, s: 0.95, op: clamp(lin(g2.x, 720, 900)), look: -1 }),
        X('shashuri', g1.x, { walking: g1.walking, flip: true, s: 0.95, op: clamp(lin(g1.x, 720, 900)), look: -1 }),
        BT(w.x, { flip: true, walking: w.walking, armR: 'hold', itemR: 'sweetbox', expr: hes ? 'worry' : 'neutral', look: hes ? -1 : -0.5, nod: hes ? Math.sin(t * 1.4) * 2 : 0 }),
      ],
      over: <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <KText t={t} at={b[0] + 0.5} until={sub(L[0], 0.4)} text="সকাল" x={1560} y={130} size={42} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={sub(L[0], 0.5)} until={sub(L[0], 0.8)} text="কেউ তারে চিনে না" x={1360} y={120} size={42} bg="#fffaf0" color="#1b120c" />
      </svg>,
      cam: camLerp(t, 0, b[1], { z: 1.0 }, { z: 1.28, x: 1080, y: 620 }),
    };
  }

  // 8.2 "উনি কে?" — "ওইটা বরের বোন।"
  if (k === 1) {
    return {
      set: <GateSet f={f} />,
      actors: [...guests(t, 1), BT(1180, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: 'worry', look: -1, lookY: 0.4 })],
      says: [...Q(L, 1, 0, 'guest'), ...Q(L, 1, 1, 'khalu')],
      cam: camLerp(t, b[1], b[2], { z: 1.12, x: 720, y: 600 }, { z: 1.18, x: 700, y: 600 }),
    };
  }

  // 8.3 the father-in-law frowns: "বোন? কিন্তু কার্ডে তো..."
  if (k === 2) {
    return {
      set: <GateSet f={f} />,
      actors: [...guests(t, 1, 'angry'), BT(1180, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: 'sad', look: -1, lookY: 0.6 })],
      says: Q(L, 2, 0, 'shoshur'),
      cam: camLerp(t, b[2], b[3], { z: 1.35, x: 600, y: 560 }, { z: 1.55, x: 590, y: 540 }),
    };
  }

  // 8.4 he is on the stage; eyes meet; she smiles like on envelope days
  if (k === 3) {
    const eyes = sub(L[3], 0.2), her = sub(L[3], 0.45), mem = sub(L[3], 0.6);
    if (t < her) {
      return {
        set: <Wedding f={f} />,
        actors: [BB(960, { expr: t > eyes ? 'shock' : 'smile', look: t > eyes ? 1 : 0 })],
        front: <Crowd />,
        cam: t < eyes ? camLerp(t, b[3], eyes, { z: 1.0, x: 960, y: 560 }, { z: 1.08, x: 960, y: 560 }) : camLerp(t, eyes, her, { z: 1.6, x: 980, y: 470 }, { z: 1.9, x: 990, y: 450 }),
      };
    }
    if (t < mem) {
      return {
        set: <GateSet f={f} />,
        actors: [BT(1180, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: 'smile', look: -1 })],
        cam: camLerp(t, her, mem, { z: 1.8, x: 1170, y: 545 }, { z: 2.0, x: 1175, y: 540 }),
      };
    }
    // memory: same smile, a white envelope in her hand, years ago
    return {
      set: <Spot glow="#7a5a3a" />,
      actors: [BU(960, { armR: 'give', itemR: 'env', expr: 'smile', look: 0.6 })],
      fx: <g>
        <KText t={t} at={mem + 0.3} text="মাসের শেষ তারিখ" x={960} y={200} size={42} bg="#fffaf0" color="#1b120c" />
      </g>,
      cam: camLerp(t, mem, b[4], { z: 1.25, x: 1000, y: 560 }, { z: 1.4, x: 1000, y: 520 }),
      over: <>{memory(1)}{warm(0.12)}</>,
      vignette: 0.6,
    };
  }

  // 8.5 he leaves the stage, walks to the gate, holds her hand: "বুবু, ভিতরে আসো।"
  if (k === 4) {
    const down = sub(L[4], 0.3);
    if (t < down) {
      const st = b[4] + 0.6;
      const w = walk(t, st + 0.5, down, 960, 2100);
      return {
        set: <Wedding f={f} />,
        actors: [BB(w.x, t < st ? { look: 1, expr: 'sad' } : { walking: w.walking, look: 1, expr: 'sad' })],
        front: <Crowd turn={lin(t, st, down)} />,
        cam: camLerp(t, b[4], down, { z: 1.0 }, { z: 1.05, x: 1100, y: 540 }),
      };
    }
    const hold = sub(L[4], 0.62);
    const w = walk(t, down, hold - 0.2, 600, 1010);
    return {
      set: <GateSet f={f} />,
      actors: [
        ...guests(t, 1, 'shock'),
        BB(w.x, { walking: w.walking, look: 1, expr: 'sad', armR: t > hold - 0.2 ? 'reach' : 'down' }),
        BT(1180, { flip: true, armL: 'hold', itemL: 'sweetbox', armR: t > hold ? 'reach' : 'down', expr: t > hold ? 'shock' : 'smile', look: -1 }),
      ],
      says: Q(L, 4, 0, 'bhai'),
      cam: camLerp(t, down, L[4].e, { z: 1.0 }, { z: 1.3, x: 1000, y: 560 }),
    };
  }

  // 8.6 "না রে, তোর অনুষ্ঠান..." — she offers the sweets
  const give = qs(L, 5) + (qe(L, 5) - qs(L, 5)) * 0.72;
  return {
    set: <GateSet f={f} />,
    actors: [
      ...guests(t, 1, 'sad'),
      BB(1010, { look: 1, expr: 'sad', armR: 'reach', itemR: t > give + 0.6 ? 'sweetbox' : undefined }),
      BT(1180, { flip: true, armL: t > give ? 'down' : 'hold', itemL: t > give ? undefined : 'sweetbox', armR: t > give + 0.6 ? 'reach' : t > give ? 'give' : 'reach', itemR: t > give && t < give + 0.6 ? 'sweetbox' : undefined, expr: 'smile', look: -1 }),
    ],
    says: Q(L, 5, 0, 'bubu'),
    cam: camLerp(t, b[5], L[5].e + 2, { z: 1.35, x: 1090, y: 520 }, { z: 1.55, x: 1100, y: 500 }),
  };
};

/* ═════ 9: he breaks down ═════ */
export const S9: SceneFn = (t, f, L) => {
  const s0 = L[0].s - 1.2;
  return {
    set: <GateSet f={f} />,
    actors: [
      ...guests(t, 1, t > sub(L[0], 0.7) ? 'sad' : 'shock'),
      BB(1010, { look: 1, expr: 'cry', armR: 'reach', itemR: 'sweetbox', nod: Math.sin(t * 5) * 3, tilt: -8 }),
      BT(1180, { flip: true, armL: 'down', armR: 'reach', expr: 'sad', look: -1, lookY: 0.4 }),
    ],
    cam: t < sub(L[0], 0.62)
      ? camLerp(t, s0, sub(L[0], 0.62), { z: 1.5, x: 1095, y: 500 }, { z: 1.8, x: 1095, y: 470 })
      : camLerp(t, sub(L[0], 0.62), L[0].e + 2.3, { z: 1.0, x: 900, y: 560 }, { z: 1.08, x: 880, y: 560 }),
    vignette: 0.35,
  };
};
