import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {BodyState} from './Body';

// Anatomy data: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
const NAMES = ['skin', 'skeleton', 'heart', 'lungs', 'trachea', 'brain', 'liver', 'stomach', 'gut', 'kidneys', 'spleen', 'vessels', 'eyes'] as const;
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
const organMat = (color: string, rim: string, opacity = 1, flow = false) =>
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
    },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uRim; uniform vec3 uGold; uniform float uOpacity; uniform float uBoost; uniform float uReveal;
      uniform float uTime; uniform float uFlow; uniform float uGoldMix;
      varying vec3 vN; varying vec3 vV; varying float vY; varying vec3 vW;
      void main(){
        if (vY > uReveal) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        vec3 L1 = normalize(vec3(0.45, 0.75, 0.55));
        vec3 L2 = normalize(vec3(-0.6, 0.1, 0.4));
        float d = max(dot(N, L1), 0.0) * 0.85 + max(dot(N, L2), 0.0) * 0.35;
        float spec = pow(max(dot(reflect(-L1, N), V), 0.0), 28.0) * 0.45;
        float rim = pow(1.0 - abs(dot(N, V)), 2.4);
        vec3 base = mix(uColor, uGold, uGoldMix);
        vec3 c = base * (0.22 + d) + vec3(spec) + uRim * rim * 0.9 + base * uBoost * 0.9;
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

type Mats = Record<Name, THREE.ShaderMaterial>;
let mats: Mats | null = null;
const getMats = (): Mats => {
  if (mats) return mats;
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
  m.skin.uniforms.uOpacity.value = 1 - 0.45 * s.dim;
  m.skin.uniforms.uWarmMix.value = 0.55 * s.muscle;
  m.skeleton.uniforms.uOpacity.value = 0.26 * (1 - 0.6 * s.dim);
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
    mat.depthWrite = op > 0.99;
    mat.uniforms.uBoost.value = 0.55 * h + (n === 'heart' ? 0.45 * beat : 0) + (n === 'brain' || n === 'eyes' ? 0.35 * s.head : 0);
    let sc = 1;
    if (n === 'heart') sc = 1 + 0.07 * beat;
    if (n === 'lungs') sc = 1 + 0.035 * breath;
    const c = ORGAN_CENTER[n];
    const d = EXPLODE_DIR[n] ?? [0, 0, 0];
    // scale about organ centre
    const pos: [number, number, number] = c
      ? [c[0] * (1 - sc) + d[0] * ease, c[1] * (1 - sc) + d[1] * ease, c[2] * (1 - sc) + d[2] * ease]
      : [d[0] * ease, d[1] * ease, d[2] * ease];
    return <mesh key={n} geometry={geos[n]} material={mat} position={pos} scale={sc} renderOrder={op < 0.99 ? 2 : 1} />;
  });

  return (
    <group rotation={[0, s.spin, 0]}>
      <mesh geometry={geos.skeleton} material={m.skeleton} renderOrder={3} />
      {els}
      <mesh geometry={geos.vessels} material={m.vessels} renderOrder={2} visible={ease < 0.98} />
      <mesh geometry={geos.skin} material={m.skin} renderOrder={10} />
    </group>
  );
};
