import { createContext, useContext } from "react";
import * as THREE from "three";

/**
 * Stylized 3D character for Factomind 3D: young man, short dark brown hair,
 * navy T-shirt, grey joggers, white sneakers. Built from primitives so the
 * look is identical in every shot. All pose values are passed in, so the
 * caller drives them from useCurrentFrame().
 */

export type Pose = {
  /** Height of the hips above the floor (0.5 sitting, 0.97 standing). */
  pelvisY: number;
  /** Thigh rotation around X. -PI/2 = thighs forward (sitting), 0 = standing. */
  hip: number;
  /** Knee bend around X. PI/2 sitting, 0 standing. */
  knee: number;
  /** Forward lean of the upper body (radians). */
  lean: number;
  /** Sideways sway of the whole body (radians). */
  sway: number;
  /** 0 = right arm down, 1 = right hand on forehead. */
  handToHead: number;
  /** 1 = eyes open, 0 = closed. */
  eyesOpen: number;
};

export const STANDING: Pose = {
  pelvisY: 0.97,
  hip: 0,
  knee: 0,
  lean: 0,
  sway: 0,
  handToHead: 0,
  eyesOpen: 1,
};

type Look = "normal" | "hologram";
const LookContext = createContext<Look>("normal");

const COLORS = {
  skin: "#c68b62",
  hair: "#3a2416",
  shirt: "#1f3a6b",
  pants: "#5b6070",
  shoe: "#f2f2f2",
  eyeWhite: "#ffffff",
  pupil: "#2b1a10",
};

const Mat: React.FC<{ color: keyof typeof COLORS; roughness?: number }> = ({
  color,
  roughness = 0.55,
}) => {
  const look = useContext(LookContext);
  if (look === "hologram") {
    return (
      <meshPhysicalMaterial
        color="#7fd4ff"
        emissive="#1b6fae"
        emissiveIntensity={0.6}
        transparent
        opacity={0.16}
        roughness={0.1}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    );
  }
  return <meshStandardMaterial color={COLORS[color]} roughness={roughness} />;
};

const Limb: React.FC<{ r: number; len: number; color: keyof typeof COLORS }> = ({
  r,
  len,
  color,
}) => (
  <mesh position={[0, -len / 2, 0]}>
    <capsuleGeometry args={[r, len - r * 2, 8, 16]} />
    <Mat color={color} />
  </mesh>
);

const Leg: React.FC<{ side: 1 | -1; hip: number; knee: number }> = ({ side, hip, knee }) => (
  <group position={[side * 0.1, 0, 0]} rotation={[hip, 0, 0]}>
    <Limb r={0.085} len={0.46} color="pants" />
    <group position={[0, -0.44, 0]} rotation={[knee, 0, 0]}>
      <Limb r={0.075} len={0.46} color="pants" />
      <mesh position={[0, -0.47, 0.06]}>
        <boxGeometry args={[0.12, 0.08, 0.27]} />
        <Mat color="shoe" roughness={0.4} />
      </mesh>
    </group>
  </group>
);

const Arm: React.FC<{ side: 1 | -1; raise: number }> = ({ side, raise }) => {
  // raise 0 -> arm hanging, 1 -> hand on forehead (right arm only)
  const shoulderX = -1.75 * raise;
  const shoulderZ = side * (0.16 - 0.6 * raise) * -1;
  const elbow = -2.0 * raise - 0.1;
  return (
    <group position={[side * 0.27, 0.52, 0]} rotation={[shoulderX, 0, -shoulderZ]}>
      <Limb r={0.07} len={0.3} color="shirt" />
      <group position={[0, -0.3, 0]} rotation={[elbow, 0, 0]}>
        <Limb r={0.055} len={0.28} color="skin" />
        <mesh position={[0, -0.3, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <Mat color="skin" />
        </mesh>
      </group>
    </group>
  );
};

const Head: React.FC<{ eyesOpen: number }> = ({ eyesOpen }) => {
  const eyeY = Math.max(0.08, eyesOpen);
  return (
    <group position={[0, 0.8, 0]}>
      {/* neck */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.12, 16]} />
        <Mat color="skin" />
      </mesh>
      {/* head */}
      <mesh scale={[1, 1.08, 1]}>
        <sphereGeometry args={[0.17, 32, 32]} />
        <Mat color="skin" />
      </mesh>
      {/* ears */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.168, 0, -0.01]} scale={[0.4, 1, 0.7]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <Mat color="skin" />
        </mesh>
      ))}
      {/* hair cap */}
      <mesh position={[0, 0.03, -0.012]} rotation={[-0.35, 0, 0]} scale={[1.07, 1.1, 1.08]}>
        <sphereGeometry args={[0.17, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <Mat color="hair" roughness={0.8} />
      </mesh>
      {/* fringe */}
      <mesh position={[0, 0.11, 0.1]} rotation={[0.5, 0, 0]} scale={[1.6, 0.45, 0.8]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <Mat color="hair" roughness={0.8} />
      </mesh>
      {/* eyes */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.058, 0.015, 0.145]} scale={[1, eyeY, 1]}>
          <mesh>
            <sphereGeometry args={[0.03, 16, 16]} />
            <Mat color="eyeWhite" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <sphereGeometry args={[0.016, 16, 16]} />
            <Mat color="pupil" roughness={0.1} />
          </mesh>
        </group>
      ))}
      {/* brows */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.06, 0.065, 0.152]} rotation={[0, 0, s * -0.15]}>
          <boxGeometry args={[0.055, 0.012, 0.015]} />
          <Mat color="hair" />
        </mesh>
      ))}
      {/* nose */}
      <mesh position={[0, -0.02, 0.17]}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <Mat color="skin" />
      </mesh>
      {/* mouth */}
      <mesh position={[0, -0.075, 0.152]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.008, 0.035, 4, 8]} />
        <meshStandardMaterial color="#6b2d22" />
      </mesh>
    </group>
  );
};

export const Character: React.FC<{ pose: Pose; look?: Look }> = ({ pose, look = "normal" }) => {
  return (
    <LookContext.Provider value={look}>
      <group rotation={[0, 0, pose.sway]}>
        <group position={[0, pose.pelvisY, 0]}>
          {/* hips */}
          <mesh>
            <capsuleGeometry args={[0.13, 0.08, 8, 16]} />
            <Mat color="pants" />
          </mesh>
          <Leg side={1} hip={pose.hip} knee={pose.knee} />
          <Leg side={-1} hip={pose.hip} knee={pose.knee} />
          {/* upper body leans from the hips */}
          <group rotation={[pose.lean, 0, 0]}>
            <mesh position={[0, 0.3, 0]} scale={[1.15, 1, 0.75]}>
              <capsuleGeometry args={[0.18, 0.3, 8, 24]} />
              <Mat color="shirt" />
            </mesh>
            <Arm side={1} raise={0} />
            <Arm side={-1} raise={pose.handToHead} />
            <Head eyesOpen={pose.eyesOpen} />
          </group>
        </group>
      </group>
    </LookContext.Provider>
  );
};
