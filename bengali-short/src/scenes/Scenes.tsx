import React from 'react';
import {Person, RAFIQ, MOTHER} from '../characters/rig';
import {rafiqPose, motherPose} from '../characters/acting';
import {DubaiRoom, VillageHome, Table} from '../components/Backgrounds';
import {RicePlate} from '../components/Props';
import {Camera, CamKeys} from '../animations/Camera';
import {keys, easeInOut, easeOut} from '../animations/ease';

/** Seat positions in world space. */
export const RAFIQ_AT = {x: 540, y: 1340, s: 1.35};
export const MOTHER_AT = {x: 540, y: 1345, s: 1.5};

export const RafiqRoom: React.FC<{t: number; frame: number; cam: CamKeys; par?: number}> = ({t, frame, cam, par = 0}) => (
  <Camera t={t} cam={cam}>
    <DubaiRoom t={t} par={par} />
    <Person look={RAFIQ} pose={rafiqPose(t, frame)} time={t} x={RAFIQ_AT.x} y={RAFIQ_AT.y} scale={RAFIQ_AT.s} />
  </Camera>
);

export const MotherHome: React.FC<{t: number; frame: number; cam: CamKeys; par?: number}> = ({t, frame, cam, par = 0}) => {
  const pose: any = motherPose(t, frame);
  const pt = pose.plateTear ?? 0;
  // the table lives in world space but is drawn inside the character's local frame
  // (between torso and arms) so hands can rest ON it
  const tableTop = (
    <g transform={`scale(${1 / MOTHER_AT.s}) translate(${-MOTHER_AT.x} ${-MOTHER_AT.y})`}>
    <Table>
      <g transform="translate(540 1256)"><RicePlate scale={0.95} tear={pt} /></g>
    </Table>
    </g>
  );
  return (
    <Camera t={t} cam={cam}>
      <VillageHome t={t} par={par} />
      <Person look={MOTHER} pose={pose} time={t} x={MOTHER_AT.x} y={MOTHER_AT.y} scale={MOTHER_AT.s} occluder={tableTop} />
    </Camera>
  );
};

/* ------------- camera moves, one per scene (world coords, seconds are global) ------------- */
export const CAM = {
  // 0–3.3: extreme close-up on tired eyes, slow push-in, then a fast motivated pull-back reveal
  s1a: {
    x: [[0, 548], [2.2, 546], [3.2, 540]], y: [[0, 800], [2.2, 790], [3.2, 960]], z: [[0, 2.75], [2.2, 3.1], [2.75, 3.1], [3.28, 1.0]],
  } as CamKeys,
  // 3.3–6.2: mother + plate, slow cinematic push-in
  s1b: {x: [[3.3, 540], [6.2, 545]], y: [[3.3, 1000], [6.2, 930]], z: [[3.3, 1.0], [6.2, 1.34]]} as CamKeys,
  s2: {x: [[6.2, 540], [16.5, 540]], y: [[6.2, 1010], [16.5, 880]], z: [[6.2, 1.0], [16.5, 1.3]]} as CamKeys,
  s3: {x: [[16.5, 560], [24.5, 545]], y: [[16.5, 960], [24.5, 900]], z: [[16.5, 1.04], [24.5, 1.3]]} as CamKeys,
  s4: {
    x: [[24.5, 545], [30.4, 545], [31.2, 540], [32.6, 540], [33.4, 545], [37.5, 545]],
    y: [[24.5, 900], [30.4, 880], [31.2, 1120], [32.6, 1120], [33.4, 900], [37.5, 880]],
    z: [[24.5, 1.25], [30.4, 1.32], [31.2, 1.55], [32.6, 1.55], [33.4, 1.38], [37.5, 1.5]],
  } as CamKeys,
  s5: {x: [[37.5, 540], [47, 536]], y: [[37.5, 960], [47, 760]], z: [[37.5, 1.05], [47, 2.1]]} as CamKeys,
  // split-screen halves are static crops with a very slow drift
  s6L: {x: [[47, 632], [50, 632]], y: [[47, 800], [50, 820]], z: [[47, 1.3], [50, 1.4]]} as CamKeys,
  s6R: {x: [[47, 575], [50, 575]], y: [[47, 930], [50, 950]], z: [[47, 1.05], [50, 1.15]]} as CamKeys,
};
