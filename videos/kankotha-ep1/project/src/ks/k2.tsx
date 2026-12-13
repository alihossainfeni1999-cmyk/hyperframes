import React from 'react';
import { SceneFn, walk, mv } from '../scenes/u';
import { MangoTree } from '../Sets';
import { YardNight, Chouki } from '../Sets2';
import { MohajonRoom } from '../Sets3';
import { Hurricane } from '../Props';
import { KText, SFX, DeedCard, MoneyFly } from '../Inserts';
import { clamp } from '../lib';
import { lin } from '../scenes/c';
import { JS, LK, AM, HL, QQ, ss, se, sb, pick } from './k';

export const S2: SceneFn = (t, f, L) => pick(t, [
  // 2.0 at the moneylender's: loan, interest, thumbprint on the homestead
  [0, () => {
    const says = QQ(L, 0);
    const deed = t > ss(L, 0, 3) - 0.2 && t < se(L, 0, 3) + 0.4;
    return {
      set: <g><MohajonRoom f={f} /><Chouki x={1180} w={460} /></g>,
      actors: [
        HL(1180, { pose: 'sit', y: 870, flip: true, expr: t > ss(L, 0, 4) ? 'angry' : 'smile', talking: t > ss(L, 0, 4) - 0.1 && t < ss(L, 0, 4) + 2.2 ? true : undefined, armR: t > ss(L, 0, 4) + 2.3 ? 'point' : 'eat', look: -1 }),
        JS(620, { expr: t > ss(L, 0, 4) ? 'worry' : 'neutral', look: 1, armR: t > ss(L, 0, 1) && t < se(L, 0, 1) ? 'reach' : 'down' }),
      ],
      says,
      fx: <g>
        <MoneyFly t={t} at={ss(L, 0, 1) + 1.2} dur={1.8} x0={1120} y0={600} x1={680} y1={620} n={6} />
        <KText t={t} at={ss(L, 0, 1) + 0.5} until={se(L, 0, 1) + 0.2} text="৩ লাখ টাকা ধার" x={900} y={200} size={66} bg="#fffaf0" color="#1b120c" />
        <KText t={t} at={ss(L, 0, 2)} until={se(L, 0, 2) + 0.3} text="সুদ মাসে ৯,০০০" x={900} y={200} size={66} bg="#fffaf0" color="#c0392b" />
        {deed && <DeedCard t={t} at={ss(L, 0, 3) - 0.2} x={960} y={520} title="ভিটার কাগজ" name="জসিম" stampAt={ss(L, 0, 3) + 1.0} />}
        {t > ss(L, 0, 4) && t < ss(L, 0, 4) + 2 && <SFX t={t} at={ss(L, 0, 4)} dur={2} text="চপ চপ" x={1240} y={420} size={46} />}
      </g>,
    };
  }],
  // 2.1 the night he left: no power, amma raises the lantern at the gate, Lucky at the door
  [sb(L, 1, 0), () => {
    const leave = ss(L, 1, 5) - 0.6;
    const w = walk(t, leave, leave + 2.6, 640, 330);
    const said = QQ(L, 1);
    const up = t > ss(L, 1, 1) + 0.3;
    return {
      set: <g><YardNight f={f} moon={false} /><MangoTree x={1600} y={760} s={0.85} f={f} /><rect x={170} y={700} width={14} height={200} fill="#6d4c2f" /><rect x={300} y={700} width={14} height={200} fill="#6d4c2f" /></g>,
      actors: [
        AM(200, { armR: up ? 'up' : 'hold', expr: 'worry', look: 1 }),
        LK(935, { flip: true, earring: true, armR: t > ss(L, 1, 2) && t < se(L, 1, 3) ? 'head' : 'down', expr: t > ss(L, 1, 4) ? 'sad' : 'neutral', look: -1 }),
        JS(t < leave ? 640 : w.x, { walking: w.walking, flip: true, itemR: 'suitcase', armR: 'hold', expr: 'sad', look: t > ss(L, 1, 5) + 1.5 ? 1 : -1 }),
      ],
      front: <Hurricane x={up ? 262 : 250} y={up ? 560 : 790} f={f} s={0.7} />,
      says: said,
      fx: <g>
        <KText t={t} at={ss(L, 1, 0) + 0.2} until={se(L, 1, 0) + 0.3} text="কারেন্ট নাই" x={960} y={200} size={60} bg="#fffaf0" color="#1b120c" />
        {t > ss(L, 1, 2) && t < se(L, 1, 3) && <g>
          <circle cx={995} cy={500} r={46} fill="none" stroke="#f2c14e" strokeWidth={6} opacity={0.6 + 0.4 * Math.sin(f / 4)} />
          <KText t={t} at={ss(L, 1, 3)} until={se(L, 1, 3)} text="দুই আনা সোনা" x={1240} y={380} size={50} bg="#fff3c4" color="#1b120c" />
        </g>}
      </g>,
    };
  }],
]);
