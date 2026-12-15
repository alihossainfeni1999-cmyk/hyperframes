import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Actor } from './Puppet';
const BN = 'NotoBn';
const CAST: [string, string, any?][] = [
  ['bubuG', 'বুবু (স্কুলে, ১৪)'], ['bubu', 'বুবু (কারখানায়)'], ['bubuT', 'বুবু (বিয়ার দিন)'],
  ['bhaiK', 'ভাই (ক্লাস সিক্স)'], ['bhaiT', 'ভাই (কিশোর)'], ['bhai', 'ভাই (চাকরি)'], ['bhaiB', 'ভাই (বর)'],
  ['abbaR', 'আব্বা (রিকশাচালক)'], ['ammaY', 'আম্মা'], ['amma', 'আম্মা (পরে)'],
  ['manager', 'ম্যানেজার'], ['shoshurG', 'শ্বশুর সাহেব'], ['khalu', 'ছোট খালু'],
];
export const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#fbf3e6' }}>
    <svg width={1920} height={1080}>
      <text x={960} y={70} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={54} fill="#2b1d14">বুবুর বেতনের খাম — চরিত্র</text>
      {CAST.map(([c, label, o], i) => {
        const row = i < 7 ? 0 : 1; const col = row ? i - 7 : i;
        const n = row ? 6 : 7; const w = 1800 / n;
        const x = 60 + w * col + w / 2; const y = row ? 1015 : 535;
        return <g key={c}>
          <rect x={x - w / 2 + 8} y={y - 405} width={w - 16} height={440} rx={18} fill="#fffaf2" stroke="#3a2a1a" strokeWidth={2} />
          <Actor c={c} frame={f} x={x} y={y - 45} s={0.86} {...(o ?? {})} />
          <text x={x} y={y + 14} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={26} fill="#2b1d14">{label}</text>
        </g>;
      })}
    </svg>
  </AbsoluteFill>;
};
