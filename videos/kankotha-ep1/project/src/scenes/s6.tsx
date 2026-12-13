import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { CorridorSet, Sky, Ground, Palm, Rain } from '../Sets';
import { KText, SFX, IconCard, Icons, Phone, CallScreen } from '../Inserts';
import { camLerp } from '../Stage';
import { CitySet, Rickshaw, Grave, Spot, FaceDisc, Notes } from '../Props';
import { Actor } from '../Puppet';
import { clamp, prog, lerp, popIn } from '../lib';
import { B, Q, BJ, AO, X, OUT, BN, lin, qs, qe, cold, Tears } from './c';

const FactoryIcon = () => <g><rect x={-110} y={-40} width={220} height={110} fill="#b8c2c4" stroke={OUT} strokeWidth={5} /><path d="M-110 -40 l50 -40 v40 l50 -40 v40 l50 -40 v40" fill="#9aa4a6" stroke={OUT} strokeWidth={5} strokeLinejoin="round" /><rect x={70} y={-120} width={26} height={80} fill="#7d8a8f" stroke={OUT} strokeWidth={4} />{[0, 1, 2].map((i) => <rect key={i} x={-90 + i * 66} y={0} width={40} height={30} fill="#5d7383" />)}</g>;
const RickIcon = () => <g transform="scale(0.42) translate(0 130)"><Rickshaw x={0} y={0} /></g>;

/* chat / payment screen inside the phone */
const Chat: React.FC<{ t: number; msgAt: number; readAt: number }> = ({ t, msgAt, readAt }) => (
  <g>
    <rect x={0} y={0} width={300} height={600} fill="#ece5dd" />
    <rect x={0} y={0} width={300} height={70} fill="#075e54" />
    <circle cx={38} cy={35} r={20} fill="#2f9a8f" stroke="#fff" strokeWidth={2} />
    <text x={70} y={44} fontFamily={BN} fontWeight={800} fontSize={26} fill="#fff">বুবু</text>
    <g opacity={popIn(t, msgAt - 1.6, 0.3)}>
      <rect x={14} y={100} width={230} height={86} rx={12} fill="#fff" />
      <text x={28} y={134} fontFamily={BN} fontWeight={700} fontSize={22} fill="#2e7d32">টাকা পাঠানো হয়েছে</text>
      <text x={28} y={170} fontFamily={BN} fontWeight={800} fontSize={30} fill="#1b120c">৳ ৩,০০০</text>
    </g>
    {t > msgAt && <g opacity={popIn(t, msgAt, 0.3)}>
      <rect x={14} y={206} width={210} height={58} rx={12} fill="#fff" />
      <text x={28} y={244} fontFamily={BN} fontWeight={700} fontSize={26} fill="#1b120c">ঠিকমতো খাইস।</text>
    </g>}
    {t > readAt && <text x={286} y={300} textAnchor="end" fontFamily={BN} fontWeight={600} fontSize={20} fill="#777">Seen</text>}
    <rect x={10} y={540} width={280} height={46} rx={23} fill="#fff" />
    <text x={30} y={571} fontFamily={BN} fontSize={20} fill="#aaa">কোনো উত্তর নাই…</text>
  </g>
);

const MissedCalls: React.FC<{ n: number; f: number }> = ({ n, f }) => (
  <g>
    <rect x={0} y={0} width={300} height={600} fill="#1e272e" />
    <text x={150} y={60} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={28} fill="#fff">মিসড কল</text>
    {Array.from({ length: n }).map((_, i) => <g key={i} transform={`translate(0 ${90 + i * 62})`}>
      <rect x={12} y={0} width={276} height={52} rx={10} fill="#2f3640" />
      <path d="M36 16 l14 14 m0 -14 l-14 14" stroke="#e74c3c" strokeWidth={4} strokeLinecap="round" />
      <text x={66} y={34} fontFamily={BN} fontWeight={700} fontSize={24} fill="#ff7675">বুবু</text>
      <text x={276} y={34} textAnchor="end" fontFamily={BN} fontSize={18} fill="#bbb">১০:{String(2 + i * 2).padStart(2, '0')}</text>
    </g>)}
  </g>
);

export const S6: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);
  // 6.1 the first lie: campus friends
  if (k <= 0) {
    const w = walk(t, 0.2, sub(L[0], 0.3), -120, 760);
    return {
      set: <CitySet f={f} campus />,
      actors: [
        X('rashed', 1100, { flip: true, id: 'f1', look: -1, armR: t > qs(L, 0, 0) - 0.3 && t < qe(L, 0, 0) + 0.3 ? 'point' : 'down' }),
        X('sohel', 1340, { flip: true, id: 'f2', look: -1 }),
        X('w1', 1560, { flip: true, id: 'f3', look: -1, s: 0.97 }),
        BJ(w.x, { walking: w.walking, itemR: 'bag', armR: 'hold', expr: t > qs(L, 0, 1) - 0.3 ? 'awkward' : 'smile', look: 1 }),
      ],
      says: [...Q(L, 0, 0, 'f1'), ...Q(L, 0, 1, 'bhai'), ...Q(L, 0, 2, 'f2'), ...Q(L, 0, 3, 'bhai')],
      fx: <KText t={t} at={L[0].s + 0.6} until={sub(L[0], 0.4)} text="প্রথম মিছা কথা" x={1300} y={300} size={52} bg="#c0392b" color="#fff" />,
      cam: camLerp(t, 0, L[0].e, { z: 1.05, x: 900, y: 560 }, { z: 1.25, x: 960, y: 620 }),
    };
  }
  // 6.2 never said "factory", never said "rickshaw"
  if (k === 1) return {
    set: <Spot glow="#4a3a3a" />,
    fx: <g>
      <IconCard t={t} at={L[1].s + 0.1} x={620} y={500} w={460} label="কারখানা" icon={<FactoryIcon />} strike={sub(L[1], 0.42)} />
      <IconCard t={t} at={sub(L[1], 0.52)} x={1300} y={500} w={460} label="রিকশা" icon={<RickIcon />} strike={sub(L[1], 0.9)} />
    </g>,
    actors: [BJ(960, { expr: 'awkward', lookY: 0.8, look: t > sub(L[1], 0.5) ? 0.6 : -0.6, armR: 'scratch' })],
    vignette: 0.6,
  };
  // 6.3 money and a message, no reply
  if (k === 2) {
    const look = sub(L[2], 0.72);
    return {
      set: <CitySet f={f} night />,
      actors: [BJ(1420, { flip: true, armR: 'phone', itemR: 'phone', expr: t > look ? 'awkward' : 'neutral', look: t > look ? 1 : -0.5, lookY: t > look ? 0 : 0.5 })],
      fx: <Phone x={700} y={520} s={1.2} id="ph63"><Chat t={t} msgAt={qs(L, 2)} readAt={qe(L, 2) + 0.4} /></Phone>,
      cam: camLerp(t, b[2], L[2].e + 0.5, { z: 1.05 }, { z: 1.1, x: 1000, y: 540 }),
      over: cold(0.1),
    };
  }
  // 6.4 father died; seven calls; answered 18 min late outside the exam hall
  if (k === 3) {
    const out = sub(L[3], 0.52);
    if (t < out) {
      const n = Math.min(7, 1 + Math.floor(lin(t, b[3] + 0.3, out - 0.4) * 7));
      return {
        set: <CorridorSet f={f} />,
        fx: <g>
          <Phone x={860} y={520} s={1.15} id="ph64" bg="#1e272e"><MissedCalls n={n} f={f} /></Phone>
          <SFX t={t} at={b[3] + 0.6} dur={out - b[3] - 0.6} text="ভোঁ… ভোঁ…" x={1400} y={300} size={44} rot={6} />
          <KText t={t} at={b[3] + 0.3} text="পরীক্ষার হল" x={560} y={250} size={34} bg="#fffaf0" color="#1b120c" />
        </g>,
        cam: camLerp(t, b[3], out, { z: 1.0 }, { z: 1.08 }),
      };
    }
    const w = walk(t, out, out + 1.4, 1200, 900);
    return {
      set: <CorridorSet f={f} doorOpen={1} />,
      actors: [BJ(w.x, { flip: true, walking: w.walking, armR: 'phone', itemR: 'phone', expr: t > qs(L, 3) ? 'shock' : 'worry', look: -0.4 })],
      fx: <g>
        <KText t={t} at={out + 0.1} until={qs(L, 3) - 0.2} text="১৮ মিনিট পরে" x={600} y={360} size={48} bg="#fffaf0" color="#1b120c" />
        {t > qs(L, 3) - 0.4 && <g transform={`translate(520 480) scale(${popIn(t, qs(L, 3) - 0.4, 0.3)})`}><Phone x={0} y={0} s={0.55} id="ph64b"><CallScreen name="বুবু" sub="কল চলছে…" face={<FaceDisc c="bubu" f={f} x={150} y={190} r={92} s={1.2} id="ph64f" expr="cry" />} f={f} /></Phone></g>}
      </g>,
      anchors: { bubu: { x: 520, y: 300, side: 'right' } },
      says: Q(L, 3, 0, 'bubu'),
      cam: camLerp(t, out, L[3].e, { z: 1.1, x: 860, y: 560 }, { z: 1.25, x: 760, y: 560 }),
    };
  }
  // 6.5 the grave, three days later; soil still wet
  return {
    set: <g><Sky f={f} rain /><Palm x={260} y={730} s={1.1} f={f} /><Palm x={1700} y={730} s={1} f={f} /><Ground c="#a98d6b" grass="#6f9a5a" /></g>,
    actors: [AO(1380, { flip: true, expr: 'cry', armR: 'cover' }), BJ(1180, { flip: true, expr: 'sad', lookY: 0.8, look: -0.6, armR: 'chest' })],
    front: <Grave x={700} s={1} />,
    fx: <g><Rain f={f} n={60} op={0.35} /><KText t={t} at={b[4] + 0.4} until={sub(L[4], 0.5)} text="তিন দিন পরে" x={960} y={300} size={46} bg="#fffaf0" color="#1b120c" /></g>,
    cam: camLerp(t, b[4], L[4].e + 1.5, { z: 1.05, x: 960, y: 580 }, { z: 1.3, x: 900, y: 640 }),
    over: cold(0.16),
  };
};
