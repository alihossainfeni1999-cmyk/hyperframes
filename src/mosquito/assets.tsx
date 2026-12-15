// Realistic characters (GLB) + HDRI environments for cinematic scenes.
// man.glb: Ready Player Me avatar; woman.glb: Mixamo "Michelle" (both from the three.js examples).
// HDRIs: Poly Haven (CC0) 1k equirectangular maps, used for lighting AND blurred background.
import {useEffect, useMemo, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';

export const HDRIS = ['venice_sunset_1k', 'moonless_golf_1k', 'royal_esplanade_1k', 'blouberg_sunrise_2_1k', 'quarry_01_1k', 'pedestrian_overpass_1k'] as const;
export type Hdri = (typeof HDRIS)[number];
export type Who = 'man' | 'woman';

type Char = {root: THREE.Object3D; bones: Map<string, THREE.Bone>; rest: Map<string, THREE.Quaternion>; height: number; minY: number};
const chars = new Map<Who, Char>();
const hdris = new Map<string, THREE.Texture>();

export const useCinematicAssets = () => {
  const [ready, setReady] = useState(chars.size === 2 && hdris.size === HDRIS.length);
  const [handle] = useState(() => (ready ? null : delayRender('load characters + HDRIs', {timeoutInMilliseconds: 180000})));
  useEffect(() => {
    if (ready) return;
    const gl = new GLTFLoader();
    const rg = new RGBELoader();
    Promise.all([
      ...(['man', 'woman'] as Who[]).map((w) =>
        gl.loadAsync(staticFile(`assets/characters/${w}.glb`)).then((g) => {
          const root = g.scene;
          const bones = new Map<string, THREE.Bone>();
          const rest = new Map<string, THREE.Quaternion>();
          root.traverse((o) => {
            if ((o as THREE.Bone).isBone) {
              const name = o.name.replace('mixamorig:', '').replace('mixamorig', '');
              bones.set(name, o as THREE.Bone);
              rest.set(name, o.quaternion.clone());
            }
            if ((o as THREE.Mesh).isMesh) {
              o.frustumCulled = false;
              o.castShadow = true;
            }
          });
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          chars.set(w, {root, bones, rest, height: box.max.y - box.min.y, minY: box.min.y});
        }),
      ),
      ...HDRIS.map((h) =>
        rg.loadAsync(staticFile(`assets/hdri/${h}.hdr`)).then((t) => {
          t.mapping = THREE.EquirectangularReflectionMapping;
          hdris.set(h, t);
        }),
      ),
    ]).then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    }, cancelRender);
  }, [ready, handle]);
  return ready;
};

/** Sets the scene background + lighting from an HDRI (synchronously, so stills match video). */
export const HdriEnv: React.FC<{name: Hdri; blur?: number; bg?: number; env?: number; rotY?: number}> = ({name, blur = 0.06, bg = 1, env = 1, rotY = 0}) => {
  const {scene} = useThree();
  useMemo(() => {
    const t = hdris.get(name)!;
    scene.background = t;
    scene.environment = t;
    scene.backgroundBlurriness = blur;
    scene.backgroundIntensity = bg;
    scene.environmentIntensity = env;
    scene.backgroundRotation.set(0, rotY, 0);
    scene.environmentRotation.set(0, rotY, 0);
  }, [scene, name, blur, bg, env, rotY]);
  return null;
};

export type Pose = {
  armDown?: number;     // radians to lower both arms from the rest pose
  elbow?: number;       // forearm bend
  breathe?: number;     // 0..1 phase-driven chest/shoulder motion amount
  t?: number;           // seconds, drives idle motion
  headYaw?: number;     // look left/right
  headPitch?: number;
  slap?: number;        // 0..1: right hand swats the left forearm
  lean?: number;        // body lean (radians)
};

const q = new THREE.Quaternion();
const e = new THREE.Euler();
const rot = (c: Char, bone: string, x: number, y: number, z: number) => {
  const b = c.bones.get(bone);
  const r = c.rest.get(bone);
  if (!b || !r) return;
  b.quaternion.copy(r).multiply(q.setFromEuler(e.set(x, y, z)));
};

/** Realistic character, feet at y=0, scaled to `height` world units. */
export const Character: React.FC<{who: Who; height?: number; pose?: Pose}> = ({who, height = 3.4, pose = {}}) => {
  const c = chars.get(who);
  if (!c) return null;
  const {armDown = 1.12, elbow = 0.25, breathe = 1, t = 0, headYaw = 0, headPitch = 0, slap = 0, lean = 0} = pose;
  const br = Math.sin(t * 1.6) * 0.025 * breathe;
  const sway = Math.sin(t * 0.7) * 0.02;
  // arms: Mixamo-style rigs; lowering = rotation about the bone's local Z (mirrored per side)
  const sideSign = who === 'man' ? -1 : 1;
  rot(c, 'Spine', br * 0.5 + lean, sway, 0);
  rot(c, 'Spine2', br, 0, 0);
  rot(c, 'Neck', 0, headYaw * 0.4, 0);
  rot(c, 'Head', headPitch + 0.12 * slap, headYaw * 0.6 - 0.25 * slap, 0);
  const down = armDown * (who === 'woman' ? 1.2 : 1.0);
  const ex: [number, number, number] = [0, 0, 1]; // elbow bends about local Z (tested)
  rot(c, 'LeftArm', down + br * 0.3, 0, 0);
  // swat: right arm flexes forward (local Z-), crosses the body (X+, Y-), elbow bends (forearm Z-)
  // so the hand comes up to the left side of the neck. Tested in a 3/4 view.
  rot(c, 'RightArm', down - br * 0.3 + 0.4 * slap, -0.4 * slap, -1.0 * slap);
  rot(c, 'LeftForeArm', ex[0] * elbow, ex[1] * elbow, ex[2] * elbow);
  rot(c, 'RightForeArm', 0, 0, -ex[2] * (elbow + 1.75 * slap));
  c.root.updateMatrixWorld(true);
  const s = height / c.height;
  return (
    <group scale={s} position={[0, -c.minY * s, 0]}>
      <primitive object={c.root} />
    </group>
  );
};

/** Remove any HDRI background (for abstract scenes) and use the studio environment instead. */
export const ClearBg: React.FC = () => {
  const {scene} = useThree();
  useMemo(() => {
    scene.background = null;
    scene.backgroundBlurriness = 0;
  }, [scene]);
  return null;
};

/** Soft key light with shadows + a receiving ground so characters sit in the scene. */
export const CineKey: React.FC<{color?: string; intensity?: number; pos?: [number, number, number]; ground?: number}> = ({
  color = '#ffd6a8', intensity = 2.2, pos = [3, 6, 4], ground = -2.15,
}) => (
  <>
    <directionalLight position={pos} intensity={intensity} color={color} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, ground + 0.001, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <shadowMaterial transparent opacity={0.45} />
    </mesh>
  </>
);

/** Natural swat envelope: quick ease-out raise (0.25 s), short hold, slower ease-in-out return. */
export const swat = (t: number, at: number) => {
  const up = Math.min(1, Math.max(0, (t - at) / 0.25));
  const down = Math.min(1, Math.max(0, (t - at - 0.37) / 0.55));
  const easeOut = 1 - (1 - up) ** 3;
  const easeInOut = down * down * (3 - 2 * down);
  return easeOut * (1 - easeInOut);
};
