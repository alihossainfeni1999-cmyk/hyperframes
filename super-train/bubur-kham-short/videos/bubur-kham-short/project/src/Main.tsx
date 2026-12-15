import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { SCENES, linesOf, clamp } from './lib';
import { Stage, Pill, Shot } from './Stage';
import { SceneFn } from './scenes/u';

import { Void } from './Sets';

import { FNS } from './ks/all';
const LS = Object.fromEntries(SCENES.map((s) => [s.id, linesOf(s.id)]));

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 24;
  const sc = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
  const L = LS[sc.id];
  let shot: Shot;
  try {
    shot = FNS[sc.id] ? FNS[sc.id](t, f, L) : { set: <Void /> };
  } catch (e) {
    shot = { set: <Void /> };
    console.error(e);
  }
  // dip from dark at scene start, to dark at scene end (except first start/last end handled inside)
  const din = sc.id === 1 ? clamp(1 - t / 0.6) : clamp(1 - (t - sc.start) / 0.45);
  const dout = sc.id === 10 ? 0 : clamp(1 - (sc.end - t) / 0.3);
  const dip = Math.max(din, dout);
  const pillOp = clamp(Math.min((t - sc.start - 0.3) / 0.3, (sc.start + 4.2 - t) / 0.4));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('mix.wav')} />
      <Stage shot={shot} t={t} f={f} lines={L} />
      {pillOp > 0 && sc.label && <Pill text={sc.label} op={pillOp} />}
      {shot.pill && <Pill text={shot.pill} op={1} />}
      {dip > 0 && <AbsoluteFill style={{ background: '#0d0805', opacity: dip }} />}
    </AbsoluteFill>
  );
};
