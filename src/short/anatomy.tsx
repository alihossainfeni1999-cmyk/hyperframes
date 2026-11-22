// Real anatomical organ models (BodyParts3D, © DBCLS, CC BY-SA 2.1 JP), loaded as GLB.
// All models share one body coordinate system in millimetres (z = up), so organs placed
// together sit in their true anatomical positions.
import {useEffect, useMemo, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import manifestJson from '../../public/models/manifest.json';

export type OrganName = keyof typeof manifestJson;
export const manifest = manifestJson as Record<OrganName, {center: number[]; size: number[]}>;
export const center = (n: OrganName) => manifest[n].center as [number, number, number];

const cache = new Map<string, Promise<THREE.BufferGeometry>>();
export const loadGeometry = (name: string) => {
  if (!cache.has(name)) {
    cache.set(
      name,
      new GLTFLoader().loadAsync(staticFile(`models/${name}.glb`)).then((gltf) => {
        let geo: THREE.BufferGeometry | null = null;
        gltf.scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && !geo) geo = (o as THREE.Mesh).geometry;
        });
        if (!geo) throw new Error(`no mesh in ${name}.glb`);
        (geo as THREE.BufferGeometry).computeVertexNormals();
        return geo;
      }),
    );
  }
  return cache.get(name)!;
};

// Synchronous access to preloaded geometry (see useAllOrgansLoaded)
const loaded = new Map<string, THREE.BufferGeometry>();
export const useOrgan = (name: OrganName) => loaded.get(name) ?? null;

// Call once at the top of the composition (outside the canvas); render the 3D scene only when it returns true.
export const useAllOrgansLoaded = () => {
  const [ready, setReady] = useState(loaded.size === Object.keys(manifest).length);
  const [handle] = useState(() => (ready ? null : delayRender('load organ models')));
  useEffect(() => {
    if (ready) return;
    Promise.all(
      (Object.keys(manifest) as OrganName[]).map((n) => loadGeometry(n).then((g) => loaded.set(n, g))),
    ).then(() => {
      setReady(true);
      // give React + R3F a frame to draw with the models before the screenshot
      requestAnimationFrame(() => requestAnimationFrame(() => handle !== null && continueRender(handle)));
    }, cancelRender);
  }, [ready, handle]);
  return ready;
};

// Realistic tissue colours
export const TISSUE: Record<OrganName, string> = {
  appendix: '#d98f78',
  colon: '#d9a08a',
  liver: '#7a2518',
  gallbladder: '#4e8a3a',
  spleen: '#6a2340',
  kidney_r: '#8c2e2a',
  kidney_l: '#8c2e2a',
  lung_r: '#e59a9a',
  lung_l: '#e59a9a',
  trachea: '#e6cbbb',
  heart: '#9b2a2a',
  stomach: '#d9a08c',
  skin: '#9fe8ff',
};

// Wet, glossy organ surface: clearcoat for moisture, sheen for soft tissue
export const Organ: React.FC<{
  name: OrganName;
  color?: string;
  glow?: number;
  opacity?: number;
  pivotScale?: number;
}> = ({name, color, glow = 0, opacity = 1, pivotScale = 1}) => {
  const geo = useOrgan(name);
  const c = color ?? TISSUE[name];
  if (!geo || opacity <= 0.001) return null;
  const [x, y, z] = center(name);
  return (
    <group position={[x, y, z]} scale={pivotScale}>
      <mesh geometry={geo} position={[-x, -y, -z]}>
        <meshPhysicalMaterial
          color={c}
          emissive={c}
          emissiveIntensity={glow}
          roughness={0.42}
          metalness={0}
          clearcoat={0.6}
          clearcoatRoughness={0.22}
          sheen={0.12}
          sheenColor="#ffd0c8"
          sheenRoughness={0.5}
          envMapIntensity={0.25}
          transparent={opacity < 1}
          opacity={opacity}
          depthWrite={opacity >= 1}
        />
      </mesh>
    </group>
  );
};

// Places body-space (mm, z-up) content into the scene: centred on `on`, scaled to `size` world units tall
export const BodySpace: React.FC<{on: [number, number, number]; mmToUnits: number; children: React.ReactNode}> = ({
  on,
  mmToUnits,
  children,
}) => (
  <group rotation={[-Math.PI / 2, 0, 0]} scale={mmToUnits}>
    <group position={[-on[0], -on[1], -on[2]]}>{children}</group>
  </group>
);

export const midpoint = (...names: OrganName[]): [number, number, number] => {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const n of names) {
    const {center: c, size: s} = manifest[n];
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], c[i] - s[i] / 2);
      hi[i] = Math.max(hi[i], c[i] + s[i] / 2);
    }
  }
  return [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2) as [number, number, number];
};

// Studio reflections for realistic wet highlights
export const StudioEnvironment: React.FC = () => {
  const {gl, scene} = useThree();
  // set synchronously so the very first rendered frame already has reflections (stills == video)
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;
    pmrem.dispose();
  }, [gl, scene]);
  return null;
};

// Hologram skin: faint glass shell + glowing point cloud of its vertices
export const HoloSkin: React.FC<{opacity?: number}> = ({opacity = 1}) => {
  const geo = useOrgan('skin');
  if (!geo) return null;
  return (
    <>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color="#7fdcff"
          emissive="#1aa7d6"
          emissiveIntensity={0.4}
          transparent
          opacity={0.1 * opacity}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <points geometry={geo}>
        <pointsMaterial color="#7fe6ff" size={0.018} sizeAttenuation transparent opacity={0.35 * opacity} depthWrite={false} />
      </points>
    </>
  );
};
