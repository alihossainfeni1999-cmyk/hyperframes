import {useMemo} from 'react';
import {random} from 'remotion';
import * as THREE from 'three';
import {ramp} from '../short/organs';
import {Brain, HoloHead, Sparks, baseLook, partPos, type PartKey} from './brain';
import timeline from './timeline.json';

const C = timeline.cues;
type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.6) * (1 - ramp(t, d - 0.4, d));
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

// Gentle turntable around the vertical axis
const Spin: React.FC<P & {children: React.ReactNode; base?: number; swing?: number; speed?: number; y?: number; s?: number}> = ({
  t, d, children, base = 0.5, swing = 0.5, speed = 0.3, y = 0.05, s = 1,
}) => (
  <group position={[0, y, 0]} scale={inOut(t, d) * s} rotation={[0.15, base + Math.sin(t * speed) * swing, 0]}>
    {children}
  </group>
);

const Moon: React.FC = () => (
  <group position={[2.1, 1.3, -6]}>
    <mesh>
      <sphereGeometry args={[0.55, 32, 24]} />
      <meshStandardMaterial color="#fff6d8" emissive="#fff1c2" emissiveIntensity={1.2} />
    </mesh>
    <mesh scale={1.6}>
      <sphereGeometry args={[0.55, 24, 16]} />
      <meshBasicMaterial color="#fff1c2" transparent opacity={0.08} />
    </mesh>
  </group>
);

// ---- Hook: hologram head, brain inside full of thought sparks ----
export const HookScene: React.FC<P> = ({t, d}) => (
  <>
    <Moon />
    <Spin t={t} d={d} base={0.6} swing={0.4} y={-0.35} s={0.72}>
      <HoloHead />
      <Brain look={(k) => ({...baseLook(k), glow: 0.08 + 0.12 * Math.max(0, Math.sin(t * 6 + k.length))})} />
      <Sparks t={t} radius={1.6} count={50} intensity={ramp(t, 0.6, 1.5)} />
    </Spin>
  </>
);

// ---- #1 No distractions: daytime noise orbits, scatters, brain lights inward ----
const NOISE = ['#ffb020', '#38e1ff', '#ff4fa3', '#3ddc84', '#b388ff', '#ffd84d'];
export const NoDistractionScene: React.FC<P> = ({t, d}) => {
  const scatter = ramp(t, C.s1_scatter, C.s1_scatter + 1.2);
  const inner = ramp(t, C.s1_scatter + 0.8, C.s1_scatter + 2.5);
  return (
    <Spin t={t} d={d} base={0.4} s={0.82} y={-0.1}>
      <Brain look={(k) => ({color: mix(baseLook(k).color, '#ffd9a8', inner * 0.5), glow: 0.05 + inner * 0.45})} />
      {NOISE.map((c, i) => {
        const a = (i / NOISE.length) * Math.PI * 2 + t * 0.9;
        const r = 2.0 + scatter * 4;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * 0.7 + (i % 2 ? 0.6 : -0.6), Math.sin(a) * r * 0.6]} rotation={[t * 2 + i, t * 1.5, 0]} scale={0.22 * (1 - scatter * 0.6)}>
            {i % 3 === 0 ? <boxGeometry args={[1, 1.6, 0.15]} /> : i % 3 === 1 ? <torusGeometry args={[0.7, 0.25, 12, 24]} /> : <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} transparent opacity={1 - scatter} />
          </mesh>
        );
      })}
      <Sparks t={t} radius={1.0} count={30} color="#ffe3b0" intensity={inner} />
    </Spin>
  );
};

// ---- #2 Default mode network: glass cortex, DMN hubs glow, pulses travel between them ----
const DMN: PartKey[] = ['sfg_l', 'sfg_r', 'cing_l', 'cing_r', 'spl_l', 'spl_r', 'ang_l', 'ang_r', 'hipp_l', 'hipp_r'];
const LINKS: [PartKey, PartKey][] = [
  ['sfg_l', 'cing_l'], ['cing_l', 'spl_l'], ['spl_l', 'ang_l'], ['ang_l', 'hipp_l'], ['hipp_l', 'cing_l'],
  ['sfg_r', 'cing_r'], ['cing_r', 'spl_r'], ['spl_r', 'ang_r'], ['ang_r', 'hipp_r'], ['hipp_r', 'cing_r'],
  ['sfg_l', 'sfg_r'], ['spl_l', 'spl_r'], ['cing_l', 'cing_r'],
];
export const NetworkScene: React.FC<P> = ({t, d}) => {
  const on = ramp(t, 0.8, 2.0);
  const lines = useMemo(
    () =>
      LINKS.map(([a, b]) => {
        const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...partPos(a)), new THREE.Vector3(...partPos(b))]);
        return new THREE.Line(g, new THREE.LineBasicMaterial({color: '#7fe6ff', transparent: true, opacity: 0}));
      }),
    [],
  );
  lines.forEach((l) => ((l.material as THREE.LineBasicMaterial).opacity = 0.7 * on));
  return (
    <Spin t={t} d={d} base={-0.9} swing={0.6} speed={0.25} s={0.85} y={-0.1}>
      <Brain
        look={(k) =>
          DMN.includes(k)
            ? {color: mix('#e9b7ad', '#38e1ff', on), glow: 0.1 + on * (0.7 + 0.3 * Math.sin(t * 4 + k.length))}
            : {...baseLook(k), opacity: 1 - on * 0.8}
        }
      />
      {lines.map((l, i) => <primitive key={i} object={l} />)}
      {LINKS.map(([a, b], i) => {
        const p = ((t - 1.5) / timeline.cues.s2_pulse_every + i * 0.37) % 1;
        if (t < 1.5) return null;
        const A = partPos(a), B = partPos(b);
        return (
          <mesh key={i} position={[A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, A[2] + (B[2] - A[2]) * p]} scale={0.06}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#e6fbff" />
          </mesh>
        );
      })}
      {[4.5, 6.2, 8.0].map((at, i) => {
        const k = ramp(t, at, at + 3);
        if (k <= 0 || k >= 1) return null;
        return (
          <mesh key={i} position={[(i - 1) * 0.9, 0.9 + k * 1.3, 0.4]} scale={0.25 + 0.15 * k}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color="#bff4ff" transparent opacity={0.35 * (1 - k)} roughness={0.05} clearcoat={1} />
          </mesh>
        );
      })}
    </Spin>
  );
};

// ---- #3 Tired brain: prefrontal dims, amygdala alarm pulses, worry cloud grows ----
const PFC: PartKey[] = ['sfg_l', 'sfg_r', 'mfg_l', 'mfg_r'];
export const TiredScene: React.FC<P> = ({t, d}) => {
  const pfcOn = ramp(t, 0.6, 1.5) * (1 - ramp(t, C.s3_pfc_dim, C.s3_pfc_dim + 1.2));
  const alarm = ramp(t, C.s3_amyg, C.s3_amyg + 1.0);
  const prog = Math.min(1, t / d);
  const period = 0.95 - 0.2 * prog;
  const beat = Math.exp(-(((t - C.s3_amyg) % period) / period) * 6) * alarm;
  const cloud = ramp(t, C.s3_amyg + 1.5, d);
  return (
    <Spin t={t} d={d} base={-1.35} swing={0.35} speed={0.2} s={0.88} y={-0.1}>
      <Brain
        look={(k) =>
          PFC.includes(k)
            ? {color: mix(mix('#e9b7ad', '#3ddc84', pfcOn), '#5a5f6b', ramp(t, C.s3_pfc_dim, C.s3_pfc_dim + 1.2)), glow: 0.05 + pfcOn * 0.8}
            : k.startsWith('amyg')
              ? {color: mix('#e07a7a', '#ff1a3c', alarm), glow: 0.1 + alarm * (0.6 + 1.6 * beat)}
              : {...baseLook(k), opacity: 1 - alarm * 0.65}
        }
      />
      {Array.from({length: 26}, (_, i) => {
        const vis = cloud * 26 > i ? 1 : 0;
        if (!vis) return null;
        const a = random(`w${i}`) * Math.PI * 2;
        const r = 0.4 + random(`wr${i}`) * (0.4 + cloud * 1.2);
        const A = partPos('amyg_r');
        return (
          <mesh key={i} position={[A[0] + Math.cos(a + t * 0.3) * r, A[1] + 0.3 + Math.sin(a * 1.7) * r * 0.6, A[2] + Math.sin(a + t * 0.3) * r]} scale={0.05 + 0.08 * random(`ws${i}`) * (1 + beat)}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#ff3355" transparent opacity={0.5} />
          </mesh>
        );
      })}
    </Spin>
  );
};

// ---- #4 3 a.m.: smaller brain, amygdala still pulsing (clock + graph are HTML overlays) ----
export const ThreeAmScene: React.FC<P> = ({t, d}) => {
  const beat = Math.exp(-((t % 0.75) / 0.75) * 6);
  return (
    <group position={[0, 0.9, 0]}>
      <Spin t={t} d={d} base={-0.6} swing={0.4} s={0.62}>
        <Brain look={(k) => (k.startsWith('amyg') ? {color: '#ff1a3c', glow: 0.6 + beat * 1.4} : {...baseLook(k), color: mix(baseLook(k).color, '#7a6a9a', 0.35), opacity: 0.45})} />
      </Spin>
    </group>
  );
};

// ---- The fix: red alarm cools to calm blue, brain breathes ----
export const FixScene: React.FC<P> = ({t, d}) => {
  const calm = ramp(t, 0.5, C.s5_breath);
  const breathIn = ramp(t, C.s5_breath, C.s5_breath + 2.0) * (1 - ramp(t, C.s5_breath + 2.1, C.s5_breath + 4.5));
  return (
    <group position={[0, 0.55, 0]}>
      <Spin t={t} d={d} base={0.3} swing={0.3} speed={0.15} s={0.7 * (1 + 0.06 * breathIn)}>
        <Brain look={(k) => ({color: mix(k.startsWith('amyg') ? '#ff1a3c' : baseLook(k).color, '#4aa8ff', calm * 0.75), glow: 0.08 + calm * 0.25})} />
        <Sparks t={t * 0.5} radius={1.7} count={30} color="#bfe9ff" intensity={calm * 0.6} />
      </Spin>
    </group>
  );
};

// ---- Outro ----
export const OutroScene: React.FC<P> = ({t, d}) => (
  <>
    <Moon />
    <Spin t={t} d={d + 1} base={0.3 + t * 0.4} swing={0} y={-0.3} s={0.8}>
      <Brain look={(k) => ({color: mix(baseLook(k).color, '#4aa8ff', 0.7), glow: 0.3})} />
      <Sparks t={t} radius={1.7} count={40} color="#bfe9ff" intensity={0.8} />
    </Spin>
  </>
);
