import { useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Character, STANDING, type Pose } from "./Character";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Sets the camera from plain numbers each frame (pure function of the frame). */
const Cam: React.FC<{
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll?: number;
}> = ({ pos, look, fov, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(...look);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

/* ------------------------------------------------------------------ */
/* Scene 1: living room, he stands up too fast                         */
/* ------------------------------------------------------------------ */

export const LivingRoomScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const stand = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 140 } });
  const dizzy = interpolate(frame, [45, 75], [0, 1], clamp);
  const sway = dizzy * Math.sin(t * 3.2) * 0.06;
  const pose: Pose = {
    pelvisY: interpolate(stand, [0, 1], [0.52, 0.97]),
    hip: interpolate(stand, [0, 1], [-Math.PI / 2, 0]),
    knee: interpolate(stand, [0, 1], [Math.PI / 2, 0]),
    lean: Math.sin(Math.min(stand, 1) * Math.PI) * 0.45 + dizzy * 0.05,
    sway,
    handToHead: interpolate(frame, [55, 80], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
    eyesOpen: interpolate(frame, [60, 75, 130, 140], [1, 0.25, 0.25, 0.5], clamp),
  };

  // Camera: wide on the couch, then pushes into his face as he gets dizzy.
  const push = interpolate(frame, [0, 40, 150], [0, 0.25, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const camPos: [number, number, number] = [
    interpolate(push, [0, 1], [1.1, 0.3]),
    interpolate(push, [0, 1], [1.25, 1.78]),
    interpolate(push, [0, 1], [4.4, 2.75]),
  ];
  const look: [number, number, number] = [0, interpolate(push, [0, 1], [0.95, 1.7]), 1.0];

  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
      <Cam pos={camPos} look={look} fov={interpolate(push, [0, 1], [42, 30])} roll={sway * 0.6} />
      <color attach="background" args={["#120d0b"]} />
      <fog attach="fog" args={["#120d0b", 5, 11]} />

      <ambientLight intensity={0.55} color="#ffd9b0" />
      <hemisphereLight args={["#9db8ff", "#3a271b", 0.6]} />
      {/* warm floor lamp, camera left */}
      <pointLight position={[-1.6, 1.9, 1.6]} intensity={9} distance={8} color="#ffb06a" />
      {/* cool window rim light from behind */}
      <directionalLight position={[2.5, 3, -3]} intensity={2.6} color="#7fa8ff" />
      {/* soft key on the face */}
      <spotLight position={[1.5, 2.6, 3.5]} angle={0.5} penumbra={0.8} intensity={30} color="#ffe6cc" />

      <Room />
      <group position={[0, 0, 0.9]}>
        <Character pose={pose} />
      </group>
    </ThreeCanvas>
  );
};

const Room: React.FC = () => (
  <group>
    {/* floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#3a271b" roughness={0.75} />
    </mesh>
    {/* rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 1.4]}>
      <circleGeometry args={[1.5, 48]} />
      <meshStandardMaterial color="#5c4b45" roughness={1} />
    </mesh>
    {/* back wall */}
    <mesh position={[0, 3, -0.6]}>
      <planeGeometry args={[20, 6]} />
      <meshStandardMaterial color="#2b2a33" roughness={0.95} />
    </mesh>
    {/* window glow on the wall */}
    <mesh position={[1.9, 2.0, -0.58]}>
      <planeGeometry args={[1.1, 1.5]} />
      <meshBasicMaterial color="#4a6aa8" />
    </mesh>
    <mesh position={[1.9, 2.0, -0.57]}>
      <boxGeometry args={[0.04, 1.5, 0.02]} />
      <meshStandardMaterial color="#1a1a22" />
    </mesh>
    {/* couch */}
    <group position={[0, 0, 0.35]}>
      <RoundedBox args={[2.3, 0.42, 0.95]} radius={0.08} position={[0, 0.26, 0]}>
        <meshStandardMaterial color="#6d6f78" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[2.3, 0.75, 0.25]} radius={0.08} position={[0, 0.72, -0.38]}>
        <meshStandardMaterial color="#666872" roughness={0.9} />
      </RoundedBox>
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.25, 0.62, 0.95]} radius={0.08} position={[s * 1.2, 0.36, 0]}>
          <meshStandardMaterial color="#62646d" roughness={0.9} />
        </RoundedBox>
      ))}
      {/* cushion */}
      <RoundedBox args={[0.45, 0.4, 0.14]} radius={0.06} position={[-0.75, 0.68, -0.18]} rotation={[0, 0.3, 0.1]}>
        <meshStandardMaterial color="#c9773a" roughness={0.9} />
      </RoundedBox>
    </group>
    {/* floor lamp */}
    <group position={[-1.6, 0, 1.2]}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.7, 8]} />
        <meshStandardMaterial color="#222" metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.16, 0.26, 0.3, 24, 1, true]} />
        <meshStandardMaterial color="#ffd8a8" emissive="#ffb06a" emissiveIntensity={1.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
    {/* side table + plant */}
    <group position={[1.6, 0, 0.6]}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.56, 24]} />
        <meshStandardMaterial color="#4a3426" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#3f7a4a" roughness={0.9} />
      </mesh>
    </group>
  </group>
);

/* ------------------------------------------------------------------ */
/* Scene 2: hologram body, blood flows down to the legs                */
/* ------------------------------------------------------------------ */

const HEART = new THREE.Vector3(0.04, 1.38, 0.06);

function useVesselCurves() {
  return useMemo(() => {
    const leg = (s: number) =>
      new THREE.CatmullRomCurve3([
        HEART.clone(),
        new THREE.Vector3(0.02, 1.15, 0.06),
        new THREE.Vector3(s * 0.04, 0.98, 0.07),
        new THREE.Vector3(s * 0.1, 0.8, 0.06),
        new THREE.Vector3(s * 0.11, 0.53, 0.05),
        new THREE.Vector3(s * 0.1, 0.25, 0.03),
        new THREE.Vector3(s * 0.1, 0.08, 0.08),
      ]);
    const arm = (s: number) =>
      new THREE.CatmullRomCurve3([
        HEART.clone(),
        new THREE.Vector3(s * 0.18, 1.45, 0.02),
        new THREE.Vector3(s * 0.3, 1.38, 0),
        new THREE.Vector3(s * 0.33, 1.1, 0),
        new THREE.Vector3(s * 0.34, 0.9, 0.02),
      ]);
    const head = new THREE.CatmullRomCurve3([
      HEART.clone(),
      new THREE.Vector3(0.03, 1.55, 0.05),
      new THREE.Vector3(0.04, 1.66, 0.06),
      new THREE.Vector3(0.0, 1.8, 0.05),
      new THREE.Vector3(-0.03, 1.88, 0.02),
    ]);
    return { legs: [leg(1), leg(-1)], arms: [arm(1), arm(-1)], head };
  }, []);
}

const Vessel: React.FC<{
  curve: THREE.CatmullRomCurve3;
  glow: number;
  radius?: number;
  flow: number;
  particles: number;
  reverse?: boolean;
}> = ({ curve, glow, radius = 0.014, flow, particles, reverse }) => {
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 64, radius, 8, false]} />
        <meshStandardMaterial color="#ff2a3d" emissive="#ff1a2e" emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      {/* blood cells streaming along the vessel */}
      {Array.from({ length: particles }).map((_, i) => {
        let u = (i / particles + flow) % 1;
        if (reverse) u = 1 - u;
        const p = curve.getPointAt(u);
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[radius * 1.25, 10, 10]} />
            <meshBasicMaterial color="#ff8a8a" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const HologramScene: React.FC = () => {
  const frame = useCurrentFrame(); // relative to scene start
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const curves = useVesselCurves();

  const appear = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 12 });
  const drain = interpolate(frame, [10, 130], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

  // camera tilts from chest/head down towards the legs
  const tilt = interpolate(frame, [0, 150], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const camPos: [number, number, number] = [
    interpolate(tilt, [0, 1], [0.7, -0.5]),
    interpolate(tilt, [0, 1], [1.55, 0.75]),
    interpolate(tilt, [0, 1], [3.1, 3.3]),
  ];
  const look: [number, number, number] = [0, interpolate(tilt, [0, 1], [1.35, 0.55]), 0];

  const flow = t * 0.55;

  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true }}>
      <Cam pos={camPos} look={look} fov={40} />
      <color attach="background" args={["#050a18"]} />
      <fog attach="fog" args={["#050a18", 3, 9]} />
      <ambientLight intensity={0.5} color="#8fb8ff" />
      <pointLight position={[0, 1.4, 1.5]} intensity={6} color="#ff3b4e" distance={4} />
      <directionalLight position={[-2, 3, 2]} intensity={1.2} color="#9cc8ff" />

      {/* holographic floor grid */}
      <gridHelper args={[8, 32, "#1e5aa8", "#0d2a55"]} position={[0, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[0.45, 0.5, 64]} />
        <meshBasicMaterial color="#3fa9ff" transparent opacity={0.6} />
      </mesh>

      <group scale={appear}>
        <Character pose={STANDING} look="hologram" />

        {/* heart */}
        <mesh position={HEART} scale={1 + Math.max(0, Math.sin(t * 7)) * 0.12}>
          <sphereGeometry args={[0.065, 24, 24]} />
          <meshStandardMaterial color="#ff2a3d" emissive="#ff1a2e" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>

        {/* legs fill up with blood: brighter + faster */}
        {curves.legs.map((c, i) => (
          <Vessel key={i} curve={c} glow={1 + drain * 3} flow={flow * (1 + drain)} particles={6 + Math.round(drain * 5)} radius={0.016 + drain * 0.006} />
        ))}
        {curves.arms.map((c, i) => (
          <Vessel key={i} curve={c} glow={1.2} flow={flow} particles={5} radius={0.011} />
        ))}
        {/* head vessel dims as blood drains away */}
        <Vessel curve={curves.head} glow={interpolate(drain, [0, 1], [2.5, 0.15])} flow={flow * (1 - drain * 0.8)} particles={Math.round(interpolate(drain, [0, 1], [6, 1]))} radius={0.013} />
      </group>

      {/* gravity arrows drifting down on both sides */}
      {[-0.75, 0.75].map((x) =>
        [0, 1, 2].map((k) => {
          const y = 1.9 - (((t * 0.6 + k / 3) % 1) * 1.6);
          const fade = Math.sin((((t * 0.6 + k / 3) % 1)) * Math.PI);
          return (
            <mesh key={`${x}-${k}`} position={[x, y, 0]} rotation={[Math.PI, 0, 0]} scale={appear}>
              <coneGeometry args={[0.07, 0.14, 4]} />
              <meshBasicMaterial color="#5cc8ff" transparent opacity={0.85 * fade} toneMapped={false} />
            </mesh>
          );
        }),
      )}
    </ThreeCanvas>
  );
};
