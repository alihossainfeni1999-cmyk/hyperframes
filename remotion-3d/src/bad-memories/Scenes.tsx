import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { AMYGDALA_POS, Brain, getHippoCurve } from "./Brain";
import { Cam, Particles, V3, clamp01, lerp, rng, smooth } from "./common";

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const Canvas: React.FC<{ bg: string; fog?: [number, number]; children: React.ReactNode }> = ({ bg, fog, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 40 }} gl={{ antialias: true }}>
      <color attach="background" args={[bg]} />
      {fog ? <fog attach="fog" args={[bg, fog[0], fog[1]]} /> : null}
      {children}
    </ThreeCanvas>
  );
};

const RED = new THREE.Color("#ff2d46");
const GOLD = new THREE.Color("#ffc44d");
const BLUE = new THREE.Color("#5ab4ff");

/* ---------- Shared: drifting dust in the background ---------- */
const Dust: React.FC<{ t: number; color: THREE.Color; count?: number; spread?: number; seed?: number }> = ({
  t,
  color,
  count = 260,
  spread = 14,
  seed = 7,
}) => {
  const base = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => [r(), r(), r(), r()]);
  }, [count, seed]);
  return (
    <Particles
      count={count}
      size={0.06}
      fn={(i) => {
        const [a, b, c, d] = base[i];
        return {
          p: [(a - 0.5) * spread, ((b + t * 0.02 * (0.5 + d)) % 1 - 0.5) * spread * 1.6, (c - 0.5) * spread - 3],
          c: color,
          a: 0.25 + 0.35 * Math.sin(t * 2 + d * 20) ** 2,
        };
      }}
    />
  );
};

/* ---------- Scene 1: the embarrassing memory replays ---------- */
export const S1Hook: React.FC = () => {
  const t = useT();
  const z = lerp(10, 7, smooth(t / 5));
  const beat = (t % 1.25) / 1.25; // a "replay" pulse every 1.25 s
  const shardScale = 0.75 * (1 + 0.12 * Math.exp(-beat * 6));
  const frags = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 700 }, () => [r(), r(), r(), r()]);
  }, []);
  return (
    <Canvas bg="#07040a" fog={[6, 18]}>
      <Cam pos={[Math.sin(t * 0.3) * 0.8, 0.3, z]} look={[0, 0.1, 0]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 0, 2.5]} intensity={40} color="#ff3a4a" />
      <pointLight position={[3, 4, -2]} intensity={60} color="#6b7bff" />
      <group rotation={[0.2 * Math.sin(t), t * 1.1, 0.15]} scale={shardScale}>
        <mesh scale={[0.62, 1.35, 0.62]}>
          <octahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial color="#ff1e3c" emissive="#b0001a" emissiveIntensity={1.4} roughness={0.08} metalness={0.1} clearcoat={1} flatShading transparent opacity={0.92} />
        </mesh>
        <mesh scale={[0.66, 1.42, 0.66]}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#ff8090" wireframe transparent opacity={0.5} />
        </mesh>
      </group>
      {/* shockwave ring on each replay */}
      <mesh rotation={[Math.PI / 2.3, 0, 0]} scale={0.8 + beat * 3.5}>
        <torusGeometry args={[1, 0.015, 8, 96]} />
        <meshBasicMaterial color="#ff3a55" transparent opacity={(1 - beat) * 0.9} toneMapped={false} />
      </mesh>
      {/* orbiting memory fragments (frames of the replayed moment) */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = t * 0.6 + (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 2.3, Math.sin(a * 1.3 + i) * 0.9, Math.sin(a) * 2.3]} rotation={[0, -a + Math.PI / 2, 0.1 * i]}>
            <mesh>
              <planeGeometry args={[0.8, 0.55]} />
              <meshBasicMaterial color="#3a0610" transparent opacity={0.75} side={THREE.DoubleSide} />
            </mesh>
            <mesh>
              <planeGeometry args={[0.86, 0.61]} />
              <meshBasicMaterial color="#ff3b52" wireframe toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <Particles
        count={frags.length}
        size={0.09}
        fn={(i) => {
          const [a, b, c, d] = frags[i];
          const life = (t * (0.35 + d * 0.3) + a) % 1;
          const th = b * Math.PI * 2;
          const ph = Math.acos(2 * c - 1);
          const r = 0.4 + life * 4.5;
          return {
            p: [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.8, r * Math.sin(ph) * Math.sin(th)],
            c: RED,
            a: (1 - life) * 1.2,
          };
        }}
      />
      <Dust t={t} color={new THREE.Color("#ff6070")} />
    </Canvas>
  );
};

/* ---------- Scene 2: negativity bias (symbolic) ---------- */
export const S2Bias: React.FC = () => {
  const t = useT();
  const seeds = useMemo(() => {
    const r = rng(21);
    return Array.from({ length: 900 }, () => [r(), r(), r(), r()]);
  }, []);
  const redMix = smooth(t / 3.5);
  const col = new THREE.Color("#7fb8ff").lerp(new THREE.Color("#ff4d6a"), redMix * 0.65);
  return (
    <Canvas bg="#05060f">
      <Cam pos={[Math.sin(t * 0.25 - 0.3) * 6.2, 0.9, Math.cos(t * 0.25 - 0.3) * 6.2]} look={[0, -0.1, 0]} />
      <ambientLight intensity={0.3} />
      <pointLight position={[2, 3, 3]} intensity={30} color="#ffffff" />
      <Brain color={`#${col.getHexString()}`} intensity={1.7} rotationY={0.3 + t * 0.12} position={[0, 0.1, 0]} />
      <Particles
        count={seeds.length}
        size={0.11}
        fn={(i) => {
          const [a, b, c, d] = seeds[i];
          const isRed = i % 4 !== 0; // 3 of 4 signals are "warnings" pulled inward
          const life = (t * (isRed ? 0.45 : 0.25) + a) % 1;
          const ang = b * Math.PI * 2 + life * (isRed ? 3 : 1);
          if (isRed) {
            const r = lerp(4.2, 0.6, life);
            return {
              p: [Math.cos(ang) * r, (c - 0.5) * 2.2 * (1 - life) + Math.sin(ang * 2) * 0.2, Math.sin(ang) * r],
              c: RED,
              a: 0.4 + life * 1.1,
            };
          }
          // gold signals drift past at a distance
          const r = 3.2 + d * 1.2;
          return {
            p: [Math.cos(ang) * r, (c - 0.5) * 3, Math.sin(ang) * r],
            c: GOLD,
            a: 0.45,
          };
        }}
      />
      <Dust t={t} color={BLUE} />
    </Canvas>
  );
};

/* ---------- Scene 3: early human senses danger in a forest ---------- */
const Person: React.FC<{ position: V3; rotationY?: number; color: string; skin?: string; headTilt?: number; scale?: number; crouch?: number }> = ({
  position,
  rotationY = 0,
  color,
  skin = "#b07a55",
  headTilt = 0,
  scale = 1,
  crouch = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <group rotation={[crouch, 0, 0]}>
      <mesh position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.28, 0.6, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.62, 0]} rotation={[headTilt, 0, 0]}>
        <sphereGeometry args={[0.24, 32, 24]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.34 * s, 1.0, 0.05]} rotation={[0.2, 0, 0.18 * s]}>
          <capsuleGeometry args={[0.08, 0.5, 6, 10]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
    </group>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0.13 * s, 0.35, 0]}>
        <capsuleGeometry args={[0.1, 0.55, 6, 10]} />
        <meshStandardMaterial color="#3a2a20" roughness={0.8} />
      </mesh>
    ))}
  </group>
);

export const S3Forest: React.FC = () => {
  const t = useT();
  const trees = useMemo(() => {
    const r = rng(33);
    const out: { x: number; z: number; h: number; s: number }[] = [];
    while (out.length < 90) {
      const x = (r() - 0.5) * 26;
      const z = -r() * 30 + 4;
      if (Math.abs(x) < 1.6 && z > -14) continue; // keep a clearing for the view
      out.push({ x, z, h: 2.5 + r() * 3.5, s: 0.6 + r() * 0.6 });
    }
    return out;
  }, []);
  const eyesOn = smooth((t - 1.6) / 0.5);
  const blink = Math.abs(Math.sin(t * 2.2)) < 0.08 ? 0.1 : 1;
  const alert = clamp01((t - 2.0) / 0.4);
  const camZ = lerp(9, 6.5, smooth(t / 5));
  return (
    <Canvas bg="#0d1f2a" fog={[6, 30]}>
      <Cam pos={[1.4, 2.4, camZ]} look={[-0.3, 1.2, -8]} />
      <ambientLight intensity={0.9} color="#7aa0ff" />
      <hemisphereLight args={["#9fc2ff", "#0c1f15", 1.2]} />
      <directionalLight position={[-4, 8, 2]} intensity={2.2} color="#bcd4ff" />
      <pointLight position={[0, 2, -9]} intensity={alert * 25} color="#ff3040" distance={12} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#173a28" roughness={1} />
      </mesh>
      {trees.map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]} rotation={[0, i, Math.sin(t * 0.8 + i) * 0.015]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.1 * tr.s, 0.16 * tr.s, 1, 6]} />
            <meshStandardMaterial color="#2a1c12" flatShading />
          </mesh>
          <mesh position={[0, 1 + tr.h / 2, 0]}>
            <coneGeometry args={[1.1 * tr.s, tr.h, 7]} />
            <meshStandardMaterial color="#1f6b45" flatShading roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* something watching from the dark */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.3 * s - 0.6, 1.4, -10]} scale={[1, blink, 1]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshBasicMaterial color={new THREE.Color("#ffd23a").multiplyScalar(3)} toneMapped={false} transparent opacity={eyesOn} />
        </mesh>
      ))}
      <Person position={[1.1, 0, 2.0]} rotationY={Math.PI + 0.12} color="#6a4a32" skin="#a0704c" crouch={-0.25 * alert} scale={0.9} />
      <Dust t={t} color={new THREE.Color("#a8ffcf")} spread={12} />
    </Canvas>
  );
};

/* ---------- Scene 4: amygdala + hippocampus (conceptual) ---------- */
export const S4Limbic: React.FC = () => {
  const t = useT();
  const curves = useMemo(() => [-1, 1].map((s) => getHippoCurve(s)), []);
  const on = smooth((t - 0.4) / 1.0);
  const pulse = Math.max(0, Math.sin(t * 4)) ** 4;
  const ang = lerp(-0.9, -0.25, smooth(t / 5));
  const dist = lerp(6.6, 5.4, smooth(t / 5));
  return (
    <Canvas bg="#040813">
      <Cam pos={[Math.sin(ang) * dist, 0.9, Math.cos(ang) * dist]} look={[0, -0.25, -0.1]} />
      <ambientLight intensity={0.3} />
      <Brain color="#5f7fd6" intensity={1.1} coreOpacity={0.08} limbic={on} pulse={pulse} rotationY={0} />
      <Particles
        count={160}
        size={0.12}
        fn={(i) => {
          const side = i % 2 ? 1 : -1;
          const u = (t * 0.55 + (i >> 1) / 80) % 1;
          const p = u < 0.15 ? AMYGDALA_POS(side).lerp(curves[i % 2].getPoint(0), u / 0.15) : curves[i % 2].getPoint((u - 0.15) / 0.85);
          return { p: [p.x, p.y, p.z], c: u < 0.15 ? new THREE.Color("#ffb070") : BLUE, a: on * (0.6 + 0.6 * Math.sin(u * Math.PI)) };
        }}
      />
      <Dust t={t} color={BLUE} count={160} />
    </Canvas>
  );
};

/* ---------- Scene 5: vivid is not the same as accurate ---------- */
const COLS = 24;
const ROWS = 32;
const pictureColor = (u: number, v: number) => {
  // a bright "remembered moment": sunset sky, sun, hills, a small figure
  const sky = new THREE.Color("#ff9a3d").lerp(new THREE.Color("#7a3cff"), v);
  const sun = Math.hypot(u - 0.62, v - 0.42) < 0.13;
  const hill = v < 0.3 + 0.08 * Math.sin(u * 7);
  const person = Math.abs(u - 0.3) < 0.035 && v > 0.27 && v < 0.42;
  if (person) return new THREE.Color("#1a1030");
  if (hill) return new THREE.Color("#2b1a4a").lerp(new THREE.Color("#3d2066"), v * 2);
  if (sun) return new THREE.Color("#fff1b0");
  return sky;
};

const MemoryGrid: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const r = rng(55);
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const cx = i % COLS;
      const cy = Math.floor(i / COLS);
      return {
        x: (cx - COLS / 2 + 0.5) * 0.12,
        y: (cy - ROWS / 2 + 0.5) * 0.12,
        col: pictureColor(cx / COLS, cy / ROWS),
        delay: r() * 2.2,
        change: r(),
        dir: new THREE.Vector3(r() - 0.5, r() - 0.2, r() * 1.5),
        spin: r() * 6,
      };
    });
  }, []);
  const colors = useMemo(() => new Float32Array(COLS * ROWS * 3), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const grey = useMemo(() => new THREE.Color("#5a6078"), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    data.forEach((d, i) => {
      const k = clamp01((t - 2.0 - d.delay) / 1.4); // drifting away
      const e = smooth(k);
      dummy.position.set(d.x + d.dir.x * e * 2.5, d.y + d.dir.y * e * 2.5, d.dir.z * e * 2.2);
      dummy.rotation.set(e * d.spin, e * d.spin * 0.7, 0);
      dummy.scale.setScalar(0.11 * (1 - e * 0.6));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      // details "change": some cells lose colour before drifting off
      const c = d.col.clone();
      const fade = clamp01((t - 1.2 - d.change * 2.5) / 0.8);
      c.lerp(grey, d.change > 0.55 ? fade : fade * 0.3);
      m.setColorAt(i, c.multiplyScalar(1.15));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COLS * ROWS]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 0.4]} />
      <meshBasicMaterial toneMapped={false} />
      <instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
    </instancedMesh>
  );
};

export const S5Vivid: React.FC = () => {
  const t = useT();
  const glow = 1 - smooth((t - 2.5) / 2);
  return (
    <Canvas bg="#0a0614">
      <Cam pos={[Math.sin(t * 0.18 - 0.25) * 8.5, 0.2 + t * 0.05, Math.cos(t * 0.18 - 0.25) * 8.5]} look={[0, 0, 0]} />
      <ambientLight intensity={1} />
      <MemoryGrid t={t} />
      {/* glowing frame around the memory */}
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[COLS * 0.12 + 0.3, ROWS * 0.12 + 0.3]} />
        <meshBasicMaterial color={new THREE.Color("#ffd27a").multiplyScalar(1.2)} toneMapped={false} transparent opacity={0.8 * glow} />
      </mesh>
      <Dust t={t} color={new THREE.Color("#c79bff")} />
    </Canvas>
  );
};

/* ---------- Scene 6: good memories last too ---------- */
export const S6Golden: React.FC = () => {
  const t = useT();
  const sparks = useMemo(() => {
    const r = rng(66);
    return Array.from({ length: 420 }, () => [r(), r(), r(), r()]);
  }, []);
  const flick = 1 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29);
  const people: { a: number; color: string; skin: string }[] = [
    { a: 0.2, color: "#2c3e66", skin: "#b07a55" },
    { a: 2.3, color: "#a8433a", skin: "#d9a07a" },
    { a: 4.2, color: "#3f7d5c", skin: "#7a4e35" },
  ];
  return (
    <Canvas bg="#120a04" fog={[6, 16]}>
      <Cam pos={[Math.sin(t * 0.22 + 0.6) * 8.5, 3.4, Math.cos(t * 0.22 + 0.6) * 8.5]} look={[0, 0.8, 0]} />
      <ambientLight intensity={0.25} color="#ffb070" />
      <pointLight position={[0, 0.8, 0]} intensity={45 * flick} color="#ffa040" distance={14} />
      <directionalLight position={[-5, 6, 4]} intensity={0.4} color="#ffd9a0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#2a1a0e" roughness={1} />
      </mesh>
      {/* campfire */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 2.4) * 0.12, 0.3 + i * 0.09, Math.cos(i * 2.4) * 0.12]} rotation={[t * 2 + i, t * 3 + i, 0]} scale={(0.32 - i * 0.05) * flick}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={new THREE.Color(i < 2 ? "#ff6a1a" : "#ffd04a").multiplyScalar(1.6)} toneMapped={false} transparent opacity={0.9} />
        </mesh>
      ))}
      {people.map((p, i) => {
        const laugh = Math.max(0, Math.sin(t * 7 + i * 1.7)) * smooth((t - 0.6 - i * 0.3) / 0.4);
        return (
          <group key={i} position={[0, laugh * 0.05, 0]}>
            <Person
              position={[Math.sin(p.a) * 1.9, 0, Math.cos(p.a) * 1.9]}
              rotationY={p.a + Math.PI}
              color={p.color}
              skin={p.skin}
              headTilt={-0.35 * laugh}
            />
          </group>
        );
      })}
      <Particles
        count={sparks.length}
        size={0.1}
        fn={(i) => {
          const [a, b, c, d] = sparks[i];
          const life = (t * (0.18 + d * 0.2) + a) % 1;
          const ang = b * Math.PI * 2 + life * 2;
          const r = 0.2 + c * 3.5 + life * 0.8;
          return { p: [Math.cos(ang) * r, life * 5, Math.sin(ang) * r], c: GOLD, a: Math.sin(life * Math.PI) * 1.1 };
        }}
      />
    </Canvas>
  );
};

/* ---------- Scene 7: balanced takeaway ---------- */
export const S7Balance: React.FC = () => {
  const t = useT();
  const seeds = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: 800 }, () => [r(), r(), r()]);
  }, []);
  const d = lerp(5.4, 7.4, smooth(t / 5));
  return (
    <Canvas bg="#06050f">
      <Cam pos={[Math.sin(t * 0.2) * d, 0.7, Math.cos(t * 0.2) * d]} look={[0, -0.15, 0]} />
      <ambientLight intensity={0.3} />
      <Brain color="#b9a8ff" intensity={1.6} rotationY={t * 0.2} position={[0, 0.05, 0]} />
      <Particles
        count={seeds.length}
        size={0.1}
        fn={(i) => {
          const [a, b, c] = seeds[i];
          const gold = i % 2 === 0;
          const tilt = gold ? 0.45 : -0.45;
          const ang = a * Math.PI * 2 + t * (gold ? 0.5 : -0.5);
          const r = 2.1 + b * 0.5;
          const x = Math.cos(ang) * r;
          const z = Math.sin(ang) * r;
          const y = (c - 0.5) * 0.25;
          return {
            p: [x, y * Math.cos(tilt) + z * Math.sin(tilt), z * Math.cos(tilt) - y * Math.sin(tilt)],
            c: gold ? GOLD : RED,
            a: 0.85,
          };
        }}
      />
      <Dust t={t} color={new THREE.Color("#d8c8ff")} />
    </Canvas>
  );
};

export const SCENES = [S1Hook, S2Bias, S3Forest, S4Limbic, S5Vivid, S6Golden, S7Balance];
