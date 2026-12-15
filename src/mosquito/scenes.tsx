import {random} from 'remotion';
import {ramp} from '../short/organs';
import {StudioEnvironment} from '../short/anatomy';
import {Mosquito, Swarm} from './models';
import {CineKey, ClearBg, HdriEnv, swat} from './assets';
import {Human} from './rocketbox';
import timeline from './timeline.json';

const C = timeline.cues;
type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.5) * (1 - ramp(t, d - 0.35, d));
const FEET = -2.15;
const SKIN = '#c98b5f';

const StringLights: React.FC<{t: number}> = ({t}) => (
  <>
    {Array.from({length: 11}, (_, i) => (
      <mesh key={i} position={[-3.2 + i * 0.64, 2.75 + 0.18 * Math.sin(i * 0.9), -2.6]} scale={1 + 0.15 * Math.sin(t * 3 + i)}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshBasicMaterial color="#ffcf7a" toneMapped={false} />
      </mesh>
    ))}
  </>
);

// 1 · Hook: sunset terrace; mosquitoes swarm the man, he swats; the woman is untouched and turns to look
export const HookScene: React.FC<P> = ({t, d}) => {
  const slapT = C.s1_slap;
  const slap = swat(t, slapT - 0.25); // hand lands on the slap sound
  const shake = t > slapT && t < slapT + 0.25 ? Math.sin(t * 90) * 0.035 : 0;
  return (
    <group scale={inOut(t, d)} position={[shake, 0, 0]}>
      <HdriEnv name="venice_sunset_1k" blur={0.05} bg={0.8} env={1.0} rotY={4.71} />
      <CineKey />
      <StringLights t={t} />
      <group position={[-0.9, FEET, 0]} rotation={[0, 0.3, 0]}>
        <Human name="Male_Adult_01" pose={{t, slap, headYaw: 0.25 * Math.sin(t * 1.3), headPitch: 0.05}} />
      </group>
      <group position={[0.95, FEET, -0.3]} rotation={[0, -0.35, 0]}>
        <Human name="Female_Adult_01" pose={{t: t + 2, headYaw: -0.15 - 0.3 * ramp(t, slapT, slapT + 0.6)}} />
      </group>
      <Swarm t={t} n={7} center={[-0.9, 1.05, 0.4]} radius={0.7} scale={0.15} />
    </group>
  );
};

// 2 · CO₂: moonless night; breath plume streams from a distant person, a mosquito flies up it
export const Co2Scene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <HdriEnv name="moonless_golf_1k" blur={0.04} bg={2.2} env={2.5} rotY={1.2} />
    <directionalLight position={[-2, 4, -3]} intensity={1.2} color="#9fc0ff" />
    <group position={[0.3, -0.9, -7]} rotation={[0, -0.4, 0]}>
      <Human name="Male_Adult_01" height={2.6} pose={{t, headPitch: -0.05}} />
    </group>
    {Array.from({length: 80}, (_, i) => {
      const p = (t * 0.25 + random(`c${i}`)) % 1;
      const x = 0.42 + (-0.2 - 0.42) * p + Math.sin(p * 9 + i) * 0.25 * p;
      const y = 1.35 + (-0.4 - 1.35) * p + Math.cos(p * 7 + i) * 0.2 * p;
      return (
        <mesh key={i} position={[x, y, -7 + 9.5 * p]} scale={0.03 + 0.14 * p}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color="#cdeeff" transparent opacity={0.2 * (1 - p * 0.6)} depthWrite={false} toneMapped={false} />
        </mesh>
      );
    })}
    <group position={[-0.1, -1.0 + 0.08 * Math.sin(t * 3), 2.2 - t * 0.25]} rotation={[0.25, Math.PI / 2 + 0.1 * Math.sin(t), 0]} scale={0.55}>
      <Mosquito t={t} />
    </group>
  </group>
);

const SkinSurface: React.FC<{color?: string}> = ({color = SKIN}) => (
  <mesh position={[0, -9.6, -1]} receiveShadow>
    <sphereGeometry args={[8.5, 128, 96]} />
    <meshPhysicalMaterial color={color} roughness={0.55} sheen={0.7} sheenColor="#ffd9c4" clearcoat={0.2} clearcoatRoughness={0.4} />
  </mesh>
);

// 3 · Heat + scent: macro over skin against a deep sunset bokeh
export const HeatScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <HdriEnv name="venice_sunset_1k" blur={0.55} bg={0.6} env={1.1} rotY={4.71} />
    <CineKey intensity={1.6} pos={[2, 5, 3]} ground={-1.12} />
    <SkinSurface />
    {Array.from({length: 46}, (_, i) => {
      const p = (t * 0.35 + random(`h${i}`)) % 1;
      const isHeat = i % 2 === 0;
      return (
        <mesh key={i} position={[(random(`hx${i}`) - 0.5) * 5 + Math.sin(p * 6 + i) * 0.2, -1.0 + p * 2.6, (random(`hz${i}`) - 0.5) * 2]} scale={0.06 + 0.12 * p}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color={isHeat ? '#ff8a3d' : '#b38cff'} transparent opacity={(isHeat ? 0.35 : 0.3) * Math.sin(Math.PI * p)} depthWrite={false} toneMapped={false} />
        </mesh>
      );
    })}
    <group position={[0, 0.6 + 0.1 * Math.sin(t * 2.5), 0.8]} rotation={[0.15, -0.6 + 0.25 * Math.sin(t * 0.8), -0.15]} scale={1.25}>
      <Mosquito t={t} />
    </group>
  </group>
);

// 4 · The 2022 study: bright lab hall, glass chambers on a table
export const StudyScene: React.FC<P> = ({t, d}) => {
  const k = ramp(t, C.s4_swarm, C.s4_swarm + 2.2);
  return (
    <group scale={inOut(t, d)} position={[0, -0.2, 0]} rotation={[0.12, 0, 0]}>
      <HdriEnv name="royal_esplanade_1k" blur={0.12} bg={1.0} env={1.0} rotY={0.4} />
      <CineKey color="#ffffff" intensity={1.8} pos={[2, 6, 5]} ground={-1.31} />
      <mesh position={[0, -1.45, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.28, 2.6]} />
        <meshPhysicalMaterial color="#eef2f6" roughness={0.25} clearcoat={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.15, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.8, 2.6, 1.6]} />
            <meshPhysicalMaterial color="#e6f6ff" transparent opacity={0.16} roughness={0.03} clearcoat={1} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.85, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.7, 24]} />
            <meshStandardMaterial color="#d7dbe2" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Swarm t={t} n={12} center={[-1.15 * k, -0.2, 0]} radius={0.8 - 0.3 * k} scale={0.14} />
      <Swarm t={t + 3} n={1} center={[1.15, 0.4, 0]} radius={0.4} scale={0.14} />
    </group>
  );
};

// 5 · Skin oils + bacteria → acids (conceptual, microscopic: no photo background)
export const OilScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <ClearBg />
    <StudioEnvironment />
    <SkinSurface color="#d79a72" />
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[(i - 4) * 0.55 + Math.sin(i) * 0.2, -1.05 + 0.05 * (i % 3), 0.4 + Math.cos(i * 2) * 0.6]} scale={0.18 + 0.08 * (i % 3)}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#ffe08a" transparent opacity={0.75} roughness={0.02} clearcoat={1} transmission={0.4} />
      </mesh>
    ))}
    {Array.from({length: 7}, (_, i) => (
      <mesh key={i} position={[(i - 3) * 0.7 + 0.2, -0.85 + 0.05 * Math.sin(t * 4 + i), 1.0 + Math.sin(i * 3) * 0.4]} rotation={[0, i, Math.PI / 2 + 0.3 * Math.sin(t * 3 + i)]} scale={[1, 1 + 0.08 * Math.sin(t * 6 + i), 1]}>
        <capsuleGeometry args={[0.09, 0.28, 6, 12]} />
        <meshStandardMaterial color={i % 2 ? '#7bdc8f' : '#a98bff'} emissive={i % 2 ? '#2f9a4a' : '#5a3fbf'} emissiveIntensity={0.3} roughness={0.4} />
      </mesh>
    ))}
    {Array.from({length: 24}, (_, i) => {
      const p = (t * 0.3 + random(`m${i}`)) % 1;
      return (
        <mesh key={i} position={[(random(`mx${i}`) - 0.5) * 4 + Math.sin(p * 5 + i) * 0.3, -0.8 + p * 3.2, 0.6 + (random(`mz${i}`) - 0.5)]} rotation={[t + i, t * 1.3, 0]} scale={0.07}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#ffb347" emissive="#ff9d2e" emissiveIntensity={0.9} transparent opacity={Math.sin(Math.PI * p)} />
        </mesh>
      );
    })}
  </group>
);

// 6 · Months later still a magnet (sunrise); blood type vials on a table
export const MonthsScene: React.FC<P> = ({t, d}) => {
  const vials = ramp(t, C.s6_vials - 0.3, C.s6_vials + 0.3);
  return (
    <group scale={inOut(t, d)}>
      <HdriEnv name="blouberg_sunrise_2_1k" blur={0.06} bg={0.55} env={0.9} rotY={1.57} />
      <CineKey color="#ffe2c0" pos={[-3, 5, 4]} ground={FEET + 0.5 + vials * 1.5} />
      <group position={[0, FEET + 0.5 + vials * 1.5, -0.5]} scale={1 - vials * 0.45}>
        <Human name="Male_Adult_01" height={3.0} pose={{t, slap: swat(t, 1.0), headYaw: 0.2 * Math.sin(t * 0.8)}} />
        <Swarm t={t} n={5} center={[0, 2.0, 0.3]} radius={0.6} scale={0.13} />
      </group>
      {[-1.05, -0.35, 0.35, 1.05].map((x, i) => (
        <group key={i} position={[x, -0.6 - (1 - vials) * 3, 1.4]} scale={vials * 0.6}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.9, 24]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.25} roughness={0.03} clearcoat={1} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.6, 24]} />
            <meshPhysicalMaterial color="#9e0f24" emissive="#5a0a14" emissiveIntensity={0.3 + 0.3 * Math.max(0, Math.sin(t * 5 - i))} roughness={0.2} clearcoat={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// 7 · Outro: sunset again; two people with different scent auras, mosquitoes drift to him
export const OutroScene: React.FC<P> = ({t, d}) => {
  const aura = ramp(t, C.s7_auras, C.s7_auras + 1.2);
  return (
    <group scale={inOut(t, d + 1)}>
      <HdriEnv name="venice_sunset_1k" blur={0.05} bg={0.75} env={1.0} rotY={4.4} />
      <CineKey />
      <StringLights t={t} />
      {[
        {x: -0.9, who: 'man' as const, aura: '#ffa040', n: 34, strength: 1, rot: 0.3},
        {x: 0.95, who: 'woman' as const, aura: '#5fe0d0', n: 12, strength: 0.45, rot: -0.35},
      ].map((p, j) => (
        <group key={j} position={[p.x, FEET, j ? -0.3 : 0]} rotation={[0, p.rot, 0]}>
          <Human name={p.who === 'man' ? 'Male_Adult_01' : 'Female_Adult_01'} pose={{t: t + j * 2, headYaw: j ? -0.35 : 0.2, slap: j ? 0 : swat(t, 1.9)}} />
          {Array.from({length: p.n}, (_, i) => {
            const a = random(`a${j}${i}`) * Math.PI * 2;
            const y = 0.4 + random(`ay${j}${i}`) * 2.8;
            const r = 0.6 + 0.25 * Math.sin(t * 1.5 + i);
            return (
              <mesh key={i} position={[Math.cos(a + t * 0.4) * r, y, Math.sin(a + t * 0.4) * r]} scale={0.05 * aura}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshBasicMaterial color={p.aura} transparent opacity={0.6 * p.strength} depthWrite={false} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      ))}
      <Swarm t={t} n={6} center={[-0.9 + 0.6 * (1 - ramp(t, 0.5, 3)), 1.0, 0.4]} radius={0.8} scale={0.15} />
    </group>
  );
};
