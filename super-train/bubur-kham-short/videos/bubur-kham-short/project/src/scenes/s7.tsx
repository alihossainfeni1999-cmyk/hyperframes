import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX } from '../Inserts';
import { camLerp } from '../Stage';
import { NameList, Pen, OfficeSet, FactorySet, SewTable, Spot, FaceDisc, WedCard } from '../Props';
import { clamp, popIn } from '../lib';
import { B, Q, BU, BJ, AO, OUT, BN, lin, qs, qe, cold } from './c';
import { Desk, NAMES } from './s1';

/* list geometry helpers (same transform as NameList at x 960 y 620 s 1.05) */
const LX = 960, LY = 620, LS = 1.05;

const Room: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <RoomSet f={f} tin window door />
    <Chouki x={1000} w={520} />
  </g>
);

export const S7: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);

  // 7.1 two salaries side by side, then the proposal
  if (k <= 0) {
    const prop = sub(L[0], 0.5);
    if (t < prop) {
      return {
        set: <g>
          <defs>
            <clipPath id="s71l"><rect x={0} y={0} width={960} height={1080} /></clipPath>
            <clipPath id="s71r"><rect x={960} y={0} width={960} height={1080} /></clipPath>
          </defs>
          <g clipPath="url(#s71l)"><g transform="translate(-700 0)"><OfficeSet f={f} /></g></g>
          <g clipPath="url(#s71r)"><FactorySet f={f} clockH={9} banner={false} /><SewTable x={1440} f={f} /></g>
        </g>,
        actors: [
          BJ(780, { expr: 'happy', armR: 'chest', look: -0.3 }),
          BU(1440, { pose: 'sit', armR: 'hold', armL: 'hold', expr: 'tired', lookY: 0.6 }),
        ],
        front: <g>
          <rect x={952} y={0} width={16} height={1080} fill="#fffaf0" stroke={OUT} strokeWidth={4} />
        </g>,
        fx: <g>
          <KText t={t} at={sub(L[0], 0.12)} text="ভাই — বড় কোম্পানি" x={480} y={130} size={36} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={sub(L[0], 0.22)} text="বেতন: ৪৫,০০০ টাকা" x={480} y={215} size={50} bg="#27ae60" color="#fff" />
          <KText t={t} at={sub(L[0], 0.3)} text="বুবু — কারখানা" x={1440} y={130} size={36} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={sub(L[0], 0.4)} text="বেতন: ১২,০০০ টাকা" x={1440} y={215} size={50} bg="#c0392b" color="#fff" />
          <SFX t={t} at={sub(L[0], 0.3)} dur={1.6} text="খটখট…" x={1680} y={560} size={40} rot={-6} />
        </g>,
        cam: { z: 1 },
      };
    }
    const dp = popIn(t, prop + 0.2, 0.5);
    return {
      set: <Spot glow="#6b4a32" />,
      actors: [BJ(620, { expr: 'smile', look: 1, armR: 'chest' })],
      fx: <g>
        <g transform={`translate(1260 470) scale(${dp})`}>
          <FaceDisc c="shoshurG" f={f} x={0} y={0} r={190} s={2.1} id="fd71" expr="neutral" look={-0.4} ring="#f3e7cc" />
        </g>
        <KText t={t} at={prop + 0.1} text="বিয়ার সম্বন্ধ" x={1260} y={170} size={46} bg="#8a1c2c" color="#f6d365" />
        <KText t={t} at={sub(L[0], 0.85)} text="মেয়ের বাবা — সরকারি কর্মকর্তা" x={1260} y={760} size={40} bg="#fffaf0" color="#1b120c" />
      </g>,
      cam: camLerp(t, prop, b[1], { z: 1.02 }, { z: 1.12, x: 960, y: 520 }),
      vignette: 0.6,
    };
  }

  // 7.2 card printing; the name list; the pen stops (same desk as the opening)
  if (k === 1) {
    const cardP = lin(t, b[1], b[1] + 1.4);
    const p = lin(t, sub(L[1], 0.45), L[1].e - 0.6) * 0.98;
    const n = p * NAMES.length;
    const row = Math.min(4, Math.floor(n));
    const fr = n - Math.floor(n);
    const stop = L[1].e - 0.6;
    const writing = t < stop && p > 0;
    const px = LX + (-260 + 40 + fr * 260) * LS, py = LY + (-262 + row * 74) * LS - 6;
    const d = lin(t, stop, stop + 1.2);
    return {
      set: <Desk>
        <NameList x={LX} y={LY} s={LS} names={NAMES} p={p} />
        <g opacity={1 - cardP * 0.0}><WedCard x={1560} y={300} s={0.62} rot={8} /></g>
      </Desk>,
      fx: writing
        ? <Pen x={px + 6} y={py} s={0.9} rot={28 + Math.sin(t * 22) * 3} />
        : <Pen x={t < stop ? 1240 : px + 30} y={t < stop ? 300 : py - 40} s={0.9} rot={t < stop ? 40 : 30} drop={t >= stop && d < 1 ? d : -1} />,
      cam: camLerp(t, b[1], b[2], { z: 1.05, x: 980, y: 520 }, { z: 1.18, x: 900, y: 560 }),
      vignette: 0.85,
    };
  }

  // 7.3 the blank slot: "ভাই-বোনের পরিচয়" ... "গার্মেন্টস কর্মী?" ... what will they think
  if (k === 2) {
    const blankP = lin(t, b[2], b[2] + 0.6);
    const gq = sub(L[2], 0.66);
    const think = sub(L[2], 0.82);
    return {
      set: <Desk><NameList x={LX} y={LY} s={LS} names={NAMES} p={1} blankAt={5} blankP={blankP} /></Desk>,
      fx: <Pen x={1180} y={760} s={0.9} rot={40} />,
      over: <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <KText t={t} at={qs(L, 2) - 0.1} until={gq - 0.1} text="ভাই-বোনের পরিচয়: ?" x={960} y={990} size={50} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={gq} text="গার্মেন্টস কর্মী?" x={560} y={130} size={54} bg="#c0392b" color="#fff" rot={-3} />
        {t > think && <g transform={`translate(1560 360) scale(${popIn(t, think, 0.4)})`}>
          <circle cx={-170} cy={190} r={16} fill="#fff" stroke={OUT} strokeWidth={4} />
          <circle cx={-210} cy={240} r={10} fill="#fff" stroke={OUT} strokeWidth={4} />
          <FaceDisc c="shoshurG" f={f} x={0} y={0} r={150} s={1.7} id="fd73" expr="angry" look={-0.6} ring="#fff" />
          <text x={0} y={205} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#fff3c4" stroke={OUT} strokeWidth={8} paintOrder="stroke">ওরা কী ভাবব?</text>
        </g>}
      </svg>,
      cam: camLerp(t, b[2], b[3], { z: 1.25, x: 900, y: 860 }, { z: 1.05, x: 980, y: 620 }),
      vignette: 0.85,
    };
  }

  // 7.4 he crosses her slot out
  if (k === 3) {
    const sp = lin(t, L[3].s + 0.1, L[3].s + 0.9);
    const sp2 = lin(t, L[3].s + 0.7, L[3].s + 1.4);
    const y5 = -280 + 5 * 74;
    const tipX = LX + (-200 + 300 * (sp2 > 0 ? sp2 : sp)) * LS, tipY = LY + y5 * LS;
    return {
      set: <Desk><NameList x={LX} y={LY} s={LS} names={NAMES} p={1} blankAt={5} blankP={1} /></Desk>,
      fx: <g>
        <g transform={`translate(${LX} ${LY}) scale(${LS}) rotate(-1.5)`}>
          <path d={`M-210 ${y5 - 14} L${-210 + 320 * sp} ${y5 + 6}`} stroke="#1d2a6b" strokeWidth={10} strokeLinecap="round" />
          {sp2 > 0 && <path d={`M-210 ${y5 + 12} L${-210 + 320 * sp2} ${y5 - 8}`} stroke="#1d2a6b" strokeWidth={10} strokeLinecap="round" />}
        </g>
        {t < L[3].s + 1.6 && <Pen x={tipX + 6} y={tipY - 10} s={0.9} rot={28 + Math.sin(t * 26) * 4} />}
      </g>,
      cam: camLerp(t, b[3], b[4], { z: 1.3, x: 900, y: 860 }, { z: 1.38, x: 900, y: 860 }),
      vignette: 0.95,
      over: cold(0.12),
    };
  }

  // 7.5 amma sees the card: "বুবুর নামটা কই?"
  const look = sub(L[4], 0.7);
  return {
    set: <Room f={f} />,
    actors: [
      AO(1000, { pose: 'sit', y: 880, armR: 'hold', itemR: 'card', expr: t > look ? 'sad' : 'neutral', look: 1, lookY: t < qs(L, 4, 0) - 0.3 ? 0.7 : 0 }),
      BJ(1420, { flip: true, expr: t > qs(L, 4, 1) - 0.2 ? 'awkward' : 'neutral', look: t > qe(L, 4, 1) + 0.3 ? -0.2 : -1, lookY: t > qe(L, 4, 1) + 0.3 ? 0.8 : 0, armR: t > qs(L, 4, 1) - 0.3 ? 'scratch' : 'down' }),
    ],
    says: [...Q(L, 4, 0, 'amma'), ...Q(L, 4, 1, 'bhai')],
    cam: t < look
      ? camLerp(t, b[4], look, { z: 1.08, x: 1180, y: 640 }, { z: 1.15, x: 1200, y: 620 })
      : camLerp(t, look, L[4].e + 1.6, { z: 1.3, x: 1020, y: 640 }, { z: 1.9, x: 1000, y: 610 }),
    vignette: t > look ? 0.25 * lin(t, look, look + 2) : 0,
  };
};
