import React from 'react';
import { SceneFn, walk, mv } from '../scenes/u';
import { Void, MangoTree, Plane } from '../Sets';
import { YardNight, NightSky } from '../Sets2';
import { BuildSet, FieldNight, VerandaNight, Ticket } from '../Sets3';
import { Hurricane, WallClock } from '../Props';
import { KText, SFX } from '../Inserts';
import { clamp, lerp } from '../lib';
import { lin, cold } from '../scenes/c';
import { JS, JW, LC, AM, SUP, QQ, ss, se, sb, pick, CU, withCU } from './k';

export const S6: SceneFn = (t, f, L) => withCU(t, [
  [ss(L, 0, 9) + 0.3, se(L, 0, 10) + 0.6, () => { const c = CU({ c: 'jsm', f, t, expr: 'teary', look: 0.4, lookY: 0.2, bg: ['#2b3a5a', '#0a0f1e'] }); return { ...c, fx: <g><KText t={t} at={ss(L, 0, 9) + 1.6} until={se(L, 0, 9)} text="আম্মা, আমি আইছি।" x={1500} y={300} size={54} bg="#fffaf0" color="#1b120c" /><KText t={t} at={ss(L, 0, 10)} text="দেই নাই।" x={1500} y={300} size={58} bg="#fffaf0" color="#1b120c" /></g> }; }],
], () => {
  const q0 = QQ(L, 0), q2 = QQ(L, 2);
  const yard = (extra?: React.ReactNode) => <g><YardNight f={f} /><MangoTree x={1560} y={760} s={0.9} f={f} />{extra}<VerandaNight f={f} /></g>;
  return pick(t, [
    // 6.0 supervisor on leave
    [0, () => ({
      set: <BuildSet f={f} />,
      actors: [JW(760, { expr: t > ss(L, 0, 1) ? 'neutral' : 'worry', look: 1 }), SUP(1180, { flip: true, armR: 'explain', expr: 'angry', look: -1 })],
      says: q0,
    })],
    // 6.1 the ticket that could have cut the loan
    [sb(L, 0, 2), () => ({
      set: <Void />,
      vignette: 0.8,
      fx: <g>
        <Ticket x={960} y={420} s={1.2} rot={-3} />
        <KText t={t} at={ss(L, 0, 3) + 0.5} text="মহাজনের লোন কমতো ৪২,০০০" x={960} y={760} size={52} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={ss(L, 0, 3) + 3.0} text="— গোয়েন্দাগিরিতে গেল" x={960} y={880} size={52} color="#ff8a7a" rot={-2} />
      </g>,
    })],
    // 6.2 secret flight home
    [sb(L, 0, 4), () => {
      const p = lin(t, ss(L, 0, 4), se(L, 0, 4) + 0.4);
      return { set: <NightSky f={f} />, fx: <g><Plane x={lerp(1900, 200, p)} y={lerp(300, 460, p)} s={0.8} flip /><KText t={t} at={ss(L, 0, 4)} text="কাউরে জানাই নাই" x={960} y={820} size={58} bg="#fffaf0" color="#1b120c" /></g> };
    }],
    // 6.3 midnight on the school veranda, watching his own house
    [sb(L, 0, 5), () => {
      const fear = t > ss(L, 0, 11);
      return {
        set: yard(),
        actors: [JS(200, { pose: 'sit', y: 880, expr: fear ? 'worry' : 'sad', look: 1, armR: t > ss(L, 0, 9) && t < se(L, 0, 9) ? 'reach' : 'lap' })],
        says: [{ who: 'jasim', s: ss(L, 0, 9) + 1.6, e: se(L, 0, 9), text: 'আম্মা, আমি আইছি।', thought: true }],
        fx: <g>
          <KText t={t} at={ss(L, 0, 5) + 0.4} until={se(L, 0, 5)} text="রাইত ১২টা — ইস্কুলের বারান্দা" x={1100} y={160} size={50} bg="#fffaf0" color="#1b120c" />
          <KText t={t} at={ss(L, 0, 6) + 0.6} until={se(L, 0, 6)} text="চার বছর পর" x={1100} y={160} size={56} bg="#fffaf0" color="#1b120c" />
          {t > ss(L, 0, 8) && t < se(L, 0, 8) && <circle cx={1210} cy={575} r={90} fill="none" stroke="#f2c14e" strokeWidth={6} opacity={0.7} />}
          <KText t={t} at={ss(L, 0, 10)} until={se(L, 0, 10) + 0.4} text="দেই নাই।" x={420} y={520} size={56} bg="#fffaf0" color="#1b120c" />
        </g>,
        over: fear ? cold(0.2 * lin(t, ss(L, 0, 11), ss(L, 0, 11) + 1)) : null,
      };
    }],
    // 6.4 one, one-thirty, one-fifty: the door latch; Lucky goes out
    [sb(L, 1, 0), () => {
      const a = ss(L, 1, 0), go = ss(L, 1, 2);
      const m = t < ss(L, 1, 0) + 1 ? 0 : t < ss(L, 1, 1) ? 30 : 50;
      const w = walk(t, go + 0.6, se(L, 1, 2) + 0.4, 935, 1500);
      return {
        set: yard(),
        actors: [
          JS(200, { pose: 'sit', y: 880, expr: t > ss(L, 1, 1) ? 'shock' : 'tired', look: 1 }),
          ...(t > go - 0.2 ? [LC(w.x, { walking: w.walking, armR: 'hold', itemR: 'bag', op: clamp(1 - lin(w.x, 1400, 1500)) })] : []),
        ],
        fx: <g>
          {t < go && <g><WallClock x={1100} y={260} s={1.3} h={1} m={m} /><KText t={t} at={a} text={m === 0 ? '১টা' : m === 30 ? 'দেড়টা' : '১:৫০'} x={1100} y={420} size={52} bg="#fffaf0" color="#1b120c" /></g>}
          <SFX t={t} at={ss(L, 1, 1) + 1.0} dur={1.3} text="খট!" x={1010} y={520} size={64} />
        </g>,
      };
    }],
    // 6.5 across the paddy aisle; shoes in hand; heartbeat
    [sb(L, 1, 3), () => {
      const a = ss(L, 1, 3);
      const lx = mv(t, a, se(L, 1, 5), 900, 1800), jx = mv(t, ss(L, 1, 4), se(L, 1, 5) + 2, -100, 700);
      return {
        set: <FieldNight f={f} />,
        actors: [LC(lx, { s: 0.75, y: 880, walking: true, armR: 'hold', itemR: 'bag', op: clamp(1 - lin(lx, 1700, 1800)) }), ...(t > ss(L, 1, 4) ? [JS(jx, { walking: true, y: 905, armR: 'hold', expr: 'worry' })] : [])],
        fx: <g>
          <KText t={t} at={a + 0.3} until={se(L, 1, 3)} text="পূর্ব পাড়ার দিকে →" x={1200} y={200} size={52} bg="#fffaf0" color="#1b120c" />
          <SFX t={t} at={ss(L, 1, 5)} dur={4} text={Math.floor(t * 2.4) % 2 ? 'ধুক' : 'ধুক ধুক'} x={jx + 60} y={470} size={56} rot={0} />
        </g>,
      };
    }],
    // 6.6 a light behind him; he turns; amma with the lantern: "hush, come"
    [sb(L, 2, 0), () => {
      const a = ss(L, 2, 0), turn = t > ss(L, 2, 2);
      const ax = mv(t, a, se(L, 2, 4), -120, 620);
      const lit = t > ss(L, 2, 3);
      const go = ss(L, 2, 6) + 0.6;
      const w = walk(t, go, se(L, 2, 8) + 0.5, 0, 900);
      return {
        set: <FieldNight f={f} />,
        actors: [
          JS(1000 + w.x, { flip: turn && t < go, walking: w.walking, y: 905, expr: lit ? 'shock' : 'worry', look: turn ? 1 : -0.5 }),
          AM(ax + w.x, { walking: t < se(L, 2, 4) || w.walking, armR: t > ss(L, 2, 5) && t < se(L, 2, 5) + 0.4 ? 'cover' : 'hold', y: 905, expr: 'neutral', look: 1, op: lit ? 1 : 0.35 }),
        ],
        front: <Hurricane x={ax + w.x + 58} y={790 + Math.sin(f / 5) * 8} f={f} s={0.7} />,
        says: q2,
        fx: <g>
          <SFX t={t} at={ss(L, 2, 1)} dur={2} text="ছোট · হলুদ · দোলে" x={600} y={500} size={46} rot={0} />
          <KText t={t} at={ss(L, 2, 7)} text="আম্মাও জানে" x={960} y={180} size={64} bg="#fffaf0" color="#1b120c" />
        </g>,
        over: !lit ? cold(0.2) : null,
      };
    }],
  ]);
});
