import React, { useMemo } from "react";
import * as THREE from "three";

/** Small deterministic PRNG so the brain looks identical on every render. */
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Point positions on two folded ellipsoids: a stylized (not anatomical) brain. */
const makeBrainPoints = (count: number) => {
  const rand = mulberry32(7);
  const positions = new Float32Array(count * 3);
  const cortex = Math.floor(count * 0.84);
  const cerebellum = Math.floor(count * 0.13);
  for (let i = cortex; i < count; i++) {
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    if (i < cortex + cerebellum) {
      // cerebellum: small ridged lobe at the back, underneath
      const ridge = 1 + 0.08 * Math.sin(22 * v);
      positions[i * 3] = Math.sin(v) * Math.cos(u) * 0.62 * ridge;
      positions[i * 3 + 1] = Math.cos(v) * 0.26 * ridge - 0.62;
      positions[i * 3 + 2] = Math.sin(v) * Math.sin(u) * 0.36 * ridge - 0.78;
    } else {
      // brain stem: short tapered column going down
      const t = rand();
      const r = 0.13 * (1 - t * 0.3) * Math.sqrt(rand());
      positions[i * 3] = Math.cos(u) * r;
      positions[i * 3 + 1] = -0.55 - t * 0.6;
      positions[i * 3 + 2] = Math.sin(u) * r - 0.35 - t * 0.12;
    }
  }
  for (let i = 0; i < cortex; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    // gyri: ripple the surface so it reads as folded tissue
    const fold = 1 + 0.07 * Math.sin(9 * u) * Math.sin(7 * v) + 0.04 * Math.sin(17 * v);
    const inner = 0.82 + 0.18 * Math.sqrt(rand()); // a little depth, mostly on the surface
    let x = Math.sin(v) * Math.cos(u) * 0.78 * fold * inner;
    const y = Math.cos(v) * 0.82 * fold * inner;
    const z = Math.sin(v) * Math.sin(u) * 1.15 * fold * inner;
    // flatten the inner wall of each hemisphere and leave a gap between them
    x = side > 0 ? Math.abs(x) * 0.95 + 0.06 : -Math.abs(x) * 0.95 - 0.06;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y * (y < 0 ? 0.8 : 1); // slightly flatter underside
    positions[i * 3 + 2] = z;
  }
  return positions;
};

export const Brain: React.FC<{ opacity: number; glow: number; rotationY: number }> = ({
  opacity,
  glow,
  rotationY,
}) => {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(makeBrainPoints(16000), 3));
    return g;
  }, []);

  return (
    // turned to its side profile (front of the brain to the right), slowly rotating
    <group rotation={[0.1, Math.PI / 2 - 0.45 + rotationY, 0]} position={[0, 0.6, 0]} scale={1.05}>
      {/* wide, faint halo layer */}
      <points geometry={geometry}>
        <pointsMaterial
          color="#1f9fc4"
          size={0.09}
          sizeAttenuation
          transparent
          opacity={opacity * (0.12 + glow * 0.18)}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* crisp neuron points */}
      <points geometry={geometry}>
        <pointsMaterial
          color={new THREE.Color("#7ff0ff").multiplyScalar(0.6 + glow * 0.7)}
          size={0.022}
          sizeAttenuation
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* soft inner glow */}
      <mesh scale={[0.9, 0.85, 1.25]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#1aa6c8"
          transparent
          opacity={opacity * (0.08 + glow * 0.12)}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
