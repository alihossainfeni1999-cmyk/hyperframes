// 3D shots for "What if you stop sleeping?": real BodyParts3D brain (CC BY-SA 2.1 JP).
import {useMemo} from 'react';
import {random} from 'remotion';
import * as THREE from 'three';
import {ramp} from '../short/organs';
import {Sparks, partPos, type PartKey} from '../night/brain';
import {DEEP, HQBrain, type PartStyle} from './hqbrain';

const CORTEX = '#e6b4a8';
const DEEPC: Record<string, string> = {amyg: '#e07a7a', hipp: '#e0a07a', thal: '#d98f9a', caud: '#cf8f8f', put: '#cf8f8f', cc: '#eadbd2'};
const deepColor = (k: PartKey) => DEEPC[k.split('_')[0]] ?? '#d99a90';
const natural = (k: PartKey): PartStyle => ({mode: 'solid', color: k === 'cereb' ? '#d9a39b' : CORTEX});

const BS = 0.022;
const AMY: PartKey[] = ['amyg_l', 'amyg_r'];
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const AMY_C = (() => {
  const a = partPos('amyg_l', BS);
  const b = partPos('amyg_r', BS);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as [number, number, number];
})();

type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.45) * (1 - ramp(t, d - 0.3, d));

const Stars: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const n = 500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (random(`sx${i}`) - 0.5) * 30;
      pos[i * 3 + 1] = (random(`sy${i}`) - 0.5) * 40;
      pos[i * 3 + 2] = -8 - random(`sz${i}`) * 10;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geo} rotation={[0, 0, t * 0.01]}>
      <pointsMaterial color="#cfe6ff" size={0.06} transparent opacity={0.8} />
    </points>
  );
};

// Amygdala, an emotion hub, over-reacts after a sleepless night (conceptual glow, not measured activity)
export const AmygdalaScene: React.FC<P> = ({t, d}) => {
  const k = ramp(t, 0.3, 1.8);
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  return (
    <group scale={inOut(t, d) * 1.05} position={[0, 0.2, 0]} rotation={[0.15, -1.25 + t * 0.12, 0]}>
      <HQBrain
        scale={BS}
        style={(p) =>
          AMY.includes(p)
            ? {mode: 'solid', color: mix('#e07a7a', '#ff2020', k), glow: 0.25 + k * (0.9 + 0.5 * pulse)}
            : DEEP.includes(p)
              ? {mode: 'solid', color: deepColor(p)}
              : {mode: 'glass', color: '#6fb8ff', rim: 0.55}
        }
      />
      {[0, 1, 2].map((i) => {
        const ph = ((t * 0.9 + i / 3) % 1);
        return (
          <mesh key={i} position={AMY_C} scale={0.2 + ph * 2.2 * k} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1, 0.025, 8, 64]} />
            <meshBasicMaterial color="#ff3b3b" transparent opacity={(1 - ph) * 0.8 * k} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        );
      })}
      <mesh position={AMY_C} scale={0.3 + 0.25 * k * pulse}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color="#ff4040" transparent opacity={0.22 * k} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

// During sleep, fluid washes waste out of the brain (shown in mice). Conceptual: a blue wave sweeps purple debris away.
export const FlushScene: React.FC<P> = ({t, d}) => {
  const front = 2.2 - ramp(t, 0.5, d - 0.4) * 4.6; // y of the cleaning wave, top -> bottom
  const debris = useMemo(
    () =>
      Array.from({length: 90}, (_, i) => {
        const u = random(`du${i}`) * Math.PI * 2;
        const v = Math.acos(2 * random(`dv${i}`) - 1);
        const r = Math.cbrt(random(`dr${i}`)) * 0.95;
        return {p: [1.45 * r * Math.sin(v) * Math.cos(u), 1.2 * r * Math.cos(v), 1.75 * r * Math.sin(v) * Math.sin(u)] as [number, number, number], s: 0.04 + 0.04 * random(`ds${i}`), sp: random(`dp${i}`)};
      }),
    [],
  );
  const streams = useMemo(
    () => Array.from({length: 70}, (_, i) => ({x: (random(`fx${i}`) - 0.5) * 3.2, z: (random(`fz${i}`) - 0.5) * 3.6, sp: 1.2 + random(`fs${i}`) * 1.2, ph: random(`fp${i}`) * 5})),
    [],
  );
  return (
    <group scale={inOut(t, d) * 0.92} position={[0, 0.25, 0]} rotation={[0.2, 0.6 + t * 0.15, 0]}>
      <HQBrain scale={BS} style={(p) => (DEEP.includes(p) ? {mode: 'solid', color: deepColor(p)} : {mode: 'glass', color: '#4fd2ff', rim: 0.6})} />
      {debris.map((b, i) => {
        const washed = ramp(b.p[1] - front, -0.1, 0.5); // 1 once the wave has passed this particle
        if (washed >= 0.99) return null;
        const fall = washed * 1.5;
        return (
          <mesh key={i} position={[b.p[0] * (1 + washed), b.p[1] - fall, b.p[2] * (1 + washed)]} rotation={[t + i, t * 1.3, 0]} scale={b.s * (1 - washed)}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#b46cff" emissive="#8a3cff" emissiveIntensity={0.8} toneMapped={false} />
          </mesh>
        );
      })}
      {streams.map((s, i) => {
        const y = 2.4 - (((t * s.sp + s.ph) % 3.6) + 0) * 1.35;
        const vis = y > front - 0.2 ? 1 : 0.35;
        return (
          <mesh key={i} position={[s.x, y, s.z]} scale={[0.025, 0.22, 0.025]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#5fd4ff" transparent opacity={0.75 * vis * ramp(t, 0.2, 0.8)} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        );
      })}
      <mesh position={[0, front, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 64]} />
        <meshBasicMaterial color="#5fd4ff" transparent opacity={0.16 * ramp(t, 0.4, 0.9) * (1 - ramp(t, d - 0.8, d - 0.4))} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

const Moon: React.FC = () => (
  <group position={[-2.4, 2.0, -6]}>
    <mesh>
      <sphereGeometry args={[0.6, 48, 32]} />
      <meshStandardMaterial color="#fff6d8" emissive="#fff1c2" emissiveIntensity={1.3} />
    </mesh>
    {[1.5, 2.3].map((s, i) => (
      <mesh key={i} scale={s}>
        <sphereGeometry args={[0.6, 24, 16]} />
        <meshBasicMaterial color="#fff1c2" transparent opacity={0.07} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

// Outro: calm, sleeping brain under the moon
export const OutroScene: React.FC<P> = ({t, d}) => (
  <>
    <Stars t={t} />
    <group scale={inOut(t, d + 1) * 0.62} position={[0, 0.5, 0]} rotation={[0.2, 0.9 + t * 0.2, 0]}>
      <HQBrain scale={BS} style={(p) => (DEEP.includes(p) ? {mode: 'hidden', color: ''} : natural(p))} />
      <Sparks t={t * 0.5} radius={2.1} count={40} color="#9fd0ff" intensity={0.6} />
    </group>
  </>
);
