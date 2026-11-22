import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * 3D scene. IMPORTANT: drive every animation from useCurrentFrame(), never from
 * r3f's useFrame / clocks — Remotion renders frames out of order and in parallel,
 * so animation must be a pure function of the frame number.
 */
export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const camDist = cameraDistance(width, height);

  // Pop-in of the hero object
  const intro = spring({ frame, fps, config: { damping: 12, stiffness: 90 } });
  const t = frame / fps;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 45 }}
      shadows
    >
      <CameraLookAt />
      <color attach="background" args={["#0b0d17"]} />
      <fog attach="fog" args={["#0b0d17", camDist, camDist + 10]} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} castShadow />
      <pointLight position={[-3, 2, -2]} intensity={25} color="#5b8cff" />
      <pointLight position={[3, -1, 2]} intensity={18} color="#ff5bb0" />

      {/* Hero object */}
      <mesh
        castShadow
        position={[0, 0.2 + Math.sin(t * 1.5) * 0.15, 0]}
        rotation={[t * 0.4, t * 0.7, 0]}
        scale={intro}
      >
        <torusKnotGeometry args={[1, 0.32, 220, 32]} />
        <meshStandardMaterial color="#e8ecff" metalness={0.6} roughness={0.2} />
      </mesh>

      {/* Orbiting satellites */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = t * 0.9 + (i / 5) * Math.PI * 2;
        const appear = spring({ frame: frame - 15 - i * 6, fps, config: { damping: 14 } });
        return (
          <mesh
            key={i}
            castShadow
            position={[Math.cos(a) * 2.4, Math.sin(a * 2) * 0.4, Math.sin(a) * 2.4]}
            scale={0.22 * appear}
          >
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 2 ? "#5b8cff" : "#ff5bb0"}
              emissive={i % 2 ? "#1a2a66" : "#661a44"}
              flatShading
            />
          </mesh>
        );
      })}

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial color="#141829" roughness={0.9} />
      </mesh>
    </ThreeCanvas>
  );
};

// Slow camera orbit around the origin, computed from the frame number.
const CameraLookAt: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const { width, height, durationInFrames } = useVideoConfig();
  useLayoutEffect(() => {
    const orbit = interpolate(frame, [0, durationInFrames], [0, Math.PI * 0.6]);
    const d = cameraDistance(width, height);
    camera.position.set(Math.sin(orbit) * d, 1.6, Math.cos(orbit) * d);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, camera, width, height, durationInFrames]);
  return null;
};

// Portrait frames have a narrower horizontal view, so the camera sits further back.
function cameraDistance(width: number, height: number) {
  return width > height ? 6 : 12;
}
