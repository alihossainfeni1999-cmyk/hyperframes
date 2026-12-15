import React from 'react';
import { SceneFn } from '../scenes/u';
import { TinHouseSet, OmanRoomSet, RoomSet } from '../Sets';
import { BuildSet } from '../Sets3';
import { Hurricane } from '../Props';
import { KText, SFX } from '../Inserts';
import { lin } from '../scenes/c';
import { JS, JW, LK, AM, HL, QQ, ss, se, sb, pick, Split, Acts, talkingNow, CU, withCU } from './k';

export const S4: SceneFn = (t, f, L) => withCU(t, [
  // close-up: Lucky's bare ear, no earring
  [ss(L, 1, 4) - 0.1, se(L, 1, 4) + 1.0, () => { const c = CU({ c: 'lucky', f, t, expr: 'tired', look: -1, x: 900, bg: ['#5a4a3a', '#1a120c'] }); return { ...c, fx: <g><g><ellipse cx={736} cy={478} rx={17} ry={24} fill="#eac9a3" stroke="#2a1b12" strokeWidth={4} /><circle cx={737} cy={490} r={3.5} fill="#7a4a35" /></g><circle cx={736} cy={480} r={70} fill="none" stroke="#e74c3c" strokeWidth={7} opacity={0.55 + 0.35 * Math.sin(f / 3)} /><KText t={t} at={ss(L, 1, 4)} text="কান খালি" x={1450} y={300} size={64} bg="#fff3c4" color="#c0392b" /></g> }; }],
], () => {
  const q0 = QQ(L, 0), q1 = QQ(L, 1);
  const anchors = { jasim: { x: 480, y: 470 }, lucky: { x: 1440, y: 560 }, amma: { x: 1440, y: 470 } };
  const tk = (who: string, says = q1) => talkingNow(says, who, t) && Math.floor(t * 8) % 2 === 0;
  return pick(t, [
    // 4.0 Halim threatens amma in the yard
    [0, () => ({
      set: <TinHouseSet f={f} hens />,
      actors: [
        AM(930, { expr: t > ss(L, 0, 1) ? 'worry' : 'neutral', look: 1, armR: t > ss(L, 0, 2) ? 'chest' : 'down' }),
        HL(1250, { flip: true, expr: 'angry', armR: t > ss(L, 0, 1) ? 'point' : 'down', look: -1 }),
      ],
      says: q0.filter((q) => q.who === 'halim'),
    })],
    // 4.1 Lucky tells him on the phone; long silence, then comfort
    [sb(L, 0, 3), () => ({
      set: <Split label={['মালয়েশিয়া', 'দেশ']} ax={960} bx={960}
        a={<g><BuildSet f={f} dusk /><Acts f={f} a={[JW(960, { armR: 'phone', itemR: 'phone', expr: t > ss(L, 0, 7) ? 'smile' : 'worry', look: 1 })]} /></g>}
        b={<g><RoomSet f={f} tin window night /><Hurricane x={700} y={760} f={f} s={0.7} /><Acts f={f} a={[LK(960, { armR: 'phone', itemR: 'phone', earring: true, expr: t > ss(L, 0, 6) ? 'smile' : 'sad', lookY: t < ss(L, 0, 6) ? 0.6 : 0, look: -1, talking: tk('lucky', q0) })]} /></g>} />,
      says: q0.filter((q) => q.who === 'lucky'),
      anchors,
      fx: <SFX t={t} at={ss(L, 0, 5)} dur={1.4} text="…" x={1440} y={420} size={90} rot={0} />,
    })],
    // 4.2 small changes on the video calls
    [sb(L, 1, 0), () => {
      const ammaOn = t > ss(L, 1, 7) - 0.2 && t < se(L, 1, 8) + 0.2;
      const ammaBack = t > ss(L, 1, 10) - 0.2;
      const right = ammaOn || ammaBack
        ? [AM(960, { armR: 'phone', itemR: 'phone', expr: t > ss(L, 1, 11) ? 'awkward' : 'smile', look: -1, talking: tk('amma') })]
        : [LK(960, { pose: 'sitGround', expr: t > ss(L, 1, 2) && t < ss(L, 1, 2) + 1.4 ? 'sleep' : 'tired', armR: t > ss(L, 1, 3) - 0.2 ? 'lap' : 'down', armL: t > ss(L, 1, 3) - 0.2 ? 'lap' : 'down', earring: t < ss(L, 1, 4) - 0.3, look: -1, talking: tk('lucky') })];
      return {
        set: <Split label={['মালয়েশিয়া', 'দেশ']} ax={560} bx={960}
          a={<g><OmanRoomSet f={f} /><Acts f={f} a={[JW(560, { armR: 'phone', itemR: 'phone', expr: t > ss(L, 1, 9) && t < se(L, 1, 10) ? 'smile' : t > ss(L, 1, 4) ? 'worry' : 'neutral', look: 1, talking: tk('jasim') })]} /></g>}
          b={<g><RoomSet f={f} tin window night /><Hurricane x={700} y={760} f={f} s={0.7} /><Acts f={f} a={right} /></g>} />,
        says: q1,
        anchors,
        fx: <g>
          <KText t={t} at={ss(L, 1, 0) + 0.2} until={se(L, 1, 1)} text="ছোট ছোট জিনিস বদলাইলো" x={960} y={150} size={54} bg="#fffaf0" color="#1b120c" />
          <SFX t={t} at={ss(L, 1, 2) + 0.1} dur={1.3} text="হাআআ…" x={1560} y={480} size={50} />
          {t > ss(L, 1, 4) && t < se(L, 1, 6) && <circle cx={1440 + 36} cy={540} r={40} fill="none" stroke="#e74c3c" strokeWidth={6} opacity={0.5 + 0.5 * Math.sin(f / 3)} />}
          <KText t={t} at={ss(L, 1, 4)} until={se(L, 1, 4) + 0.2} text="কান খালি" x={1440} y={250} size={54} bg="#fff3c4" color="#c0392b" />
          <KText t={t} at={ss(L, 1, 8) + 1.6} until={se(L, 1, 8) + 0.3} text="+ ৳২০০ — কেরোসিন" x={1440} y={150} size={46} bg="#fff3c4" color="#1b120c" />
          {lin(t, 0, 1) >= 0 && null}
        </g>,
      };
    }],
  ]);
});
