import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as O from './Overlays';
export const TRAILER_END_SECONDS = 14.5;
export const TrailerEnd: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: '#02070f'}}>
      <O.Fonts />
      <O.Outro t={t} start={0} goal="trailer" />
      <O.HudFrame t={t + 3} />
      <O.Watermark t={t + 80} />
    </AbsoluteFill>
  );
};
