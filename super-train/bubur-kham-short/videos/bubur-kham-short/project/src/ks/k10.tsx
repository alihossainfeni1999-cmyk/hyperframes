import React from 'react';
import { SceneFn } from '../scenes/u';
import { Void } from '../Sets';
import { TailorShop, Frocks } from '../Sets3';
import { Hurricane, SewTable, SubCard } from '../Props';
import { KText, EndCard } from '../Inserts';
import { clamp } from '../lib';
import { lin, warm } from '../scenes/c';
import { JS, LK, JM, AM, RH, QQ, ss, se, sb, pick, Card, Scissors } from './k';

export const S10: SceneFn = (t, f, L) => {
  const q0 = QQ(L, 0);
  const shop = (ammaIn: boolean) => ({
    set: <g><TailorShop f={f} /><g transform="translate(1180 520)"><path d="M0 -120 V-60" stroke="#2b1d14" strokeWidth={4} /><circle cx={0} cy={-122} r={6} fill="#2b1d14" /><Hurricane x={0} y={60} s={0.9} off /></g></g>,
    actors: [
      LK(360, { pose: 'sit' as const, s: 0.9, armR: 'hold' as const, armL: 'hold' as const, lookY: 0.5, expr: 'smile' as const }),
      RH(720, { pose: 'sit' as const, s: 0.9, armR: 'hold' as const, armL: 'hold' as const, lookY: 0.5, expr: 'smile' as const }),
      JM(1080, { pose: 'sit' as const, s: 0.9, armR: 'hold' as const, armL: 'hold' as const, lookY: 0.5, expr: 'neutral' as const }),
      JS(1500, { flip: ammaIn, armR: 'hold' as const, expr: 'smile' as const, look: ammaIn ? -1 : 0, lookY: ammaIn ? 0 : 0.6 }),
      ...(ammaIn ? [AM(1300, { expr: 'smile' as const, look: 1, armR: 'point' as const })] : []),
    ],
    front: <g>
      {[360, 720, 1080].map((x, i) => <SewTable key={x} x={x} f={f + i * 5} s={0.9} cloth={['#e74c3c', '#f1c40f', '#27ae60'][i]} />)}
      <rect x={1440} y={720} width={340} height={22} fill="#8b6a45" stroke="#2b1d14" strokeWidth={4} /><path d="M1460 742 V900 M1760 742 V900" stroke="#5a4a3a" strokeWidth={12} />
      <rect x={1470} y={700} width={260} height={22} fill="#3f6fa8" /><Scissors x={1600} y={696} s={0.9} rot={-10} />
      <Frocks x={200} y={900} s={0.9} />
    </g>,
    says: q0,
    over: warm(0.08),
  });
  return pick(t, [
    [0, () => ({
      ...shop(false),
      fx: <g>
        <KText t={t} at={ss(L, 0, 1)} until={se(L, 0, 1) + 0.3} text="দিনের আলোয় খোলা" x={960} y={170} size={52} bg="#fffaf0" color="#1b120c" />
        {t > ss(L, 0, 3) && t < se(L, 0, 3) && <circle cx={1180} cy={540} r={110} fill="none" stroke="#e67e22" strokeWidth={7} opacity={0.6 + 0.3 * Math.sin(f / 4)} />}
        <KText t={t} at={ss(L, 0, 3) + 1.5} until={se(L, 0, 3) + 0.3} text="কোনোদিন জ্বালাই না" x={1180} y={300} size={46} bg="#fff3c4" color="#1b120c" />
      </g>,
    })],
    [sb(L, 0, 4), () => shop(true)],
    // final line: everyone, warm
    [sb(L, 1, 0), () => ({ ...shop(true), over: <>{warm(0.12)}<Card t={t} at={ss(L, 1, 0) + 0.3} top={130} size={50} lines={['যেই কানকথা সংসার ভাঙতে আইছিল,', 'ওই কানকথাই ঘরে ফিরাইয়া আনলো']} /></> })],
    // question to viewers
    [sb(L, 2, 0), () => ({
      set: <Void />,
      vignette: 0.8,
      fx: <g transform="translate(960 330)"><Hurricane x={0} y={60} s={1.4} f={f} /></g>,
      over: <>
        <Card t={t} at={ss(L, 2, 0)} top={520} size={46} w={1500} lines={['আপনার জীবনেও কি এমন কেউ আছে,', 'যারে নিয়া মানুষ খারাপ কথা কইছিল…', 'আর পরে জানছেন, সে চুপচাপ আপনার লাইগাই কিছু করতেছিল?']} />
        <SubCard t={t} at={ss(L, 2, 1) - 0.3} f={f} />
      </>,
    })],
  ]);
};
