import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TinHouseSet, TeaStallSet, RoomSet, OmanRoomSet, OmanShopSet, GroceryShopSet, PakaHouseSet, RoadSet } from './Sets';
import { YardNight, SchoolSet } from './Sets2';
import { FactorySet, CitySet, Hurricane } from './Props';
const L: [string, React.ReactNode][] = [
  ['TinHouse', <TinHouseSet f={10} />], ['TinHouse night', <TinHouseSet f={10} night />], ['YardNight', <YardNight f={10} />], ['TeaStall', <TeaStallSet f={10} />],
  ['Room tin night', <RoomSet f={10} tin window door night />], ['OmanRoom', <OmanRoomSet f={10} />], ['OmanShop', <OmanShopSet f={10} />], ['Factory night', <FactorySet f={10} night banner={false} />],
  ['City night', <CitySet f={10} night />], ['School', <SchoolSet f={10} />], ['Grocery', <GroceryShopSet f={10} />], ['Paka night', <PakaHouseSet f={10} night />],
];
export const SetsQA: React.FC = () => (
  <AbsoluteFill style={{ background: '#222' }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {L.map(([n, el], i) => (
        <g key={i} transform={`translate(${(i % 4) * 480} ${Math.floor(i / 4) * 360}) scale(0.25)`}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" overflow="hidden">{el}</svg>
          <text x={20} y={90} fontSize={80} fill="#ff0" stroke="#000" strokeWidth={4}>{n}</text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
