import React from 'react';
import { SceneFn } from '../scenes/u';
import { OmanRoomSet, RoomSet, Void } from '../Sets';
import { BuildSet, Shot } from '../Sets3';
import { Hurricane } from '../Props';
import { KText, MoneyFly, IconCard, Icons } from '../Inserts';
import { Actor } from '../Puppet';
import { clamp, lerp } from '../lib';
import { lin } from '../scenes/c';
import { JW, LK, X, ss, se, sb, pick, Split, Acts, Board } from './k';

export const S3: SceneFn = (t, f, L) => pick(t, [
  // 3.0 the loan never got paid: Jasim tying rebar
  [0, () => ({
    set: <BuildSet f={f} />,
    actors: [JW(820, { expr: 'tired', armR: 'hold', armL: 'hold', lookY: 0.6, nod: Math.sin(f / 6) * 3 }), X('w1', 1300, { flip: true, armR: 'hold', lookY: 0.6 })],
    fx: <KText t={t} at={ss(L, 0, 0) + 0.3} text="চার বছর — লোন শোধ হয় নাই" x={960} y={170} size={58} bg="#fffaf0" color="#1b120c" />,
  })],
  // 3.1 the money board
  [sb(L, 0, 1), () => ({
    set: <Void />,
    vignette: 0.8,
    fx: <g>
      <Board t={t} x={960} y={180} w={1100} rows={[
        { at: ss(L, 0, 1), l: 'মাসে বেতন', v: '১,২০০ রিংগিত' },
        { at: ss(L, 0, 2) + 0.6, l: 'দেশে পাঠাই', v: '৳ ২২,০০০', c: '#1b5e20' },
        { at: ss(L, 0, 3), l: 'মহাজনের সুদ', v: '− ৳ ৯,০০০', c: '#c0392b' },
        { at: ss(L, 0, 4), l: 'আসল ধার', v: '৳ ৩,০০,০০০', c: '#c0392b' },
      ]} />
      <MoneyFly t={t} at={ss(L, 0, 2) + 0.2} dur={1.6} x0={300} y0={900} x1={1600} y1={900} n={7} />
      <KText t={t} at={ss(L, 0, 4) + 1.0} text="যেমন আছিল, তেমনই" x={960} y={860} size={56} color="#fff3c4" rot={-3} />
    </g>,
  })],
  // 3.2 video call every night at ten: split screen
  [sb(L, 0, 5), () => {
    const smile = t > ss(L, 0, 7);
    return {
      set: <Split label={['মালয়েশিয়া', 'দেশ']} ax={560} bx={960}
        a={<g><OmanRoomSet f={f} acBroken /><Acts f={f} a={[JW(560, { armR: 'phone', itemR: 'phone', expr: smile ? 'smile' : 'tired', look: 1, talking: t > ss(L, 0, 6) && t < se(L, 0, 6) && Math.floor(t * 1.3) % 2 === 0 })]} />
          {/* sweat drops */}
          {[0, 1, 2].map((k) => { const p = (t * 0.6 + k * 0.33) % 1; return <path key={k} transform={`translate(${520 + k * 40} ${560 + p * 120})`} d="M0 -10 Q7 2 0 8 Q-7 2 0 -10 Z" fill="#9fd3f5" stroke="#2b6a9a" strokeWidth={1.5} opacity={1 - p} />; })}
        </g>}
        b={<g><RoomSet f={f} tin window night /><Hurricane x={720} y={760} f={f} s={0.7} /><Acts f={f} a={[LK(960, { pose: 'sitGround', earring: true, expr: smile ? 'smile' : 'happy', look: -1, talking: t > ss(L, 0, 6) && t < se(L, 0, 6) && Math.floor(t * 1.3) % 2 === 1 })]} />
          <g transform="translate(1180 760)"><rect x={-40} y={-80} width={80} height={140} rx={12} fill="#222" stroke="#000" strokeWidth={3} transform="rotate(-12)" /></g>
        </g>} />,
      fx: <KText t={t} at={ss(L, 0, 5) + 0.2} until={se(L, 0, 5) + 0.4} text="রাইত ১০টা — ভিডিও কল" x={960} y={140} size={52} bg="#fffaf0" color="#1b120c" />,
    };
  }],
  // 3.3 container room, twelve men
  [sb(L, 1, 0), () => ({
    set: <OmanRoomSet f={f} />,
    actors: [
      X('w2', 150, { pose: 'sit', y: 760, s: 0.8, expr: 'tired' }), X('w3', 560, { pose: 'sit', y: 760, s: 0.8, expr: 'tired', flip: true }),
      X('oK2', 1360, { pose: 'sit', y: 760, s: 0.8 }), X('oK4', 1720, { pose: 'sit', y: 760, s: 0.8, flip: true }),
      X('w1', 360, { s: 0.95 }), X('oK1', 1180, { s: 0.95, flip: true }),
      JW(820, { pose: 'sitGround', armR: 'eat', itemL: 'plate', armL: 'hold', expr: 'tired', lookY: 0.5 }),
      X('oK3', 1540, { pose: 'sitGround', s: 0.95, flip: true, armR: 'eat', expr: 'tired' }),
    ],
    fx: <g>
      <KText t={t} at={ss(L, 1, 0) + 0.8} until={se(L, 1, 0) + 0.3} text="একটা ঘরে ১২ জন" x={960} y={200} size={60} bg="#fffaf0" color="#1b120c" />
    </g>,
  })],
  // 3.4 meals: icon cards
  [sb(L, 1, 1), () => ({
    set: <Void />,
    vignette: 0.8,
    fx: <g>
      <IconCard t={t} at={ss(L, 1, 1)} x={480} y={500} label="সকাল — কিছু না" icon={Icons.choco()} strike={ss(L, 1, 1) + 1.1} />
      <IconCard t={t} at={ss(L, 1, 1) + 1.6} x={960} y={500} label="দুপুর — ভাত, ডাল" icon={<g><ellipse cx={0} cy={20} rx={110} ry={40} fill="#fff" stroke="#2b1d14" strokeWidth={5} /><ellipse cx={-20} cy={10} rx={60} ry={20} fill="#f5f0e0" /><ellipse cx={40} cy={16} rx={36} ry={14} fill="#e8b84a" /></g>} />
      <IconCard t={t} at={ss(L, 1, 1) + 3.2} x={1440} y={500} label="রাইত — সেই ডাল" icon={<g><ellipse cx={0} cy={20} rx={110} ry={40} fill="#fff" stroke="#2b1d14" strokeWidth={5} /><ellipse cx={30} cy={16} rx={50} ry={16} fill="#e8b84a" /></g>} />
      <KText t={t} at={ss(L, 1, 2) + 0.3} text="নাস্তা বাঁচাইয়া +৬০ রিংগিত → দেশে" x={960} y={880} size={52} bg="#fff3c4" color="#1b120c" />
    </g>,
  })],
  // 3.5 wallet photo of Lucky on the wedding day
  [sb(L, 1, 3), () => {
    const melt = lin(t, ss(L, 1, 4), se(L, 1, 4));
    return {
      set: <OmanRoomSet f={f} />,
      actors: [JW(1450, { pose: 'sit', y: 900, armR: 'hold', expr: t > ss(L, 1, 5) ? 'smile' : 'sad', look: -1, lookY: 0.3 })],
      fx: <g>
        <Shot x={760} y={500} s={1.25} rot={-4} id="wal" label="বিয়ার দিন"
          mark={melt > 0 ? <path d={`M170 -230 L${170 - 120 * melt} -230 Q${150 - 60 * melt} ${-190 + 40 * melt} 170 ${-230 + 140 * melt} Z`} fill="#8a6b3a" opacity={0.65} /> : null}>
          <rect x={-150} y={-210} width={300} height={360} fill="#e9a6a6" />
          <Actor c="lucky" x={0} y={260} s={1.25} frame={f} expr="smile" earring />
        </Shot>
        <KText t={t} at={ss(L, 1, 5) + 1.8} text="আর অল্প কয়টা দিন…" x={1280} y={260} size={52} bg="#fffaf0" color="#1b120c" />
      </g>,
    };
  }],
]);
