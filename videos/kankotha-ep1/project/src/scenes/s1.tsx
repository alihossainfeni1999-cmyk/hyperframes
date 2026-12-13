import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet, Void } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX, IconCard, Icons } from '../Inserts';
import { camLerp } from '../Stage';
import { NameList, Pen, GateSet, TitleCard, FaceDisc, WEnv, Spot, Hurricane, SchoolBag, Rickshaw, Notes } from '../Props';
import { TinHouseSet, Rain } from '../Sets';
import { clamp, prog, lerp, popIn } from '../lib';
import { B, Q, BG, BU, BT, BK, AB, AM, X, OUT, BN, warm, cold, Chula, lin, qs } from './c';

export const NAMES = ['মরহুম আব্বা', 'আম্মা', 'চাচা', 'মামা', 'খালু'];

/* desk at night seen from above-front: list + pen */
export const Desk: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#3a2516" />
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M0 ${80 + i * 120} Q960 ${60 + i * 120} 1920 ${90 + i * 120}`} stroke="#4a3020" strokeWidth={6} fill="none" />)}
    <ellipse cx={960} cy={500} rx={900} ry={560} fill="#ffcf6a" opacity={0.12} />
    {children}
  </g>
);

/* ═════ 1: hook ═════ */
export const S1: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);
  if (k <= 0) {
    // the pen: hovering, then a drop of ink falls on the line
    const d = lin(t, sub(L[0], 0.78), L[0].e + 0.6);
    return {
      set: <Desk><NameList x={960} y={620} s={1.05} names={NAMES} p={0} /></Desk>,
      fx: <Pen x={720 + Math.sin(t * 1.3) * 6} y={330 + Math.sin(t * 2) * 5} s={1.15} rot={28} drop={d > 0 && d < 1 ? d : -1} />,
      cam: camLerp(t, 0, B(L, 1), { z: 1.35, x: 760, y: 420 }, { z: 1.12, x: 860, y: 470 }),
      vignette: 0.95,
    };
  }
  if (k === 1) {
    const p = lin(t, L[1].s + 0.4, L[1].e - 0.2);
    const n = p * NAMES.length;
    const row = Math.min(4, Math.floor(n));
    const fr = n - Math.floor(n);
    const px = 960 + (-260 + 40 + fr * 260) * 1.05, py = 620 + (-262 + row * 74) * 1.05 - 6;
    return {
      set: <Desk><NameList x={960} y={620} s={1.05} names={NAMES} p={p} /></Desk>,
      fx: <Pen x={px + 6} y={py} s={0.9} rot={28 + Math.sin(t * 22) * 3} />,
      cam: camLerp(t, b[1], b[2], { z: 1.12, x: 880, y: 470 }, { z: 1.05, x: 940, y: 520 }),
      vignette: 0.8,
    };
  }
  if (k === 2) {
    // the blank slot + what she paid for
    const cardsAt = [sub(L[2], 0.42), sub(L[2], 0.62), sub(L[2], 0.82)];
    const shift = prog(t, cardsAt[0] - 0.4, cardsAt[0] + 0.2);
    return {
      set: <Desk><g transform={`translate(${-shift * 430} 0)`}><NameList x={960} y={620} s={1.05} names={NAMES} p={1} blankAt={5} blankP={lin(t, L[2].s, L[2].s + 0.6)} /></g></Desk>,
      fx: <g>
        <Pen x={1180 - shift * 430} y={330} s={0.9} rot={40} />
        <g opacity={shift}>
          <IconCard t={t} at={cardsAt[0]} x={1080} y={300} w={300} label="বইয়ের দাম" icon={Icons.book()} />
          <IconCard t={t} at={cardsAt[1]} x={1420} y={300} w={300} label="হোস্টেল ভাড়া" icon={Icons.bed('#e98a2f')} />
          <IconCard t={t} at={cardsAt[2]} x={1250} y={760} w={300} label="ভর্তির ফি" icon={Icons.money()} />
        </g>
      </g>,
      vignette: 0.75,
    };
  }
  if (k === 3) {
    // "আমার বুবু।"
    const p = popIn(t, L[3].s - 0.15, 0.5);
    return {
      set: <Spot glow="#6b4a32" />,
      fx: <g transform={`translate(960 470) scale(${0.85 + 0.15 * p + (t - L[3].s) * 0.02})`}>
        <FaceDisc c="bubu" f={f} x={0} y={0} r={230} s={2.6} id="fd13" expr="smile" ring="#f3e7cc" />
        <text x={0} y={330} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={72} fill="#fff3c4" stroke={OUT} strokeWidth={10} paintOrder="stroke" opacity={lin(t, L[3].s + 0.1, L[3].s + 0.5)}>আমার বুবু</text>
      </g>,
      vignette: 0.6,
    };
  }
  // 1.5 the gate; then title
  const ttl = L[4].e + 0.4;
  const g1 = walk(t, b[4], b[4] + 3.4, 2050, 720);
  const g2 = walk(t, b[4] + 1.4, b[4] + 5.0, 2150, 720);
  return {
    set: <GateSet f={f} />,
    actors: [
      X('guestM', g2.x, { walking: g2.walking, flip: true, s: 0.95, op: clamp(lin(g2.x, 720, 900)) }),
      X('shashuri', g1.x, { walking: g1.walking, flip: true, s: 0.95, op: clamp(lin(g1.x, 720, 900)) }),
      BT(1060, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: 'worry', look: -0.7 }),
    ],
    cam: camLerp(t, b[4], L[4].e, { z: 1 }, { z: 1.35, x: 960, y: 640 }),
    over: <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><TitleCard t={t} at={ttl} until={33.0} /></svg>,
  };
};
