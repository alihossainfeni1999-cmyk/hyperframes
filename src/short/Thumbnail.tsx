import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Dust, Lights} from './organs';
import {BodySpace, HoloSkin, Organ, StudioEnvironment, midpoint, useAllOrgansLoaded, type OrganName} from './anatomy';

const FONT = '"Inter Display", "Arial Black", sans-serif';
const FEATURED: OrganName[] = ['appendix', 'gallbladder', 'spleen', 'kidney_l', 'kidney_r', 'lung_l', 'lung_r'];

// Close-up of the hologram torso with the five "optional" organs glowing
const Torso: React.FC<{mm: number; x: number; y: number}> = ({mm, x, y}) => (
  <group position={[x, y, 0]} rotation={[0.08, 0.45, 0]}>
    <BodySpace on={midpoint('lung_l', 'lung_r', 'colon')} mmToUnits={mm}>
      <HoloSkin opacity={0.45} />
      <Organ name="liver" opacity={0.3} />
      <Organ name="stomach" opacity={0.3} />
      <Organ name="colon" opacity={0.4} />
      <Organ name="trachea" />
      {FEATURED.map((n) => (
        <Organ key={n} name={n} glow={0.35} color={n.startsWith('lung') ? '#ff8a9a' : undefined} />
      ))}
    </BodySpace>
  </group>
);

const stroke = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px #000`,
  paintOrder: 'stroke fill',
  textShadow: '0 10px 40px rgba(0,0,0,0.9)',
});

export const Thumbnail: React.FC = () => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const ready = useAllOrgansLoaded();

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #1a3a66 0%, #070b16 70%)', fontFamily: FONT, fontWeight: 900, letterSpacing: -2}}>
      {ready && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 7.2], fov: 45}}>
          <StudioEnvironment />
          <Lights rim="#38e1ff" />
          <pointLight position={[0, 1, 3]} intensity={12} color="#ffffff" />
          <Dust t={3} />
          {vertical ? <Torso mm={0.0066} x={0} y={-0.35} /> : <Torso mm={0.0098} x={-2.6} y={-0.1} />}
        </ThreeCanvas>
      )}

      {vertical ? (
        <>
          <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', lineHeight: 0.95}}>
            <div style={{fontSize: 170, color: 'white', ...stroke(8)}}>YOU DON'T</div>
            <div style={{fontSize: 170, color: '#ffd84d', ...stroke(8)}}>NEED THESE?!</div>
          </div>
          <div style={{position: 'absolute', bottom: 150, width: '100%', textAlign: 'center'}}>
            <div
              style={{
                display: 'inline-block', background: '#ff2d55', color: 'white', fontSize: 110,
                padding: '10px 48px', borderRadius: 24, transform: 'rotate(-3deg)',
                boxShadow: '0 12px 50px rgba(255,45,85,0.6)',
              }}
            >
              5 ORGANS
            </div>
            <div style={{fontSize: 72, color: 'white', marginTop: 26, letterSpacing: 2, ...stroke(5)}}>YOU CAN LIVE WITHOUT</div>
          </div>
        </>
      ) : (
        <div style={{position: 'absolute', right: 50, top: 0, bottom: 0, width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', lineHeight: 0.95}}>
          <div style={{fontSize: 100, color: 'white', ...stroke(6)}}>YOU DON'T</div>
          <div style={{fontSize: 100, color: '#ffd84d', ...stroke(6)}}>NEED THESE?!</div>
          <div>
            <div
              style={{
                display: 'inline-block', marginTop: 36, background: '#ff2d55', color: 'white', fontSize: 78,
                padding: '6px 34px', borderRadius: 18, transform: 'rotate(-3deg)',
                boxShadow: '0 10px 40px rgba(255,45,85,0.6)',
              }}
            >
              5 ORGANS
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
