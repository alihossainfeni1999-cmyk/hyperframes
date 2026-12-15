import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody, LOOK} from './three/RealBody';
import {GutParts, GutState} from './three/GutParts';
import * as O from './Overlays';

type V = {label: string; cut: number; lungs: number; explode: number; gi: number; cam: [number, number, number]; target: [number, number, number]};
const VARIANTS: V[] = [
  {label: 'Front opened (lungs in place)', cut: 1, lungs: 0, explode: 0, gi: 1, cam: [0, 1.12, 1.25], target: [0, 1.1, 0]},
  {label: 'Front + lungs opened', cut: 1, lungs: 1, explode: 0, gi: 1, cam: [0, 1.12, 1.25], target: [0, 1.1, 0]},
  {label: 'Organs pulled out', cut: 1, lungs: 0, explode: 0.42, gi: 0, cam: [1.25, 1.12, 1.55], target: [0.0, 1.08, 0.12]},
  {label: 'Front opened — 3/4 view', cut: 1, lungs: 1, explode: 0, gi: 1, cam: [0.75, 1.15, 1.0], target: [0, 1.08, 0]},
];
export const CutawayTest: React.FC = () => {
  LOOK.mode = 'clinical';
  const v = VARIANTS[useCurrentFrame() % VARIANTS.length];
  const s: BodyState = {reveal: 10, explode: v.explode, heartPhase: 0.1, breathPhase: 0.3, flowTime: 1, sugar: 0, muscle: 0,
    hl: {heart: 0.4, brain: 0, liver: 0.3, lung: 0, gut: 0, stomach: 0, kidney: 0}, dim: 0, head: 0, spin: 0, cells: 0, skel: 0,
    gi: v.gi, cutaway: v.cut, cutLungs: v.lungs};
  const g: GutState = {t: 0, hl: {stomach_hd: 0.2, smallint: 0.1, largeint: 0.1}, dim: 0, flow: 0, gold: 0, bolus: null, trace: 0, acid: 0, nutrients: 0, water: 0, crumbs: 0};
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #e4eaef 0%, #bcc7d0 55%, #8f9ca8 100%)'}}>
      <O.Fonts />
      <ThreeCanvas width={1080} height={1920} camera={{fov: 35, near: 0.01, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={v.cam} target={v.target} fov={35} />
        <Environment t={0} road={0} horn={0} hornAge={0} tint={0} />
        {v.gi ? <GutParts g={g} /> : null}
        <RealBody s={s} />
      </ThreeCanvas>
      <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: '"MontserratX", sans-serif', fontWeight: 900, fontSize: 46, color: '#0b1a2a'}}>{v.label}</div>
    </AbsoluteFill>
  );
};
