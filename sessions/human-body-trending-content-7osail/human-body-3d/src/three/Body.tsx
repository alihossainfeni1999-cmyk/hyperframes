import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {makeFlow, makeHolo} from './materials';

export type BodyState = {
  reveal: number; // world y of reveal scan (0..2 = feet..head; >5 fully shown)
  explode: number; // 0..1 organs pulled apart
  heartPhase: number; // cycles
  breathPhase: number; // cycles
  flowTime: number; // vessel flow time
  sugar: number; // 0..1 vessels turn gold
  muscle: number; // 0..1 limbs glow orange
  hl: Record<string, number>; // highlight per organ 0..1
  dim: number; // 0..1 dims the non-highlighted organs
  head: number; // 0..1 head/eye glow
  spin: number; // body rotation (rad)
  cells: number; // 0..1 floating blood cells
  skel?: number; // 0..1 skeleton emphasis
  skinFade?: number; // 0..1 extra skin fade for close-ups
  cutaway?: number; // 0..1 remove the front body wall (skin + ribs) in the torso
  cutLungs?: number; // 0..1 also cut the front of the lungs
  gi?: number; // >0: hide built-in stomach/gut (HD GutParts drawn instead)
};

type Cam = {pos: [number, number, number]; target: [number, number, number]; fov: number};

export const CameraRig: React.FC<Cam> = ({pos, target, fov}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos);
  if (c.fov !== fov) {
    c.fov = fov;
    c.updateProjectionMatrix();
  }
  c.lookAt(...target);
  return null;
};

const cap = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 18);
const torsoGeo = () => {
  const prof: Array<[number, number]> = [
    [0.001, 0.8], [0.07, 0.81], [0.14, 0.86], [0.18, 0.93], [0.175, 1.0], [0.15, 1.06], [0.148, 1.12],
    [0.17, 1.2], [0.195, 1.28], [0.215, 1.35], [0.2, 1.405], [0.12, 1.44], [0.06, 1.46], [0.001, 1.465],
  ];
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48);
};

// Shell parts: [geometry, position, rotationZ, scale]
const shellParts = (): Array<[THREE.BufferGeometry, [number, number, number], number, [number, number, number], boolean]> => [
  [new THREE.SphereGeometry(0.11, 32, 24), [0, 1.63, 0], 0, [0.92, 1.12, 1], false],
  [new THREE.CylinderGeometry(0.048, 0.055, 0.12, 20), [0, 1.48, 0], 0, [1, 1, 1], false],
  [torsoGeo(), [0, 0, 0], 0, [1, 1, 0.62], false],
  [new THREE.SphereGeometry(0.058, 20, 16), [0.235, 1.375, 0], 0, [1, 0.9, 0.9], false],
  [new THREE.SphereGeometry(0.058, 20, 16), [-0.235, 1.375, 0], 0, [1, 0.9, 0.9], false],
  [cap(0.05, 0.24), [0.27, 1.21, 0], 0.1, [1, 1, 1], true],
  [cap(0.05, 0.24), [-0.27, 1.21, 0], -0.1, [1, 1, 1], true],
  [cap(0.042, 0.23), [0.3, 0.92, 0.02], 0.05, [1, 1, 1], true],
  [cap(0.042, 0.23), [-0.3, 0.92, 0.02], -0.05, [1, 1, 1], true],
  [new THREE.SphereGeometry(0.05, 18, 14), [0.31, 0.73, 0.03], 0, [0.8, 1.3, 0.55], true],
  [new THREE.SphereGeometry(0.05, 18, 14), [-0.31, 0.73, 0.03], 0, [0.8, 1.3, 0.55], true],
  [cap(0.078, 0.33), [0.1, 0.66, 0], 0.02, [1, 1, 1], true],
  [cap(0.078, 0.33), [-0.1, 0.66, 0], -0.02, [1, 1, 1], true],
  [cap(0.056, 0.34), [0.105, 0.26, 0], 0, [1, 1, 1], true],
  [cap(0.056, 0.34), [-0.105, 0.26, 0], 0, [1, 1, 1], true],
  [new THREE.BoxGeometry(0.085, 0.05, 0.22), [0.11, 0.03, 0.05], 0, [1, 1, 1], true],
  [new THREE.BoxGeometry(0.085, 0.05, 0.22), [-0.11, 0.03, 0.05], 0, [1, 1, 1], true],
];

const bumpy = (r: number, detail: number, amp: number, freq: number) => {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * freq) * Math.sin(v.y * freq * 1.3) * Math.sin(v.z * freq * 0.9);
    v.multiplyScalar(1 + amp * n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

const tube = (pts: number[][], r: number, seg = 80) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), seg, r, 8, false);

export const Body: React.FC<{s: BodyState}> = ({s}) => {
  const res = useMemo(() => {
    const skin = makeHolo('#3fb8ff', 0.55, 2.6);
    const wire = new THREE.MeshBasicMaterial({color: '#4fd0ff', wireframe: true, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false});
    const limb = makeHolo('#ff9a3d', 0.0, 2.0);
    const organs = {
      brain: {geo: bumpy(0.082, 4, 0.09, 70), mat: makeHolo('#ff7ac8', 1, 1.6), pos: [0, 1.645, 0.0], scale: [0.95, 0.8, 1.12], dir: [0, 0.35, 0]},
      heart: {geo: bumpy(0.05, 3, 0.05, 40), mat: makeHolo('#ff2e55', 1.2, 1.4), pos: [0.035, 1.24, 0.06], scale: [1, 1.22, 0.92], dir: [0.55, 0.1, 0.45]},
      lungL: {geo: bumpy(0.085, 3, 0.04, 30), mat: makeHolo('#38e1ff', 0.9, 1.8), pos: [-0.095, 1.28, 0.0], scale: [0.85, 1.6, 0.85], dir: [-0.6, 0.2, 0]},
      lungR: {geo: bumpy(0.085, 3, 0.04, 30), mat: makeHolo('#38e1ff', 0.9, 1.8), pos: [0.1, 1.28, 0.0], scale: [0.85, 1.6, 0.85], dir: [0.6, 0.2, -0.2]},
      liver: {geo: bumpy(0.07, 3, 0.04, 25), mat: makeHolo('#ff6b3d', 0.9, 1.8), pos: [-0.07, 1.075, 0.04], scale: [1.5, 0.75, 0.9], dir: [-0.6, -0.1, 0.4]},
      stomach: {geo: bumpy(0.055, 3, 0.05, 30), mat: makeHolo('#ffc04d', 0.9, 1.8), pos: [0.08, 1.06, 0.05], scale: [1.1, 0.9, 0.8], dir: [0.6, -0.05, 0.4]},
      kidneyL: {geo: bumpy(0.032, 3, 0.03, 30), mat: makeHolo('#c77dff', 0.9, 1.8), pos: [-0.08, 1.0, -0.07], scale: [0.8, 1.3, 0.7], dir: [-0.5, -0.2, -0.5]},
      kidneyR: {geo: bumpy(0.032, 3, 0.03, 30), mat: makeHolo('#c77dff', 0.9, 1.8), pos: [0.08, 1.0, -0.07], scale: [0.8, 1.3, 0.7], dir: [0.5, -0.2, -0.5]},
    } as const;
    const gutPts: number[][] = [];
    for (let i = 0; i <= 60; i++) {
      const a = i * 0.55;
      const rr = 0.045 + 0.06 * Math.abs(Math.sin(i * 0.21));
      gutPts.push([Math.cos(a) * rr * 1.4, 0.99 - i * 0.0022 - 0.02 * Math.sin(a * 0.5), 0.05 + Math.sin(a) * rr * 0.5]);
    }
    const gut = {geo: tube(gutPts, 0.011, 400), mat: makeHolo('#ffb347', 0.9, 1.4), dir: [0, -0.5, 0.6]};

    const H = [0.035, 1.24, 0.06];
    const vesselPaths = [
      [H, [0.02, 1.4, 0.02], [0, 1.5, 0.01], [0.02, 1.62, 0.02]],
      [H, [0.15, 1.34, 0.0], [0.26, 1.3, 0.0], [0.29, 1.08, 0.02], [0.31, 0.8, 0.03]],
      [H, [-0.12, 1.34, 0.0], [-0.26, 1.3, 0.0], [-0.29, 1.08, 0.02], [-0.31, 0.8, 0.03]],
      [H, [0.0, 1.1, 0.0], [0.05, 0.9, 0.0], [0.1, 0.65, 0.0], [0.105, 0.3, 0.0], [0.11, 0.06, 0.03]],
      [H, [0.0, 1.1, 0.0], [-0.05, 0.9, 0.0], [-0.1, 0.65, 0.0], [-0.105, 0.3, 0.0], [-0.11, 0.06, 0.03]],
    ];
    const vesselMat = makeFlow('#ff3d5e', 1);
    const vessels = vesselPaths.map((p) => tube(p as number[][], 0.007, 120));
    // Nerves: spine + branches
    const nerveMat = makeFlow('#9b8cff', 0.8);
    const nervePaths = [
      [[0, 1.6, -0.03], [0, 1.3, -0.08], [0, 1.0, -0.07], [0, 0.92, -0.05]],
      [[0, 1.45, -0.06], [0.2, 1.38, -0.03], [0.3, 1.0, 0.0], [0.31, 0.75, 0.03]],
      [[0, 1.45, -0.06], [-0.2, 1.38, -0.03], [-0.3, 1.0, 0.0], [-0.31, 0.75, 0.03]],
      [[0, 0.95, -0.05], [0.09, 0.7, -0.02], [0.1, 0.3, -0.02], [0.1, 0.05, 0.0]],
      [[0, 0.95, -0.05], [-0.09, 0.7, -0.02], [-0.1, 0.3, -0.02], [-0.1, 0.05, 0.0]],
    ];
    const nerves = nervePaths.map((p) => tube(p as number[][], 0.004, 120));
    return {skin, wire, limb, organs, gut, vessels, vesselMat, nerves, nerveMat, parts: shellParts()};
  }, []);

  // ---- update uniforms from state ----
  const {skin, limb, organs, gut, vesselMat, nerveMat} = res;
  const all = [skin, limb, vesselMat, nerveMat, gut.mat, ...Object.values(organs).map((o) => o.mat)];
  for (const m of all) m.uniforms.uReveal.value = s.reveal;
  skin.uniforms.uOpacity.value = 0.55 * (1 - 0.5 * s.dim);
  limb.uniforms.uOpacity.value = 0.9 * s.muscle;
  vesselMat.uniforms.uTime.value = s.flowTime;
  vesselMat.uniforms.uMix.value = s.sugar;
  vesselMat.uniforms.uOpacity.value = 1 - 0.7 * s.dim;
  nerveMat.uniforms.uTime.value = s.flowTime * 1.6;
  nerveMat.uniforms.uOpacity.value = 0.8 - 0.6 * s.dim;
  skin.uniforms.uBoost.value = 0;

  const beat = (() => {
    const p = s.heartPhase % 1;
    return Math.exp(-Math.pow((p - 0.1) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((p - 0.32) / 0.06, 2));
  })();
  const breath = 0.5 - 0.5 * Math.cos(s.breathPhase * Math.PI * 2);
  const ex = s.explode;
  const ease = ex * ex * (3 - 2 * ex);

  const organEls = Object.entries(organs).map(([k, o]) => {
    const keyBase = k.replace(/L$|R$/, '');
    const h = s.hl[keyBase] ?? 0;
    let sc = 1;
    if (k === 'heart') sc = 1 + 0.16 * beat;
    if (k.startsWith('lung')) sc = 1 + 0.08 * breath;
    sc *= 1 + 0.1 * h;
    o.mat.uniforms.uBoost.value = (k.startsWith('lung') ? 0.35 : 0.6) * h + (k === 'heart' ? 0.5 * beat : 0) + (k === 'brain' ? 0.4 * s.head : 0);
    o.mat.uniforms.uOpacity.value = (k === 'heart' ? 1.2 : 1) * (1 - 0.75 * s.dim * (1 - h));
    const p = [o.pos[0] + o.dir[0] * ease, o.pos[1] + o.dir[1] * ease, o.pos[2] + o.dir[2] * ease];
    return (
      <mesh key={k} geometry={o.geo} material={o.mat} position={p as any} scale={[o.scale[0] * sc, o.scale[1] * sc, o.scale[2] * sc]} />
    );
  });
  gut.mat.uniforms.uBoost.value = 0.9 * (s.hl.gut ?? 0);
  gut.mat.uniforms.uOpacity.value = 1 - 0.75 * s.dim * (1 - (s.hl.gut ?? 0));

  return (
    <group rotation={[0, s.spin, 0]}>
      {res.parts.map(([g, p, rz, sc, isLimb], i) => (
        <group key={i}>
          <mesh geometry={g} material={skin} position={p} rotation={[0, 0, rz]} scale={sc} />
          <mesh geometry={g} material={res.wire} position={p} rotation={[0, 0, rz]} scale={sc} />
          {isLimb ? <mesh geometry={g} material={limb} position={p} rotation={[0, 0, rz]} scale={[sc[0] * 0.92, sc[1] * 0.97, sc[2] * 0.92]} /> : null}
        </group>
      ))}
      {organEls}
      <mesh geometry={gut.geo} material={gut.mat} position={[gut.dir[0] * ease, gut.dir[1] * ease, gut.dir[2] * ease]} />
      <group scale={1 - 0.0 * ease}>
        {res.vessels.map((g, i) => (
          <mesh key={'v' + i} geometry={g} material={vesselMat} visible={ease < 0.98} />
        ))}
        {res.nerves.map((g, i) => (
          <mesh key={'n' + i} geometry={g} material={nerveMat} visible={ease < 0.98} />
        ))}
      </group>
    </group>
  );
};

// Floor rings + grid + dust + road stripes + horn rings
export const Environment: React.FC<{t: number; road: number; horn: number; hornAge: number; tint: number}> = ({t, road, horn, hornAge}) => {
  const res = useMemo(() => {
    const ringMat = new THREE.MeshBasicMaterial({color: '#2fa8ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
    const rings = [0.45, 0.62, 0.9, 1.4].map((r, i) => new THREE.RingGeometry(r, r + (i === 0 ? 0.012 : 0.005), 128));
    const grid = new THREE.GridHelper(12, 48, '#1b5d8f', '#0f3354');
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    const N = 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12345.678;
      const c = Math.sin(i * 39.425) * 24634.6345;
      pos[i * 3] = ((a - Math.floor(a)) - 0.5) * 8;
      pos[i * 3 + 1] = (b - Math.floor(b)) * 3.2;
      pos[i * 3 + 2] = ((c - Math.floor(c)) - 0.5) * 8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dustMat = new THREE.PointsMaterial({color: '#7fd6ff', size: 0.012, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false});
    const stripeMat = new THREE.MeshBasicMaterial({color: '#e8f4ff', transparent: true, opacity: 0.0, depthWrite: false});
    const stripe = new THREE.PlaneGeometry(0.5, 0.12);
    const hornMat = new THREE.MeshBasicMaterial({color: '#ff4d4d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
    const hornRing = new THREE.TorusGeometry(1, 0.012, 8, 96);
    return {ringMat, rings, grid, dustGeo, dustMat, stripeMat, stripe, hornMat, hornRing};
  }, []);
  res.stripeMat.opacity = 0.55 * road;
  return (
    <group>
      <primitive object={res.grid} position={[0, -0.001, 0]} />
      {res.rings.map((g, i) => (
        <mesh key={i} geometry={g} material={res.ringMat} rotation={[-Math.PI / 2, 0, t * 0.1 * (i % 2 ? 1 : -1)]} position={[0, 0.002, 0]} />
      ))}
      <points geometry={res.dustGeo} material={res.dustMat} position={[0, Math.sin(t * 0.2) * 0.05, 0]} rotation={[0, t * 0.01, 0]} />
      {road > 0.001
        ? Array.from({length: 9}).map((_, i) => (
            <mesh key={'st' + i} geometry={res.stripe} material={res.stripeMat} rotation={[-Math.PI / 2, 0, 0]} position={[-4 + i * 1.0, 0.004, 0.75]} />
          ))
        : null}
      {horn > 0.001
        ? [0, 1, 2, 3].map((k) => {
            const age = hornAge - k * 0.18;
            if (age < 0) return null;
            const r = 0.2 + age * 1.6;
            const m = res.hornMat.clone();
            m.opacity = Math.max(0, 1 - age / 1.6) * horn;
            return <mesh key={'h' + k} geometry={res.hornRing} material={m} position={[2.2, 1.3, 0.6]} rotation={[0, Math.PI / 2, 0]} scale={[r, r, r]} />;
          })
        : null}
    </group>
  );
};
