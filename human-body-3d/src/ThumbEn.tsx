import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody} from './three/RealBody';
import * as O from './Overlays';

const BN = '"Anton", Impact, sans-serif';

// sugar cube as a little isometric block (SVG)
const Cube: React.FC<{x: number; y: number; s: number; r: number; o?: number; blur?: number}> = ({x, y, s, r, o = 1, blur = 0}) => (
  <svg width={s * 1.6} height={s * 1.6} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, opacity: o, filter: `drop-shadow(0 0 ${12 + s * 0.15}px rgba(255,210,80,.75)) ${blur ? `blur(${blur}px)` : ''}`}} viewBox="0 0 100 100">
    <polygon points="50,8 92,30 50,52 8,30" fill="#ffffff" />
    <polygon points="8,30 50,52 50,94 8,72" fill="#e9e4d8" />
    <polygon points="92,30 50,52 50,94 92,72" fill="#cfc8b8" />
    {[...Array(14)].map((_, i) => (
      <circle key={i} cx={14 + ((i * 37) % 72)} cy={20 + ((i * 53) % 70)} r={1.6} fill="#fff" opacity={0.8} />
    ))}
  </svg>
);

export const ThumbEn: React.FC = () => {
  const s: BodyState = {
    reveal: 10, explode: 0, heartPhase: 0.12, breathPhase: 0.3, flowTime: 2.3, sugar: 1, muscle: 0,
    hl: {heart: 0.8, brain: 0, liver: 1, lung: 0.2, gut: 0.6, stomach: 0.8, kidney: 0},
    dim: 0.45, head: 0.2, spin: 0, cells: 1, skel: 0,
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #10406e 0%, #061a33 45%, #02070f 100%)'}}>
      <O.Fonts />
      <style>{`@font-face { font-family: 'BnDisplay'; src: url(${staticFile('fonts/noto-sans-bengali-bengali-900-normal.woff2')}) format('woff2'); font-weight: 400 900; }`}</style>
      {/* golden burst behind the body */}
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, rgba(255,190,40,.55) 0%, rgba(255,120,0,.18) 22%, rgba(0,0,0,0) 45%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35}}>
        {[...Array(28)].map((_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return <line key={i} x1={540} y1={1330} x2={540 + Math.cos(a) * 1400} y2={1330 + Math.sin(a) * 1400} stroke="#ffcf3a" strokeWidth={i % 2 ? 3 : 7} />;
        })}
      </svg>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 35, near: 0.02, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={[0.32, 1.3, 1.75]} target={[0.0, 1.34, 0]} fov={35} />
        <Environment t={0} road={0} horn={0} hornAge={0} tint={0} />
        <RealBody s={s} />
      </ThreeCanvas>
      {/* flying sugar cubes */}
      <Cube x={60} y={820} s={150} r={-18} />
      <Cube x={860} y={760} s={120} r={22} />
      <Cube x={820} y={1180} s={170} r={-8} />
      <Cube x={110} y={1260} s={110} r={30} o={0.9} />
      
      <Cube x={700} y={1480} s={90} r={-25} o={0.9} />
      {/* NO-sugar badge */}
      <div style={{position: 'absolute', left: 70, top: 1430, width: 300, height: 300}}>
        <Cube x={40} y={60} s={150} r={0} />
        <svg width={300} height={300} style={{position: 'absolute', inset: 0}}>
          <circle cx={150} cy={150} r={128} fill="none" stroke="#ff2d3f" strokeWidth={26} />
          <line x1={62} y1={62} x2={238} y2={238} stroke="#ff2d3f" strokeWidth={26} strokeLinecap="round" />
        </svg>
      </div>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)'}} />
      {/* headline */}
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: BN, fontWeight: 900, fontSize: 230, lineHeight: '240px', color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 14px 0 rgba(0,0,0,.7)'}}>QUIT SUGAR</div>
        <div style={{fontFamily: BN, fontWeight: 900, fontSize: 300, lineHeight: '310px', color: O.YELLOW, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', textShadow: '0 0 60px rgba(255,212,0,.7), 0 16px 0 rgba(0,0,0,.7)', transform: 'rotate(-3deg)'}}>30 DAYS</div>
        <div style={{display: 'inline-block', marginTop: 18, background: O.RED, color: '#fff', fontFamily: '"MontserratX", sans-serif', fontWeight: 900, fontSize: 64, padding: '14px 40px', borderRadius: 22, border: '6px solid #000', boxShadow: '0 0 40px rgba(255,59,74,.8)', transform: 'rotate(2deg)'}}>WHAT HAPPENS?</div>
      </div>
      {/* channel name */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: '"Anton", sans-serif', fontSize: 64, color: '#fff', letterSpacing: 3, textShadow: '0 0 20px rgba(80,180,255,.8), 0 5px 0 #000'}}>
        FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
      </div>
    </AbsoluteFill>
  );
};
