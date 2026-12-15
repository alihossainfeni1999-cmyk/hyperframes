import React from 'react';
import { SceneFn, sub, walk, mv, seg } from './u';
import { RoomSet, TinHouseSet } from '../Sets';
import { Chouki } from '../Sets2';
import { KText, SFX, EndCard } from '../Inserts';
import { camLerp } from '../Stage';
import { Trunk, Khata, Spot, WEnv, CoachingSet, FaceDisc, SubCard, SchoolBag } from '../Props';
import { clamp, popIn, rnd, lerp } from '../lib';
import { B, Q, BT, BJ, X, OUT, BN, lin, qs, qe, warm, cold } from './c';

const BD = '০১২৩৪৫৬৭৮৯';
export const bn = (n: number) => String(n).replace(/\d/g, (d) => BD[+d]);
/** Indian grouping in Bengali digits: 572000 -> ৫,৭২,০০০ */
export const bnMoney = (n: number) => {
  const s = String(Math.round(n));
  const last = s.slice(-3), rest = s.slice(0, -3);
  const g = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last : last;
  return g.replace(/\d/g, (d) => BD[+d]);
};

const MONTHS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];

const Room: React.FC<{ f: number; open: number }> = ({ f, open }) => (
  <g>
    <RoomSet f={f} tin window door />
    <Chouki x={1200} w={460} />
    <SchoolBag x={1100} y={898} s={0.48} dust={1} />
    <Trunk x={560} s={0.9} open={open} />
  </g>
);

/* the notebook as he finds it: old lines + (optionally) the fresh line on the right page */
const Book: React.FC<{ t: number; old: number; fresh: number; f: number }> = ({ t, old, fresh, f }) => {
  const FL = ['আমার ভাই', 'ইঞ্জিনিয়ার হইছে।', 'আমার স্বপ্ন সফল।'];
  const tot = FL.reduce((a, s) => a + [...s].length, 0);
  let acc = 0;
  return (
    <g>
      <Khata x={960} y={520} s={1.15} lines={[{ t: 'আমি বড় হইয়া', p: old * 2, size: 50 }, { t: 'শিক্ষক হমু।', p: old * 2 - 1, size: 50 }]} date="ক্লাস সেভেন — বুবু" />
      <g transform="translate(960 520) scale(1.15)">
        {FL.map((l, i) => {
          const ch = [...l];
          const a = acc / tot; acc += ch.length; const b2 = acc / tot;
          const p = clamp((fresh - a) / (b2 - a));
          if (p <= 0) return null;
          return <g key={i}>
            <text x={210} y={-150 + i * 96} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={44} fill="#0b3ea8" style={{ fontStyle: 'italic' }}>{ch.slice(0, Math.ceil(ch.length * p)).join('')}</text>
            {/* wet ink shine */}
            {fresh >= 1 && <ellipse cx={150 + i * 30 + Math.sin(t * 2 + i) * 30} cy={-164 + i * 96} rx={18} ry={4} fill="#fff" opacity={0.5 + 0.3 * Math.sin(t * 4 + i)} />}
          </g>;
        })}
      </g>
    </g>
  );
};

export const S10: SceneFn = (t, f, L) => {
  const b = [0, B(L, 1), B(L, 2), B(L, 3), B(L, 4)];
  const k = seg(t, b);

  // 10.1 she went home; he opens her trunk; the first page
  if (k <= 0) {
    const home = sub(L[0], 0.2), page = qs(L, 0) - 0.6;
    if (t < home) {
      const w = walk(t, 0, home, 1500, 820);
      return {
        set: <TinHouseSet f={f} hens />,
        actors: [BT(w.x, { flip: true, walking: w.walking, expr: 'smile', look: -1 })],
        cam: camLerp(t, 0, home, { z: 1.0 }, { z: 1.06, x: 1000, y: 560 }),
      };
    }
    if (t < page) {
      const w = walk(t, home, home + 1.8, 1400, 780);
      const open = lin(t, home + 2.2, home + 3.2);
      const found = t > home + 3.6;
      return {
        set: <Room f={f} open={open} />,
        actors: [BJ(w.x, { flip: true, walking: w.walking, armR: open > 0 ? (found ? 'hold' : 'give') : 'down', itemR: found ? 'notebook' : undefined, expr: found ? 'sad' : 'neutral', lookY: open > 0 ? 0.7 : 0 })],
        fx: <SFX t={t} at={home + 2.2} dur={1} text="ক্যাঁচ…" x={560} y={640} size={44} />,
        cam: camLerp(t, home, page, { z: 1.1, x: 900, y: 600 }, { z: 1.35, x: 720, y: 660 }),
      };
    }
    return {
      set: <Spot glow="#6b5236" />,
      fx: <Book t={t} f={f} old={lin(t, qs(L, 0) - 0.1, qe(L, 0) + 0.2)} fresh={0} />,
      cam: camLerp(t, page, b[1], { z: 1.3, x: 720, y: 420 }, { z: 1.15, x: 760, y: 440 }),
      vignette: 0.5,
      over: warm(0.08),
    };
  }

  // 10.2 a fresh line underneath — the ink still wet
  if (k === 1) {
    const fr = lin(t, qs(L, 1), qe(L, 1));
    return {
      set: <Spot glow="#6b5236" />,
      fx: <Book t={t} f={f} old={1} fresh={fr} />,
      over: <>{warm(0.1)}<svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><KText t={t} at={qe(L, 1) + 0.2} text="সদ্য লেখা — কালি এখনো তাজা" x={960} y={980} size={42} bg="#fffaf0" color="#1b120c" /></svg></>,
      cam: camLerp(t, b[1], b[2], { z: 1.25, x: 1180, y: 440 }, { z: 1.1, x: 1080, y: 480 }),
      vignette: 0.5,
    };
  }

  // 10.3 the empty envelopes: every month, dated, the amount written
  if (k === 2) {
    const N = 24;
    const z = lerp(1.18, 0.92, lin(t, b[2] + 1, L[2].e));
    return {
      set: <Spot glow="#5b4636" />,
      fx: <g>
        {Array.from({ length: N }).map((_, i) => {
          const at = b[2] + 0.4 + i * ((L[2].e - b[2] - 2.6) / N);
          if (t < at) return null;
          const col = i % 6, row = Math.floor(i / 6);
          const x = 330 + col * 252, y = 230 + row * 170;
          const yr = 2012 + Math.floor(i / 3);
          const amt = 4200 + Math.round((i / (N - 1)) * 7800 / 100) * 100;
          const p = popIn(t, at, 0.3);
          return <g key={i} transform={`translate(${x} ${y + (1 - p) * -40}) scale(${p})`}>
            <WEnv x={0} y={0} s={0.78} rot={(rnd(i) - 0.5) * 8} date={`৩১ ${MONTHS[(i * 5) % 12]} ${bn(yr).slice(2)}`} amt={`৳${bnMoney(amt)}`} />
          </g>;
        })}
        <KText t={t} at={sub(L[2], 0.55)} text="প্রতি মাসের শেষ তারিখ" x={960} y={960} size={44} bg="#fffaf0" color="#1b120c" />
      </g>,
      cam: { z, x: 960, y: lerp(330, 520, lin(t, b[2] + 1, L[2].e)) },
      vignette: 0.6,
    };
  }

  // 10.4 he adds them up: ৫,৭২,০০০ টাকা
  if (k === 3) {
    const p = lin(t, b[3] + 0.3, sub(L[3], 0.85));
    const e = 1 - Math.pow(1 - p, 3);
    const v = Math.round((572000 * e) / 100) * 100;
    const done = p >= 1;
    return {
      set: <Spot glow="#6b4a32" />,
      fx: <g>
        {Array.from({ length: 14 }).map((_, i) => <WEnv key={i} x={960 + (rnd(i) - 0.5) * 140} y={820 - i * 9} s={0.9} rot={(rnd(i + 4) - 0.5) * 14} />)}
        <g transform={`translate(960 430) scale(${done ? 1 + 0.06 * popIn(t, sub(L[3], 0.85), 0.4) : 1})`}>
          <rect x={-520} y={-110} width={1040} height={200} rx={26} fill="#fffaf0" stroke={OUT} strokeWidth={7} />
          <text x={0} y={40} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={124} fill={done ? '#b8442f' : '#1b120c'}>{bnMoney(v)} টাকা</text>
        </g>
        <text x={960} y={240} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={44} fill="#fff3c4" stroke={OUT} strokeWidth={8} paintOrder="stroke">সবগুলা খাম যোগ করলে</text>
      </g>,
      cam: camLerp(t, b[3], b[4], { z: 1.0 }, { z: 1.12, x: 960, y: 480 }),
      vignette: 0.55,
    };
  }

  // 10.5 he still keeps the notebook; "বুবুর খাম বৃত্তি"
  const sign = qs(L, 4) - 0.4;
  if (t < sign - 1.2) {
    return {
      set: <Spot glow="#6b5236" />,
      actors: [BJ(960, { armR: 'hold', itemR: 'notebook', expr: 'smile', lookY: 0.6 })],
      cam: camLerp(t, b[4], sign - 1.2, { z: 1.3, x: 960, y: 560 }, { z: 1.45, x: 960, y: 540 }),
      vignette: 0.5,
      over: warm(0.1),
    };
  }
  const g1 = walk(t, sign + 0.6, L[4].e - 0.4, -150, 760);
  const g2 = walk(t, sign + 1.2, L[4].e + 0.4, -150, 560);
  return {
    set: <CoachingSet f={f} signP={lin(t, sign, sign + 0.8)} />,
    actors: [
      X('girlA', g1.x, { walking: g1.walking, itemR: 'bag', armR: 'hold', expr: 'happy', s: 0.8 }),
      X('girlB', g2.x, { walking: g2.walking, itemR: 'bag', armR: 'hold', expr: 'smile', s: 0.8 }),
      BJ(1500, { flip: true, expr: 'smile', look: -1 }),
    ],
    cam: camLerp(t, sign - 1.2, B(L, 4) + 30, { z: 1.0 }, { z: 1.0 }),
  };
};

/* ═════ 11: the question + subscribe ═════ */
export const S11: SceneFn = (t, f, L) => {
  if (t < L[1].s - 0.4) {
    const q2 = sub(L[0], 0.5);
    return {
      set: <Spot glow="#6b4a32" />,
      fx: <g>
        <g transform={`translate(600 470) scale(${popIn(t, L[0].s - 0.6, 0.5)})`}><FaceDisc c="bubuT" f={f} x={0} y={0} r={190} s={2.1} id="fd111" expr="smile" ring="#f3e7cc" /></g>
        <g transform={`translate(1320 470) scale(${popIn(t, L[0].s - 0.3, 0.5)})`}><FaceDisc c="bhai" f={f} x={0} y={0} r={190} s={2.1} id="fd112" expr="sad" ring="#f3e7cc" /></g>
        <text x={960} y={500} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={150} fill="#fff3c4" stroke={OUT} strokeWidth={12} paintOrder="stroke" opacity={lin(t, L[0].s, L[0].s + 0.5)}>?</text>
      </g>,
      over: <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <KText t={t} at={L[0].s} until={q2 - 0.1} text="ভাই-বোনের কোন ত্যাগটা আজও ভুলেন নাই?" x={960} y={880} size={50} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={q2} text="পরিবারের কারো পরিচয় নিয়া লজ্জা পাইছেন?" x={960} y={880} size={50} bg="#fffaf0" color="#1b120c" />
      </svg>,
      vignette: 0.6,
    };
  }
  // they walk away together; end card
  const w = walk(t, L[1].s + 0.5, L[1].e + 2.2, 0, 900);
  const fade = lin(t, L[1].e + 0.6, L[1].e + 2.0);
  return {
    set: <CoachingSet f={f} />,
    actors: [
      BJ(820 + w.x, { walking: w.walking, expr: 'smile', look: 1 }),
      BT(1060 + w.x, { walking: w.walking, expr: 'smile', look: -0.6 }),
    ],
    cam: camLerp(t, L[1].s - 0.4, L[1].e + 2.4, { z: 1.0 }, { z: 1.04, x: 1000, y: 540 }),
    over: <>
      <div style={{ position: 'absolute', inset: 0, background: '#120b07', opacity: fade * 0.85 }} />
      <SubCard t={t} at={L[1].s} f={f} />
      <EndCard t={t} at={L[1].e + 1.0} />
    </>,
  };
};
