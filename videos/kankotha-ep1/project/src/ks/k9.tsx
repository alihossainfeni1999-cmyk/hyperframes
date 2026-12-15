import React from 'react';
import { SceneFn, walk } from '../scenes/u';
import { Void, TeaStallSet, Bench } from '../Sets';
import { Chouki } from '../Sets2';
import { MohajonRoom, Ticket } from '../Sets3';
import { KText, SFX, MoneyFly, DeedCard } from '../Inserts';
import { clamp } from '../lib';
import { lin } from '../scenes/c';
import { JS, AM, HL, X, QQ, ss, se, sb, pick } from './k';

export const S9: SceneFn = (t, f, L) => {
  const q1 = QQ(L, 1);
  return pick(t, [
    // 9.0 the return ticket, unused
    [0, () => ({
      set: <Void />,
      vignette: 0.85,
      fx: <g><Ticket x={960} y={480} s={1.1} rot={3} /><path d="M640 360 L1280 600 M1280 360 L640 600" stroke="#c0392b" strokeWidth={16} strokeLinecap="round" opacity={lin(t, ss(L, 0, 0) + 0.6, ss(L, 0, 0) + 1)} /><KText t={t} at={ss(L, 0, 0) + 0.3} text="ফিরতি টিকেট" x={960} y={780} size={56} bg="#fffaf0" color="#1b120c" /></g>,
    })],
    // 9.1 paying the last 40,000; deed to amma; she presses it to her chest
    [sb(L, 0, 1), () => {
      const a = ss(L, 0, 1);
      const handed = t > a + 3.2;
      const hug = t > ss(L, 0, 2);
      return {
        set: <g><MohajonRoom f={f} /><Chouki x={1240} w={420} /></g>,
        actors: [
          HL(1240, { pose: 'sit', y: 870, flip: true, expr: 'awkward', armR: t < a + 2 ? 'reach' : 'down', look: -1 }),
          JS(820, { flip: handed, armR: t < a + 1.6 || (handed && !hug) ? 'give' : 'down', expr: 'neutral', look: handed ? -1 : 1 }),
          AM(500, { armR: hug ? 'hug' : handed ? 'reach' : 'down', armL: hug ? 'hug' : undefined, expr: hug ? 'cry' : 'worry', look: 1 }),
        ],
        fx: <g>
          <MoneyFly t={t} at={a + 0.2} dur={1.6} x0={880} y0={620} x1={1180} y1={640} n={5} />
          <KText t={t} at={a + 0.2} until={a + 2.6} text="বাকি ৪০,০০০ — শোধ" x={960} y={170} size={56} bg="#fffaf0" color="#1b5e20" />
          {t > a + 2.4 && !hug && <g transform={`translate(${handed ? 600 : 900} 600) scale(0.32)`}><DeedCard t={t} at={a + 2.4} x={0} y={0} title="ভিটার কাগজ" name="জসিম" /></g>}
          {hug && <g transform="translate(500 640) scale(0.22)"><DeedCard t={t} at={0} x={0} y={0} title="ভিটার কাগজ" name="জসিম" /></g>}
          <KText t={t} at={ss(L, 0, 2) + 1.2} text="শব্দ না কইরা…" x={500} y={300} size={48} bg="#fffaf0" color="#1b120c" />
        </g>,
      };
    }],
    // 9.2 Friday tea stall
    [sb(L, 1, 0), () => {
      const a = ss(L, 1, 0);
      const w = walk(t, a, a + 1.8, 1900, 1380);
      const smirk = t > ss(L, 1, 1) && t < ss(L, 1, 2) + 1;
      const silent = t > ss(L, 1, 3);
      return {
        set: <g><TeaStallSet f={f} /><Bench x={760} w={640} /></g>,
        actors: [
          X('oK1', 560, { pose: 'sit', y: 900, expr: silent ? 'shock' : smirk ? 'smile' : 'neutral', look: 1, armR: 'hold', itemR: 'cup' }),
          X('oK2', 760, { pose: 'sit', y: 900, expr: silent ? 'shock' : 'neutral', look: 1 }),
          X('oK3', 960, { pose: 'sit', y: 900, expr: silent ? 'awkward' : smirk ? 'happy' : 'neutral', look: 1, armR: smirk ? 'cover' : undefined }),
          X('oK5', 1120, { flip: false, expr: silent ? 'shock' : 'neutral', look: 1 }),
          JS(w.x, { flip: true, walking: w.walking, armR: t > ss(L, 1, 2) ? 'point' : 'hold', itemR: t > ss(L, 1, 2) ? undefined : 'cup', expr: t > ss(L, 1, 2) ? 'angry' : 'neutral', look: -1 }),
        ],
        says: q1,
        fx: <g>
          <KText t={t} at={a + 0.2} until={se(L, 1, 0) + 0.3} text="পরের শুক্রবার" x={960} y={150} size={56} bg="#fffaf0" color="#1b120c" />
          <SFX t={t} at={ss(L, 1, 2) + 0.3} dur={1} text="ঠক!" x={1300} y={700} size={56} />
          <KText t={t} at={ss(L, 1, 3)} until={se(L, 1, 3) + 0.4} text="দোকান চুপ" x={960} y={150} size={56} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={ss(L, 1, 6)} text="আর কেউ হাসে নাই" x={960} y={150} size={56} bg="#fffaf0" color="#1b120c" />
        </g>,
      };
    }],
  ]);
};
