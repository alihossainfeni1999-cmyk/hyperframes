import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Body } from "./Body";
import { applyCam, camAt } from "./camera";
import { makeBackdropMaterial } from "./materials";
import { FPS, ShotId, TL, lerp, ramp, shotAt, smooth } from "./timeline";
import { Dust, Seal, Underwater, VesselWorld, Whale } from "./Worlds";

type World = "studio" | "shallow" | "deep" | "vessel";
const worldOf = (id: ShotId): World =>
  id === "A_plunge" ? "shallow" : id === "J2_seals" ? "deep" : id === "H_co2" || id === "F2_cells" ? "vessel" : "studio";

const BG: Record<World, [string, string, string]> = {
  studio: ["#0b1f3f", "#02050d", "#0e3a66"],
  shallow: ["#2a8fb3", "#031420", "#1f7fa6"],
  deep: ["#3aa6d0", "#010810", "#1a6c96"],
  vessel: ["#2a0008", "#080001", "#3a0410"],
};

/** Plunge: body lowers face-first through the surface (prone, head toward +z). */
const plungeY = (t: number) => lerp(0.2, -0.02, smooth(ramp(t, 0.0, 1.5)));

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl, size } = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    return pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl]);
  const id = shotAt(t).id;
  const w = worldOf(id);
  useLayoutEffect(() => {
    applyCam(camera as THREE.PerspectiveCamera, camAt(t), size.width, size.height);
    scene.environment = env;
    scene.environmentIntensity = w === "vessel" ? 0.15 : w === "studio" ? 0.45 : 0.3;
    scene.fog = w === "shallow" ? new THREE.FogExp2("#0d5574", 0.75) : w === "deep" ? new THREE.FogExp2("#0b4a6e", 0.075) : null;
  }, [t, camera, scene, env, size, w]);
  return null;
};

const Lights: React.FC<{ world: World; t: number }> = ({ world, t }) => {
  if (world === "vessel") return <ambientLight intensity={0.5} color="#ff9a9a" />;
  const water = world !== "studio";
  return (
    <>
      <hemisphereLight args={[water ? "#7fd8ff" : "#4a6fa8", water ? "#02121c" : "#05070e", water ? 1.1 : 0.7]} />
      <directionalLight position={water ? [0.3, 4, 0.6] : [2, 3, 3]} intensity={water ? 2.6 : 2.1} color={water ? "#bfefff" : "#ffffff"} />
      <directionalLight position={[-2.5, 1.5, -2.5]} intensity={water ? 1.2 : 2.6} color="#33d6ff" />
      <directionalLight position={[2.5, 0.8, -2]} intensity={water ? 0.3 : 1.6} color="#ff3346" />
      <directionalLight position={[-2, -1, 2]} intensity={0.5 + 0.1 * Math.sin(t)} color="#3a5cff" />
      {world === "shallow" ? <directionalLight position={[0.3, -3, 0.8]} intensity={2.2} color="#cfeeff" /> : null}
      {world === "shallow" ? <directionalLight position={[1.2, -1, 2.5]} intensity={1.0} color="#ffd2b8" /> : null}
    </>
  );
};

const Backdrop: React.FC<{ world: World }> = ({ world }) => {
  const m = useMemo(makeBackdropMaterial, []);
  const [a, b, c] = BG[world];
  m.uniforms.uTop.value.set(a);
  m.uniforms.uBottom.value.set(b);
  m.uniforms.uGlow.value.set(c);
  return (
    <mesh material={m} renderOrder={-1}>
      <sphereGeometry args={[150, 32, 16]} />
    </mesh>
  );
};

export const DiveScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const s = shotAt(t);
  const world = worldOf(s.id);

  // Body pose per shot
  let pose: { pos: [number, number, number]; rot: [number, number, number] } = { pos: [0, 0, 0], rot: [0, 0, 0] };
  if (s.id === "A_plunge") pose = { pos: [0, plungeY(t), 0], rot: [Math.PI / 2, 0, 0] };
  if (s.id === "J2_seals") pose = { pos: [0, -0.25 - (t - 37.95) * 0.03, -1.0 + (t - 37.95) * 0.22], rot: [Math.PI / 2 + 0.22, 0, 0.05 * Math.sin(t * 1.5)] };
  const faceWorld = new THREE.Vector3(0, -0.09 + plungeY(t), 1.57);

  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 35, near: 0.005, far: 400 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
      <Rig t={t} />
      <Backdrop world={world} />
      <Lights world={world} t={t} />
      {world !== "vessel" ? (
        <group position={pose.pos} rotation={pose.rot}>
          <Body t={t} height={height} />
        </group>
      ) : null}
      {world === "shallow" ? <Underwater t={t} surfaceY={0} center={[0, 1.57]} splashT={TL.splash} bubbleOrigin={faceWorld} /> : null}
      {world === "deep" ? (
        <>
          <Underwater t={t} surfaceY={5} center={[0, 0]} splashT={37.95} bubbleOrigin={new THREE.Vector3(0, -0.3, pose.pos[2] + 1.62)} deep />
          <Whale t={t} position={[lerp(5, -7, ramp(t, 37.95, 41.1)), 3.4, -9]} len={12} />
          <Seal t={t} position={[lerp(1.7, -2.2, ramp(t, 37.95, 41.1)), 1.1, -1.6]} len={1.6} heading={0.12} phase={0} />
          <Seal t={t} position={[lerp(2.8, -1.4, ramp(t, 38.2, 41.1)), 2.2, -3.4]} len={1.5} heading={-0.1} phase={1.7} />
        </>
      ) : null}
      {world === "vessel" ? <VesselWorld t={t} mode={s.id === "F2_cells" ? "cells" : "co2"} /> : null}
      {world === "studio" ? <Dust t={t} center={camAt(t).target} spread={s.id === "E1_limbs" || s.id === "J1_title" ? 3 : 0.8} /> : null}
    </ThreeCanvas>
  );
};
