import {interpolate, random} from 'remotion';
import {useMemo} from 'react';
import * as THREE from 'three';

// ---------- helpers ----------
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: (x) => x * x * (3 - 2 * x)});

type Mat = {color: string; emissive?: string; glow?: number; opacity?: number};
export const Organ: React.FC<Mat> = ({color, emissive, glow = 0.15, opacity = 1}) => (
  <meshStandardMaterial
    color={color}
    emissive={emissive ?? color}
    emissiveIntensity={glow}
    roughness={0.35}
    metalness={0.1}
    transparent={opacity < 1}
    opacity={opacity}
  />
);

export const Lights: React.FC<{rim?: string}> = ({rim = '#38e1ff'}) => (
  <>
    <ambientLight intensity={0.35} />
    <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff3e0" />
    <pointLight position={[-3, 2, -3]} intensity={30} color={rim} />
    <pointLight position={[3, -2, -2]} intensity={18} color="#ff4fa3" />
  </>
);

// Floating background particles (deterministic)
export const Dust: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const n = 220;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (random(`x${i}`) - 0.5) * 8;
      pos[i * 3 + 1] = (random(`y${i}`) - 0.5) * 12;
      pos[i * 3 + 2] = -2 - random(`z${i}`) * 5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geo} position={[0, ((t * 0.15) % 12) - 6 + 6, 0]} rotation={[0, t * 0.03, 0]}>
      <pointsMaterial color="#7fdcff" size={0.05} transparent opacity={0.55} />
    </points>
  );
};

// ---------- organ shapes ----------
export const Kidney: React.FC<{color?: string; glow?: number; opacity?: number}> = ({
  color = '#b3263c',
  glow = 0.15,
  opacity = 1,
}) => (
  // bean: a squashed sphere with a pale hilum + ureter on the inner (+x) side
  <group>
    <mesh scale={[0.55, 0.85, 0.42]}>
      <icosahedronGeometry args={[1, 4]} />
      <Organ color={color} glow={glow} opacity={opacity} />
    </mesh>
    <mesh position={[0.42, 0, 0.05]} scale={[0.22, 0.3, 0.22]}>
      <sphereGeometry args={[1, 16, 12]} />
      <Organ color="#f2d2c4" glow={0.1} opacity={opacity} />
    </mesh>
    <mesh position={[0.5, -0.65, 0.05]}>
      <cylinderGeometry args={[0.06, 0.06, 0.8, 10]} />
      <Organ color="#f2d2c4" glow={0.05} opacity={opacity} />
    </mesh>
  </group>
);

export const Lung: React.FC<{side: 1 | -1; glow?: number; opacity?: number; breathe?: number}> = ({
  side,
  glow = 0.15,
  opacity = 1,
  breathe = 1,
}) => (
  <group position={[side * 0.62, -0.15, 0]} scale={[breathe, breathe, breathe]}>
    <mesh scale={[0.6, 1.05, 0.55]} rotation={[0, 0, side * -0.12]}>
      <icosahedronGeometry args={[1, 3]} />
      <Organ color="#ff7a8f" glow={glow} opacity={opacity} />
    </mesh>
    <mesh position={[-side * 0.3, 0.75, 0]} rotation={[0, 0, side * 0.75]}>
      <cylinderGeometry args={[0.07, 0.07, 0.6, 12]} />
      <Organ color="#f2d2c4" glow={0.05} opacity={opacity} />
    </mesh>
  </group>
);

// Glassy hologram human with glowing organs inside
export const HumanFigure: React.FC<{pulse: number; organsGlow: number; t: number}> = ({pulse, organsGlow, t}) => {
  const glass = (
    <meshPhysicalMaterial color="#9fe8ff" transparent opacity={0.16} roughness={0.1} depthWrite={false} />
  );
  const wire = <meshBasicMaterial color="#38e1ff" wireframe transparent opacity={0.18} />;
  const part = (geo: React.ReactNode, pos: [number, number, number], rotZ = 0) => (
    <group position={pos} rotation={[0, 0, rotZ]}>
      <mesh>{geo}{glass}</mesh>
      <mesh>{geo}{wire}</mesh>
    </group>
  );
  const organs: [number, number, number, string][] = [
    [-0.22, 0.95, 0.05, '#ff7a8f'], // lungs
    [0.22, 0.95, 0.05, '#ff7a8f'],
    [0.32, 0.45, 0.05, '#9b5cff'], // spleen
    [-0.28, 0.42, 0.12, '#3ddc84'], // gallbladder
    [-0.18, 0.2, -0.1, '#b3263c'], // kidneys
    [0.18, 0.2, -0.1, '#b3263c'],
    [-0.3, -0.12, 0.1, '#ffb020'], // appendix
  ];
  return (
    <group scale={0.78} position={[0, 0.35, 0]}>
      {part(<sphereGeometry args={[0.36, 24, 16]} />, [0, 1.95, 0])}
      {part(<capsuleGeometry args={[0.55, 1.1, 8, 20]} />, [0, 0.62, 0])}
      {part(<capsuleGeometry args={[0.14, 1.1, 6, 12]} />, [-0.85, 0.6, 0], -0.18)}
      {part(<capsuleGeometry args={[0.14, 1.1, 6, 12]} />, [0.85, 0.6, 0], 0.18)}
      {part(<capsuleGeometry args={[0.18, 1.3, 6, 12]} />, [-0.3, -1.05, 0])}
      {part(<capsuleGeometry args={[0.18, 1.3, 6, 12]} />, [0.3, -1.05, 0])}
      {organs.map(([x, y, z, c], i) => {
        const s = 1 + 0.25 * Math.sin(t * 5 + i) * pulse;
        return (
          <mesh key={i} position={[x, y, z]} scale={s}>
            <sphereGeometry args={[i < 2 ? 0.2 : 0.12, 20, 14]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.6 + organsGlow * 2.5} />
          </mesh>
        );
      })}
    </group>
  );
};
