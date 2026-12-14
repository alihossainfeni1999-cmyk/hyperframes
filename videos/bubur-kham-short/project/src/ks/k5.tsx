import React from 'react';
import { SceneFn, walk } from '../scenes/u';
import { TinHouseSet, TeaStallSet, OmanRoomSet, RoomSet, Void, Bench } from '../Sets';
import { YardNight } from '../Sets2';
import { BuildSet, Shot } from '../Sets3';
import { Hurricane, WallClock, FaceDisc } from '../Props';
import { KText, SFX, Phone, CallScreen } from '../Inserts';
import { Actor } from '../Puppet';
import { clamp } from '../lib';
import { lin, cold } from '../scenes/c';
import { JW, LK, LC, JM, PL, X, QQ, ss, se, sb, pick, Split, Acts, Card, talkingNow } from './k';

export const S5: SceneFn = (t, f, L) => {
  const q0 = QQ(L, 0), q1 = QQ(L, 1);
  const tk = (who: string, s = q0) => talkingNow(s, who, t) && Math.floor(t * 8) % 2 === 0;
  return pick(t, [
    // 5.0 Palash calls
    [0, () => ({
      set: <Split label={['মালয়েশিয়া', 'দেশ']} ax={960} bx={1250}
        a={<g><BuildSet f={f} /><Acts f={f} a={[JW(960, { armR: 'phone', itemR: 'phone', expr: t > ss(L, 0, 1) ? 'worry' : 'neutral', look: 1 })]} /></g>}
        b={<g><TinHouseSet f={f} hens={false} /><Acts f={f} a={[PL(1250, { armR: 'phone', itemR: 'phone', expr: 'awkward', look: -1, talking: tk('palash') || (t > ss(L, 0, 2) && Math.floor(t * 8) % 2 === 0) })]} /></g>} />,
      says: q0.filter((q) => q.who === 'palash'),
      anchors: { palash: { x: 1440, y: 470 } },
      fx: <KText t={t} at={ss(L, 0, 0) + 0.3} until={se(L, 0, 0)} text="চাচাতো ভাই পলাশ" x={1440} y={160} size={48} bg="#fffaf0" color="#1b120c" />,
    })],
    // 5.1 what Jamila saw: Lucky on the road at 2 a.m., Jamila peeping
    [sb(L, 0, 2), () => {
      const w = walk(t, ss(L, 0, 2), se(L, 0, 3), 1000, 1700);
      return {
        set: <YardNight f={f} />,
        actors: [JM(330, { expr: 'shock', look: 1, armR: 'cover' }), LC(w.x, { walking: w.walking, armR: 'head', op: clamp(1 - lin(w.x, 1550, 1700)) })],
        fx: <g><KText t={t} at={ss(L, 0, 2) + 0.3} until={se(L, 0, 2) + 0.4} text="রাইত ২টা" x={960} y={180} size={60} bg="#fffaf0" color="#1b120c" /><KText t={t} at={ss(L, 0, 3)} text="একদিন না, অনেকদিন" x={960} y={180} size={60} bg="#fffaf0" color="#1b120c" /></g>,
      };
    }],
    // 5.2 tea stall laughter
    [sb(L, 0, 4), () => ({
      set: <g><TeaStallSet f={f} /><Bench x={760} w={640} /></g>,
      actors: [
        X('oK1', 560, { pose: 'sit', y: 900, expr: 'happy', armR: 'hold', itemR: 'cup' }),
        X('oK2', 760, { pose: 'sit', y: 900, expr: 'happy', look: -1 }),
        X('oK3', 960, { pose: 'sit', y: 900, expr: 'smile', flip: true, id: 'tea' }),
        X('oK5', 1240, { flip: true, expr: 'happy', look: -1 }),
        JM(1500, { flip: true, expr: 'smile', look: -1 }),
      ],
      says: q0.filter((q) => q.who === 'tea'),
      fx: <SFX t={t} at={ss(L, 0, 4) + 0.3} dur={1.8} text="হা হা হা" x={700} y={430} size={58} />,
    })],
    // 5.3 Jasim on the beam, looks down, dizzy
    [sb(L, 0, 5), () => {
      const dz = t > ss(L, 0, 6);
      return {
        set: <BuildSet f={f} dusk />,
        actors: [JW(960, { pose: 'sit', y: 900, armR: 'phone', itemR: 'phone', expr: dz ? 'shock' : 'sad', lookY: dz ? 1 : 0.2, tilt: dz ? Math.sin(t * 3) * 6 : 0 })],
        fx: dz ? <SFX t={t} at={ss(L, 0, 6)} dur={2.2} text="মাথা ঘুরায়…" x={1220} y={440} size={52} /> : null,
      };
    }],
    // 5.4 the question
    [sb(L, 0, 7), () => ({
      set: <Void />,
      vignette: 0.85,
      fx: <g transform={`translate(960 330) scale(${clamp((t - ss(L, 0, 7)) / 0.5)})`}><FaceDisc c="jamilaG" f={f} x={0} y={0} r={170} s={2.2} id="fd54" expr="neutral" /></g>,
      over: <Card t={t} at={ss(L, 0, 7) + 3.4} top={600} size={58} lines={['জমিলা চাচি নিজে', 'রাইত দুইটায় জাইগা কি করে?']} />,
    })],
    // 5.5 two clocks
    [sb(L, 1, 0), () => ({
      set: <Void />,
      vignette: 0.8,
      fx: <g>
        <WallClock x={620} y={480} s={2} h={4} />
        <WallClock x={1300} y={480} s={2} h={2} />
        <KText t={t} at={ss(L, 1, 0)} text="মালয়েশিয়া" x={620} y={720} size={52} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={ss(L, 1, 0) + 1.2} text="দেশ" x={1300} y={720} size={52} bg="#fffaf0" color="#1b120c" />
      </g>,
    })],
    // 5.6 he calls, seven times, no answer
    [sb(L, 1, 1), () => {
      const n = Math.min(7, 1 + Math.floor(Math.max(0, t - ss(L, 1, 2)) / 0.28));
      const nn = t < ss(L, 1, 2) ? 1 : n;
      return {
        set: <OmanRoomSet f={f} />,
        actors: [JW(1350, { pose: 'sit', armR: 'phone', itemR: 'phone', expr: nn > 3 ? 'worry' : 'neutral', look: -1 })],
        fx: <g>
          <Phone x={620} y={520} s={0.95} id="p56"><CallScreen name="লাকি" sub={t > ss(L, 1, 3) ? 'কেউ ধরে না…' : 'রিং হচ্ছে…'} f={f} face={<FaceDisc c="lucky" f={f} x={150} y={190} r={93} s={1.5} id="fd56" />} /></Phone>
          <g transform="translate(860 230)"><circle r={60} fill="#c0392b" stroke="#2b1d14" strokeWidth={5} /><text y={22} textAnchor="middle" fontFamily="NotoBn" fontWeight={800} fontSize={64} fill="#fff">{'০১২৩৪৫৬৭'[nn]}</text></g>
        </g>,
      };
    }],
    // 5.7 morning: Lucky calls, sleepy voice; his first lie heard
    [sb(L, 1, 4), () => ({
      set: <Split label={['মালয়েশিয়া', 'দেশ']} ax={560} bx={960}
        a={<g><OmanRoomSet f={f} /><Acts f={f} a={[JW(560, { armR: 'phone', itemR: 'phone', expr: t > ss(L, 1, 6) ? 'sad' : 'worry', look: 1 })]} /></g>}
        b={<g><RoomSet f={f} tin window /><Acts f={f} a={[LK(960, { armR: 'phone', itemR: 'phone', expr: 'tired', look: -1, talking: tk('lucky', q1) })]} /></g>} />,
      says: q1,
      anchors: { lucky: { x: 1440, y: 470 } },
      fx: <KText t={t} at={ss(L, 1, 6) + 0.4} text="চার বছরে একটা মিছাও না… সেইদিন কইলো" x={960} y={150} size={46} bg="#fffaf0" color="#1b120c" />,
    })],
    // 5.8 screenshots on the bunk
    [sb(L, 2, 0), () => {
      const a1 = ss(L, 2, 1), a3 = ss(L, 2, 2), dark = lin(t, ss(L, 2, 3), se(L, 2, 4));
      const shotFace = (id: string, ear: boolean, wrap = false) => <g><rect x={-150} y={-210} width={300} height={360} fill="#c9b48e" /><Actor c="lucky" x={0} y={260} s={1.25} frame={f} expr="smile" earring={ear} />{wrap && <g><rect x={60} y={60} width={50} height={40} rx={10} fill="#f4efe2" stroke="#2b1d14" strokeWidth={3} /></g>}</g>;
      if (t < a1) return {
        set: <OmanRoomSet f={f} />,
        actors: [JW(1500, { lie: true, y: 515, s: 0.7, armR: 'phone', itemR: 'phone', expr: 'sad' })],
        fx: <Phone x={620} y={520} s={0.9} id="p58"><rect width={300} height={600} fill="#2d3e50" /><text x={150} y={60} textAnchor="middle" fontFamily="NotoBn" fontWeight={800} fontSize={30} fill="#fff">স্ক্রিনশট</text>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + (i % 2) * 140} y={90 + Math.floor(i / 2) * 160} width={120} height={140} rx={8} fill="#c9b48e" />)}</Phone>,
      };
      return {
        set: <Void />,
        vignette: 0.8,
        fx: <g>
          <Shot x={420} y={480} id="sh1" label="মার্চ" rot={-4}>{shotFace('a', true)}</Shot>
          {t > a1 + 1.2 && <Shot x={960} y={480} id="sh2" label="মে" rot={2} mark={<circle cx={36} cy={-40} r={30} fill="none" stroke="#e74c3c" strokeWidth={6} />}>{shotFace('b', false)}</Shot>}
          {t > a3 && <Shot x={1500} y={480} id="sh3" label="জুন" rot={-2} mark={<circle cx={85} cy={80} r={36} fill="none" stroke="#e74c3c" strokeWidth={6} />}>{shotFace('c', false, true)}</Shot>}
          {dark > 0 && <g stroke="#c0392b" strokeWidth={6} strokeDasharray="14 10" opacity={dark}><path d="M560 380 L820 380 M1100 380 L1360 380 M420 720 Q960 900 1500 720" /></g>}
          <KText t={t} at={ss(L, 2, 3) + 0.2} until={se(L, 2, 4)} text="সন্দেহ" x={960} y={930} size={70} color="#ff8a7a" />
        </g>,
        over: dark > 0 ? cold(0.25 * dark) : null,
      };
    }],
    // 5.9 one photo where she smiles: "I don't know this person"
    [sb(L, 2, 5), () => ({
      set: <Void />,
      vignette: 0.9,
      fx: <g>
        <Shot x={760} y={500} s={1.4} id="sh9" label="লাকি"><rect x={-150} y={-210} width={300} height={360} fill="#c9b48e" /><Actor c="lucky" x={0} y={260} s={1.25} frame={f} expr="happy" /></Shot>
        <g transform="translate(1400 540)"><FaceDisc c="jsmW" f={f} x={0} y={0} r={160} s={2.1} id="fd59" expr={t > ss(L, 2, 6) ? 'sad' : 'worry'} /></g>
        <KText t={t} at={ss(L, 2, 6) + 0.4} text="এই মানুষটারে আমি চিনি না" x={960} y={950} size={54} bg="#fffaf0" color="#1b120c" />
      </g>,
      over: cold(0.18),
    })],
  ]);
};
