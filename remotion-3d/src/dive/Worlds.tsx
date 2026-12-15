import { useMemo } from "react";
import * as THREE from "three";
import { makeRbcGeometry, makeWaterSurfaceMaterial } from "./materials";
import { clamp01, lerp, ramp, rand, smooth } from "./timeline";

const dummy = new THREE.Object3D();

/* ---------------- Underwater: surface, bubbles, god rays, particles ---------------- */

const godRayMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uOpacity: { value: 0.25 }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying vec2 vUv; uniform float uOpacity; uniform float uTime;
      void main(){ float a = smoothstep(0.0,0.5,vUv.x)*smoothstep(1.0,0.5,vUv.x)*pow(vUv.y,1.6);
        a *= 0.75 + 0.25*sin(uTime*1.3 + vUv.x*7.0);
        gl_FragColor = vec4(vec3(0.55,0.85,1.0)*a*uOpacity, a*uOpacity);} `,
  });

export const Underwater: React.FC<{ t: number; surfaceY: number; center: [number, number]; splashT: number; bubbleOrigin: THREE.Vector3; deep?: boolean }> = ({ t, surfaceY, center, splashT, bubbleOrigin, deep }) => {
  const surf = useMemo(makeWaterSurfaceMaterial, []);
  const ray = useMemo(godRayMat, []);
  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const bubbleMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#dff6ff", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.5, emissive: new THREE.Color("#9fe7ff"), emissiveIntensity: 0.35, clearcoat: 1 }),
    [],
  );
  const N = 140;
  const bubbles = useMemo(() => {
    const m = new THREE.InstancedMesh(bubbleGeo, bubbleMat, N);
    m.frustumCulled = false;
    return m;
  }, [bubbleGeo, bubbleMat]);
  const snow = useMemo(() => {
    const n = 700;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (rand(i) - 0.5) * 8;
      p[i * 3 + 1] = (rand(i + 0.3) - 0.9) * 6;
      p[i * 3 + 2] = (rand(i + 0.7) - 0.5) * 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  const snowMat = useMemo(() => new THREE.PointsMaterial({ color: "#9fdcff", size: 0.006, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }), []);

  surf.uniforms.uTime.value = t;
  surf.uniforms.uSplash.value = deep ? 0 : Math.exp(-Math.max(0, t - splashT) * 1.4) * (t >= splashT ? 1 : 0);
  surf.uniforms.uCenter.value.set(center[0], center[1]);
  ray.uniforms.uTime.value = t;
  ray.uniforms.uOpacity.value = deep ? 0.22 : 0.3;

  for (let i = 0; i < N; i++) {
    const birth = splashT + rand(i) * (deep ? 3.2 : 0.85) - (deep ? 0.3 : 0);
    const age = t - birth;
    const r = (deep ? 0.002 : 0.0018) + rand(i + 5) * (deep ? 0.006 : 0.0045);
    let y = bubbleOrigin.y + age * (0.35 + rand(i + 2) * 0.45) - 0.01;
    const x = bubbleOrigin.x + (rand(i + 3) - 0.5) * (deep ? 0.05 : 0.18) + Math.sin(age * 9 + i) * 0.006;
    const z = bubbleOrigin.z + (rand(i + 4) - 0.5) * (deep ? 0.05 : 0.22) + Math.cos(age * 7 + i) * 0.006;
    const alive = age > 0 && y < surfaceY - 0.003;
    if (!alive) y = -999;
    dummy.position.set(x, y, z);
    dummy.scale.set(r, r * (0.85 + 0.15 * Math.sin(age * 20 + i)), r);
    dummy.updateMatrix();
    bubbles.setMatrixAt(i, dummy.matrix);
  }
  bubbles.instanceMatrix.needsUpdate = true;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center[0], surfaceY, center[1]]} material={surf} renderOrder={20}>
        <planeGeometry args={[30, 30, 160, 160]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} material={ray} position={[center[0] + (i - 2.5) * 0.35 + Math.sin(t * 0.3 + i) * 0.05, surfaceY - 1.4, center[1] - 0.6 + rand(i) * 0.5]} rotation={[0, 0.4 + i * 0.5, 0.12]} renderOrder={21}>
          <planeGeometry args={[0.35, 2.8]} />
        </mesh>
      ))}
      <primitive object={bubbles} />
      <points geometry={snow} material={snowMat} position={[center[0], surfaceY + (deep ? -0.5 : 0) + Math.sin(t * 0.2) * 0.02, center[1]]} />
    </group>
  );
};

/* ---------------- Marine mammals (stylized, anatomically proportioned silhouettes) ---------------- */

const lathe = (r: (s: number) => number, len: number, seg = 48) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= seg; i++) {
    const s = i / seg;
    pts.push(new THREE.Vector2(Math.max(0.0005, r(s) * len), -s * len));
  }
  const g = new THREE.LatheGeometry(pts, 40);
  g.rotateZ(Math.PI / 2); // nose at origin, body along +x
  g.computeVertexNormals();
  return g;
};
const finShape = (w: number, l: number, sweep: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(l * 0.5, w * 0.9, l, sweep);
  s.quadraticCurveTo(l * 0.55, -w * 0.2, 0, -w * 0.35);
  const g = new THREE.ExtrudeGeometry(s, { depth: w * 0.08, bevelEnabled: true, bevelThickness: w * 0.04, bevelSize: w * 0.04, bevelSegments: 2 });
  g.computeVertexNormals();
  return g;
};

export const Whale: React.FC<{ t: number; position: [number, number, number]; len: number }> = ({ t, position, len }) => {
  const g = useMemo(() => {
    const body = lathe((s) => 0.11 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.6)), 0.85) * (1 - 0.75 * smooth((s - 0.62) / 0.38)) + 0.004, 1);
    const fluke = new THREE.Shape();
    fluke.moveTo(0, 0);
    fluke.quadraticCurveTo(0.05, 0.12, 0.13, 0.17);
    fluke.quadraticCurveTo(0.1, 0.06, 0.12, 0.0);
    fluke.quadraticCurveTo(0.1, -0.06, 0.13, -0.17);
    fluke.quadraticCurveTo(0.05, -0.12, 0, 0);
    const flukeG = new THREE.ExtrudeGeometry(fluke, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
    flukeG.rotateX(Math.PI / 2);
    return { body, flukeG, pec: finShape(0.06, 0.3, -0.06) };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#04101a", roughness: 1, envMapIntensity: 0 }), []);
  const beat = Math.sin(t * 2.2);
  return (
    <group position={position} scale={len} rotation={[0, 0, 0.04 * Math.sin(t * 1.1)]}>
      <mesh geometry={g.body} material={mat} rotation={[0, 0, beat * 0.02]} />
      <group position={[0.97, 0, 0]} rotation={[0, 0, beat * 0.28]}>
        <mesh geometry={g.flukeG} material={mat} />
      </group>
      {[1, -1].map((s) => (
        <mesh key={s} geometry={g.pec} material={mat} position={[0.28, -0.05, s * 0.07]} rotation={[s * 1.25, s * -0.5, -0.5 + beat * 0.05]} />
      ))}
    </group>
  );
};

export const Seal: React.FC<{ t: number; position: [number, number, number]; len: number; heading: number; phase: number }> = ({ t, position, len, heading, phase }) => {
  const g = useMemo(() => {
    const body = lathe((s) => {
      const base = 0.15 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.72)), 0.8);
      const neck = 1 - 0.22 * Math.exp(-(((s - 0.17) / 0.06) ** 2));
      return base * neck * (1 - 0.6 * smooth((s - 0.8) / 0.2)) + 0.006;
    }, 1);
    return { body, hind: finShape(0.08, 0.17, 0.0), fore: finShape(0.05, 0.13, -0.03) };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#050d14", roughness: 0.9, envMapIntensity: 0 }), []);
  const sw = Math.sin(t * 7 + phase);
  return (
    <group position={position} rotation={[0, heading, 0]} scale={len}>
      <mesh geometry={g.body} material={mat} rotation={[0, sw * 0.05, 0]} />
      <group position={[0.97, 0, 0]} rotation={[0, sw * 0.45, 0]}>
        {[1, -1].map((s) => (
          <mesh key={s} geometry={g.hind} material={mat} position={[0, 0, s * 0.02]} rotation={[Math.PI / 2, 0, s * 0.18]} />
        ))}
      </group>
      {[1, -1].map((s) => (
        <mesh key={s} geometry={g.fore} material={mat} position={[0.24, -0.06, s * 0.1]} rotation={[s * 1.3, 0, -0.9]} />
      ))}
    </group>
  );
};

/* ---------------- Micro world: inside a blood vessel (x = 100) ---------------- */

const wallMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color("#8a1424") } },
    vertexShader: `varying vec3 vP; varying float vZ; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uTint; varying vec3 vP; varying float vZ;
      vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      float cells(vec2 p){ vec2 i=floor(p), f=fract(p); float d=1.0; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=h2(i+g); d=min(d,length(g+o-f)); } return d; }
      void main(){
        float a = atan(vP.x, vP.y);
        vec2 uv = vec2(a*3.0, vP.z*1.4);
        float c = cells(uv*vec2(1.0,0.45));
        float nuc = smoothstep(0.22,0.05,c);
        vec3 col = uTint*(0.55+0.6*c) + vec3(0.35,0.06,0.08)*nuc;
        col *= 0.75 + 0.25*sin(vP.z*2.0 - uTime*3.0);
        float fog = exp(-vZ*0.16);
        gl_FragColor = vec4(mix(vec3(0.08,0.0,0.02), col, fog), 1.0);
      }`,
  });

export const VesselWorld: React.FC<{ t: number; mode: "cells" | "co2" }> = ({ t, mode }) => {
  const wall = useMemo(wallMat, []);
  const rbcGeo = useMemo(makeRbcGeometry, []);
  const rbcMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#c8142a", roughness: 0.35, clearcoat: 0.7, sheen: 0.8, sheenColor: new THREE.Color("#ff8a8a"), emissive: new THREE.Color("#5a0010"), emissiveIntensity: 0.4 }), []);
  const cMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3b3f46", roughness: 0.25, clearcoat: 1, emissive: new THREE.Color("#1a1d22") }), []);
  const oMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#e8423a", roughness: 0.25, clearcoat: 1, emissive: new THREE.Color("#4a0a08") }), []);
  const sph = useMemo(() => new THREE.SphereGeometry(1, 24, 16), []);
  const NR = 240, NC = 170;
  const meshes = useMemo(() => {
    const r = new THREE.InstancedMesh(rbcGeo, rbcMat, NR);
    const c = new THREE.InstancedMesh(sph, cMat, NC);
    const o = new THREE.InstancedMesh(sph, oMat, NC * 2);
    for (const m of [r, c, o]) m.frustumCulled = false;
    return { r, c, o };
  }, [rbcGeo, rbcMat, sph, cMat, oMat]);

  wall.uniforms.uTime.value = t;
  const isCells = mode === "cells";
  const t0 = isCells ? 22.9 : 28.6;
  const lt = t - t0;
  // deoxygenated blood is darker
  rbcMat.color.set(isCells ? "#d0162c" : "#7d0f1f");
  rbcMat.emissiveIntensity = isCells ? 0.55 : 0.25;
  wall.uniforms.uTint.value.set(isCells ? "#8a1424" : "#5e1020");

  const span = 26;
  const flood = isCells ? ramp(t, 22.95, 23.9) : 1;
  for (let i = 0; i < NR; i++) {
    const rr = Math.sqrt(rand(i)) * 1.05;
    const a = rand(i + 1) * Math.PI * 2;
    const speed = isCells ? 2.6 + rand(i + 2) * 1.6 : 1.2 + rand(i + 2) * 0.6;
    let z = 6 - ((rand(i + 3) * span + lt * speed) % span);
    const show = i < NR * (isCells ? 0.35 + 0.65 * flood : 0.75);
    if (!show) z = 999;
    dummy.position.set(100 + Math.cos(a) * rr, Math.sin(a) * rr, z);
    dummy.rotation.set(rand(i + 4) * 6 + lt * (0.6 + rand(i + 5)), rand(i + 6) * 6 + lt * 0.4, rand(i + 7) * 6);
    dummy.scale.setScalar(0.26);
    dummy.updateMatrix();
    meshes.r.setMatrixAt(i, dummy.matrix);
  }
  meshes.r.instanceMatrix.needsUpdate = true;

  const co2Count = isCells ? 0 : Math.floor(NC * (0.15 + 0.85 * ramp(t, 28.8, 31.0)));
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  for (let i = 0; i < NC; i++) {
    const rr = Math.sqrt(rand(i + 50)) * 1.1;
    const a = rand(i + 51) * Math.PI * 2;
    const z = 6 - ((rand(i + 52) * span + lt * (1.0 + rand(i + 53) * 0.5)) % span);
    const on = i < co2Count;
    const pos = new THREE.Vector3(100 + Math.cos(a) * rr, Math.sin(a) * rr, on ? z : 999);
    axis.set(rand(i + 54) - 0.5, rand(i + 55) - 0.5, rand(i + 56) - 0.5).normalize();
    q.setFromAxisAngle(axis, lt * (1 + rand(i + 57)) + rand(i + 58) * 6);
    const dir = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    const pop = on ? clamp01((t - (28.8 + (i / NC) * 2.2)) * 4 + (i < NC * 0.15 ? 1 : 0)) : 0;
    const s = 0.075 * pop;
    dummy.rotation.set(0, 0, 0);
    dummy.position.copy(pos);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    meshes.c.setMatrixAt(i, dummy.matrix);
    for (const k of [1, -1]) {
      dummy.position.copy(pos).addScaledVector(dir, k * 0.13 * pop);
      dummy.scale.setScalar(s * 0.92);
      dummy.updateMatrix();
      meshes.o.setMatrixAt(i * 2 + (k > 0 ? 0 : 1), dummy.matrix);
    }
  }
  meshes.c.instanceMatrix.needsUpdate = true;
  meshes.o.instanceMatrix.needsUpdate = true;

  return (
    <group>
      <mesh material={wall} position={[100, 0, -7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 34, 64, 80, true]} />
      </mesh>
      <primitive object={meshes.r} />
      <primitive object={meshes.c} />
      <primitive object={meshes.o} />
      <pointLight position={[100, 0.3, lerp(5, -2, clamp01(lt / 3))]} intensity={6} distance={12} color="#ffd6c8" />
      <pointLight position={[100, -0.6, -6]} intensity={10} distance={14} color="#ff3a3a" />
    </group>
  );
};

/* ---------------- Studio dust (depth cue, bokeh) ---------------- */
export const Dust: React.FC<{ t: number; center: [number, number, number]; spread: number }> = ({ t, center, spread }) => {
  const g = useMemo(() => {
    const n = 500;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (rand(i + 0.11) - 0.5);
      p[i * 3 + 1] = (rand(i + 0.21) - 0.5);
      p[i * 3 + 2] = (rand(i + 0.31) - 0.5);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return geo;
  }, []);
  const m = useMemo(() => new THREE.PointsMaterial({ color: "#6fcfff", size: 0.004, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  m.size = spread * 0.004;
  return <points geometry={g} material={m} position={[center[0], center[1] + Math.sin(t * 0.25) * spread * 0.02, center[2]]} scale={spread} rotation={[0, t * 0.03, 0]} />;
};
