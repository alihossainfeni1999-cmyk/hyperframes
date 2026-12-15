import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CameraRig} from '../three/Body';
import {Cut, CutState} from './Cut';
export const CutTest: React.FC = () => {
  const f = useCurrentFrame() % 4;
  const base: CutState = {shear: 0, gap: 0, fill: 0, dome: 0, markers: 1, guide: 1, collar: 1, t: 1.3, drops: 0};
  const st: CutState[] = [base, {...base, shear: 0.2}, {...base, gap: 1}, {...base, gap: 1, fill: 0.7, dome: 0.4, drops: 1}];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #13305a 0%, #071630 60%, #030a18 100%)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 30, near: 0.01, far: 50, position: [0, 0.6, 5]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={[0.55, 1.55, 5.6]} target={[0, 0.12, 0]} fov={30} />
        <Cut s={st[f]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
