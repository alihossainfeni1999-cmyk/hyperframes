import React from 'react';
import { SceneFn, walk } from '../scenes/u';
import { Void } from '../Sets';
import { ShedIn } from '../Sets3';
import { Hurricane, FaceDisc } from '../Props';
import { KText } from '../Inserts';
import { clamp } from '../lib';
import { lin } from '../scenes/c';
import { JS, LK, JM, AM, X, QQ, ss, se, sb, pick, Board, Hand, Card, Acts, CU, withCU, talkingNow } from './k';
import { Machines } from './k7';

export const S8: SceneFn = (t, f, L) => {
  const qa = [...QQ(L, 0), ...QQ(L, 1), ...QQ(L, 3), ...QQ(L, 4)];
  const room = (o: { lantUp?: boolean; jamX?: number; jamStand?: boolean; jamWalk?: boolean; jamExpr?: any; jamArm?: any; lExpr?: any; lLook?: number; jExpr?: any; aExpr?: any; jLook?: number }) => ({
    set: <g><ShedIn f={f} /><Acts f={f} a={[
      X('sharmin', 260, { pose: 'sit', s: 0.9, lookY: 0.4, look: 1, expr: 'sad' }),
      X('rahela', 620, { pose: 'sit', s: 0.9, lookY: 0.4, look: 1, expr: 'sad' }),
      X('apa', 1300, { pose: 'sit', s: 0.9, look: -1, expr: 'sad' }),
      ...(o.jamStand ? [] : [JM(1660, { pose: 'sit', s: 0.9, flip: true, look: -1, expr: o.jamExpr ?? 'sad' })]),
    ]} /><Machines f={f} run={false} /></g>,
    actors: [
      ...(o.jamStand ? [JM(o.jamX ?? 1660, { flip: true, walking: o.jamWalk, look: -1, expr: o.jamExpr ?? 'sad', armR: o.jamArm })] : []),
      AM(440, { armR: o.lantUp ? 'hold' as const : 'down' as const, expr: o.aExpr ?? 'sad', look: 1 }),
      JS(780, { expr: o.jExpr ?? 'shock', look: o.jLook ?? 1 }),
      LK(1060, { flip: true, expr: o.lExpr ?? 'sad', lookY: o.lLook === undefined ? 0.8 : 0, look: o.lLook ?? -0.5 }),
    ],
    front: <Hurricane x={o.lantUp ? 498 : 530} y={o.lantUp ? 790 : 900} f={f} s={0.7} />,
    says: qa,
  });
  const cuSay = (who: string, c: ReturnType<typeof CU>, side: 'right' | 'left' = 'right') => ({ ...c, actors: c.actors!.map((a) => ({ ...a, id: who })), says: qa, anchors: { [who]: { x: side === 'right' ? 1260 : 660, y: 360, side } }, noBubble: false });
  return withCU(t, [
    // Lucky looks into his eyes for the first time
    [ss(L, 1, 2), ss(L, 1, 3) + 2.6, () => cuSay('lucky', CU({ c: 'lucky', f, t, expr: 'sad', look: -1, x: 760, bg: ['#6a6a5a', '#1c1f24'], talking: talkingNow(qa, 'lucky', t) && Math.floor(t * 8) % 2 === 0 }))],
    // amma with the lantern: "I never let her go alone"
    [ss(L, 3, 1) - 0.1, se(L, 3, 2), () => cuSay('amma', CU({ c: 'amma', f, t, expr: 'sad', x: 760, bg: ['#7a5a30', '#1c140c'], glow: true, lamp: true, armR: 'hold', talking: talkingNow(qa, 'amma', t) && Math.floor(t * 8) % 2 === 0 }))],
    // Jamila wipes her glasses, wet eyes, confesses
    [ss(L, 4, 1), se(L, 4, 2) + 0.3, () => cuSay('jamila', CU({ c: t < se(L, 4, 1) ? 'jamila' : 'jamilaG', f, t, expr: 'cry', armR: t < se(L, 4, 1) ? 'cover' : undefined, x: 760, bg: ['#6a6a5a', '#1c1f24'], tears: t > se(L, 4, 1), talking: talkingNow(qa, 'jamila', t) && Math.floor(t * 8) % 2 === 0 }))],
  ], () => pick(t, [
    // 8.0 Lucky explains with numbers
    [0, () => ({
      ...room({}),
      fx: <Board t={t} x={1540} y={110} w={680} rows={[
        { at: ss(L, 0, 1) + 0.3, l: 'দুল বেচা', v: '৳ ৬৫,০০০' },
        { at: ss(L, 0, 2), l: 'শোধ হইছে', v: '৳ ২,৬০,০০০', c: '#1b5e20' },
        { at: ss(L, 0, 3), l: 'বাকি', v: '৳ ৪০,০০০', c: '#c0392b' },
      ]} />,
    })],
    // 8.1 why at night
    [sb(L, 1, 0), () => room({ lExpr: t > ss(L, 1, 2) ? 'sad' : 'tired', lLook: t > ss(L, 1, 2) ? -1 : undefined, jExpr: 'worry' })],
    // 8.2 the fingertips
    [sb(L, 2, 0), () => {
      const open = lin(t, ss(L, 2, 1), se(L, 2, 1));
      const two = t > ss(L, 2, 3);
      return {
        set: <Void />,
        vignette: 0.85,
        fx: <g>
          <Hand x={two ? 640 : 960} y={420} s={1.4} skin="#e2b48c" wrap={1 - open} marks={lin(t, ss(L, 2, 2), ss(L, 2, 2) + 1)} label={two ? 'লাকির আঙুল' : undefined} />
          {two && <Hand x={1300} y={420} s={1.4} skin="#b98458" marks={1} label="আমার হাত — ১৪ তলার রড" flip />}
          <KText t={t} at={ss(L, 2, 2) + 1.5} until={se(L, 2, 2)} text="পুরান খোঁচার উপর নতুন খোঁচা" x={960} y={150} size={50} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={ss(L, 2, 4) + 0.3} text="ভার আমি একলা বইতাছি?" x={960} y={150} size={52} bg="#fffaf0" color="#1b120c" />
        </g>,
      };
    }],
    // 8.3 amma lifts the lantern
    [sb(L, 3, 0), () => ({
      ...room({ lantUp: true, aExpr: 'sad', jExpr: t > ss(L, 3, 4) ? 'cry' : 'shock', jLook: -1, lExpr: 'sad' }),
      fx: <g>
        {t > ss(L, 3, 4) && <circle cx={440} cy={820} r={70} fill="none" stroke="#e74c3c" strokeWidth={6} opacity={0.6} />}
        <KText t={t} at={ss(L, 3, 5)} text="১৪ মাস · প্রতি রাইতে" x={960} y={150} size={54} bg="#fffaf0" color="#1b120c" />
      </g>,
    })],
    // 8.4 Jamila stands, confesses
    [sb(L, 4, 0), () => {
      const w = walk(t, ss(L, 4, 0), se(L, 4, 0), 1660, 1300);
      const wipe = t > ss(L, 4, 1) && t < se(L, 4, 1);
      const rafi = t > ss(L, 4, 3) - 0.2 && t < se(L, 4, 4) + 0.3;
      return {
        ...room({ lantUp: true, jamX: w.x, jamStand: true, jamWalk: w.walking, jamExpr: t > ss(L, 4, 2) ? 'cry' : 'sad', jamArm: wipe ? 'cover' : undefined, jExpr: t > ss(L, 4, 8) ? 'sad' : 'shock', lExpr: 'sad' }),
        fx: rafi ? <g transform={`translate(1700 520) scale(${clamp((t - ss(L, 4, 3) + 0.2) / 0.4)})`}><FaceDisc c="karimY" f={f} x={0} y={0} r={120} s={1.6} id="fd84" expr="neutral" /><text y={170} textAnchor="middle" fontFamily="NotoBn" fontWeight={800} fontSize={40} fill="#fff3c4" stroke="#2b1d14" strokeWidth={8} paintOrder="stroke">রফিক · সৌদি · ৬ বছর</text></g> : null,
        over: <Card t={t} at={ss(L, 4, 9) + 0.6} top={110} size={46} lines={['সেও আমার মতোই —', 'এক প্রবাসীর পথ চাইয়া বইসা আছে']} />,
      };
    }],
  ]));
};
