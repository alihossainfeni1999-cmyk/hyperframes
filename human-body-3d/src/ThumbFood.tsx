import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import * as O from './Overlays';
const st = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});
export const ThumbFood: React.FC = () => (
  <AbsoluteFill style={{background: '#02070f'}}>
    <O.Fonts />
    <Img src={staticFile('food/thumb_bg.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(2,7,15,.55) 0%, rgba(2,7,15,0) 38%)'}} />
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
      <div style={{fontFamily: '"Anton", sans-serif', fontSize: 170, lineHeight: '175px', color: '#fff', textShadow: '0 10px 0 rgba(0,0,0,.6)', ...st(8)}}>WHERE DOES</div>
      <div style={{fontFamily: '"Anton", sans-serif', fontSize: 190, lineHeight: '200px', color: O.YELLOW, transform: 'rotate(-3deg)', textShadow: '0 0 60px rgba(255,212,0,.6), 0 12px 0 rgba(0,0,0,.6)', ...st(9)}}>YOUR FOOD GO?</div>
      <div style={{display: 'inline-block', marginTop: 28, background: O.RED, color: '#fff', fontFamily: '"MontserratX", sans-serif', fontWeight: 900, fontSize: 60, padding: '14px 36px', borderRadius: 20, border: '6px solid #000', transform: 'rotate(2deg)', boxShadow: '0 0 40px rgba(255,59,74,.7)'}}>FOLLOW ONE BITE 🍔</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: '"Anton", sans-serif', fontSize: 64, color: '#fff', letterSpacing: 3, textShadow: '0 0 20px rgba(80,180,255,.8), 0 5px 0 #000'}}>
      FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
    </div>
  </AbsoluteFill>
);
