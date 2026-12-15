import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { CaptionRow, RED, Word, YELLOW } from "../Caption";
import { Brain } from "./Brain";
import { MemoryTiles } from "./MemoryTiles";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Camera driven by the frame: slow push-in on the memory, then pull back and orbit the brain. */
const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const distance = interpolate(frame, [0, 140, 175, 300], [6.2, 5.0, 6.4, 5.6], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const orbit = interpolate(frame, [150, 300], [0, 0.9], clamp);
  camera.position.set(Math.sin(orbit) * distance, 0.25, Math.cos(orbit) * distance);
  camera.lookAt(0, 0.35, 0);
  return null;
};

/** Background dust: fixed random points that drift slowly with the frame. */
const Dust: React.FC<{ frame: number }> = ({ frame }) => {
  const geometry = useMemo(() => {
    const n = 700;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = (k: number) => {
        const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
        return x - Math.floor(x);
      };
      p[i * 3] = (r(1) - 0.5) * 14;
      p[i * 3 + 1] = (r(2) - 0.5) * 20;
      p[i * 3 + 2] = (r(3) - 0.5) * 10 - 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry} position={[0, frame * 0.002, 0]}>
      <pointsMaterial
        color="#ffd9a0"
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** 10-second demo made only with Remotion + Three.js (no AI images or video). */
export const MemoryDemo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const brainOpacity = interpolate(frame, [135, 170], [0, 1], clamp);
  // brain glows brighter as the tiles arrive, then pulses
  const glow =
    interpolate(frame, [160, 240], [0, 1], clamp) * (0.8 + 0.2 * Math.sin(frame / 5));

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 40%, #12343f 0%, #071a22 45%, #02070a 100%)",
      }}
    >
      <ThreeCanvas width={width} height={height} camera={{ fov: 42, near: 0.1, far: 100 }}>
        <CameraRig frame={frame} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} color="#ffd59a" />
        <pointLight position={[-4, 1, 2]} intensity={18} color="#2ad4ff" />
        <Dust frame={frame} />
        <MemoryTiles frame={frame} />
        <Brain opacity={brainOpacity} glow={glow} rotationY={frame * 0.004} />
      </ThreeCanvas>

      {/* narration: first two sentences of the Short */}
      <Audio name="Voice line 1" src={staticFile("audio/voiceover.mp3")} trimBefore={0} trimAfter={Math.round(3.45 * fps)} />
      <Audio
        name="Voice line 2"
        from={150}
        src={staticFile("audio/voiceover.mp3")}
        trimBefore={Math.round(3.45 * fps)}
        trimAfter={Math.round(7.37 * fps)}
      />
      <Audio
        name="Music"
        src={staticFile("audio/music.mp3")}
        volume={(f) =>
          interpolate(f, [0, 6, 100, 112, 144, 156, 262, 274, 285, 300], [0.11, 0.11, 0.11, 0.3, 0.3, 0.11, 0.11, 0.3, 0.3, 0], clamp)
        }
      />

      <Sequence name="Caption 1" durationInFrames={150}>
        <CaptionRow>
          <Word delay={4}>IS</Word>
          <Word delay={9}>IT</Word>
          <Word
            delay={14}
            color={RED}
            style={{
              rotate: `${interpolate(frame, [58, 60, 62, 64, 66, 68], [0, 7, -7, 5, -4, 0], clamp)}deg`,
            }}
          >
            REAL?
          </Word>
        </CaptionRow>
      </Sequence>
      <Sequence name="Caption 2" from={150} durationInFrames={150}>
        <CaptionRow>
          <Word delay={4}>NOT</Word>
          <Word delay={9}>A</Word>
          <Word delay={14} color={YELLOW}>
            VIDEO
          </Word>
        </CaptionRow>
      </Sequence>
    </AbsoluteFill>
  );
};
