import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {BodyState} from './Body';

// Anatomy data: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
const NAMES = ['skin', 'skeleton', 'heart', 'lungs', 'trachea', 'brain', 'liver', 'stomach', 'gut', 'kidneys', 'spleen', 'vessels', 'eyes', 'arteries', 'veins'] as const;

// 'xray' = glowing glass body (default); 'clinical' = light medical-illustration body (skin tone, ivory bones, red/blue vessels)
export const LOOK: {mode: 'xray' | 'clinical'} = {mode: 'xray'};
type Name = (typeof NAMES)[number];

let cache: Promise<Record<Name, THREE.BufferGeometry>> | null = null;
const loadAll = () => {
  if (cache) return cache;
  const loader = new GLTFLoader();
  cache = Promise.all(
    NAMES.map(
      (n) =>
        new Promise<[Name, THREE.BufferGeometry]>((res, rej) =>
          loader.load(
            staticFile(`models/${n}.glb`),
            (g) => {
              let geo: THREE.BufferGeometry | null = null;
              g.scene.traverse((o) => {
                if ((o as THREE.Mesh).isMesh && !geo) {
                  const m = o as THREE.Mesh;
                  m.updateWorldMatrix(true, false);
                  geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
                }
              });
              geo!.computeVertexNormals();
              res([n, geo!]);
            },
            undefined,
            rej,
          ),
        ),
    ),
  ).then((arr) => Object.fromEntries(arr) as Record<Name, THREE.BufferGeometry>);
  return cache;
};

const VERT = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vW;
  void main(){
    vec4 wp = modelMatrix * vec4(position,1.0);
    vY = wp.y; vW = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;

// Solid, softly lit organ with rim light, optional flowing pulse (vessels).
export const organMat = (color: string, rim: string, opacity = 1, flow = false) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uColor: {value: new THREE.Color(color)},
      uRim: {value: new THREE.Color(rim)},
      uGold: {value: new THREE.Color('#ffcf3a')},
      uOpacity: {value: opacity},
      uBoost: {value: 0},
      uReveal: {value: 10},
      uTime: {value: 0},
      uFlow: {value: flow ? 1 : 0},
      uGoldMix: {value: 0},
      uRimK: {value: 0.9},
      uClipZ: {value: 9},
    },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uRim; uniform vec3 uGold; uniform float uOpacity; uniform float uBoost; uniform float uReveal; uniform float uRimK; uniform float uClipZ;
      uniform float uTime; uniform float uFlow; uniform float uGoldMix;
      varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vW;
      void main(){
        if (vY > uReveal) discard;
        if (vW.z > uClipZ && vW.y > 0.78 && vW.y < 1.47 && abs(vW.x) < 0.2) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        vec3 L1 = normalize(vec3(0.45, 0.75, 0.55));
        vec3 L2 = normalize(vec3(-0.6, 0.1, 0.4));
        float d = max(dot(N, L1), 0.0) * 0.85 + max(dot(N, L2), 0.0) * 0.35;
        float spec = pow(max(dot(reflect(-L1, N), V), 0.0), 28.0) * 0.45;
        float rim = pow(1.0 - abs(dot(N, V)), 2.4);
        vec3 base = mix(uColor, uGold, uGoldMix);
        vec3 c = base * (0.22 + d) + vec3(spec) + uRim * rim * uRimK + base * uBoost * 0.9;
        float pulse = 0.0;
        if (uFlow > 0.5) {
          float p = fract(vY * 2.2 + length(vW.xz) * 3.0 - uTime);
          pulse = smoothstep(0.0, 0.06, p) * smoothstep(0.3, 0.06, p);
          c += mix(vec3(1.0, 0.35, 0.4), uGold, uGoldMix) * pulse * 1.3;
        }
        float scan = smoothstep(0.05, 0.0, abs(vY - uReveal)) * step(uReveal, 5.0);
        c += vec3(0.6, 0.9, 1.0) * scan;
        gl_FragColor = vec4(c, uOpacity);
      }`,
    transparent: true,
    depthWrite: opacity >= 0.99,
    side: THREE.DoubleSide,
  });

// Glass skin: mostly invisible face-on, glowing at grazing angles.
const glassMat = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uColor: {value: new THREE.Color('#9fd8ff')},
      uWarm: {value: new THREE.Color('#ff8a3d')},
      uOpacity: {value: 1},
      uWarmMix: {value: 0},
      uReveal: {value: 10},
    },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uWarm; uniform float uOpacity; uniform float uWarmMix; uniform float uReveal;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        if (vY > uReveal) discard;
        vec3 N = normalize(vN); vec3 V = normalize(vV);
        float f = pow(1.0 - abs(dot(N, V)), 2.8);
        vec3 L = normalize(vec3(0.45, 0.75, 0.55));
        float spec = pow(max(dot(reflect(-L, N), V), 0.0), 40.0);
        vec3 col = mix(uColor, uWarm, uWarmMix);
        float scan = smoothstep(0.05, 0.0, abs(vY - uReveal)) * step(uReveal, 5.0);
        vec3 c = col * (0.04 + 1.25 * f) + vec3(spec) * 0.25 + vec3(0.7, 0.95, 1.0) * scan * 1.5;
        gl_FragColor = vec4(c * uOpacity, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

// Light translucent skin for the clinical look (normal blending, more opaque at the silhouette).
const clinicalSkinMat = () =>
  new THREE.ShaderMaterial({
    uniforms: {uClipZ: {value: 9}, uOpacity: {value: 1}, uReveal: {value: 10}, uColor: {value: new THREE.Color('#efcfae')}, uWarm: {value: new THREE.Color('#ff8a3d')}, uWarmMix: {value: 0}},
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform float uReveal; uniform vec3 uColor; uniform vec3 uWarm; uniform float uWarmMix; uniform float uClipZ;
      varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vW;
      void main(){
        if (vY > uReveal) discard;
        if (vW.z > uClipZ && vW.y > 0.78 && vW.y < 1.47 && abs(vW.x) < 0.2) discard;
        vec3 N = normalize(vN); vec3 V = normalize(vV);
        float f = pow(1.0 - abs(dot(N, V)), 1.8);
        vec3 L = normalize(vec3(0.35, 0.8, 0.6));
        float d = max(dot(N, L), 0.0);
        float spec = pow(max(dot(reflect(-L, N), V), 0.0), 30.0);
        vec3 col = mix(uColor, uWarm, uWarmMix) * (0.62 + 0.45 * d) + vec3(spec) * 0.12;
        float a = (0.07 + 0.5 * f) * uOpacity;
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });

export const ORGAN_CENTER: Record<string, [number, number, number]> = {
  heart: [0.022, 1.251, 0.026],
  brain: [0, 1.579, -0.005],
  lungs: [0, 1.258, 0.011],
};
export const EXPLODE_DIR: Record<string, [number, number, number]> = {
  heart: [0.45, 0.08, 0.42],
  brain: [0, 0.3, 0],
  lungs: [-0.48, 0.14, 0.05],
  trachea: [-0.48, 0.14, 0.05],
  liver: [-0.5, -0.1, 0.35],
  stomach: [0.5, -0.05, 0.38],
  gut: [0, -0.28, 0.5],
  kidneys: [0, -0.08, -0.5],
  spleen: [0.55, 0.0, -0.25],
  eyes: [0, 0, 0],
  vessels: [0, 0, 0],
};

let glowTex: THREE.Texture | null = null;
const getGlow = () => {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
};
export const glowMat = (color: string) =>
  new THREE.SpriteMaterial({map: getGlow(), color: new THREE.Color(color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false});
let heartGlow: THREE.SpriteMaterial | null = null;
let brainGlow: THREE.SpriteMaterial | null = null;

// Floating red blood cells (instanced, deterministic)
const N_CELLS = 260;
let cellMesh: THREE.InstancedMesh | null = null;
const cellSeeds: number[][] = [];
const getCells = () => {
  if (cellMesh) return cellMesh;
  const geo = new THREE.TorusGeometry(0.009, 0.0055, 10, 24);
  const mat = organMat('#a3101c', '#ff6a6a', 0.9);
  mat.depthWrite = true;
  cellMesh = new THREE.InstancedMesh(geo, mat, N_CELLS);
  for (let i = 0; i < N_CELLS; i++) {
    const r = (k: number) => {
      const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const ang = r(1) * Math.PI * 2;
    const rad = 0.45 + r(2) * 1.6;
    cellSeeds.push([ang, rad, r(3) * 2.2, r(4) * 6.28, r(5) * 6.28, 0.6 + r(6) * 0.8, r(7)]);
  }
  return cellMesh;
};
const dummy = new THREE.Object3D();

type Mats = Record<Name, THREE.ShaderMaterial>;
let mats: Mats | null = null;
let matsLook = '';
const getMats = (): Mats => {
  if (mats && matsLook === LOOK.mode) return mats;
  matsLook = LOOK.mode;
  if (LOOK.mode === 'clinical') {
    mats = {
      skin: clinicalSkinMat(),
      skeleton: organMat('#e9dcc0', '#fff6e2', 0.92),
      heart: organMat('#b3201f', '#ff8a7a', 1),
      lungs: organMat('#e8a0a8', '#ffe0e4', 0.45),
      trachea: organMat('#e2b4b4', '#fff0f0', 0.6),
      brain: organMat('#e9b9b9', '#fff0f0', 1),
      liver: organMat('#a8443a', '#f09a84', 1),
      stomach: organMat('#e39a7c', '#ffd2b8', 1),
      gut: organMat('#e7a27f', '#ffd9c2', 1),
      kidneys: organMat('#8e2a2a', '#ff9a9a', 1),
      spleen: organMat('#6e2a44', '#ff9ab8', 1),
      vessels: organMat('#c3141f', '#ff5a5a', 1, true),
      eyes: organMat('#f2f2f2', '#ffffff', 1),
      arteries: organMat('#c8302c', '#ff7a6a', 1),
      veins: organMat('#3b5fb6', '#8fb0ff', 1),
    } as Mats;
    for (const k of Object.keys(mats) as Name[]) if (k !== 'skin') mats[k].uniforms.uRimK.value = 0.35;
    mats.skin.renderOrder = 10;
    return mats;
  }
  mats = {
    skin: glassMat(),
    skeleton: organMat('#d9cfb8', '#fff4dc', 0.26),
    heart: organMat('#b3121f', '#ff6a6a', 1),
    lungs: organMat('#e88b98', '#ffd0d8', 0.55),
    trachea: organMat('#d9a0a8', '#ffd0d8', 0.6),
    brain: organMat('#e7a7b0', '#ffe0e6', 1),
    liver: organMat('#7a1d17', '#ff7a5a', 1),
    stomach: organMat('#e39a7c', '#ffd2b8', 1),
    gut: organMat('#e7a27f', '#ffd9c2', 1),
    kidneys: organMat('#8e2323', '#ff8a8a', 1),
    spleen: organMat('#6e1f3a', '#ff7aa0', 1),
    vessels: organMat('#c3141f', '#ff5a5a', 1, true),
    eyes: organMat('#f2f2f2', '#bfe8ff', 1),
    arteries: organMat('#c8302c', '#ff7a6a', 1),
    veins: organMat('#3b5fb6', '#8fb0ff', 1),
  } as Mats;
  mats.skin.renderOrder = 10;
  return mats;
};

export const RealBody: React.FC<{s: BodyState}> = ({s}) => {
  const [geos, setGeos] = useState<Record<Name, THREE.BufferGeometry> | null>(null);
  const [handle] = useState(() => delayRender('Loading anatomy models'));
  useEffect(() => {
    loadAll()
      .then((g) => {
        setGeos(g);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
  if (!geos) return null;
  const m = getMats();

  const beat = (() => {
    const p = s.heartPhase % 1;
    return Math.exp(-Math.pow((p - 0.1) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((p - 0.32) / 0.06, 2));
  })();
  const breath = 0.5 - 0.5 * Math.cos(s.breathPhase * Math.PI * 2);
  const ease = s.explode * s.explode * (3 - 2 * s.explode);

  for (const n of NAMES) m[n].uniforms.uReveal.value = s.reveal;
  m.skin.uniforms.uOpacity.value = (1 - 0.45 * s.dim) * (1 - 0.6 * (s.skel ?? 0)) * (1 - 0.75 * (s.skinFade ?? 0));
  m.skin.uniforms.uWarmMix.value = 0.55 * s.muscle;
  m.skeleton.uniforms.uOpacity.value = 0.26 * (1 - 0.6 * s.dim) + 0.6 * (s.skel ?? 0);
  m.skeleton.uniforms.uBoost.value = 0.5 * (s.skel ?? 0);
  const CL = LOOK.mode === 'clinical';
  const cut = s.cutaway ?? 0;
  const clipZ = cut > 0 ? 0.3 - 0.295 * cut : 9;
  if (CL) {
    m.skin.uniforms.uClipZ.value = clipZ;
    m.skeleton.uniforms.uClipZ.value = clipZ + 0.012;
    m.lungs.uniforms.uClipZ.value = (s.cutLungs ?? 0) > 0 ? 0.3 - 0.33 * (s.cutLungs ?? 0) : 9;
    m.trachea.uniforms.uClipZ.value = 9;
  }
  if (CL) {
    m.skin.uniforms.uOpacity.value = (1 - 0.3 * s.dim) * (1 - 0.45 * (s.skinFade ?? 0));
    m.skeleton.uniforms.uOpacity.value = 0.85 * (1 - 0.45 * s.dim) * (1 - 0.72 * (s.skinFade ?? 0)) + 0.15 * (s.skel ?? 0);
    m.skeleton.depthWrite = false;
    m.eyes.uniforms.uOpacity.value = 0;
    for (const k of ['arteries', 'veins'] as Name[]) {
      m[k].uniforms.uOpacity.value = 0.95 * (1 - 0.6 * s.dim);
      m[k].depthWrite = false;
    }
  }
  m.vessels.uniforms.uTime.value = s.flowTime;
  m.vessels.uniforms.uGoldMix.value = s.sugar * 0.75;
  m.vessels.uniforms.uOpacity.value = (1 - ease) * (1 - 0.7 * s.dim);
  m.vessels.depthWrite = m.vessels.uniforms.uOpacity.value > 0.99;

  const hlKey: Record<string, string> = {lungs: 'lung', trachea: 'lung', kidneys: 'kidney', spleen: 'kidney', gut: 'gut', stomach: 'stomach'};
  const organs: Name[] = ['heart', 'lungs', 'trachea', 'brain', 'liver', 'stomach', 'gut', 'kidneys', 'spleen', 'eyes'];
  const els = organs.map((n) => {
    const h = s.hl[hlKey[n] ?? n] ?? 0;
    const base = n === 'lungs' ? 0.55 : n === 'trachea' ? 0.6 : 1;
    const op = base * (1 - 0.8 * s.dim * (1 - h));
    const mat = m[n];
    mat.uniforms.uOpacity.value = op;
    mat.depthWrite = op > 0.9;
    mat.uniforms.uBoost.value = 0.55 * h + (n === 'heart' ? 0.45 * beat : 0) + (n === 'brain' || n === 'eyes' ? 0.15 * s.head : 0);
    let sc = 1;
    if (n === 'heart') sc = 1 + 0.07 * beat;
    if (n === 'lungs') sc = 1 + 0.035 * breath;
    const c = ORGAN_CENTER[n];
    const d = EXPLODE_DIR[n] ?? [0, 0, 0];
    // scale about organ centre
    const pos: [number, number, number] = c
      ? [c[0] * (1 - sc) + d[0] * ease, c[1] * (1 - sc) + d[1] * ease, c[2] * (1 - sc) + d[2] * ease]
      : [d[0] * ease, d[1] * ease, d[2] * ease];
    if (LOOK.mode === 'clinical' && n === 'eyes') return null;
    if (s.gi && (n === 'stomach' || n === 'gut')) return null; // replaced by GutParts (HD digestive tract)
    return <mesh key={n} geometry={geos[n]} material={mat} position={pos} scale={sc} renderOrder={op < 0.9 ? 2 : 1} />;
  });

  if (!heartGlow) heartGlow = glowMat('#ff2a3a');
  if (!brainGlow) brainGlow = glowMat('#ff8fd0');
  const hd = EXPLODE_DIR.heart;
  const hc = ORGAN_CENTER.heart;
  heartGlow.opacity = (CL ? 0 : 1) * (0.35 + 0.65 * beat) * (1 - 0.5 * s.dim * (1 - (s.hl.heart ?? 0))) * (s.reveal > 1.3 ? 1 : 0);
  const hs = 0.28 * (1 + 0.35 * beat + 0.5 * (s.hl.heart ?? 0));
  const bd = EXPLODE_DIR.brain;
  const bc = ORGAN_CENTER.brain;
  brainGlow.opacity = (CL ? 0 : 1) * (0.08 + 0.22 * Math.max(s.head, s.hl.brain ?? 0)) * (s.reveal > 1.65 ? 1 : 0);

  const cells = getCells();
  (cells.material as THREE.ShaderMaterial).uniforms.uOpacity.value = CL ? 0 : s.cells;
  (cells.material as THREE.ShaderMaterial).uniforms.uReveal.value = 10;
  for (let i = 0; i < N_CELLS; i++) {
    const [a0, rad, y0, rx, ry, sp, ph] = cellSeeds[i];
    const a = a0 + s.flowTime * 0.05 * sp;
    const y = ((y0 + s.flowTime * 0.04 * sp) % 2.2) - 0.1;
    dummy.position.set(Math.cos(a) * rad, y + Math.sin(s.flowTime * 0.3 + ph * 6) * 0.03, Math.sin(a) * rad);
    dummy.rotation.set(rx + s.flowTime * 0.2 * sp, ry + s.flowTime * 0.15, 0);
    dummy.scale.setScalar(s.cells > 0.01 ? 1 : 0.0001);
    dummy.updateMatrix();
    cells.setMatrixAt(i, dummy.matrix);
  }
  cells.instanceMatrix.needsUpdate = true;

  return (
    <group rotation={[0, s.spin, 0]}>
      <primitive object={cells} />
      <sprite material={heartGlow} position={[hc[0] + hd[0] * ease, hc[1] + hd[1] * ease, hc[2] + hd[2] * ease + 0.02]} scale={[hs, hs, hs]} renderOrder={20} />
      <sprite material={brainGlow} position={[bc[0] + bd[0] * ease, bc[1] + bd[1] * ease, bc[2] + bd[2] * ease]} scale={[0.34, 0.34, 0.34]} renderOrder={20} />
      <mesh geometry={geos.skeleton} material={m.skeleton} renderOrder={CL ? 5 : 3} />
      {els}
      <mesh geometry={geos.vessels} material={m.vessels} renderOrder={2} visible={!CL && ease < 0.98} />
      {CL ? <mesh geometry={geos.arteries} material={m.arteries} renderOrder={4} /> : null}
      {CL ? <mesh geometry={geos.veins} material={m.veins} renderOrder={4} /> : null}
      <mesh geometry={geos.skin} material={m.skin} renderOrder={10} />
    </group>
  );
};
