import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Actor } from './Puppet';
import { Chouki } from './Sets2';
import { Stool } from './Sets';

/* QA sheet for sitting / holding / giving poses */
export const Poses: React.FC = () => (
  <AbsoluteFill style={{ background: '#efe4cc' }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform="translate(0 -380) scale(1)">
        <rect x={0} y={900} width={1920} height={600} fill="#b89b72" />
        <Chouki x={330} w={560} />
        <Actor c="abbaR" x={200} frame={0} pose="sit" y={880} expr="tired" />
        <Actor c="ammaY" x={330} frame={0} pose="sit" y={880} />
        <Actor c="bhaiT" x={460} frame={0} pose="sit" y={880} />
        <Stool x={800} />
        <Actor c="bubu" x={800} frame={0} pose="sit" />
        <Actor c="bhaiK" x={1000} frame={0} pose="sitGround" />
        <Actor c="amma" x={1160} frame={0} pose="sitGround" />
        <Actor c="bhaiB" x={1430} frame={0} armR="reach" />
        <Actor c="bubuT" x={1600} frame={0} flip armR="reach" armL="hold" itemL="sweetbox" />
      </g>
      <g transform="translate(0 160)">
        <rect x={0} y={900} width={1920} height={200} fill="#b89b72" />
        <Actor c="bubu" x={300} frame={0} armR="give" itemR="env" />
        <Actor c="bhaiK" x={470} frame={0} flip armR="give" />
        <Actor c="bubu" x={800} frame={0} armR="give" itemR="watchbox" />
        <Actor c="bhaiT" x={980} frame={0} flip armR="hold" />
        <Actor c="amma" x={1300} frame={0} armR="explain" />
        <Actor c="bhai" x={1500} frame={0} armR="open" armL="explain" />
        <Actor c="bhai" x={1700} frame={0} armR="phone" itemR="phone" />
      </g>
    </svg>
  </AbsoluteFill>
);
