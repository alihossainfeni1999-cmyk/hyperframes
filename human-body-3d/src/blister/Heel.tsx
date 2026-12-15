// Exterior heel: realistic skin, small intact friction blister, sneaker. Right foot from BodyParts3D skin
// (c) The Database Center for Life Science, CC BY-SA 2.1 JP.
import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import F from '../rfoot.json';

type Geo = {foot: THREE.BufferGeometry; upper: THREE.BufferGeometry; sole: THREE.BufferGeometry; collar: THREE.BufferGeometry};
let cache: Promise<Geo> | null = null;
const loadGeo = (url: string) =>
  new Promise<Record<string, THREE.BufferGeometry>>((res, rej) =>
    new GLTFLoader().load(
      url,
      (g) => {
        const out: Record<string, THREE.BufferGeometry> = {};
        g.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.updateWorldMatrix(true, false);
            const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
            geo.computeVertexNormals();
            out[m.name || 'mesh' + Object.keys(out).length] = geo;
          }
        });
        res(out);
      },
      undefined,
      rej,
    ),
  );
const loadAll = () => {
  if (cache) return cache;
  cache = Promise.all([loadGeo(staticFile('models/rfoot.glb')), loadGeo(staticFile('models/shoe.glb'))]).then(([a, b]) => {
    const pick = (o: Record<string, THREE.BufferGeometry>, k: string) => o[k] ?? Object.entries(o).find(([n]) => n.includes(k))?.[1] ?? Object.values(o)[0];
    return {foot: Object.values(a)[0], upper: pick(b, 'upper'), sole: pick(b, 'sole'), collar: pick(b, 'collar')};
  });
  return cache;
};

const radial = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
};
let collarGeo: THREE.TubeGeometry | null = null;
// skin with subtle procedural pores (world-space noise perturbs the normal)
let mats: Record<string, THREE.Material> | null = null;
const SKU = {uB: {value: 0}, uBP: {value: new THREE.Vector3()}, uBN: {value: new THREE.Vector3(0, 1, 0)}, uR: {value: 0.012}, uH: {value: 0.0056}};
const getMats = () => {
  if (mats) return mats;
  const skin = new THREE.MeshPhysicalMaterial({envMapIntensity: 0.55, color: new THREE.Color('#c98b6e'), roughness: 0.52, sheen: 0.6, sheenColor: new THREE.Color('#ffd0bc'), sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.45});
  skin.onBeforeCompile = (sh) => {
    sh.uniforms.uB = SKU.uB; sh.uniforms.uBP = SKU.uBP; sh.uniforms.uBN = SKU.uBN; sh.uniforms.uR = SKU.uR; sh.uniforms.uH = SKU.uH;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vDome; varying float vRim;\nuniform float uB; uniform vec3 uBP; uniform vec3 uBN; uniform float uR; uniform float uH;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vec3 dpB = position - uBP; vec3 tgB = dpB - uBN * dot(dpB, uBN); float ddB = length(tgB);
float xB = clamp(ddB / uR, 0.0, 1.0); float inB = ddB < uR ? 1.0 : 0.0;
float profB = pow(max(1.0 - xB * xB, 0.0), 1.8) * inB;
float hhB = uB * uH * profB;
float dhB = inB * uB * uH * 1.8 * pow(max(1.0 - xB * xB, 1e-4), 0.8) * (-2.0 * xB / uR);
vec3 tdB = ddB > 1e-6 ? tgB / ddB : vec3(0.0);
objectNormal = normalize(objectNormal - tdB * dhB);
vDome = profB * uB; vRim = uB * exp(-pow((ddB - uR * 0.95) / (uR * 0.4), 2.0));`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += uBN * hhB;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vWp; varying float vDome; varying float vRim;
float hsh(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 q = vWp * 900.0; float e = 0.6;
  vec3 g = vec3(vn(q+vec3(e,0,0))-vn(q-vec3(e,0,0)), vn(q+vec3(0,e,0))-vn(q-vec3(0,e,0)), vn(q+vec3(0,0,e))-vn(q-vec3(0,0,e)));
  vec3 q2 = vWp * 260.0;
  vec3 g2 = vec3(vn(q2+vec3(e,0,0))-vn(q2-vec3(e,0,0)), vn(q2+vec3(0,e,0))-vn(q2-vec3(0,e,0)), vn(q2+vec3(0,0,e))-vn(q2-vec3(0,0,e)));
  normal = normalize(normal - (viewMatrix * vec4(g * 0.12 + g2 * 0.08, 0.0)).xyz); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= 0.92 + 0.16 * vn(vWp * 140.0);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.30, 0.24), clamp(vRim * 0.45, 0.0, 1.0));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.80, 0.70), clamp(vDome * 0.55, 0.0, 1.0));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.1, clamp(vDome * 1.4, 0.0, 1.0));`);
  };
  mats = {
    skin,
    blister: new THREE.MeshPhysicalMaterial({color: new THREE.Color('#e3b39b'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, transmission: 0.25, thickness: 0.004, ior: 1.38, sheen: 0.4, sheenColor: new THREE.Color('#fff2ea'), transparent: true, opacity: 0.96}),
    redness: new THREE.MeshBasicMaterial({color: new THREE.Color('#c8463a'), map: radial(), transparent: true, opacity: 0.25, depthWrite: false}),
    upper: new THREE.MeshStandardMaterial({color: new THREE.Color('#22324a'), roughness: 0.92}),
    collar: new THREE.MeshStandardMaterial({color: new THREE.Color('#33466a'), roughness: 0.85}),
    sole: new THREE.MeshStandardMaterial({color: new THREE.Color('#e9e6df'), roughness: 0.6}),
  };
  return mats;
};

export const BP = new THREE.Vector3(...(F.blister as [number, number, number]));
export const BN = new THREE.Vector3(...(F.blister_n as [number, number, number])).normalize();
const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), BN);
const PIVOT = new THREE.Vector3(-0.075, 0.075, -0.06); // approx ankle
let capGeo: THREE.SphereGeometry | null = null;
let ringGeo: THREE.CircleGeometry | null = null;

// soft studio reflections so glossy skin never mirrors a black void
// one environment per WebGL renderer: textures can't be shared across canvases
const envByGl = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
export const StudioEnv: React.FC = () => {
  const {gl, scene} = useThree();
  let tex = envByGl.get(gl);
  if (!tex) {
    const pm = new THREE.PMREMGenerator(gl);
    tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    envByGl.set(gl, tex);
  }
  scene.environment = tex;
  return null;
};

export type HeelState = {blister: number; lift: number; shoe: number; key: number};

export const Heel: React.FC<{s: HeelState}> = ({s}) => {
  const [g, setG] = useState<Geo | null>(null);
  const [h] = useState(() => delayRender('heel models'));
  useEffect(() => {
    loadAll().then((x) => {
      setG(x);
      continueRender(h);
    });
  }, [h]);
  if (!g) return null;
  const m = getMats();
  if (!capGeo) capGeo = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.42);
  if (!ringGeo) ringGeo = new THREE.CircleGeometry(1, 48);
  if (!collarGeo) collarGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3((F.collar as number[][]).map((p) => new THREE.Vector3(p[0], p[1], p[2])), true), 240, 0.0048, 16, true);
  const R = 0.0115;
  SKU.uB.value = Math.max(0, s.blister); SKU.uBP.value.copy(BP); SKU.uBN.value.copy(BN);
  const b = Math.max(0.0001, s.blister);
  // base of the cap sits on the skin; the dome rises along the normal as it fills
  const capH = 0.36 * b;
  const base = BP.clone().addScaledVector(BN, -R * Math.cos(Math.PI * 0.42) * capH + 0.0004);
  (m.redness as THREE.MeshBasicMaterial).opacity = 0.3 * Math.min(1, b * 1.4);
  return (
    <group position={PIVOT.toArray()} rotation={[-s.lift, 0, 0]}>
      <group position={PIVOT.clone().multiplyScalar(-1).toArray()}>
        <StudioEnv />
        <ambientLight intensity={0.2} />
        <directionalLight position={[-0.6 + 0.5 * s.key, 0.5, -0.2]} intensity={2.4} color="#fff1e4" />
        <directionalLight position={[0.4, 0.3, -0.6]} intensity={1.2} color="#7fe6ff" />
        <directionalLight position={[0.3, 0.6, 0.5]} intensity={0.45} color="#c9d8ff" />
        <mesh geometry={g.foot} material={m.skin} />
        {s.shoe > 0 ? (
          <group>
            <mesh geometry={g.upper} material={m.upper} />
            <mesh geometry={collarGeo!} material={m.collar} />
            <mesh geometry={g.sole} material={m.sole} />
          </group>
        ) : null}
      </group>
    </group>
  );
};
