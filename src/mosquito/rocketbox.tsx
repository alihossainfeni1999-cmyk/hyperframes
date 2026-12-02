// Microsoft Rocketbox avatars (MIT): realistic full-body humans, loaded straight from FBX with three's FBXLoader.
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';

export const RB = ['Male_Adult_01', 'Female_Adult_01', 'Female_Adult_08'] as const;
export type RbName = (typeof RB)[number];
type Rig = {root: THREE.Object3D; bones: Map<string, THREE.Bone>; rest: Map<string, THREE.Quaternion>; height: number; minY: number};
const rigs = new Map<RbName, Rig>();

const load = (name: RbName) => {
  const mgr = new THREE.LoadingManager();
  // the FBX points at Windows .tga paths: send each to our converted .jpg / .png next to it
  mgr.setURLModifier((url) => {
    const m = url.replace(/\\/g, '/').match(/([^/]+)\.tga$/i);
    if (!m) return url;
    return staticFile(`assets/rocketbox/${name}/${m[1]}.${/opacity/i.test(m[1]) ? 'png' : 'jpg'}`);
  });
  return new FBXLoader(mgr).loadAsync(staticFile(`assets/rocketbox/${name}/${name}.fbx`)).then((root) => {
    const bones = new Map<string, THREE.Bone>();
    const rest = new Map<string, THREE.Quaternion>();
    root.traverse((o) => {
      if ((o as THREE.Bone).isBone) {
        const key = o.name.replace(/_/g, ' '); // FBXLoader turns spaces into underscores
        bones.set(key, o as THREE.Bone);
        rest.set(key, o.quaternion.clone());
      }
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.frustumCulled = false;
        mesh.castShadow = true;
        const conv = (m: THREE.Material) => {
          const p = m as THREE.MeshPhongMaterial;
          const hasAlpha = !!p.alphaMap || /opacity|hair|lash/i.test(p.name);
          if (p.map) p.map.colorSpace = THREE.SRGBColorSpace;
          return new THREE.MeshPhysicalMaterial({
            name: p.name, map: p.map ?? null, normalMap: p.normalMap ?? null, alphaMap: p.alphaMap ?? null,
            color: p.map ? '#ffffff' : p.color, roughness: 0.62, metalness: 0, sheen: 0.25, sheenColor: '#ffe0d0',
            transparent: false, alphaTest: hasAlpha ? 0.45 : 0, side: hasAlpha ? THREE.DoubleSide : THREE.FrontSide,
          });
        };
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(conv) : conv(mesh.material);
      }
    });
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    rigs.set(name, {root, bones, rest, height: box.max.y - box.min.y, minY: box.min.y});
  });
};

export const useRocketbox = (names: readonly RbName[] = RB) => {
  const [ready, setReady] = useState(names.every((n) => rigs.has(n)));
  const [handle] = useState(() => (ready ? null : delayRender('load Rocketbox avatars', {timeoutInMilliseconds: 180000})));
  useEffect(() => {
    if (ready) return;
    Promise.all(names.filter((n) => !rigs.has(n)).map(load)).then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    }, cancelRender);
  }, [ready, handle, names]);
  return ready;
};

export const rigInfo = (name: RbName) => {
  const r = rigs.get(name);
  return r ? {bones: [...r.bones.keys()], height: r.height} : null;
};

export type RbPose = {t?: number; armDown?: number; slap?: number; headYaw?: number; headPitch?: number; test?: number[]; bones?: Record<string, [number, number, number]>};
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const rot = (r: Rig, bone: string, x: number, y: number, z: number) => {
  const b = r.bones.get(bone);
  const rs = r.rest.get(bone);
  if (!b || !rs) return;
  b.quaternion.copy(rs).multiply(q.setFromEuler(e.set(x, y, z)));
};

/** Realistic Rocketbox human, feet at y=0, scaled to `height` world units. */
export const Human: React.FC<{name: RbName; height?: number; pose?: RbPose}> = ({name, height = 3.4, pose = {}}) => {
  const r = rigs.get(name);
  if (!r) return null;
  const {t = 0, slap = 0, headYaw = 0, headPitch = 0, test} = pose;
  // Biped axes (tested on renders): upper arm Y lowers the arm (L +, R -), Z- swings it forward;
  // forearm Z- bends the elbow; head X turns left/right, head Z+ nods down.
  const br = Math.sin(t * 1.6) * 0.018;
  const sway = Math.sin(t * 0.7) * 0.015;
  rot(r, 'Bip01 Spine1', 0, sway, br);
  rot(r, 'Bip01 Head', headYaw + 0.25 * slap, 0, headPitch + 0.08 * slap);
  rot(r, 'Bip01 L UpperArm', 0, 0.7 + br, -0.08);
  rot(r, 'Bip01 L Forearm', 0, 0, -0.18);
  rot(r, 'Bip01 R UpperArm', 0, -0.7 - br + 0.1 * slap, -0.08 - 0.9 * slap);
  rot(r, 'Bip01 R Forearm', 0, 0, -0.18 - 1.45 * slap);
  if (pose.bones) for (const [b, v] of Object.entries(pose.bones)) rot(r, b, v[0], v[1], v[2]);
  if (test) {
    rot(r, 'Bip01 L UpperArm', test[0], test[1], test[2]);
    rot(r, 'Bip01 R UpperArm', test[3], test[4], test[5]);
    rot(r, 'Bip01 R Forearm', test[6] ?? 0, test[7] ?? 0, test[8] ?? 0);
    rot(r, 'Bip01 Head', test[9] ?? 0, test[10] ?? 0, test[11] ?? 0);
  }
  r.root.updateMatrixWorld(true);
  const s = height / r.height;
  return (
    <group scale={s} position={[0, -r.minY * s, 0]}>
      <primitive object={r.root} />
    </group>
  );
};
