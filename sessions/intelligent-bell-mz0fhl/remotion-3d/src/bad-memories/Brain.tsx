import { useMemo } from "react";
import * as THREE from "three";
import { FresnelMaterial } from "./common";

let brainGeo: THREE.BufferGeometry | null = null;

/** Stylised brain: an ellipsoid with procedural folds and a midline fissure. Front = +z. */
const getBrainGeometry = () => {
  if (brainGeo) return brainGeo;
  const g = new THREE.SphereGeometry(1, 160, 120);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const { x, y, z } = v;
    // gyri / sulci
    let d =
      0.045 * Math.sin(13 * x + 4 * Math.sin(6 * y)) * Math.cos(12 * y + 3 * Math.sin(7 * z)) +
      0.03 * Math.sin(19 * z + 5 * Math.cos(8 * x)) * Math.sin(17 * y);
    // longitudinal fissure between hemispheres (top half)
    d -= 0.28 * Math.exp(-((x / 0.06) ** 2)) * THREE.MathUtils.smoothstep(y, -0.2, 0.4);
    // flatter underside, temporal bulge
    let yy = y;
    if (y < -0.35) yy = -0.35 + (y + 0.35) * 0.55;
    const r = 1 + d;
    p.setXYZ(i, x * r * 1.05, yy * r * 0.88, z * r * 1.32);
  }
  g.computeVertexNormals();
  brainGeo = g;
  return g;
};

const hippoCurve = (side: number) =>
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42 * side, -0.38, 0.22),
    new THREE.Vector3(0.48 * side, -0.36, -0.08),
    new THREE.Vector3(0.46 * side, -0.24, -0.42),
    new THREE.Vector3(0.36 * side, -0.02, -0.62),
    new THREE.Vector3(0.22 * side, 0.12, -0.55),
  ]);

export const AMYGDALA_POS = (side: number) => new THREE.Vector3(0.42 * side, -0.4, 0.32);
export const getHippoCurve = hippoCurve;

export const Brain: React.FC<{
  color?: string;
  intensity?: number;
  coreOpacity?: number;
  /** 0..1 glow of amygdala + hippocampus (conceptual highlight) */
  limbic?: number;
  pulse?: number;
  rotationY?: number;
  position?: [number, number, number];
  scale?: number;
}> = ({
  color = "#7fb8ff",
  intensity = 1.5,
  coreOpacity = 0.18,
  limbic = 0,
  pulse = 0,
  rotationY = 0,
  position = [0, 0, 0],
  scale = 1,
}) => {
  const geo = getBrainGeometry();
  const tubes = useMemo(
    () => [-1, 1].map((s) => new THREE.TubeGeometry(hippoCurve(s), 64, 0.055, 12, false)),
    [],
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* inner tissue */}
      <mesh geometry={geo} scale={0.985}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.15}
          roughness={0.5}
          transparent
          opacity={coreOpacity}
          depthWrite={false}
        />
      </mesh>
      {/* holographic rim */}
      <mesh geometry={geo}>
        <FresnelMaterial color={color} power={2.0} intensity={intensity} />
      </mesh>
      {/* brain stem */}
      <mesh position={[0, -0.78, -0.35]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.11, 0.7, 24]} />
        <FresnelMaterial color={color} power={1.6} intensity={intensity * 0.8} />
      </mesh>
      {/* cerebellum */}
      <mesh position={[0, -0.5, -0.95]} scale={[0.55, 0.3, 0.32]}>
        <sphereGeometry args={[1, 48, 32]} />
        <FresnelMaterial color={color} power={1.8} intensity={intensity * 0.9} />
      </mesh>
      {limbic > 0
        ? [-1, 1].map((s, k) => (
            <group key={s}>
              <mesh position={AMYGDALA_POS(s)} scale={[0.1, 0.085, 0.13].map((q) => q * (1 + pulse * 0.25)) as [number, number, number]}>
                <sphereGeometry args={[1, 32, 24]} />
                <meshBasicMaterial color={new THREE.Color("#ff8a3d").multiplyScalar(0.5 + limbic * 1.2 + pulse)} toneMapped={false} transparent opacity={limbic} />
              </mesh>
              <mesh geometry={tubes[k]}>
                <meshBasicMaterial color={new THREE.Color("#4fc3ff").multiplyScalar(0.5 + limbic)} toneMapped={false} transparent opacity={limbic * 0.95} />
              </mesh>
            </group>
          ))
        : null}
    </group>
  );
};
