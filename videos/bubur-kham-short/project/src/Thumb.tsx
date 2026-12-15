import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Actor } from './Puppet';
import { GateSet, WedCard } from './Props';

const OUT = '#2b1d14';
const BN = 'NotoBn';

/** YouTube thumbnail: he cries holding her hand at the wedding gate; the card without her name */
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform="translate(-1300 -560) scale(2.0)">
        <GateSet f={0} />
        <Actor c="bhaiB" x={1010} frame={0} expr="cry" armR="hug" look={1} tilt={-8} />
        <Actor c="bubuT" x={1180} frame={0} flip expr="sad" armR="hug" armL="hold" itemL="sweetbox" look={-1} lookY={0.4} />
      </g>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#vg)" />
      <defs>
        <radialGradient id="vg" cx="0.62" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <g transform="translate(330 640) rotate(-8)">
        <WedCard x={0} y={0} s={0.95} open={1} names={['মরহুম আব্বা', 'আম্মা', 'চাচা', 'মামা', 'খালু']} />
        <rect x={-150} y={148} width={300} height={0} />
      </g>
      <g transform="translate(330 860) rotate(-8)">
        <rect x={-250} y={-46} width={500} height={92} rx={14} fill="#fffaf0" stroke="#c0392b" strokeWidth={6} strokeDasharray="18 10" />
        <text x={0} y={20} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={52} fill="#c0392b">বুবু ?</text>
      </g>
      <rect x={0} y={0} width={1920} height={190} fill="#1b0d08" opacity={0.82} />
      <text x={60} y={140} fontFamily={BN} fontWeight={800} fontSize={118} fill="#fff3c4" stroke={OUT} strokeWidth={18} paintOrder="stroke">কার্ডে বুবুর নাম নাই</text>
    </svg>
  </AbsoluteFill>
);
