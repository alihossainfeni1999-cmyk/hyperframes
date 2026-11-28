import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {organMat, glowMat, LOOK} from './RealBody';
import P from '../food_paths.json';

// HD digestive tract — BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
const PARTS = ['teeth', 'esophagus', 'stomach_hd', 'smallint', 'largeint', 'gallbladder', 'pancreas'] as const;
type Part = (typeof PARTS)[number];
type V3 = [number, number, number];

let cache: Promise<Record<Part, THREE.BufferGeometry>> | null = null;
const loadAll = () => {
  if (cache) return cache;
  const loader = new GLTFLoader();
  cache = Promise.all(
    PARTS.map(
      (n) =>
        new Promise<[Part, THREE.BufferGeometry]>((res, rej) =>
          loader.load(
            staticFile(`models/${n}.glb`),
            (g) => {
              const geos: THREE.BufferGeometry[] = [];
              g.scene.traverse((o) => {
                if ((o as THREE.Mesh).isMesh) {
                  const m = o as THREE.Mesh;
                  m.updateWorldMatrix(true, false);
                  geos.push(m.geometry.clone().applyMatrix4(m.matrixWorld));
                }
              });
              const geo = geos[0];
              geo.computeVertexNormals();
              res([n, geo]);
            },
            undefined,
            rej,
          ),
        ),
    ),
  ).then((arr) => Object.fromEntries(arr) as Record<Part, THREE.BufferGeometry>);
  return cache;
};

// ---------- route of one bite ----------
const v = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);
const SI = P.smallint_c;
const spiral: THREE.Vector3[] = Array.from({length: 22}, (_, i) => {
  const k = i / 21;
  const a = k * Math.PI * 2 * 2.6;
  const r = 0.035 + 0.025 * Math.sin(k * Math.PI);
  return new THREE.Vector3(SI[0] + Math.cos(a) * r * 1.3, 1.03 - k * 0.15, SI[2] + 0.012 + Math.sin(a) * r * 0.55);
});
export const ROUTES = {
  mouth: new THREE.CatmullRomCurve3([v([0, 1.478, 0.08]), v([0, 1.462, 0.05]), v([0, 1.448, 0.022]), v(P.eso[0])]),
  eso: new THREE.CatmullRomCurve3(P.eso.map(v)),
  stomach: new THREE.CatmullRomCurve3([v(P.eso[8]), v([0.03, 1.175, 0.03]), v([0.06, 1.15, 0.05]), v([0.05, 1.115, 0.06]), v([0.015, 1.1, 0.06]), v([-0.01, 1.085, 0.055])]),
  small: new THREE.CatmullRomCurve3([v([-0.01, 1.085, 0.055]), v([-0.02, 1.06, 0.06]), ...spiral, v(P.colon[0])]),
  large: new THREE.CatmullRomCurve3(P.colon.map(v)),
};
export type RouteKey = keyof typeof ROUTES;
const ORDER: RouteKey[] = ['mouth', 'eso', 'stomach', 'small', 'large'];

let tubes: Record<RouteKey, THREE.Mesh> | null = null;
let tubesLook = '';
const getTubes = () => {
  if (tubes && tubesLook === LOOK.mode) return tubes;
  tubesLook = LOOK.mode;
  const CL = LOOK.mode === 'clinical';
  tubes = {} as Record<RouteKey, THREE.Mesh>;
  for (const k of ORDER) {
    const geo = new THREE.TubeGeometry(ROUTES[k], 160, CL ? 0.006 : 0.0045, 8, false);
    const mat = new THREE.MeshBasicMaterial({color: new THREE.Color(CL ? '#ff8a00' : '#ffd447'), transparent: true, opacity: 0.9, blending: CL ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, depthTest: false});
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 30;
    tubes[k] = m;
  }
  return tubes;
};

type Mats = Record<Part, THREE.ShaderMaterial>;
let mats: Mats | null = null;
const getMats = (): Mats => {
  if (mats) return mats;
  mats = {
    teeth: organMat('#f3efe4', '#ffffff', 1),
    esophagus: organMat('#d98577', '#ffc9bd', 1, true),
    stomach_hd: organMat('#e39a7c', '#ffd2b8', 1),
    smallint: organMat('#e8a07f', '#ffd9c2', 1, true),
    largeint: organMat('#c9866a', '#ffd0b0', 1, true),
    gallbladder: organMat('#4f9a46', '#b8ffb0', 1),
    pancreas: organMat('#e6bf6e', '#fff0c0', 1),
  };
  return mats;
};

let sprites: {bolus: THREE.SpriteMaterial; core: THREE.SpriteMaterial; acid: THREE.SpriteMaterial; gold: THREE.SpriteMaterial; water: THREE.SpriteMaterial; crumb: THREE.SpriteMaterial} | null = null;
const getSprites = () => {
  if (sprites) return sprites;
  sprites = {bolus: glowMat('#ffb02e'), core: glowMat('#fff6d8'), acid: glowMat('#b6ff3a'), gold: glowMat('#ffd447'), water: glowMat('#5cc8ff'), crumb: glowMat('#ffe0a0')};
  return sprites;
};

export type GutState = {
  t: number;
  hl: Partial<Record<Part, number>>;
  dim: number; // dims non-highlighted tract parts
  flow: number; // peristalsis/flow time
  gold: number; // small intestine turns gold (nutrients)
  bolus: {route: RouteKey; p: number; on: number} | null;
  trace: number; // 0..1 the whole route lights up in order
  acid: number;
  nutrients: number; // 0..1 sparks fly to liver
  water: number;
  crumbs: number;
};

const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const GutParts: React.FC<{g: GutState}> = ({g}) => {
  const [geos, setGeos] = useState<Record<Part, THREE.BufferGeometry> | null>(null);
  const [handle] = useState(() => delayRender('Loading digestive tract'));
  useEffect(() => {
    loadAll()
      .then((x) => {
        setGeos(x);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
  if (!geos) return null;
  const m = getMats();
  const sp = getSprites();
  const meshes = PARTS.map((n) => {
    const h = g.hl[n] ?? 0;
    const op = 1 - 0.75 * g.dim * (1 - h);
    const mat = m[n];
    mat.uniforms.uOpacity.value = op;
    mat.depthWrite = op > 0.99;
    mat.uniforms.uBoost.value = 0.7 * h;
    mat.uniforms.uTime.value = g.flow;
    mat.uniforms.uGoldMix.value = n === 'smallint' ? g.gold : 0;
    mat.uniforms.uFlow.value = (n === 'esophagus' || n === 'smallint' || n === 'largeint') && h > 0.2 ? 1 : 0;
    return <mesh key={n} geometry={geos[n]} material={mat} renderOrder={op < 0.99 ? 2 : 1} />;
  });

  // full-route trace
  const tb = getTubes();
  const traceEls = ORDER.map((k, i) => {
    const local = Math.max(0, Math.min(1, g.trace * ORDER.length - i));
    const mesh = tb[k];
    const total = (mesh.geometry.index as THREE.BufferAttribute).count;
    mesh.geometry.setDrawRange(0, Math.floor((total * local) / 6) * 6);
    (mesh.material as THREE.MeshBasicMaterial).opacity = 0.95 * Math.min(1, g.trace * 3);
    return local > 0 ? <primitive key={k} object={mesh} /> : null;
  });

  const extra: React.ReactNode[] = [];
  // bolus + trail
  if (g.bolus && g.bolus.on > 0) {
    const c = ROUTES[g.bolus.route];
    sp.bolus.opacity = g.bolus.on;
    sp.core.opacity = g.bolus.on;
    for (let k = 6; k >= 1; k--) {
      const pp = Math.max(0, g.bolus.p - k * 0.03);
      const q = c.getPointAt(pp);
      extra.push(<sprite key={'tr' + k} material={sp.gold} position={[q.x, q.y, q.z]} scale={[0.03 * (1 - k / 8), 0.03 * (1 - k / 8), 1]} renderOrder={31} />);
    }
    sp.gold.opacity = 0.55 * g.bolus.on;
    const q = c.getPointAt(Math.min(1, Math.max(0, g.bolus.p)));
    const pulse = 1 + 0.15 * Math.sin(g.t * 14);
    extra.push(<sprite key="b" material={sp.bolus} position={[q.x, q.y, q.z]} scale={[0.07 * pulse, 0.07 * pulse, 1]} renderOrder={32} />);
    extra.push(<sprite key="bc" material={sp.core} position={[q.x, q.y, q.z]} scale={[0.025, 0.025, 1]} renderOrder={33} />);
  }
  // crumbs around the mouth
  if (g.crumbs > 0) {
    sp.crumb.opacity = g.crumbs;
    for (let i = 0; i < 14; i++) {
      const ph = (g.t * 1.3 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * Math.PI * 2;
      const r = 0.012 + ph * 0.035;
      extra.push(<sprite key={'cr' + i} material={sp.crumb} position={[Math.cos(a) * r, 1.478 + Math.sin(a) * r * 0.7 - ph * 0.01, 0.085]} scale={[0.012 * (1 - ph), 0.012 * (1 - ph), 1]} renderOrder={31} />);
    }
  }
  // acid bubbles inside the stomach
  if (g.acid > 0) {
    sp.acid.opacity = 0.85 * g.acid;
    const C = P.stomach_hd_c;
    for (let i = 0; i < 26; i++) {
      const ph = (g.t * (0.4 + rnd(i, 3) * 0.5) + rnd(i, 4)) % 1;
      const a = rnd(i, 5) * Math.PI * 2 + g.t * 0.8;
      const r = 0.015 + rnd(i, 6) * 0.03;
      const s = 0.008 + 0.012 * Math.sin(ph * Math.PI);
      extra.push(<sprite key={'ac' + i} material={sp.acid} position={[C[0] + Math.cos(a) * r, C[1] - 0.03 + ph * 0.06, C[2] + Math.sin(a) * r * 0.6]} scale={[s, s, 1]} renderOrder={31} />);
    }
  }
  // nutrient sparks: small intestine -> liver
  if (g.nutrients > 0) {
    sp.gold.opacity = 0.9 * Math.min(1, g.nutrients * 2);
    const Lc = P.liver_c;
    for (let i = 0; i < 34; i++) {
      const s0 = P.si_pts[i];
      const ph = (g.t * 0.55 + rnd(i, 7)) % 1;
      const k = ph * ph * (3 - 2 * ph);
      const lift = Math.sin(k * Math.PI) * 0.04;
      const x = s0[0] + (Lc[0] - s0[0]) * k, y = s0[1] + (Lc[1] - s0[1]) * k + lift, z = s0[2] + (Lc[2] + 0.03 - s0[2]) * k;
      const sc = 0.011 * Math.sin(ph * Math.PI) + 0.004;
      extra.push(<sprite key={'nu' + i} material={sp.gold} position={[x, y, z]} scale={[sc, sc, 1]} renderOrder={31} />);
    }
  }
  // water drops pulled out of the large intestine
  if (g.water > 0) {
    sp.water.opacity = 0.9 * g.water;
    for (let i = 0; i < 30; i++) {
      const c = ROUTES.large.getPointAt(rnd(i, 8));
      const ph = (g.t * 0.7 + rnd(i, 9)) % 1;
      const ang = rnd(i, 10) * Math.PI * 2;
      const d = ph * 0.05;
      const sc = 0.01 * Math.sin(ph * Math.PI) + 0.003;
      extra.push(<sprite key={'wa' + i} material={sp.water} position={[c.x + Math.cos(ang) * d, c.y + Math.abs(Math.sin(ang)) * d * 0.6, c.z + 0.02 + d * 0.5]} scale={[sc, sc, 1]} renderOrder={31} />);
    }
  }
  return (
    <group>
      {meshes}
      {traceEls}
      {extra}
    </group>
  );
};
