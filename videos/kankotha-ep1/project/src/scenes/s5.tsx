import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX, YearsBar } from '../Inserts';
import { camLerp } from '../Stage';
import { FactorySet, SewTable, WEnv, Spot, SchoolBag, WatchBox, Notice, Hurricane, WallClock } from '../Props';
import { clamp, prog, lerp, popIn, rnd } from '../lib';
import { B, Q, BU, BH, AB, AM, MG, X, OUT, BN, lin, qs, qe, warm, cold, memory } from './c';

const Room: React.FC<{ f: number; night?: boolean; clock?: number }> = ({ f, night, clock }) => (
  <g>
    <RoomSet f={f} tin window door night={night} />
    <Chouki x={880} w={520} />
    <SchoolBag x={760} y={898} s={0.5} dust={1} />
    {night && <Hurricane x={700} y={732} f={f} s={0.8} />}
    {clock !== undefined && <WallClock x={960} y={260} s={0.8} h={clock} />}
  </g>
);

const Confetti: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <g>{Array.from({ length: 40 }).map((_, i) => {
    const p = t - at - rnd(i) * 0.6;
    if (p < 0) return null;
    const x = rnd(i + 3) * 1920 + Math.sin(p * 3 + i) * 30, y = -40 + p * (220 + rnd(i + 7) * 160);
    return <rect key={i} x={x} y={y} width={16} height={9} fill={['#f1c40f', '#e74c3c', '#2ecc71', '#3498db', '#e84393'][i % 5]} transform={`rotate(${p * 200 + i * 40} ${x} ${y})`} />;
  })}</g>
);

export const S5: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);
  // 5.1 golden A+; the exam she never sat; factory sweets; manager
  if (k <= 0) {
    const t1 = sub(L[0], 0.24), t2 = sub(L[0], 0.47);
    if (t < t1) return {
      set: <Spot glow="#7a5a2a" />,
      fx: <g>
        <g transform={`translate(960 470) scale(${popIn(t, L[0].s, 0.5)})`}>
          <rect x={-420} y={-200} width={840} height={400} rx={24} fill="#fffaf0" stroke={OUT} strokeWidth={6} />
          <text x={0} y={-90} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={56} fill="#1d2a6b">এসএসসি রেজাল্ট</text>
          <text x={0} y={40} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={110} fill="#d4a531" stroke={OUT} strokeWidth={4} paintOrder="stroke">GPA 5.00</text>
          <text x={0} y={140} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={48} fill="#c0392b">গোল্ডেন এ প্লাস</text>
        </g>
        <Confetti t={t} at={L[0].s + 0.3} />
      </g>,
      actors: [BH(1640, { flip: true, armR: 'up', armL: 'up', expr: 'happy', look: -1, nod: Math.sin(t * 6) * 3 })],
      vignette: 0.5,
    };
    if (t < t2) return {
      set: <Room f={f} />,
      cam: camLerp(t, t1, t2, { z: 2.2, x: 770, y: 850 }, { z: 2.5, x: 765, y: 855 }),
      fx: <KText t={t} at={t1 + 0.6} text="যেই পরীক্ষা বুবু দিতে পারে নাই" x={770} y={700} size={30} bg="#fffaf0" color="#1b120c" />,
      over: memory(),
    };
    return {
      set: <FactorySet f={f} clockH={13} />,
      actors: [
        X('w1', 260, { armR: 'eat', itemL: 'sweet', expr: 'happy' }), X('rinaW', 470, { armR: 'eat', expr: 'happy', look: 1 }),
        BU(800, { expr: t > qs(L, 0) ? 'happy' : 'smile', look: 1, armR: 'hold', itemR: 'sweetbox' }),
        MG(1100, { flip: true, armR: 'point', expr: 'happy', look: -1 }),
        X('w2', 1400, { flip: true, armR: 'eat', expr: 'happy' }), X('apa', 1620, { flip: true, expr: 'smile' }),
      ],
      says: Q(L, 0, 0, 'manager'),
      fx: <SFX t={t} at={t2 + 0.3} dur={1.6} text="মিষ্টি!" x={380} y={520} size={50} />,
      cam: camLerp(t, t2, L[0].e, { z: 1.05, x: 960, y: 560 }, { z: 1.3, x: 950, y: 620 }),
    };
  }
  // 5.2 midnight; she brings a watch
  if (k === 1) {
    const w = walk(t, b[1] + 0.3, sub(L[1], 0.42), 1750, 1230);
    const box = sub(L[1], 0.6);
    if (t < box || t > qs(L, 1) - 0.3) return {
      set: <Room f={f} night clock={12} />,
      actors: [BH(1000, { pose: 'sit', y: 880, expr: t > box ? 'happy' : 'tired', armR: t > box ? 'hold' : 'down', itemR: t > box ? 'watchbox' : undefined, look: 1 }), BU(w.x, { flip: true, walking: w.walking, expr: 'smile', armR: w.walking ? 'down' : 'give', itemR: t < box && !w.walking ? 'watchbox' : undefined, look: -1 })],
      says: Q(L, 1, 0, 'bubu'),
      fx: <KText t={t} at={b[1] + 0.4} until={sub(L[1], 0.3)} text="রাত ১২টা" x={1500} y={360} size={44} bg="#1d2a6b" color="#fff" />,
      cam: camLerp(t, b[1], L[1].e, { z: 1.05, x: 1000, y: 560 }, { z: 1.3, x: 990, y: 620 }),
    };
    return {
      set: <Spot glow="#3b3a5a" />,
      fx: <WatchBox x={960} y={520} s={1.9} open={lin(t, box, box + 0.8)} shine={Math.abs(Math.sin(t * 3))} />,
      vignette: 0.6,
    };
  }
  // 5.3 three months without lunch
  if (k === 2) return {
    set: <FactorySet f={f} clockH={13} banner={false} />,
    actors: [
      X('w1', 300, { pose: 'sit', armR: 'eat', itemL: 'plate', expr: 'happy' }),
      X('rinaW', 560, { pose: 'sit', armR: 'eat', itemL: 'plate', expr: 'smile', look: 1 }),
      BU(1300, { pose: 'sit', armR: 'eat', itemR: 'cup', expr: 'tired', look: -1 }),
    ],
    fx: <g>
      <KText t={t} at={sub(L[2], 0.25)} text="৩ মাস · দুপুরে খাবার নাই" x={1150} y={420} size={46} bg="#fffaf0" color="#1b120c" />
      {Array.from({ length: 3 }).map((_, i) => <g key={i} opacity={lin(t, sub(L[2], 0.45 + i * 0.15), sub(L[2], 0.5 + i * 0.15))}><path d={`M${1140 + i * 120} 520 l36 36 m0 -36 l-36 36`} stroke="#c0392b" strokeWidth={9} strokeLinecap="round" /></g>)}
    </g>,
    cam: camLerp(t, b[2], b[3], { z: 1.05, x: 900, y: 560 }, { z: 1.4, x: 1200, y: 620 }),
  };
  // 5.4 admission: 28,000 in 3 days; home has 1,100; bubu decides
  if (k === 3) {
    const home = sub(L[3], 0.5);
    if (t < home) {
      const rows = ['ভর্তির টাকা: ২৮,০০০', 'শেষ তারিখ: আর ৩ দিন', 'ঘরে আছে: ১,১০০ টাকা'];
      const n = t < sub(L[3], 0.2) ? 1 : t < sub(L[3], 0.3) ? 2 : 3;
      return {
        set: <Spot glow="#5b4636" />,
        fx: <g>
          <KText t={t} at={L[3].s + 0.2} text="ইঞ্জিনিয়ারিং ইউনিভার্সিটিতে চান্স!" x={960} y={170} size={54} color="#fff3c4" />
          <Notice x={960} y={600} s={1} title="ভর্তি বিজ্ঞপ্তি" rows={rows.slice(0, n)} hi={n - 1} stamp="জরুরি" stampP={lin(t, sub(L[3], 0.3), sub(L[3], 0.36))} />
        </g>,
        actors: [BH(1660, { flip: true, expr: n >= 3 ? 'worry' : 'happy', look: -1, armR: n >= 3 ? 'head' : 'chest' })],
        vignette: 0.5,
      };
    }
    return {
      set: <Room f={f} night />,
      actors: [
        AB(980, { pose: 'sit', y: 880, expr: 'cry', armR: 'cover' }),
        AM(420, { expr: 'sad', look: 1, lookY: 0.4 }),
        BH(1360, { flip: true, expr: 'worry', look: -1, s: 0.95 }),
        BU(1180, { flip: true, expr: t > qs(L, 3) ? 'neutral' : 'worry', armR: t > qs(L, 3) ? 'chest' : 'down', look: -1 }),
      ],
      says: Q(L, 3, 0, 'bubu'),
      cam: camLerp(t, home, L[3].e, { z: 1.05, x: 920, y: 560 }, { z: 1.25, x: 1080, y: 620 }),
      over: cold(0.08),
    };
  }
  // 5.5 the advance, repaid over three years
  const p = lin(t, b[4] + 0.6, L[4].e + 0.6);
  return {
    set: <FactorySet f={f} clockH={21} night />,
    actors: [BU(960, { pose: 'sit', armR: 'hold', armL: 'hold', expr: 'tired', lookY: 0.6 })],
    front: <SewTable x={1000} f={f} />,
    over: <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><rect x={0} y={820} width={1920} height={260} fill="#1b120c" opacity={0.6} /><YearsBar p={p} from="১ম মাস" to="৩৬তম মাস" y={930} label="আগামের টাকা শোধ — তিন বছর" /></svg>,
    cam: camLerp(t, b[4], L[4].e + 1, { z: 1.1, x: 960, y: 560 }, { z: 1.2, x: 960, y: 580 }),
  };
};
