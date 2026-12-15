import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

// Everything 3D is driven by useCurrentFrame() so renders are deterministic.
// Never use useFrame() from R3F or requestAnimationFrame for animation.
export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  const scale = spring({frame, fps, config: {damping: 12}});
  const rotY = interpolate(frame, [0, 150], [0, Math.PI * 4]);
  const rotX = interpolate(frame, [0, 150], [0, Math.PI * 2]);

  return (
    <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 6], fov: 50}}>
      <color attach="background" args={['#0b1020']} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={2} />
      <mesh rotation={[rotX, rotY, 0]} scale={scale * 1.2}>
        <torusKnotGeometry args={[1, 0.35, 200, 32]} />
        <meshStandardMaterial color="#6ea8ff" metalness={0.6} roughness={0.25} />
      </mesh>
    </ThreeCanvas>
  );
};
