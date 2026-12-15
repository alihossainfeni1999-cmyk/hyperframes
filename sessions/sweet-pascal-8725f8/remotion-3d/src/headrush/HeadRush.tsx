import { AbsoluteFill, Sequence, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HologramScene, LivingRoomScene } from "./Scenes3D";

/**
 * "Why Do You See Stars When You Stand Up Fast?" — first 10 seconds (test).
 * 0–5s  scene 1: stands up too fast, vision darkens, sparkles
 * 5–10s scene 2: hologram body, gravity pulls blood toward the legs
 */
export const SCENE = 150; // 5 s at 30 fps

export const HeadRush: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Sequence durationInFrames={SCENE}>
        <LivingRoomScene />
        <DizzyOverlay />
        <SceneCaption text="HEAD RUSH ✨" />
      </Sequence>
      <Sequence from={SCENE} durationInFrames={SCENE}>
        <HologramScene />
        <Scanlines />
        <SceneCaption text="GRAVITY PULLS ⬇️" />
      </Sequence>
      <FlashTransition at={SCENE} />
      <Grain />
    </AbsoluteFill>
  );
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Tunnel vision + twinkling stars around the head while he gets dizzy. */
const DizzyOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const dark = interpolate(frame, [40, 80, 140, 150], [0, 0.85, 0.75, 0.8], clamp);
  const inner = interpolate(dark, [0, 1], [70, 18]);
  const pulse = 1 + Math.sin(frame / 4) * 0.04 * dark;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${inner * pulse}% ${inner * 0.75 * pulse}% at 50% 40%, rgba(0,0,0,0) 0%, rgba(0,0,0,${0.55 * dark}) 55%, rgba(0,0,0,${0.97 * dark}) 100%)`,
        }}
      />
      {Array.from({ length: 34 }).map((_, i) => {
        const start = 50 + random(`s${i}`) * 70;
        const life = 18 + random(`l${i}`) * 24;
        const local = (frame - start) % (life + 10);
        if (frame < start || local > life) return null;
        const a = Math.sin((local / life) * Math.PI);
        const ang = random(`a${i}`) * Math.PI * 2;
        const rad = 120 + random(`r${i}`) * 380;
        const x = width / 2 + Math.cos(ang) * rad;
        const y = height * 0.4 + Math.sin(ang) * rad * 0.8;
        const size = 18 + random(`z${i}`) * 46;
        return <Star key={i} x={x} y={y} size={size * (0.6 + a * 0.4)} opacity={a} rot={frame * 2 + i * 20} />;
      })}
    </AbsoluteFill>
  );
};

const Star: React.FC<{ x: number; y: number; size: number; opacity: number; rot: number }> = ({
  x,
  y,
  size,
  opacity,
  rot,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="-10 -10 20 20"
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      opacity,
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(0 0 8px rgba(190,220,255,0.95))",
    }}
  >
    <path d="M0,-10 Q1.2,-1.2 10,0 Q1.2,1.2 0,10 Q-1.2,1.2 -10,0 Q-1.2,-1.2 0,-10 Z" fill="#f4f8ff" />
  </svg>
);

const Scanlines: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage: "repeating-linear-gradient(0deg, rgba(90,180,255,0.05) 0px, rgba(90,180,255,0.05) 2px, transparent 2px, transparent 6px)",
      mixBlendMode: "screen",
    }}
  />
);

const FlashTransition: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 4, at, at + 8], [0, 1, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o, pointerEvents: "none" }} />;
};

/** Subtle film grain for a cinematic feel (deterministic per frame). */
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`g${frame}`) * 1000);
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id={`n${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#n${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

const SceneCaption: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const pop = spring({ frame: frame - 4, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: height * 0.66 }}>
      <div
        style={{
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 108,
          color: "white",
          letterSpacing: 1,
          WebkitTextStroke: "14px black",
          paintOrder: "stroke",
          textShadow: "0 10px 30px rgba(0,0,0,0.6)",
          transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
          opacity: interpolate(frame, [0, 4], [0, 1], clamp),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
