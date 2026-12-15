// Procedural Aedes-style mosquito + stylized human figures (BodyParts3D skin mesh).
import {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, random} from 'remotion';
import * as THREE from 'three';
import {loadGeometry} from '../short/anatomy';
import brainManifest from '../../public/models/brain/manifest.json';

const SKIN_CENTER = brainManifest.skin.center as [number, number, number];
let skinGeo: THREE.BufferGeometry | null = null;

export const useSkinLoaded = () => {
  const [ready, setReady] = useState(skinGeo !== null);
  const [handle] = useState(() => (ready ? null : delayRender('load skin', {timeoutInMilliseconds: 120000})));
  useEffect(() => {
    if (ready) return;
    loadGeometry('brain/skin').then((g) => {
      skinGeo = g;
      setReady(true);
      if (handle !== null) continueRender(handle);
    }, cancelRender);
  }, [ready, handle]);
  return ready;
};

const DARK = '#1d1f24';
const WHITE = '#e9edf2';

const Seg: React.FC<{from: THREE.Vector3; to: THREE.Vector3; r: number; color: string}> = ({from, to, r, color}) => {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const dir = to.clone().sub(from);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r * 0.8, len, 8]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
};

/** Mosquito, ~1.4 units long, facing +x. `t` drives wing beat and leg twitch. */
export const Mosquito: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => {
  const legs = useMemo(
    () =>
      [-1, 1].flatMap((side) =>
        [0.12, 0.2, 0.28].map((x, i) => {
          const spread = (i - 1) * 0.55;
          const hip = new THREE.Vector3(x, -0.12, side * 0.08);
          const knee = new THREE.Vector3(x + Math.sin(spread) * 0.35, -0.05, side * (0.38 + 0.05 * i));
          const foot = new THREE.Vector3(x + Math.sin(spread) * 0.8 + (i - 1) * 0.15, -0.65, side * (0.55 + 0.1 * i));
          return {hip, knee, foot, side, i};
        }),
      ),
    [],
  );
  const flap = Math.sin(t * 95 + seed * 3);
  const twitch = 0.04 * Math.sin(t * 6 + seed);
  return (
    <group>
      {/* head, eyes, proboscis, antennae */}
      <mesh position={[0.48, 0, 0]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color={DARK} roughness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.52, 0.03, s * 0.06]}>
          <sphereGeometry args={[0.065, 14, 10]} />
          <meshPhysicalMaterial color="#3a1010" roughness={0.15} clearcoat={1} />
        </mesh>
      ))}
      <Seg from={new THREE.Vector3(0.56, -0.03, 0)} to={new THREE.Vector3(1.05, -0.28, 0)} r={0.014} color={DARK} />
      {[-1, 1].map((s) => (
        <Seg key={s} from={new THREE.Vector3(0.56, 0.04, s * 0.03)} to={new THREE.Vector3(0.9, 0.18 + twitch * s, s * 0.14)} r={0.01} color="#3b3f47" />
      ))}
      {/* thorax with white markings */}
      <mesh position={[0.22, 0, 0]} scale={[0.26, 0.2, 0.19]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial color={DARK} roughness={0.45} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.24, 0.17, s * 0.05]} scale={[0.12, 0.02, 0.015]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color={WHITE} />
        </mesh>
      ))}
      {/* striped abdomen */}
      {Array.from({length: 7}, (_, i) => (
        <mesh key={i} position={[-0.02 - i * 0.11, -0.03 - i * 0.012, 0]} scale={[0.075, 0.1 - i * 0.008, 0.095 - i * 0.008]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color={i % 2 ? WHITE : DARK} roughness={0.5} />
        </mesh>
      ))}
      {/* legs with white bands */}
      {legs.map(({hip, knee, foot, side, i}) => (
        <group key={`${side}${i}`}>
          <Seg from={hip} to={knee} r={0.012} color={DARK} />
          <Seg from={knee} to={knee.clone().lerp(foot, 0.5)} r={0.01} color={WHITE} />
          <Seg from={knee.clone().lerp(foot, 0.5)} to={foot} r={0.008} color={DARK} />
        </group>
      ))}
      {/* wings: two ghost positions fake motion blur */}
      {[-1, 1].map((s) =>
        [0, 0.6].map((off, g) => (
          <group key={`${s}${g}`} position={[0.2, 0.12, s * 0.05]} rotation={[s * (0.35 + 0.55 * Math.sin(t * 95 + off + seed * 3)), 0, 0.15]}>
            <mesh position={[-0.28, 0, s * 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.32, 0.09, 1]}>
              <circleGeometry args={[1, 24]} />
              <meshPhysicalMaterial color="#cfe8ff" transparent opacity={g ? 0.18 : 0.32} roughness={0.1} iridescence={1} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          </group>
        )),
      )}
      {flap > 2 && null}
    </group>
  );
};

/** A small swarm orbiting `center`. */
export const Swarm: React.FC<{t: number; n: number; center: [number, number, number]; radius?: number; scale?: number; pull?: number}> = ({
  t, n, center, radius = 0.6, scale = 0.18, pull = 1,
}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const sp = 0.8 + random(`sp${i}`) * 0.9;
      const ph = random(`ph${i}`) * Math.PI * 2;
      const r = radius * (0.6 + 0.5 * random(`r${i}`)) * pull;
      const a = t * sp * 2 + ph;
      const pos: [number, number, number] = [center[0] + Math.cos(a) * r, center[1] + Math.sin(a * 1.7 + i) * r * 0.5, center[2] + Math.sin(a) * r * 0.7];
      return (
        <group key={i} position={pos} rotation={[0, -a - Math.PI / 2, 0.2 * Math.sin(a * 3)]} scale={scale}>
          <Mosquito t={t} seed={i} />
        </group>
      );
    })}
  </>
);

// Paint clothes onto the skin mesh with per-vertex colours (keeps the figures modest and readable).
const outfitCache = new Map<string, THREE.BufferGeometry>();
const outfitGeo = (skin: string, shirt: string, shorts: string) => {
  const key = skin + shirt + shorts;
  if (outfitCache.has(key) || !skinGeo) return outfitCache.get(key) ?? null;
  const g = skinGeo.clone();
  const pos = g.getAttribute('position');
  const cols = new Float32Array(pos.count * 3);
  const cSkin = new THREE.Color(skin), cShirt = new THREE.Color(shirt), cShorts = new THREE.Color(shorts);
  const feet = SKIN_CENTER[2] - 857;
  for (let i = 0; i < pos.count; i++) {
    const x = Math.abs(pos.getX(i) - SKIN_CENTER[0]);
    const h = (pos.getZ(i) - feet) / 1714; // 0 = feet, 1 = top of head
    let c = cSkin;
    if (h > 0.585 && h < 0.835 && (x < 205 || h > 0.70)) c = cShirt; // T-shirt with short sleeves
    else if (h > 0.43 && h <= 0.6 && x < 200) c = cShorts;              // shorts
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  outfitCache.set(key, g);
  return g;
};

/** Stylized clothed human (skin mesh), feet at y=0, `height` world units tall. */
export const Person: React.FC<{color: string; shirt?: string; shorts?: string; height?: number; glow?: number}> = ({
  color, shirt = '#e0a72e', shorts = '#25324a', height = 3.4, glow = 0.05,
}) => {
  const geo = outfitGeo(color, shirt, shorts);
  if (!geo) return null;
  const s = height / 1714;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={s}>
      <group position={[-SKIN_CENTER[0], -SKIN_CENTER[1], -(SKIN_CENTER[2] - 857)]}>
        <mesh geometry={geo}>
          <meshPhysicalMaterial vertexColors color="#ffffff" emissive="#ffffff" emissiveIntensity={glow * 0.3} roughness={0.6} sheen={0.3} sheenColor="#ffe0cc" clearcoat={0.15} />
        </mesh>
        {/* real 3D shorts: hip shell + two leg tubes, fully covering the pelvis */}
        <group position={[SKIN_CENTER[0], SKIN_CENTER[1] - 12, SKIN_CENTER[2] - 857]}>
          <mesh position={[0, 0, 925]} rotation={[Math.PI / 2, 0, 0]} scale={[188, 230, 168]}>
            <cylinderGeometry args={[1, 0.97, 1, 40, 1]} />
            <meshStandardMaterial color={shorts} roughness={0.85} />
          </mesh>
          <mesh position={[0, -6, 785]} scale={[102, 118, 108]}>
            <sphereGeometry args={[1, 28, 20]} />
            <meshStandardMaterial color={shorts} roughness={0.85} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 82, -4, 765]} rotation={[Math.PI / 2, 0, 0]} scale={[112, 175, 118]}>
              <cylinderGeometry args={[1, 0.9, 1, 28, 1]} />
              <meshStandardMaterial color={shorts} roughness={0.85} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
