import {random} from 'remotion';
import * as THREE from 'three';
import {ramp} from '../short/organs';
import {StudioEnvironment} from '../short/anatomy';
import {Brain, baseLook, partPos, type PartKey} from '../night/brain';
import {CineKey, ClearBg, HdriEnv} from '../mosquito/assets';
import {Human} from '../mosquito/rocketbox';
import {FOODS, Food, FoodOrbit} from './food';
import timeline from './timeline.json';

const C = timeline.cues;
type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.5) * (1 - ramp(t, d - 0.35, d));
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const STRIATUM: PartKey[] = ['caud_l', 'caud_r', 'put_l', 'put_r'];
const BS = 0.022; // brain scale
const STRI_C = (() => {
  const ps = STRIATUM.map((k) => partPos(k, BS));
  return [0, 1, 2].map((i) => ps.reduce((s, p) => s + p[i], 0) / ps.length) as [number, number, number];
})();

const Spin: React.FC<P & {children: React.ReactNode; base?: number; swing?: number; speed?: number; y?: number; s?: number}> = ({
  t, d, children, base = 0, swing = 0.5, speed = 0.3, y = 0.1, s = 1,
}) => (
  <group position={[0, y, 0]} scale={inOut(t, d) * s} rotation={[0.12, base + Math.sin(t * speed) * swing, 0]}>
    {children}
  </group>
);

// 1 · Hook: close-up of a woman on a dusk street; food icons pop into orbit around her head
export const HookScene: React.FC<P> = ({t, d}) => {
  const appear = ramp(t, 0.6, 3.4);
  return (
    <group scale={inOut(t, d)}>
      <HdriEnv name="venice_sunset_1k" blur={0.07} bg={0.75} env={1.0} rotY={4.71} />
      <CineKey ground={-5.3} />
      <group position={[0.15, -5.3, 0]} rotation={[0, -0.25, 0]}>
        <Human name="Female_Adult_08" height={6.2} pose={{t, headYaw: 0.3 * Math.sin(t * 1.4), headPitch: 0.05 * Math.sin(t * 2)}} />
      </group>
      <FoodOrbit t={t} center={[0.15, 1.55, -0.6]} n={9} radius={1.9} appear={appear} speed={0.6} scale={0.55} seed="h" />
    </group>
  );
};

// 2 · Persistent, unwanted thoughts: glass brain inside a swirl of food icons and thought bubbles
export const ThoughtsScene: React.FC<P> = ({t, d}) => (
  <>
    <ClearBg />
    <StudioEnvironment />
    <Spin t={t} d={d} base={-0.5} swing={0.4} s={0.72}>
      <Brain scale={BS} look={(k) => ({...baseLook(k), opacity: STRIATUM.includes(k) ? 1 : 0.55, glow: 0.08})} />
      <FoodOrbit t={t} center={[0, 0.1, 0.6]} n={18} radius={2.4} speed={0.9} scale={0.5} seed="t" />
      {Array.from({length: 7}, (_, i) => {
        const k = ramp(t, 0.5 + i * 0.55, 0.5 + i * 0.55 + 1.4);
        if (k <= 0 || k >= 1) return null;
        return (
          <mesh key={i} position={[Math.sin(i * 2.3) * 1.3, 1.0 + k * 1.4, Math.cos(i * 1.7) * 0.6]} scale={0.18 + 0.12 * k}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.4 * (1 - k)} roughness={0.03} clearcoat={1} iridescence={1} depthWrite={false} />
          </mesh>
        );
      })}
    </Spin>
  </>
);

// 3 · Not a diagnosis: dim rotating brain behind the HTML card
export const DefinitionScene: React.FC<P> = ({t, d}) => (
  <>
    <ClearBg />
    <StudioEnvironment />
    <Spin t={t} d={d} base={t * 0.25} swing={0} s={0.8} y={0.2}>
      <Brain scale={BS} look={(k) => ({color: mix(baseLook(k).color, '#6f7a99', 0.5), opacity: 0.35, glow: 0.05})} />
    </Spin>
  </>
);

const striatumGlow = (t: number, hits: number[]) => hits.reduce((g, h) => g + Math.exp(-Math.max(0, t - h) * 3) * (t >= h ? 1 : 0), 0);

// 4 · Food cues fire reward circuits: icons fly into the striatum, each hit flares gold
export const RewardScene: React.FC<P> = ({t, d}) => {
  const flare = striatumGlow(t, C.s4_hits);
  return (
    <>
      <ClearBg />
      <StudioEnvironment />
      <Spin t={t} d={d} base={-1.2} swing={0.25} speed={0.25} s={1.05}>
        <Brain
          scale={BS}
          look={(k) =>
            STRIATUM.includes(k)
              ? {color: mix('#d98f8f', '#ffb020', Math.min(1, 0.5 + flare)), glow: 0.4 + 1.6 * Math.min(1.2, flare)}
              : {...baseLook(k), opacity: 0.22, glow: 0.05}
          }
        />
        {C.s4_hits.map((h, i) => {
          const p = ramp(t, h - 0.8, h);
          if (t > h + 0.05 || p <= 0) return null;
          const a = (i / C.s4_hits.length) * Math.PI * 2 + 0.6;
          const from: [number, number, number] = [Math.cos(a) * 3.2, 1.6 * Math.sin(a * 1.3), Math.sin(a) * 2.5];
          const pos = from.map((v, j) => v + (STRI_C[j] - v) * p) as [number, number, number];
          return (
            <group key={i}>
              {[0.12, 0.24].map((lag, j) => {
                const pl = Math.max(0, p - lag);
                return <Food key={j} emoji={FOODS[i]} position={from.map((v, k2) => v + (STRI_C[k2] - v) * pl) as [number, number, number]} scale={0.25 - j * 0.07} opacity={0.35 - j * 0.12} />;
              })}
              <Food emoji={FOODS[i]} position={pos} scale={0.45 * (1 - 0.5 * p)} glow="#ffcf4a" />
            </group>
          );
        })}
        <mesh position={STRI_C} scale={0.35 + 0.35 * Math.min(1, flare)}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#ffc24a" transparent opacity={0.18 * Math.min(1, flare)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </Spin>
    </>
  );
};

// 5 · GLP-1 drugs change responses to food cues (conceptual): gold response cools to blue
export const Glp1Scene: React.FC<P> = ({t, d}) => {
  const cool = ramp(t, C.s5_dim, C.s5_dim + 2.6);
  return (
    <>
      <ClearBg />
      <StudioEnvironment />
      <Spin t={t} d={d} base={-1.2} swing={0.25} speed={0.25} s={1.05}>
        <Brain
          scale={BS}
          look={(k) =>
            STRIATUM.includes(k)
              ? {color: mix('#ffb020', '#5fb4ff', cool), glow: 1.2 * (1 - cool) + 0.35 + 0.15 * Math.sin(t * 3)}
              : {...baseLook(k), color: mix(baseLook(k).color, '#9cc8ff', 0.4 * cool), opacity: 0.22, glow: 0.05}
          }
        />
        {Array.from({length: 18}, (_, i) => {
          const p = (t * 0.18 + random(`g${i}`)) % 1;
          const a = random(`ga${i}`) * Math.PI * 2;
          const r = 3.2 - p * 2.2;
          return (
            <mesh key={i} position={[Math.cos(a + p) * r, (random(`gy${i}`) - 0.5) * 2.4, Math.sin(a + p) * r * 0.7]} rotation={[t + i, t * 1.2, 0]} scale={0.06 + 0.03 * Math.sin(i)}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial color="#8fd0ff" emissive="#3a9bff" emissiveIntensity={0.9} transparent opacity={0.8 * Math.sin(Math.PI * p) * ramp(t, 0.3, 1.2)} toneMapped={false} />
            </mesh>
          );
        })}
        <FoodOrbit t={t} center={STRI_C} n={6} radius={2.6 + cool * 0.8} speed={0.6 - cool * 0.4} scale={0.38} fade={1 - cool * 0.75} seed="g" />
      </Spin>
    </>
  );
};

// 6 · Quieter thoughts, early evidence: calm blue brain, a few faint distant icons
export const EvidenceScene: React.FC<P> = ({t, d}) => (
  <>
    <ClearBg />
    <StudioEnvironment />
    <Spin t={t} d={d} base={0.4} swing={0.3} speed={0.2} s={0.85} y={0.15}>
      <Brain scale={BS} look={(k) => ({color: mix(baseLook(k).color, '#6fb6ff', STRIATUM.includes(k) ? 0.85 : 0.55), glow: 0.25, opacity: 0.85})} />
      <FoodOrbit t={t * 0.4} center={[0, 0, -0.5]} n={5} radius={2.8} speed={0.3} scale={0.3} fade={0.35} seed="e" />
    </Spin>
  </>
);

// 7 · Outro: calm close-up in warm daylight
export const OutroScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d + 1)}>
    <HdriEnv name="royal_esplanade_1k" blur={0.08} bg={0.75} env={1.0} rotY={2.6} />
    <CineKey color="#fff1dd" ground={-5.3} />
    <group position={[0.15, -5.3, 0]} rotation={[0, -0.1, 0]}>
      <Human name="Female_Adult_08" height={6.2} pose={{t, headYaw: 0.1 * Math.sin(t * 0.8)}} />
    </group>
  </group>
);
