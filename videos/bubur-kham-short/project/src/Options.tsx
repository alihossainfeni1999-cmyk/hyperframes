import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Actor } from './Puppet';
const BN = 'NotoBn';
const ROWS: [string, string[]][] = [
  ['বাবা (রিকশাচালক)', ['oA1', 'oA2', 'oA3', 'oA4', 'oA5', 'oA6']],
  ['শ্বশুর (সরকারি কর্মকর্তা)', ['oS1', 'oS2', 'oS3', 'oS4', 'oS5', 'oS6']],
  ['ছোট খালু', ['oK1', 'oK2', 'oK3', 'oK4', 'oK5', 'oK6']],
];
export const Options: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#fbf3e6' }}>
    <svg width={1920} height={1080}>
      {ROWS.map(([title, ids], r) => {
        const y0 = 20 + r * 350;
        return <g key={r}>
          <text x={40} y={y0 + 175} fontFamily={BN} fontWeight={800} fontSize={34} fill="#2b1d14" transform={`rotate(-90 ${60} ${y0 + 175})`} textAnchor="middle">{title}</text>
          {ids.map((c, i) => {
            const w = 1800 / 6, x = 110 + w * i + w / 2;
            return <g key={c}>
              <rect x={x - w / 2 + 8} y={y0} width={w - 16} height={335} rx={16} fill="#fffaf2" stroke="#3a2a1a" strokeWidth={2} />
              <Actor c={c} frame={f} x={x} y={y0 + 290} s={0.7} />
              <rect x={x - 34} y={y0 + 296} width={68} height={34} rx={10} fill="#2b1d14" />
              <text x={x} y={y0 + 322} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={26} fill="#fff">{c.slice(1)}</text>
            </g>;
          })}
        </g>;
      })}
    </svg>
  </AbsoluteFill>;
};
