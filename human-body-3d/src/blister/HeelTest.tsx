import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CameraRig} from '../three/Body';
import {Heel, BP, BN} from './Heel';
const V = (v: {x: number; y: number; z: number}) => [v.x, v.y, v.z] as [number, number, number];
export const HeelTest: React.FC = () => {
  const f = useCurrentFrame();
  const shots: {pos: [number, number, number]; t: [number, number, number]; shoe: number; blister: number; fov: number}[] = [
    {pos: V(BP.clone().addScaledVector(BN, 0.05).add({x: -0.02, y: 0.012, z: 0} as any)), t: V(BP), shoe: 0, blister: 1, fov: 30},
    {pos: [-0.42, 0.11, -0.2], t: [-0.075, 0.05, -0.04], shoe: 1, blister: 0, fov: 30},
    {pos: [-0.3, 0.12, -0.38], t: [-0.073, 0.05, -0.08], shoe: 1, blister: 1, fov: 28},
    {pos: V(BP.clone().addScaledVector(BN, 0.1).add({x: -0.05, y: 0.03, z: 0} as any)), t: V(BP), shoe: 1, blister: 1, fov: 30},
  ];
  const s = shots[f % shots.length];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #13305a 0%, #071630 60%, #030a18 100%)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: s.fov, near: 0.001, far: 10, position: [0, 0.1, 1]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={s.pos} target={s.t} fov={s.fov} />
        <Heel s={{blister: s.blister, lift: 0, shoe: s.shoe, key: 0.5}} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
