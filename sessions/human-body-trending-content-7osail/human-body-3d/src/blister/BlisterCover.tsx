import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import * as O from '../Overlays';
import {CameraRig} from '../three/Body';
import {Heel, BP, BN} from './Heel';
import {Cut} from './Cut';
const v3 = (v: THREE.Vector3) => [v.x, v.y, v.z] as [number, number, number];
const st = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});
export const BlisterCover: React.FC<{layout: '9x16' | '4x5'}> = ({layout}) => {
  const {width: w, height: h} = useVideoConfig();
  const tall = layout === '9x16';
  const cam = v3(BP.clone().addScaledVector(BN, 0.2).add(new THREE.Vector3(-0.07, 0.03, 0)));
  const tgt = v3(BP.clone().add(new THREE.Vector3(0.006, tall ? 0.024 : 0.014, 0)));
  const R = tall ? 210 : 170;
  const cx = tall ? 300 : 260, cy = tall ? 1480 : 1060;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #14335f 0%, #081a36 55%, #030a18 100%)'}}>
      <O.Fonts />
      <ThreeCanvas width={w} height={h} camera={{fov: 30, near: 0.001, far: 10, position: [0, 0.1, 1]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={cam} target={tgt} fov={30} />
        <Heel s={{blister: 1.15, lift: 0, shoe: 1, key: -0.2}} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(3,10,24,.85) 0%, rgba(3,10,24,0) 30%)'}} />
      {tall ? (
        <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
          <line x1={cx + R * 0.82} y1={cy - R * 0.55} x2={520} y2={1290} stroke="#29e6ff" strokeWidth={7} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px #29e6ff)'}} />
          <circle cx={575} cy={1232} r={72} fill="none" stroke="#29e6ff" strokeWidth={6} style={{filter: 'drop-shadow(0 0 8px #29e6ff)'}} />
        </svg>
      ) : null}
      {/* magnifier: the same spot in cutaway */}
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: R, overflow: 'hidden', border: '8px solid #29e6ff', boxShadow: '0 0 40px rgba(41,230,255,.6), 0 12px 30px rgba(0,0,0,.6)', background: '#081a36'}}>
        <ThreeCanvas width={2 * R} height={2 * R} camera={{fov: 30, near: 0.01, far: 50, position: [0, 0.6, 5]}} gl={{antialias: true, alpha: true}}>
          <CameraRig pos={[0.9, 1.15, 3.2]} target={[0, 0.3, 0]} fov={26} />
          <Cut s={{shear: 0.1, gap: 1, fill: 1, dome: 1, markers: 0, guide: 0, collar: 0, t: 0, drops: 0}} />
        </ThreeCanvas>
      </div>
      <div style={{position: 'absolute', top: tall ? 170 : 70, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: '"Anton", sans-serif', fontSize: tall ? 200 : 150, lineHeight: tall ? '205px' : '155px', color: '#fff', textShadow: '0 10px 0 rgba(0,0,0,.6)', ...st(9)}}>WHAT'S</div>
        <div style={{fontFamily: '"Anton", sans-serif', fontSize: tall ? 210 : 160, lineHeight: tall ? '215px' : '165px', color: O.YELLOW, textShadow: '0 0 60px rgba(255,212,0,.6), 0 12px 0 rgba(0,0,0,.6)', transform: 'rotate(-2deg)', ...st(9)}}>INSIDE?</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: tall ? 60 : 30, textAlign: 'center', fontFamily: '"Anton", sans-serif', fontSize: tall ? 56 : 44, color: '#fff', letterSpacing: 3, textShadow: '0 0 20px rgba(80,180,255,.8), 0 5px 0 #000'}}>
        FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
      </div>
    </AbsoluteFill>
  );
};
