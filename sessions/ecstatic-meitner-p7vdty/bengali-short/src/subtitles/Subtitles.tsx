import React from 'react';
import {CUES} from './cues';
import {clamp} from '../animations/ease';

export const FONT = "'Noto Sans Bengali', sans-serif";

/** White bold Bengali subtitles, important words yellow, dark outline, max two lines.
 *  Positioned above the platform UI zone (bottom ~380 px) and away from faces. */
export const Subtitles: React.FC<{t: number; y?: number}> = ({t, y = 1500}) => {
  const cue = CUES.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const a = clamp((t - cue.start) / 0.15) * clamp((cue.end - t) / 0.15);
  const lines = cue.text.split('\n');
  const isTitle = cue.who === 'title';
  const size = isTitle ? 62 : 58;
  return (
    <g opacity={a} transform={`translate(540 ${isTitle ? 1420 : cue.who === 'mother' ? 1545 : y})`}>
      {lines.map((ln, li) => {
        const parts = ln.split('**');
        return (
          <text key={li} y={li * (size * 1.32)} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size}
            style={{paintOrder: 'stroke', stroke: 'rgba(8,6,6,0.9)', strokeWidth: 11, strokeLinejoin: 'round'}}>
            {parts.map((p, pi) => <tspan key={pi} fill={pi % 2 ? '#ffd23f' : '#ffffff'}>{p}</tspan>)}
          </text>
        );
      })}
    </g>
  );
};
