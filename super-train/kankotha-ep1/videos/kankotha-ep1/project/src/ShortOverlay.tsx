import React from 'react';
import { AbsoluteFill } from 'remotion';
const BN = 'NotoBn';
/* transparent overlay for the 9:16 Short: small title on top, small CTA near the bottom */
export const ShortOverlay: React.FC = () => (
  <AbsoluteFill style={{ background: 'transparent' }}>
    <div style={{ position: 'absolute', top: 70, width: 1080, textAlign: 'center', fontFamily: BN }}>
      <div style={{ display: 'inline-block', background: 'rgba(13,11,16,0.72)', borderRadius: 26, padding: '6px 34px 12px', fontWeight: 800, fontSize: 64, color: '#fff3c4' }}>কানকথা</div>
    </div>
    <div style={{ position: 'absolute', top: 1610, width: 1080, textAlign: 'center', fontFamily: BN }}>
      <div style={{ display: 'inline-block', background: '#d63031', border: '4px solid #2b1d14', borderRadius: 26, padding: '8px 34px 12px', fontWeight: 800, fontSize: 44, color: '#fff' }}>পুরা গল্প চ্যানেলে</div>
    </div>
  </AbsoluteFill>
);
