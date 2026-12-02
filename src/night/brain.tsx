// Real 3D brain (39 BodyParts3D parts, © DBCLS, CC BY-SA 2.1 JP) for the night Short.
import {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, random} from 'remotion';
import * as THREE from 'three';
import {loadGeometry} from '../short/anatomy';
import manifestJson from '../../public/models/brain/manifest.json';

export type PartKey = keyof typeof manifestJson;
type Info = {name: string; group: string; center: number[]; size: number[]};
export const BRAIN = manifestJson as Record<PartKey, Info>;
export const KEYS = (Object.keys(BRAIN) as PartKey[]).filter((k) => k !== 'skin');
export const BRAIN_CENTER: [number, number, number] = [-0.6, -89.6, 1565.4];

const geos = new Map<string, THREE.BufferGeometry>();
export const brainGeo = (k: string) => geos.get(k) ?? null;
export const useBrainLoaded = () => {
  const [ready, setReady] = useState(geos.size === Object.keys(BRAIN).length);
  const [handle] = useState(() => (ready ? null : delayRender('load brain', {timeoutInMilliseconds: 120000})));
  useEffect(() => {
    if (ready) return;
    Promise.all(
      (Object.keys(BRAIN) as PartKey[]).map((k) => loadGeometry(`brain/${k}`).then((g) => geos.set(k, g))),
    ).then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    }, cancelRender);
  }, [ready, handle]);
  return ready;
};

export type Look = {color: string; glow?: number; opacity?: number};
const CORTEX = '#e9b7ad';
const DEEP: Record<string, string> = {striatum: '#d98f8f', deep: '#d98f8f', cerebellum: '#d9a3a0', amygdala: '#e07a7a', dmn: CORTEX, prefrontal: CORTEX, cortex: CORTEX};
export const baseLook = (k: PartKey): Look => ({color: DEEP[BRAIN[k].group] ?? CORTEX});

// Brain in body space (mm, z-up) centred on the brain, scaled to world units.
export const Brain: React.FC<{look?: (k: PartKey, info: Info) => Look; scale?: number}> = ({look, scale = 0.02}) => (
  <group rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
    <group position={[-BRAIN_CENTER[0], -BRAIN_CENTER[1], -BRAIN_CENTER[2]]}>
      {KEYS.map((k) => {
        const geo = geos.get(k);
        if (!geo) return null;
        const l = look ? look(k, BRAIN[k]) : baseLook(k);
        const op = l.opacity ?? 1;
        if (op <= 0.01) return null;
        return (
          <mesh key={k} geometry={geo} renderOrder={op < 1 ? 2 : 1}>
            <meshPhysicalMaterial
              color={l.color}
              emissive={l.color}
              emissiveIntensity={l.glow ?? 0.05}
              roughness={0.5}
              clearcoat={0.5}
              clearcoatRoughness={0.3}
              sheen={0.15}
              sheenColor="#ffd6d0"
              transparent={op < 1}
              opacity={op}
              depthWrite={op >= 1}
            />
          </mesh>
        );
      })}
    </group>
  </group>
);

// world position of a part centre for a Brain at the origin with the given scale
export const partPos = (k: PartKey, scale = 0.02): [number, number, number] => {
  const [x, y, z] = BRAIN[k].center;
  return [(x - BRAIN_CENTER[0]) * scale, (z - BRAIN_CENTER[2]) * scale, -(y - BRAIN_CENTER[1]) * scale];
};

// Glass hologram head (skin) around the brain
export const HoloHead: React.FC<{scale?: number; opacity?: number}> = ({scale = 0.02, opacity = 1}) => {
  const geo = geos.get('skin');
  if (!geo) return null;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
      <group position={[-BRAIN_CENTER[0], -BRAIN_CENTER[1], -BRAIN_CENTER[2] - 20]}>
        <mesh geometry={geo}>
          <meshStandardMaterial color="#7fdcff" emissive="#1aa7d6" emissiveIntensity={0.4} transparent opacity={0.08 * opacity} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <points geometry={geo}>
          <pointsMaterial color="#8fe9ff" size={0.02} sizeAttenuation transparent opacity={0.4 * opacity} depthWrite={false} />
        </points>
      </group>
    </group>
  );
};

// Flickering "thought" sparks around the brain
export const Sparks: React.FC<{t: number; count?: number; radius?: number; color?: string; intensity?: number}> = ({
  t, count = 40, radius = 1.9, color = '#9fe8ff', intensity = 1,
}) => {
  const pts = useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const th = random(`th${i}`) * Math.PI * 2;
        const ph = Math.acos(2 * random(`ph${i}`) - 1);
        const r = radius * (0.75 + 0.35 * random(`r${i}`));
        return {p: [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.8, r * Math.sin(ph) * Math.sin(th)] as const, ph: random(`f${i}`) * 10, sp: 2 + 4 * random(`s${i}`)};
      }),
    [count, radius],
  );
  return (
    <>
      {pts.map((s, i) => {
        const f = Math.max(0, Math.sin(t * s.sp + s.ph)) ** 6 * intensity;
        if (f < 0.02) return null;
        return (
          <mesh key={i} position={[s.p[0], s.p[1], s.p[2]]} scale={0.03 + 0.05 * f}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={color} transparent opacity={f} />
          </mesh>
        );
      })}
    </>
  );
};
