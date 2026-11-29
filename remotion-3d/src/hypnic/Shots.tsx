import { Line } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import {
  Bedroom,
  Cam,
  Foot,
  LYING,
  PERSON_POS,
  Person,
  RELAXED,
  type Pose,
  type V3,
  clamp01,
  lerp,
  lerpV,
  ramp,
  rand,
  useClockTexture,
} from "./three-kit";
import { SHOTS, T_KICK, T_SPARK, wordTime } from "./timing";

/** Absolute time (s) inside a <Sequence from={start}> */
const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};

const Canvas: React.FC<{ children: React.ReactNode; bg?: string; fog?: [number, number] }> = ({ children, bg = "#060912", fog }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }}>
      <color attach="background" args={[bg]} />
      {fog ? <fog attach="fog" args={[bg, fog[0], fog[1]]} /> : null}
      {children}
    </ThreeCanvas>
  );
};

// Right ankle position in world space for a lying person (forward kinematics).
const ankleWorld = (pose: Pose): V3 => {
  const th = pose.hipR;
  const kx = Math.sin(th) * 0.45;
  const ky = -0.04 - Math.cos(th) * 0.45;
  const sh = th - pose.kneeR;
  const ax = kx + Math.sin(sh) * 0.45;
  const ay = ky - Math.cos(sh) * 0.45;
  return [PERSON_POS[0] - ay, PERSON_POS[1] + ax, 0.095];
};

const NightLights: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    <ambientLight intensity={0.22 * k} color="#8fa6d8" />
    <hemisphereLight args={["#4a6db0", "#0b0f1a", 0.35 * k]} />
    <directionalLight position={[2.5, 4, 3]} intensity={1.6 * k} color="#9cc0ff" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[1.2, 1.9, -1.2]} intensity={3 * k} color="#5c8fe0" distance={6} />
  </>
);

// Match-cut framing: offset of the camera from its target (stairs space).
const STAIR_OFF: V3 = [0.12, 0.32, 1.45];
const STAIR_TGT = 0.17; // target sits this far above the ankle -> foot in lower half

// ---------------------------------------------------------------- 1. Stairs
export const StairsShot: React.FC = () => {
  const t = useT(SHOTS.stairs[0]);
  // foot slides forward then drops off the edge
  const slide = ramp(t, 0.0, 0.42);
  const drop = clamp01((t - 0.38) / 0.72);
  const ax = lerp(-0.28, 0.2, slide) + drop * 0.12;
  const ay = 0.09 - 0.45 * drop * drop;
  const ankle = -0.9 * ramp(t, 0.35, 1.05); // toes tip down as it falls
  // camera follows the ankle; offset mirrored exactly in the bed shot for the match cut
  const follow = ramp(t, 0.15, 1.1);
  const camTarget: V3 = [lerp(-0.02, ax, follow), lerp(0.16, ay, follow) + STAIR_TGT, 0];
  return (
    <Canvas bg="#060912" fog={[1.6, 5]}>
      <Cam pos={[camTarget[0] + STAIR_OFF[0], camTarget[1] + STAIR_OFF[1], STAIR_OFF[2]]} target={camTarget} fov={42} />
      <ambientLight intensity={0.35} color="#8fa6d8" />
      <hemisphereLight args={["#5d7fc0", "#0b0f1a", 0.6]} />
      <directionalLight position={[-1.2, 2.5, 2.2]} intensity={2.6} color="#b4ccff" castShadow />
      <pointLight position={[0.9, 0.9, -0.8]} intensity={6} color="#4f7fd6" distance={4} />
      <spotLight position={[-0.6, 0.6, -0.9]} intensity={8} angle={0.6} penumbra={0.8} color="#7aa6ff" distance={3} />
      {/* steps descending toward +x */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.3 - 0.75, -i * 0.2 - 0.6, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.5, 1.2, 1.4]} />
          <meshStandardMaterial color="#737d90" roughness={0.9} />
        </mesh>
      ))}
      {/* edge highlight */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.3, -i * 0.2 - 0.004, 0]}>
          <boxGeometry args={[0.012, 0.012, 1.4]} />
          <meshBasicMaterial color="#9fb7e0" />
        </mesh>
      ))}
      {/* shin + foot, with a faint motion-blur ghost */}
      {[0, 1, 2].map((g) => {
        const lag = g * 0.03;
        const d2 = clamp01((t - lag - 0.38) / 0.72);
        const gy = 0.09 - 0.45 * d2 * d2;
        return (
          <group key={g} position={[ax - g * 0.004, g === 0 ? ay : gy, 0]} visible={g === 0 || drop > 0.05}>
            <mesh position={[0, 0.26, 0]}>
              <capsuleGeometry args={[0.058, 0.4, 6, 14]} />
              <meshStandardMaterial color="#3d4f86" transparent={g > 0} opacity={g === 0 ? 1 : 0.18} />
            </mesh>
            <group rotation={[0, 0, ankle]}>
              <Foot />
            </group>
          </group>
        );
      })}
    </Canvas>
  );
};

// ---------------------------------------------------------------- 2. Bed close-up (match cut)
export const BedCloseShot: React.FC = () => {
  const t = useT(SHOTS.bedClose[0]);
  const lt = t - SHOTS.bedClose[0];
  // jerk in 4-5 frames, then settle
  const jerk = lt < 0.15 ? Math.sin((lt / 0.15) * Math.PI * 0.5) : Math.exp(-(lt - 0.15) * 6) * Math.cos((lt - 0.15) * 18);
  const pose: Pose = { ...RELAXED, hipR: RELAXED.hipR + 0.35 * jerk, kneeR: RELAXED.kneeR + 0.25 * jerk, ankleR: RELAXED.ankleR - 0.3 * jerk };
  const base = ankleWorld(RELAXED);
  // framing that matches the stairs cut: screen-up = world -x (shin), screen-right = +y (toes)
  const roll = ramp(lt, 0.55, 1.6);
  const pull = ramp(lt, 0.5, 2.9);
  const up = lerpV([-1, 0, 0], [0, 1, 0], roll);
  const shake = lt < 0.3 ? (1 - lt / 0.3) * 0.02 : 0;
  const tClose: V3 = [base[0] - STAIR_TGT, base[1], 0];
  const target = lerpV(tClose, [0.35, 0.62, 0], pull);
  const pos = lerpV([tClose[0] - STAIR_OFF[1], tClose[1] + STAIR_OFF[0], STAIR_OFF[2]], [1.4, 1.75, 1.75], pull);
  pos[0] += Math.sin(lt * 90) * shake;
  pos[1] += Math.cos(lt * 77) * shake;
  return (
    <Canvas bg="#070a14" fog={[2, 8]}>
      <Cam pos={pos} target={target} up={up} fov={42} />
      <NightLights k={1.5} />
      <Bedroom />
      <group position={PERSON_POS} rotation={LYING}>
        <Person pose={pose} blanket={1} />
      </group>
    </Canvas>
  );
};

// ---------------------------------------------------------------- 3. Bedroom: kick + eyes open
export const BedroomShot: React.FC = () => {
  const t = useT(SHOTS.bedroom[0]);
  const k = t - T_KICK;
  const jerk = k < 0 ? 0 : k < 0.13 ? Math.sin((k / 0.13) * Math.PI * 0.5) : Math.exp(-(k - 0.13) * 5) * Math.cos((k - 0.13) * 16);
  const pose: Pose = {
    ...RELAXED,
    hipR: RELAXED.hipR + 0.55 * jerk,
    kneeR: RELAXED.kneeR + 0.35 * jerk,
    hipL: RELAXED.hipL + 0.12 * jerk,
    ankleR: RELAXED.ankleR - 0.3 * jerk,
  };
  const eyes = ramp(t, T_KICK + 0.35, T_KICK + 0.5);
  const pan = ramp(t, T_KICK + 0.12, T_KICK + 0.55);
  const drift = ramp(t, 4.0, T_KICK);
  const footCam = lerpV([1.85, 1.45, 1.25], [1.6, 1.3, 1.05], drift);
  const footTarget: V3 = [0.75, 0.62, 0.05];
  const faceCam: V3 = [-0.25, 1.2, 0.75];
  const faceTarget: V3 = [-0.8, 0.66, 0.0];
  const shake = Math.max(0, 1 - Math.abs(k) / 0.35) * 0.015 * (k > 0 ? 1 : 0);
  const pos = lerpV(footCam, faceCam, pan);
  pos[1] += Math.sin(t * 80) * shake;
  return (
    <Canvas bg="#070a14" fog={[2.5, 9]}>
      <Cam pos={pos} target={lerpV(footTarget, faceTarget, pan)} fov={lerp(44, 34, pan)} />
      <NightLights k={1.35} />
      <Bedroom />
      <group position={PERSON_POS} rotation={LYING}>
        <Person pose={pose} eyes={eyes} blanket={1} />
      </group>
    </Canvas>
  );
};

// ---------------------------------------------------------------- shared x-ray internals
const BRAINSTEM: V3 = [PERSON_POS[0] - 0.68, PERSON_POS[1] - 0.025, 0];
const toWorld = (lx: number, ly: number, z = 0): V3 => [PERSON_POS[0] - ly, PERSON_POS[1] + lx, z];

// nerve path: brainstem -> down the spine -> right hip -> thigh -> knee -> calf
const NERVE_PATH: V3[] = [
  toWorld(-0.03, 0.7),
  toWorld(-0.07, 0.55),
  toWorld(-0.08, 0.3),
  toWorld(-0.07, 0.05),
  toWorld(-0.02, -0.06, 0.07),
  toWorld(0.01, -0.3, 0.095),
  toWorld(0.03, -0.5, 0.095),
  toWorld(0.02, -0.75, 0.095),
];
const nerveCurve = new THREE.CatmullRomCurve3(NERVE_PATH.map((p) => new THREE.Vector3(...p)));

const Brain: React.FC<{ glow: number; k: number }> = ({ glow, k }) => (
  <group>
    {/* brain mass inside the head */}
    <mesh position={toWorld(0.0, 0.82)}>
      <sphereGeometry args={[0.105, 24, 18]} />
      <meshStandardMaterial color="#9fdcff" emissive="#3a8cc4" emissiveIntensity={0.6} transparent opacity={0.35 * k} depthWrite={false} />
    </mesh>
    {/* brainstem */}
    <mesh position={BRAINSTEM} rotation={[0, 0, Math.PI / 2 - 0.25]}>
      <capsuleGeometry args={[0.014, 0.055, 6, 12]} />
      <meshStandardMaterial color="#ffc46b" emissive="#ffae3d" emissiveIntensity={0.4 + glow * 2.6} transparent opacity={k} />
    </mesh>
    <pointLight position={BRAINSTEM} intensity={glow * 1.8} color="#ffb04a" distance={0.6} />
  </group>
);

const Spine: React.FC<{ k: number }> = ({ k }) => {
  const pts = useMemo(() => nerveCurve.getPoints(80), []);
  return <Line points={pts} color="#8fe3ff" lineWidth={3} transparent opacity={0.85 * k} />;
};

/** Small glowing pulses travelling down the nerve path. */
const Pulses: React.FC<{ t: number; from: number; count?: number; k: number }> = ({ t, from, count = 5, k }) => (
  <group>
    {Array.from({ length: count }).map((_, i) => {
      const u = (t - from - i * 0.55) / 1.6;
      if (u < 0 || u > 1) return null;
      const p = nerveCurve.getPointAt(u);
      const amber = i % 2 === 1;
      return (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.018, 12, 10]} />
          <meshBasicMaterial color={amber ? "#ffc46b" : "#a8ecff"} transparent opacity={k} />
        </mesh>
      );
    })}
  </group>
);

/** Thigh muscle spindle (right leg) */
const ThighMuscle: React.FC<{ relax: number; k: number }> = ({ relax, k }) => {
  const c = toWorld(0.025, -0.27, 0.095);
  return (
    <group position={c} rotation={[0, 0, Math.PI / 2 + 0.1]} scale={[1 - 0.08 * relax, 1 + 0.06 * relax, 1 - 0.08 * relax]}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03]}>
            <capsuleGeometry args={[0.022, 0.26, 4, 10]} />
            <meshStandardMaterial
              color={new THREE.Color("#ff8a6a").lerp(new THREE.Color("#7fb6d8"), relax * 0.6)}
              emissive="#ff6a4a"
              emissiveIntensity={0.5 * (1 - relax)}
              transparent
              opacity={0.75 * k}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Branching nerve network around the brainstem */
const NerveNet: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const branches = useMemo(() => {
    return Array.from({ length: 26 }).map((_, i) => {
      const pts: THREE.Vector3[] = [];
      const p = new THREE.Vector3(...BRAINSTEM);
      const dir = new THREE.Vector3(rand(i) - 0.5, rand(i + 9) - 0.5, rand(i + 17) - 0.5).normalize();
      for (let s = 0; s < 8; s++) {
        pts.push(p.clone());
        dir.add(new THREE.Vector3(rand(i * 7 + s) - 0.5, rand(i * 5 + s + 3) - 0.5, rand(i * 3 + s + 11) - 0.5).multiplyScalar(0.8)).normalize();
        p.addScaledVector(dir, 0.035 + rand(i + s) * 0.035);
      }
      return pts;
    });
  }, []);
  return (
    <group>
      {branches.map((pts, i) => {
        const phase = (t * 1.3 + rand(i + 40) * 3) % 3;
        const lit = phase < 0.35 ? 1 - phase / 0.35 : 0;
        const amber = i % 3 === 0;
        return (
          <Line
            key={i}
            points={pts}
            color={lit > 0 ? (amber ? "#ffc46b" : "#bff1ff") : "#4f9cc8"}
            lineWidth={1.5 + lit * 2}
            transparent
            opacity={(0.45 + 0.55 * lit) * k}
          />
        );
      })}
    </group>
  );
};

const XrayLights: React.FC = () => (
  <>
    <ambientLight intensity={0.35} color="#8fb8ff" />
    <directionalLight position={[1, 3, 2]} intensity={1.0} color="#bcd6ff" />
  </>
);

// ---------------------------------------------------------------- 4. X-ray reveal + zoom to brainstem
export const XrayShot: React.FC = () => {
  const t = useT(SHOTS.xray[0]);
  const xray = ramp(t, 8.65, 9.4);
  const zoom = ramp(t, 9.0, 13.6);
  const glow = ramp(t, wordTime("hypnic", 8.6) - 0.2, wordTime("hypnic", 8.6) + 0.6);
  const pos = lerpV([0.9, 2.6, 2.1], [-0.42, 1.25, 0.62], zoom);
  const target = lerpV([-0.15, 0.62, 0], BRAINSTEM, zoom);
  const scan = (t - 8.6) / 0.8; // scan line sweeping the body
  return (
    <Canvas bg="#04070f" fog={[2, 9]}>
      <Cam pos={pos} target={target} fov={lerp(40, 36, zoom)} />
      <NightLights k={1 - xray * 0.6} />
      <XrayLights />
      {xray < 0.6 ? <Bedroom dim={1 - xray} /> : null}
      <group position={PERSON_POS} rotation={LYING}>
        <Person xray={xray} blanket={1 - xray} />
      </group>
      <Brain glow={glow} k={xray} />
      <Spine k={xray} />
      {scan > 0 && scan < 1.2 ? (
        <mesh position={[lerp(1.1, -1.1, scan), 0.75, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.4, 0.6]} />
          <meshBasicMaterial color="#7fe0ff" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ) : null}
    </Canvas>
  );
};

// ---------------------------------------------------------------- 5. Nerve misfire -> tilt down to leg muscle
export const NervesShot: React.FC = () => {
  const t = useT(SHOTS.nerves[0]);
  const tTilt = wordTime("muscles", 18) - 1.6;
  const tilt = ramp(t, tTilt, tTilt + 2.0);
  const relax = ramp(t, wordTime("relax", 19) - 0.4, wordTime("relax", 19) + 0.8);
  const orbit = (t - SHOTS.nerves[0]) * 0.12;
  const headPos: V3 = [BRAINSTEM[0] + 0.2 + 0.15 * Math.sin(orbit), BRAINSTEM[1] + 0.55, 0.45 * Math.cos(orbit + 0.4)];
  const legTarget = toWorld(0.02, -0.28, 0.095);
  const legPos: V3 = [legTarget[0] + 0.12, legTarget[1] + 0.42, 0.5];
  const pos = lerpV(headPos, legPos, tilt);
  const target = lerpV(BRAINSTEM, legTarget, tilt);
  const misfire = wordTime("misfire", 16);
  const flash = Math.max(0, 1 - Math.abs(t - misfire - 0.1) / 0.35);
  return (
    <Canvas bg="#04070f" fog={[1.5, 6]}>
      <Cam pos={pos} target={target} fov={lerp(34, 40, tilt)} />
      <XrayLights />
      <group position={PERSON_POS} rotation={LYING}>
        <Person xray={1} />
      </group>
      <Brain glow={0.6 + flash * 0.8 + 0.2 * Math.sin(t * 6)} k={1} />
      <Spine k={1} />
      <NerveNet t={t} k={1 - tilt * 0.7} />
      <Pulses t={t} from={misfire - 0.2} count={8} k={1} />
      <ThighMuscle relax={relax} k={1} />
    </Canvas>
  );
};

// ---------------------------------------------------------------- 6. Muscle fibre close-up: relax -> reflex
export const MuscleShot: React.FC = () => {
  const t = useT(SHOTS.muscle[0]);
  const k = t - T_SPARK;
  const contract = k < 0 ? 0 : k < 0.12 ? k / 0.12 : Math.exp(-(k - 0.12) * 2.2);
  const relax = ramp(t, 21.9, 24.5) * (1 - clamp01(k * 8));
  const pull = ramp(t, T_SPARK + 0.2, SHOTS.muscle[1]);
  const fibers = useMemo(() => {
    const out: { y: number; z: number; r: number; ph: number }[] = [];
    for (let ring = 0; ring < 4; ring++) {
      const n = ring === 0 ? 1 : ring * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.3;
        out.push({ y: Math.cos(a) * ring * 0.11, z: Math.sin(a) * ring * 0.11, r: 0.05 + rand(out.length) * 0.012, ph: rand(out.length + 50) * 6 });
      }
    }
    return out;
  }, []);
  const sx = 1 + 0.12 * relax - 0.22 * contract;
  const sr = 1 - 0.05 * relax + 0.16 * contract;
  const pos: V3 = [lerp(0.7, 0.4, ramp(t, 21.8, 24)), lerp(0.25, 0.5, pull), lerp(1.35, 2.5, pull)];
  const shake = contract > 0.5 ? (contract - 0.5) * 0.04 : 0;
  pos[0] += Math.sin(t * 95) * shake;
  return (
    <Canvas bg="#05060d" fog={[1.5, 6]}>
      <Cam pos={pos} target={[0, 0, 0]} fov={40} />
      <ambientLight intensity={0.3} color="#9fb8ff" />
      <directionalLight position={[1, 2, 2]} intensity={1.6} color="#ffe2cf" />
      <pointLight position={[0, 0, 0.8]} intensity={contract * 6} color="#ffb04a" distance={3} />
      <pointLight position={[-1.5, 1, 1]} intensity={2} color="#5fb4ff" distance={5} />
      <group rotation={[0.35, -0.5, 0.1]} scale={[sx, sr, sr]}>
        {fibers.map((f, i) => {
          const wave = Math.sin(t * 2.2 + f.ph + f.y * 6) * 0.012 * (0.4 + relax);
          return (
            <mesh key={i} position={[0, f.y + wave, f.z]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[f.r, 1.5, 6, 14]} />
              <meshStandardMaterial
                color={new THREE.Color("#e0644f").lerp(new THREE.Color("#8fb3d6"), relax * 0.55)}
                emissive="#ff8a3d"
                emissiveIntensity={contract * 0.9}
                roughness={0.45}
              />
            </mesh>
          );
        })}
        {/* sheath */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.42, 1.5, 8, 24]} />
          <meshStandardMaterial color="#9fd8ff" transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {/* nerve ending delivering the signal */}
        <Line
          points={[
            [-0.2, 0.9, 0.3],
            [-0.1, 0.6, 0.25],
            [0, 0.42, 0.1],
          ]}
          color={contract > 0.1 ? "#ffd27a" : "#7fd4ff"}
          lineWidth={4}
        />
      </group>
    </Canvas>
  );
};

// ---------------------------------------------------------------- 7. Bedside: clock + coffee -> calm sleep
export const TableShot: React.FC = () => {
  const t = useT(SHOTS.table[0]);
  const clock = useClockTexture("11:30");
  const reveal = ramp(t, wordTime("sleep", 29) + 0.6, 33.2);
  const push = ramp(t, 27.74, 30.5);
  const table: V3 = [-1.0, 0.0, -0.95];
  const top = 0.62;
  const cup: V3 = [table[0] + 0.12, top, table[2] + 0.12];
  const clk: V3 = [table[0] - 0.13, top, table[2] - 0.02];
  const camA: V3 = lerpV([-0.3, 1.05, 0.25], [-0.55, 0.9, -0.3], push);
  const camB: V3 = [0.7, 1.7, 1.6];
  const pos = lerpV(camA, camB, reveal);
  const target = lerpV([table[0], top + 0.2, table[2]], [-0.35, 0.75, 0], reveal);
  const breathe = Math.sin(t * 1.4) * 0.01;
  // cup lands on the table at the start of the shot
  const land = ramp(t, 27.74, 28.15);
  return (
    <Canvas bg="#070a14" fog={[2.5, 9]}>
      <Cam pos={pos} target={target} fov={lerp(36, 42, reveal)} />
      <NightLights k={0.9} />
      <pointLight position={[table[0] + 0.1, top + 0.45, table[2] + 0.2]} intensity={1.4} color="#ffb070" distance={2} />
      <Bedroom />
      <group position={[PERSON_POS[0], PERSON_POS[1] + breathe, PERSON_POS[2]]} rotation={LYING}>
        <Person blanket={1} />
      </group>
      {/* bedside table */}
      <mesh position={[table[0], top / 2, table[2]]} castShadow receiveShadow>
        <boxGeometry args={[0.55, top, 0.45]} />
        <meshStandardMaterial color="#4a3a30" roughness={0.7} />
      </mesh>
      {/* clock */}
      <group position={clk}>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.24, 0.13, 0.08]} />
          <meshStandardMaterial color="#14161c" roughness={0.4} />
        </mesh>
        <mesh position={[0.0, 0.07, 0.041]}>
          <planeGeometry args={[0.21, 0.105]} />
          <meshBasicMaterial map={clock} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.07, 0.12]} intensity={0.35} color="#ff7a4a" distance={0.6} />
      </group>
      {/* coffee cup */}
      <group position={[cup[0], cup[1] + (1 - land) * 0.12, cup[2]]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.036, 0.09, 24, 1, true]} />
          <meshStandardMaterial color="#e9e4dc" roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.002, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.004, 24]} />
          <meshStandardMaterial color="#e9e4dc" />
        </mesh>
        <mesh position={[0, 0.078, 0]}>
          <cylinderGeometry args={[0.039, 0.039, 0.002, 24]} />
          <meshStandardMaterial color="#3b2216" roughness={0.2} />
        </mesh>
        <mesh position={[0.05, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.022, 0.007, 8, 16]} />
          <meshStandardMaterial color="#e9e4dc" roughness={0.35} />
        </mesh>
        {/* steam */}
        {Array.from({ length: 10 }).map((_, i) => {
          const u = ((t * 0.35 + i / 10) % 1) as number;
          return (
            <mesh key={i} position={[Math.sin(u * 7 + i) * 0.015, 0.09 + u * 0.22, Math.cos(u * 5 + i) * 0.01]}>
              <sphereGeometry args={[0.012 + u * 0.02, 10, 8]} />
              <meshBasicMaterial color="#dfe8f5" transparent opacity={0.22 * (1 - u)} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
    </Canvas>
  );
};
