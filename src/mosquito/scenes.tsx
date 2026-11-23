import {random} from 'remotion';
import {ramp} from '../short/organs';
import {Mosquito, Person, Swarm} from './models';
import timeline from './timeline.json';

const C = timeline.cues;
type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.5) * (1 - ramp(t, d - 0.35, d));
const YOU = '#c98b5f';
const FRIEND = '#e9c7ad';
// head height of a 3.4-unit person standing at y=-2.1
const FEET = -2.15;

const Porch: React.FC = () => (
  <>
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[-2.4 + i * 0.6, 2.6 + 0.12 * Math.sin(i * 1.3), -3]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>
    ))}
    <mesh position={[0, FEET - 0.02, -1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#3a2a22" roughness={0.9} />
    </mesh>
  </>
);

// 1 · Hook: swarm around "you", friend untouched, slap + bite marks
export const HookScene: React.FC<P> = ({t, d}) => {
  const slap = C.s1_slap;
  const shake = t > slap && t < slap + 0.25 ? Math.sin(t * 90) * 0.04 : 0;
  const bites = ramp(t, slap, slap + 0.3);
  return (
    <group scale={inOut(t, d)} position={[shake, 0, 0]}>
      <Porch />
      <group position={[-0.85, FEET, 0]} rotation={[0, 0.25, 0]}>
        <Person color={YOU} />
        {[[0.42, 2.0, 0.12], [0.36, 1.7, 0.18], [-0.3, 2.35, 0.2]].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} scale={0.045 * bites}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#e0303a" emissive="#ff2030" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
      <group position={[0.95, FEET, -0.2]} rotation={[0, -0.25, 0]}>
        <Person color={FRIEND} shirt="#6b8f3a" shorts="#2b2b30" />
      </group>
      <Swarm t={t} n={7} center={[-0.85, 0.9, 0.3]} radius={0.75} scale={0.16} />
    </group>
  );
};

// 2 · CO₂: glowing breath plume from a distant person, mosquito flies up it
export const Co2Scene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <group position={[0.3, -0.6, -7]}>
      <Person color={YOU} height={2.6} glow={0.15} />
    </group>
    {Array.from({length: 70}, (_, i) => {
      const p = (t * 0.25 + random(`c${i}`)) % 1;
      const x = 0.35 + (-0.2 - 0.35) * p + Math.sin(p * 9 + i) * 0.25 * p;
      const y = 1.55 + (-0.4 - 1.55) * p + Math.cos(p * 7 + i) * 0.2 * p;
      const z = -7 + 9.5 * p;
      return (
        <mesh key={i} position={[x, y, z]} scale={0.03 + 0.14 * p}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color="#bfe7ff" transparent opacity={0.22 * (1 - p * 0.6)} depthWrite={false} />
        </mesh>
      );
    })}
    <group position={[-0.1, -1.0 + 0.08 * Math.sin(t * 3), 2.2 - t * 0.25]} rotation={[0.25, Math.PI / 2 + 0.1 * Math.sin(t), 0]} scale={0.55}>
      <Mosquito t={t} />
    </group>
  </group>
);

const SkinSurface: React.FC<{color?: string}> = ({color = YOU}) => (
  <mesh position={[0, -9.6, -1]} scale={[1, 1, 1]}>
    <sphereGeometry args={[8.5, 96, 64]} />
    <meshPhysicalMaterial color={color} roughness={0.6} sheen={0.6} sheenColor="#ffd9c4" clearcoat={0.15} />
  </mesh>
);

// 3 · Heat + scent up close
export const HeatScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <SkinSurface />
    {Array.from({length: 40}, (_, i) => {
      const p = (t * 0.35 + random(`h${i}`)) % 1;
      const x = (random(`hx${i}`) - 0.5) * 5;
      const isHeat = i % 2 === 0;
      return (
        <mesh key={i} position={[x + Math.sin(p * 6 + i) * 0.2, -1.0 + p * 2.6, (random(`hz${i}`) - 0.5) * 2]} scale={0.06 + 0.12 * p}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color={isHeat ? '#ff8a3d' : '#b38cff'} transparent opacity={(isHeat ? 0.35 : 0.3) * Math.sin(Math.PI * p)} depthWrite={false} />
        </mesh>
      );
    })}
    <group position={[0, 0.6 + 0.1 * Math.sin(t * 2.5), 0.8]} rotation={[0.15, -0.6 + 0.25 * Math.sin(t * 0.8), -0.15]} scale={1.25}>
      <Mosquito t={t} />
    </group>
  </group>
);

// 4 · The 2022 study: two chambers, swarm crowds the "magnet" sample
export const StudyScene: React.FC<P> = ({t, d}) => {
  const k = ramp(t, C.s4_swarm, C.s4_swarm + 2.2);
  return (
    <group scale={inOut(t, d)} position={[0, -0.2, 0]} rotation={[0.12, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.15, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.8, 2.6, 1.6]} />
            <meshPhysicalMaterial color="#d8f1ff" transparent opacity={0.14} roughness={0.05} clearcoat={1} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.75, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.9, 20]} />
            <meshStandardMaterial color="#d7dbe2" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Swarm t={t} n={12} center={[-1.15 * k, -0.2, 0]} radius={0.8 - 0.3 * k} scale={0.14} />
      <Swarm t={t + 3} n={1} center={[1.15, 0.4, 0]} radius={0.4} scale={0.14} />
    </group>
  );
};

// 5 · Skin oils + bacteria → acids (conceptual)
export const OilScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)}>
    <SkinSurface color="#d79a72" />
    {Array.from({length: 9}, (_, i) => (
      <mesh key={i} position={[(i - 4) * 0.55 + Math.sin(i) * 0.2, -1.05 + 0.05 * (i % 3), 0.4 + Math.cos(i * 2) * 0.6]} scale={0.18 + 0.08 * (i % 3)}>
        <sphereGeometry args={[1, 20, 14]} />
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

// 6 · Months later still a magnet; blood type vials (labels are HTML overlays)
export const MonthsScene: React.FC<P> = ({t, d}) => {
  const vials = ramp(t, C.s6_vials - 0.3, C.s6_vials + 0.3);
  return (
    <group scale={inOut(t, d)}>
      <group position={[0, FEET + 0.5 + vials * 1.5, -0.5]} scale={1 - vials * 0.45}>
        <Person color={YOU} height={3.0} />
        <Swarm t={t} n={5} center={[0, 2.0, 0.3]} radius={0.6} scale={0.13} />
      </group>
      {[-1.05, -0.35, 0.35, 1.05].map((x, i) => (
        <group key={i} position={[x, -0.6 - (1 - vials) * 3, 1.4]} scale={vials * 0.6}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.9, 20]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.25} roughness={0.05} clearcoat={1} depthWrite={false} />
          </mesh>
          <mesh position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.6, 20]} />
            <meshStandardMaterial color="#b3122a" emissive="#7a0a1a" emissiveIntensity={0.3 + 0.3 * Math.max(0, Math.sin(t * 5 - i))} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// 7 · Outro: two people, different scent auras, mosquitoes drift to "you"
export const OutroScene: React.FC<P> = ({t, d}) => {
  const aura = ramp(t, C.s7_auras, C.s7_auras + 1.2);
  return (
    <group scale={inOut(t, d + 1)}>
      <Porch />
      {[
        {x: -0.85, color: YOU, aura: '#ffa040', n: 34, strength: 1},
        {x: 0.95, color: FRIEND, aura: '#5fe0d0', n: 12, strength: 0.45},
      ].map((p, j) => (
        <group key={j} position={[p.x, FEET, j ? -0.2 : 0]} rotation={[0, j ? -0.25 : 0.25, 0]}>
          <Person color={p.color} shirt={j ? '#6b8f3a' : '#e0a72e'} shorts={j ? '#2b2b30' : '#25324a'} />
          {Array.from({length: p.n}, (_, i) => {
            const a = random(`a${j}${i}`) * Math.PI * 2;
            const y = 0.4 + random(`ay${j}${i}`) * 2.8;
            const r = 0.55 + 0.25 * Math.sin(t * 1.5 + i);
            return (
              <mesh key={i} position={[Math.cos(a + t * 0.4) * r, y, Math.sin(a + t * 0.4) * r]} scale={0.05 * aura}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshBasicMaterial color={p.aura} transparent opacity={0.6 * p.strength} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      ))}
      <Swarm t={t} n={6} center={[-0.85 + 0.6 * (1 - ramp(t, 0.5, 3)), 0.9, 0.3]} radius={0.8} scale={0.15} />
    </group>
  );
};
