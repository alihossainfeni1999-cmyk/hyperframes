import React from 'react';
import { SceneFn, walk, mv } from '../scenes/u';
import { TinHouseSet, Plane, MangoTree } from '../Sets';
import { YardNight, NightSky } from '../Sets2';
import { BuildSet, FieldNight, ShedOut } from '../Sets3';
import { Hurricane, FaceDisc } from '../Props';
import { KText, SFX, Phone, CallScreen } from '../Inserts';
import { Actor } from '../Puppet';
import { clamp, lerp } from '../lib';
import { lin, cold } from '../scenes/c';
import { JS, JW, LC, JM, AM, X, QQ, ss, se, sb, pick, SilDefs } from './k';

export const S1: SceneFn = (t, f, L) => pick(t, [
  // 1.0 tubewell gossip: Jamila whispers to the women
  [0, () => ({
    set: <TinHouseSet f={f} hens />,
    actors: [
      JM(560, { flip: true, expr: 'smile', look: -1, armR: t > 1 ? 'cover' : 'down' }),
      X('sharmin', 300, { expr: t > 3.5 ? 'shock' : 'neutral', look: 1 }),
      X('rahela', 180, { expr: 'worry', look: 1, s: 0.96 }),
      X('apa', 760, { flip: true, expr: t > 5 ? 'shock' : 'neutral', look: -1, s: 0.97 }),
    ],
    says: QQ(L, 0),
    fx: <SFX t={t} at={ss(L, 0, 1) + 1.6} dur={3.4} text="ফিসফিস…" x={560} y={420} size={50} />,
  })],
  // 1.1 2 a.m., whole village asleep; Lucky slips out of the door
  [sb(L, 0, 2), () => {
    const w = walk(t, ss(L, 0, 4) + 1.2, se(L, 0, 4) + 0.2, 935, 1560);
    return {
      set: <g><YardNight f={f} /><MangoTree x={1580} y={760} s={0.9} f={f} /></g>,
      actors: t > ss(L, 0, 4) - 0.1 ? [LC(w.x, { walking: w.walking, expr: 'worry', look: t < ss(L, 0, 4) + 1.2 ? -1 : 1, armR: 'head', op: clamp(1 - lin(w.x, 1380, 1560)) })] : [],
      fx: <g>
        <KText t={t} at={ss(L, 0, 2)} until={se(L, 0, 3) + 0.3} text="রাইত ২টা" x={960} y={220} size={70} bg="#fffaf0" color="#1b120c" />
        <SFX t={t} at={ss(L, 0, 4)} dur={1.2} text="খুট" x={1010} y={520} size={56} />
        <KText t={t} at={ss(L, 0, 5)} until={se(L, 0, 5) + 0.3} text="প্রতি রাইতে" x={960} y={220} size={70} bg="#fffaf0" color="#1b120c" />
      </g>,
    };
  }],
  // 1.2 Jasim on the 14th floor, Malaysia, night
  [sb(L, 0, 6), () => ({
    set: <BuildSet f={f} night />,
    actors: [JW(960, { expr: 'tired', look: 0.6, lookY: 0.5, armR: 'hold', itemR: 'none' })],
    fx: <KText t={t} at={ss(L, 0, 6) + 1.5} text="মালয়েশিয়া" x={960} y={180} size={60} bg="#fffaf0" color="#1b120c" />,
  })],
  // 1.3 the news reaches his phone
  [sb(L, 1, 0), () => ({
    set: <BuildSet f={f} night />,
    actors: [JW(700, { expr: t > ss(L, 1, 0) + 0.8 ? 'shock' : 'worry', armR: 'phone', itemR: 'phone', look: 0.5 })],
    fx: <g>
      <SFX t={t} at={ss(L, 1, 0) - 0.1} dur={1.0} text="ভ্রর ভ্রর" x={780} y={380} size={50} />
      <Phone x={1300} y={520} s={0.8} id="p11"><CallScreen name="পলাশ" sub="দেশ থেকে…" f={f} face={<FaceDisc c="palash" f={f} x={150} y={190} r={93} s={1.5} id="fdp11" />} /></Phone>
    </g>,
  })],
  // 1.4 flies home without telling anyone
  [sb(L, 1, 1), () => {
    const p = lin(t, ss(L, 1, 1), se(L, 1, 1) + 0.3);
    return {
      set: <NightSky f={f} />,
      fx: <g><Plane x={lerp(1900, 100, p)} y={lerp(260, 420, p)} s={0.9} flip /><KText t={t} at={ss(L, 1, 1) + 0.3} text="কাউরে না জানাইয়া" x={960} y={820} size={64} bg="#fffaf0" color="#1b120c" /></g>,
    };
  }],
  // 1.5 outside the door with the crack of light (don't reveal inside)
  [sb(L, 1, 2), () => {
    const w = walk(t, ss(L, 1, 2), ss(L, 1, 2) + 2.6, 1500, 1110);
    return {
      set: <ShedOut f={f} />,
      actors: [JS(w.x, { flip: true, walking: w.walking, expr: t > ss(L, 1, 2) + 4 ? 'shock' : 'worry', look: -1 })],
    };
  }],
  // 1.6 narrator on screen, field at night
  [sb(L, 2, 0), () => ({
    set: <FieldNight f={f} />,
    actors: [JS(960, { expr: 'worry', armR: 'open', talking: true, look: 0 })],
    fx: <KText t={t} at={ss(L, 2, 0) + 0.2} text="সবচাইতে অদ্ভুত কথা…" x={960} y={220} size={62} bg="#fffaf0" color="#1b120c" />,
  })],
  // 1.7 Lucky far ahead, Jasim following; a lantern glow behind him
  [sb(L, 2, 1), () => {
    const a = ss(L, 2, 1);
    const lx = mv(t, a, se(L, 2, 3), 1450, 1800), jx = mv(t, a, se(L, 2, 2), 900, 1150);
    const turn = t > ss(L, 2, 3) - 0.1;
    const gx = mv(t, a + 1.5, se(L, 2, 3), -150, 380);
    const glow = clamp(lin(t, a + 1.2, a + 2.6));
    return {
      set: <g><FieldNight f={f} /><SilDefs /></g>,
      actors: [
        LC(lx, { s: 0.7, y: 880, walking: true, op: clamp(1 - lin(lx, 1700, 1800)) }),
        JS(jx, { walking: !turn && t < se(L, 2, 2), flip: turn, expr: turn ? 'shock' : 'worry', look: turn ? 1 : 0, y: 905 }),
      ],
      front: <g opacity={glow}>
        <g filter="url(#sil)"><Actor c="amma" x={gx} y={905} frame={f} walking={t < se(L, 2, 3)} armR="hold" /></g>
        <Hurricane x={gx + 62} y={790 + Math.sin(f / 5) * 6} f={f} s={0.7} />
      </g>,
      fx: turn ? <SFX t={t} at={ss(L, 2, 3)} dur={2.3} text="!" x={jx} y={400} size={90} rot={0} /> : null,
      over: turn ? cold(0.22 * lin(t, ss(L, 2, 3), ss(L, 2, 3) + 0.6)) : null,
    };
  }],
]);
