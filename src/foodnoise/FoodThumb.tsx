import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Lights} from '../short/organs';
import {Brain, baseLook, useBrainLoaded, type PartKey} from '../night/brain';
import {CineKey, HdriEnv, useCinematicAssets} from '../mosquito/assets';
import {Human, useRocketbox} from '../mosquito/rocketbox';
import {FoodOrbit, useFoodReady} from './food';

const STRIATUM: PartKey[] = ['caud_l', 'caud_r', 'put_l', 'put_r'];
const FONT = '"Inter Display", "Arial Black", sans-serif';
const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill', textShadow: '0 10px 40px rgba(0,0,0,0.9)'});

export const FoodThumb: React.FC = () => {
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const a = useCinematicAssets();
  const b = useBrainLoaded();
  const c = useFoodReady();
  const d = useRocketbox();
  const ok = a && b && c && d;
  // vertical: woman bottom-centre, brain above head; landscape: woman left third, text right
  const x = vertical ? 0 : -2.2;
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: FONT, fontWeight: 900}}>
      {ok && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0.3, 7.2], fov: vertical ? 45 : 32}} shadows>
          <HdriEnv name="venice_sunset_1k" blur={0.12} bg={0.55} env={1.0} rotY={4.71} />
          <CineKey ground={vertical ? -6.2 : -5.6} />
          <Lights rim="#ffb020" />
          <group position={[x + 0.1, vertical ? -6.2 : -5.6, 0.6]} rotation={[0, -0.2, 0]}>
            <Human name="Female_Adult_08" height={vertical ? 6.6 : 5.6} pose={{t: 1.3, headYaw: 0.15, headPitch: 0.06}} />
          </group>
          {/* glowing glass brain with the reward area lit gold */}
          <group position={[x + 0.05, vertical ? 1.7 : 1.15, -0.4]} rotation={[0.15, -0.9, 0]} scale={vertical ? 0.78 : 0.62}>
            <Brain scale={0.02} look={(k) => (STRIATUM.includes(k) ? {color: '#ffb020', glow: 1.8} : {...baseLook(k), opacity: 0.4, glow: 0.12})} />
            <mesh scale={1.6}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshBasicMaterial color="#ffb347" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
          <FoodOrbit t={0.9} center={[x + 0.05, vertical ? 1.45 : 0.8, vertical ? 1.3 : 0.4]} n={10} radius={vertical ? 1.75 : 1.7} scale={vertical ? 0.56 : 0.5} seed="thumb" />
        </ThreeCanvas>
      )}
      <div style={{position: 'absolute', inset: 0, background: vertical ? 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.75) 100%)' : 'linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.65) 70%)'}} />
      {vertical ? (
        <>
          <div style={{position: 'absolute', bottom: 330, width: '100%', textAlign: 'center', lineHeight: 0.95}}>
            <div style={{fontSize: 190, color: '#ffd84d', letterSpacing: -4, ...stroke(9)}}>FOOD</div>
            <div style={{fontSize: 190, color: 'white', letterSpacing: -4, ...stroke(9)}}>NOISE?!</div>
          </div>
          <div style={{position: 'absolute', bottom: 170, width: '100%', textAlign: 'center'}}>
            <span style={{display: 'inline-block', background: '#ff3b5c', color: 'white', fontSize: 62, padding: '10px 36px', borderRadius: 20, transform: 'rotate(-2deg)', boxShadow: '0 12px 50px rgba(255,59,92,0.55)'}}>WHY YOUR BRAIN WON'T STOP</span>
          </div>
        </>
      ) : (
        <div style={{position: 'absolute', right: 30, top: 0, bottom: 0, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', lineHeight: 0.95}}>
          <div style={{fontSize: 140, color: '#ffd84d', letterSpacing: -3, ...stroke(7)}}>FOOD</div>
          <div style={{fontSize: 140, color: 'white', letterSpacing: -3, ...stroke(7)}}>NOISE?!</div>
          <div>
            <span style={{display: 'inline-block', marginTop: 30, background: '#ff3b5c', color: 'white', fontSize: 40, padding: '8px 26px', borderRadius: 16, whiteSpace: 'nowrap', transform: 'rotate(-2deg)', boxShadow: '0 10px 40px rgba(255,59,92,0.55)'}}>WHY YOUR BRAIN WON'T STOP</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
