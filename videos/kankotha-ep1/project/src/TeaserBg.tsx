import React from 'react';
import { AbsoluteFill } from 'remotion';
const BN = 'NotoBn';
/* 9:16 frame for the Short: title band on top, the full 16:9 picture in the middle (1080x608 at y 656), CTA below */
export const TeaserBg: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(#141a33, #0d0b10 45%, #0d0b10 60%, #241508)' }}>
    <div style={{ position: 'absolute', top: 250, width: 1080, textAlign: 'center', fontFamily: BN }}>
      <div style={{ fontWeight: 800, fontSize: 120, color: '#fff3c4', textShadow: '0 8px 0 #000' }}>কানকথা</div>
      <div style={{ fontWeight: 800, fontSize: 52, color: '#fffaf0', marginTop: 10 }}>জসিমের বউ রাইতে কই যায়?</div>
    </div>
    <div style={{ position: 'absolute', top: 646, left: 0, width: 1080, height: 628, background: '#000', border: '0 solid #fff3c4', borderTopWidth: 5, borderBottomWidth: 5, boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', top: 1380, width: 1080, textAlign: 'center', fontFamily: BN }}>
      <div style={{ display: 'inline-block', background: '#d63031', border: '5px solid #2b1d14', borderRadius: 30, padding: '14px 46px', fontWeight: 800, fontSize: 54, color: '#fff' }}>পুরা গল্প চ্যানেলে</div>
      <div style={{ fontWeight: 700, fontSize: 44, color: '#f1e4c8', marginTop: 34 }}>কানকথা · পর্ব ১</div>
    </div>
  </AbsoluteFill>
);
