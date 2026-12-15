// Educational 3D cutaway of heel skin: dermis + epidermis cell rows + stratum corneum.
// Shear between layers, a cleft opening inside the epidermis, and fluid from nearby tissue filling it.
import React from 'react';
import * as THREE from 'three';
import {StudioEnv} from './Heel';

export const HALF_W = 0.66;
const COLS = 13;
const CW = (HALF_W * 2) / COLS;
const ZS = [-0.36, -0.12, 0.12, 0.36];
// rows: 0-1 basal/spinous (below cleft), 2-3 spinous (above), 4 granular, 5-6 corneum
const ROWS = [
  {y: 0.06, h: 0.1, c: '#e9958f'},
  {y: 0.17, h: 0.1, c: '#eea39a'},
  {y: 0.28, h: 0.095, c: '#f0ada2'},
  {y: 0.385, h: 0.09, c: '#f2b7a8'},
  {y: 0.48, h: 0.065, c: '#e9b896'},
  {y: 0.545, h: 0.035, c: '#e7c8a6'},
  {y: 0.585, h: 0.03, c: '#efd6b8'},
];
export const CLEFT_Y = 0.225;
export const TOP_Y = 0.6;
const bump = (x: number, w: number) => Math.exp(-Math.pow(x / w, 2));
// lift of everything above the cleft at position x
export const liftAt = (x: number, gap: number, dome: number) => 0.06 * gap * bump(x, 0.34) + 0.3 * dome * bump(x, 0.4);
// horizontal shear: deep tissue follows the bone, the surface is held by the shoe
export const shearAt = (y: number, S: number) => S * (1 - THREE.MathUtils.smoothstep(y, -0.05, TOP_Y));

export type CutState = {shear: number; gap: number; fill: number; dome: number; markers: number; guide: number; collar: number; t: number; drops: number};

let cells: THREE.InstancedMesh | null = null;
let mats: Record<string, THREE.Material> | null = null;
const dummy = new THREE.Object3D();
const getMats = () => {
  if (mats) return mats;
  mats = {
    dermis: new THREE.MeshStandardMaterial({color: new THREE.Color('#7a3a33'), roughness: 0.85, envMapIntensity: 0.15}),
    cavity: new THREE.MeshBasicMaterial({color: new THREE.Color('#0a1730'), transparent: true, opacity: 0.92, side: THREE.DoubleSide}),
    fluid: new THREE.MeshBasicMaterial({color: new THREE.Color('#86dcff'), transparent: true, opacity: 0.86, side: THREE.FrontSide, depthWrite: false}),
    fluidEdge: new THREE.MeshBasicMaterial({color: new THREE.Color('#eafaff'), transparent: true, opacity: 0.9}),
    drop: new THREE.MeshBasicMaterial({color: new THREE.Color('#a6e4ff'), transparent: true, opacity: 0.95}),
    cyan: new THREE.MeshBasicMaterial({color: new THREE.Color('#29e6ff'), depthTest: false, transparent: true}),
    yellow: new THREE.MeshBasicMaterial({color: new THREE.Color('#ffd21f'), depthTest: false, transparent: true}),
    guide: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, depthTest: false}),
    collar: new THREE.MeshStandardMaterial({color: new THREE.Color('#33466a'), roughness: 0.85}),
    fibre: new THREE.MeshBasicMaterial({color: new THREE.Color('#c27a6c'), transparent: true, opacity: 0.6}),
  };
  return mats;
};
const N_CELLS = COLS * ROWS.length * ZS.length;
const getCells = () => {
  if (cells) return cells;
  const g = new THREE.SphereGeometry(0.5, 20, 14);
  cells = new THREE.InstancedMesh(g, new THREE.MeshPhysicalMaterial({roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color('#ffe0d8'), clearcoat: 0.3}), N_CELLS);
  let k = 0;
  const col = new THREE.Color();
  for (let r = 0; r < ROWS.length; r++)
    for (let c = 0; c < COLS; c++)
      for (let zi = 0; zi < ZS.length; zi++) {
        col.set(ROWS[r].c).offsetHSL(0, 0, ((c * 7 + zi * 3 + r) % 5) * 0.012 - 0.024);
        cells.setColorAt(k++, col);
      }
  return cells;
};
// stable per-cell jitter
const jit = (i: number, k: number) => {
  const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
  return x - Math.floor(x) - 0.5;
};

const cavityShape = (gap: number, dome: number, frac: number) => {
  const sh = new THREE.Shape();
  const n = 48;
  sh.moveTo(-HALF_W + 0.02, CLEFT_Y);
  for (let i = 0; i <= n; i++) {
    const x = -HALF_W + 0.02 + ((HALF_W - 0.02) * 2 * i) / n;
    sh.lineTo(x, CLEFT_Y + liftAt(x, gap, dome) * frac);
  }
  sh.lineTo(HALF_W - 0.02, CLEFT_Y);
  sh.closePath();
  return sh;
};

export const Cut: React.FC<{s: CutState}> = ({s}) => {
  const m = getMats();
  const cm = getCells();
  let k = 0;
  for (let r = 0; r < ROWS.length; r++) {
    const R = ROWS[r];
    for (let c = 0; c < COLS; c++)
      for (let zi = 0; zi < ZS.length; zi++) {
        const i = k;
        const x0 = -HALF_W + CW * (c + 0.5) + jit(i, 1) * 0.012;
        const above = r >= 2;
        const y = R.y + jit(i, 2) * 0.008 + (above ? liftAt(x0, s.gap, s.dome) : 0);
        const x = x0 + shearAt(R.y, s.shear);
        const flat = r >= 4 ? 1.2 : 1.0;
        dummy.position.set(x, y, ZS[zi] + jit(i, 3) * 0.03);
        dummy.scale.set(CW * 0.98 * flat, R.h * 0.96, 0.23);
        dummy.rotation.set(0, 0, jit(i, 4) * 0.08);
        dummy.updateMatrix();
        cm.setMatrixAt(k++, dummy.matrix);
      }
  }
  cm.instanceMatrix.needsUpdate = true;

  const ext = {depth: 0.9, bevelEnabled: false, curveSegments: 4};
  (m.cavity as THREE.MeshBasicMaterial).color.set(new THREE.Color('#0a1730').lerp(new THREE.Color('#2a5b7a'), Math.min(1, s.fill)));
  const showGap = s.gap > 0.01 || s.dome > 0.01;
  const cav = showGap ? new THREE.ExtrudeGeometry(cavityShape(s.gap, s.dome, 1), ext) : null;
  const flu = s.fill > 0.01 ? new THREE.ExtrudeGeometry(cavityShape(s.gap, s.dome, Math.min(1, 0.15 + s.fill * 0.9)), ext) : null;

  // markers: cyan circle above the cleft, yellow triangle below; front face of the block
  const mx = (y: number, above: boolean) => shearAt(y, s.shear) + (above ? 0 : 0);
  const cyY = ROWS[3].y + liftAt(0, s.gap, s.dome);
  const yeY = ROWS[0].y;
  const FZ = 0.55;

  // fluid droplets seeping from the surrounding tissue (below and beside the gap) into it
  const drops: React.ReactNode[] = [];
  if (s.drops > 0) {
    for (let i = 0; i < 34; i++) {
      const ph = (s.t * (0.35 + 0.25 * (jit(i, 5) + 0.5)) + jit(i, 6) + 0.5) % 1;
      const side = i % 3 === 0;
      const sx = side ? Math.sign(jit(i, 7)) * (0.48 + 0.15 * (jit(i, 8) + 0.5)) : jit(i, 7) * 0.9;
      const sy = side ? 0.12 : -0.15 - 0.35 * (jit(i, 8) + 0.5);
      const tx = jit(i, 9) * 0.45;
      const ty = CLEFT_Y + 0.02;
      const e = ph * ph * (3 - 2 * ph);
      const x = sx + (tx - sx) * e + shearAt(sy, s.shear) * (1 - e);
      const y = sy + (ty - sy) * e + Math.sin(e * Math.PI) * 0.05;
      const z = 0.47 + jit(i, 10) * 0.04;
      const sc = 0.018 * Math.sin(ph * Math.PI) * s.drops;
      if (sc > 0.002) drops.push(<mesh key={i} position={[x, y, z]} scale={sc} material={m.drop}><sphereGeometry args={[1, 10, 8]} /></mesh>);
    }
  }
  (m.cyan as THREE.MeshBasicMaterial).opacity = s.markers;
  (m.yellow as THREE.MeshBasicMaterial).opacity = s.markers;
  (m.guide as THREE.MeshBasicMaterial).opacity = 0.85 * s.guide;
  const dashes: React.ReactNode[] = [];
  if (s.guide > 0.01) {
    const y0 = yeY - 0.1, y1 = TOP_Y + 0.12, n = 14;
    for (let d = 0; d < n; d++) {
      const yy = y0 + ((y1 - y0) * (d + 0.25)) / n;
      dashes.push(<mesh key={'g' + d} material={m.guide} position={[0, yy, FZ - 0.01]} renderOrder={40}><planeGeometry args={[0.012, ((y1 - y0) / n) * 0.55]} /></mesh>);
    }
  }
  return (
    <group>
      <StudioEnv />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-1.5, 2.5, 2.5]} intensity={2.0} color="#fff1e6" />
      <directionalLight position={[2, 1, -1.5]} intensity={1.0} color="#7fe6ff" />
      <primitive object={cm} />
      {/* dermis follows the deep tissue */}
      <group position={[shearAt(-0.3, s.shear), 0, 0]}>
        <mesh material={m.dermis} position={[0, -0.5, 0]}>
          <boxGeometry args={[HALF_W * 2, 1.0, 0.9]} />
        </mesh>
        {Array.from({length: 7}, (_, i) => (
          <mesh key={i} material={m.fibre} position={[0, -0.12 - i * 0.12, 0.451]}>
            <planeGeometry args={[HALF_W * 2 - 0.05, 0.012]} />
          </mesh>
        ))}
      </group>
      {cav ? <mesh geometry={cav} material={m.cavity} position={[shearAt(CLEFT_Y, s.shear), 0, -0.45]} renderOrder={5} /> : null}
      {flu ? <mesh geometry={flu} material={m.fluid} position={[shearAt(CLEFT_Y, s.shear), 0, -0.45]} renderOrder={6} /> : null}
      {flu && s.fill > 0.05 ? (
        <mesh material={m.fluidEdge} position={[shearAt(CLEFT_Y, s.shear), CLEFT_Y + liftAt(0, s.gap, s.dome) * Math.min(1, 0.15 + s.fill * 0.9) - 0.004, 0.452]} scale={[0.5 * s.fill, 1, 1]}>
          <planeGeometry args={[0.6, 0.008]} />
        </mesh>
      ) : null}
      {drops}
      {s.collar > 0.01 ? (
        <mesh material={m.collar} position={[-0.42, TOP_Y + 0.115, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]}>
          <capsuleGeometry args={[0.1, 0.72, 8, 24]} />
        </mesh>
      ) : null}
      {dashes}
      {s.markers > 0.01 ? (
        <group renderOrder={50}>
          <mesh material={m.cyan} position={[mx(ROWS[3].y, true), cyY, FZ]} renderOrder={50}>
            <ringGeometry args={[0.052, 0.085, 48]} />
          </mesh>
          <mesh material={m.yellow} position={[mx(yeY, false), yeY, FZ]} renderOrder={50}>
            <circleGeometry args={[0.085, 3, Math.PI / 2]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
