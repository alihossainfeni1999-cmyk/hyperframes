import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { Audio } from "@remotion/media";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";

/**
 * "Why Do You See Stars When You Stand Up Fast?" — full Short, built from
 * AI-generated stills (public/headrush) with cinematic motion, overlays,
 * word-by-word captions, voiceover and SFX.
 */

const FPS = 30;
const XF = 6; // crossfade frames between scenes

// Scene boundaries (frames), aligned to the voiceover sentences.
const SCENES = [
  { from: 0, to: 118 }, // 1 dizzy
  { from: 118, to: 237 }, // 2 body
  { from: 237, to: 328 }, // 3 neck
  { from: 328, to: 417 }, // 4 brain
  { from: 417, to: 568 }, // 5 POV
  { from: 568, to: 699 }, // 6 heart
  { from: 699, to: 918 }, // 7 calm
];
export const HEADRUSH_FRAMES = 918;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const img = (f: string) => staticFile(`headrush/${f}`);

export const HeadRushReal: React.FC = () => {
  const parts = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {SCENES.map((s, i) => {
        const C = parts[i];
        const start = Math.max(0, s.from - (i ? XF : 0));
        return (
          <Sequence key={i} from={start} durationInFrames={s.to - start}>
            <FadeIn frames={i ? XF : 0}>
              <C />
            </FadeIn>
          </Sequence>
        );
      })}
      <Flash at={SCENES[1].from} />
      <Flash at={SCENES[5].from} />
      <HookTitle />
      <WordCaptions src={img("captions.json")} />
      <Grain />
      <Audio src={img("voice_take1.mp3")} volume={1} />
      <Audio src={img("sfx.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- building blocks ---------------- */

const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  const o = frames ? interpolate(frame, [0, frames], [0, 1], clamp) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Full-frame still with Ken-Burns motion. */
const Still: React.FC<{
  src: string;
  scale: [number, number];
  x?: [number, number];
  y?: [number, number];
  rotate?: number;
  filter?: string;
  dur: number;
  style?: React.CSSProperties;
}> = ({ src, scale, x = [0, 0], y = [0, 0], rotate = 0, filter, dur, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const s = interpolate(p, [0, 1], scale);
  const tx = interpolate(p, [0, 1], x);
  const ty = interpolate(p, [0, 1], y);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${tx}%, ${ty}%) scale(${s}) rotate(${rotate}deg)`,
          filter,
          ...style,
        }}
      />
    </AbsoluteFill>
  );
};

const Vignette: React.FC<{ amount: number; inner?: number; cx?: number; cy?: number }> = ({
  amount,
  inner = 45,
  cx = 50,
  cy = 45,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse ${inner}% ${inner * 0.8}% at ${cx}% ${cy}%, rgba(0,0,0,0) 0%, rgba(0,0,0,${0.5 * amount}) 60%, rgba(0,0,0,${0.95 * amount}) 100%)`,
    }}
  />
);

const Sparkles: React.FC<{ count: number; cx: number; cy: number; spread: number; start?: number; seed: string }> = ({
  count,
  cx,
  cy,
  spread,
  start = 0,
  seed,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: count }).map((_, i) => {
        const s0 = start + random(`${seed}s${i}`) * 50;
        const life = 16 + random(`${seed}l${i}`) * 26;
        const local = (frame - s0) % (life + 8);
        if (frame < s0 || local > life) return null;
        const a = Math.sin((local / life) * Math.PI);
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const rad = random(`${seed}r${i}`) * spread;
        const x = cx * width + Math.cos(ang) * rad;
        const y = cy * height + Math.sin(ang) * rad * 0.9;
        const size = 16 + random(`${seed}z${i}`) * 44;
        const sz = size * (0.6 + a * 0.4);
        return (
          <svg
            key={i}
            width={sz}
            height={sz}
            viewBox="-10 -10 20 20"
            style={{
              position: "absolute",
              left: x - sz / 2,
              top: y - sz / 2,
              opacity: a,
              transform: `rotate(${frame * 2 + i * 20}deg)`,
              filter: "drop-shadow(0 0 8px rgba(190,220,255,0.95))",
            }}
          >
            <path d="M0,-10 Q1.2,-1.2 10,0 Q1.2,1.2 0,10 Q-1.2,1.2 -10,0 Q-1.2,-1.2 0,-10 Z" fill="#f4f8ff" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

const Glow: React.FC<{ x: number; y: number; r: number; color: string; opacity: number }> = ({ x, y, r, color, opacity }) => {
  const { width, height } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: x * width - r,
        top: y * height - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, rgba(0,0,0,0) 70%)`,
        opacity,
        mixBlendMode: "screen",
      }}
    />
  );
};

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 3, at, at + 7], [0, 0.9, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o }} />;
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`g${frame}`) * 1000);
  return (
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id={`n${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#n${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- scenes ---------------- */

const dur = (i: number) => SCENES[i].to - SCENES[i].from + XF;

// 1: he stands up too fast, the world goes dark
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const dizzy = interpolate(frame, [10, 70], [0, 1], clamp);
  const shakeX = Math.sin(t * 2.7) * 1.2 * dizzy;
  const blur = dizzy * (1.2 + Math.sin(t * 5) * 1.0);
  return (
    <AbsoluteFill>
      <Still
        src={img("dizzy.jpg")}
        dur={dur(0)}
        scale={[1.05, 1.22]}
        x={[0, -2]}
        y={[0, 4]}
        rotate={Math.sin(t * 2.2) * 1.6 * dizzy}
        filter={`blur(${Math.max(0, blur)}px) brightness(${1 - dizzy * 0.25})`}
        style={{ marginLeft: `${shakeX}%` }}
      />
      <Vignette amount={0.4 + dizzy * 0.6} inner={interpolate(dizzy, [0, 1], [80, 42])} cy={30} />
      <Sparkles count={22} cx={0.56} cy={0.24} spread={360} start={25} seed="s1" />
    </AbsoluteFill>
  );
};

// 2: gravity pulls blood down to the legs
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const fill = interpolate(frame, [0, 100], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Still src={img("body.jpg")} dur={dur(1)} scale={[1.2, 1.08]} y={[7, -4]} />
      {/* red blood cells streaming down both legs */}
      {[0.43, 0.575].map((lx, li) =>
        Array.from({ length: 16 }).map((_, i) => {
          const u = ((i / 16 + t * 0.35 + li * 0.03) % 1);
          const y = interpolate(u, [0, 1], [0.38, 0.97]) * height;
          const x = lx * width + Math.sin(u * 9 + i) * 6;
          const a = Math.sin(u * Math.PI) * (0.4 + fill * 0.6);
          return (
            <div
              key={`${li}-${i}`}
              style={{
                position: "absolute",
                left: x - 7,
                top: y - 7,
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "radial-gradient(circle, #ffd0d0 0%, #ff2a3d 45%, rgba(255,0,0,0) 75%)",
                opacity: a,
                mixBlendMode: "screen",
              }}
            />
          );
        }),
      )}
      <Glow x={0.5} y={0.82} r={330} color="rgba(255,40,50,0.55)" opacity={fill} />
      {/* gravity arrows */}
      {[0.12, 0.88].map((ax) =>
        [0, 1, 2].map((k) => {
          const u = (t * 0.55 + k / 3) % 1;
          return (
            <svg
              key={`${ax}-${k}`}
              width={70}
              height={70}
              viewBox="0 0 20 20"
              style={{
                position: "absolute",
                left: ax * width - 35,
                top: interpolate(u, [0, 1], [0.3, 0.75]) * height,
                opacity: Math.sin(u * Math.PI) * 0.9,
                filter: "drop-shadow(0 0 10px #4fc3ff)",
              }}
            >
              <path d="M3,6 L10,14 L17,6" fill="none" stroke="#7fd6ff" strokeWidth={3} strokeLinecap="round" />
            </svg>
          );
        }),
      )}
    </AbsoluteFill>
  );
};

// 3: less blood reaches the head (head area dims)
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [10, 85], [0, 0.6], clamp);
  return (
    <AbsoluteFill>
      <Still src={img("neck.jpg")} dur={dur(2)} scale={[1.05, 1.2]} y={[0, 6]} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, rgba(0,5,20,${dim}) 0%, rgba(0,5,20,${dim * 0.8}) 40%, rgba(0,0,0,0) 62%)`,
        }}
      />
      <Glow x={0.5} y={0.88} r={300} color="rgba(255,50,60,0.5)" opacity={0.5 + Math.sin(frame / 5) * 0.2} />
    </AbsoluteFill>
  );
};

// 4: brain and eyes need steady blood flow (flickering like a weak bulb)
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const flick = random(`f${Math.floor(frame / 3)}`);
  const b = flick < 0.18 ? 0.45 : 0.85 + Math.sin(frame / 3) * 0.08;
  return (
    <AbsoluteFill>
      <Still
        src={img("brain.jpg")}
        dur={dur(3)}
        scale={[1.1, 1.25]}
        rotate={interpolate(frame, [0, dur(3)], [-2, 2])}
        filter={`brightness(${b})`}
      />
      <Glow x={0.38} y={0.38} r={120} color="rgba(255,120,80,0.8)" opacity={flick < 0.18 ? 0.1 : 0.7} />
    </AbsoluteFill>
  );
};

// 5: his own eyes — vision dims, sparkles, dizzy
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const swayR = Math.sin(t * 1.8) * 3;
  const blur = 1 + Math.max(0, Math.sin(t * 2.4)) * 3;
  const tunnel = interpolate(frame, [0, 120], [0.5, 1], clamp);
  return (
    <AbsoluteFill>
      <Still src={img("pov.jpg")} dur={dur(4)} scale={[1.08, 1.2]} rotate={swayR} filter={`blur(${blur}px)`} />
      {/* double vision ghost */}
      <AbsoluteFill style={{ opacity: 0.32, mixBlendMode: "screen" }}>
        <Still
          src={img("pov.jpg")}
          dur={dur(4)}
          scale={[1.08, 1.2]}
          rotate={swayR}
          filter={`blur(${blur + 1}px)`}
          style={{ marginLeft: `${2.5 + Math.sin(t * 3) * 1.5}%` }}
        />
      </AbsoluteFill>
      <Vignette amount={tunnel} inner={interpolate(tunnel, [0.5, 1], [70, 38])} cy={45} />
      <Sparkles count={30} cx={0.5} cy={0.45} spread={480} seed="s5" />
    </AbsoluteFill>
  );
};

// 6: neck sensors notice, heart speeds up
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + SCENES[5].from / FPS; // absolute seconds
  // same beat schedule as the SFX (scripts/headrush_assets.py)
  let beat = 19.0;
  let interval = 0.85;
  let pulse = 0;
  while (beat < 23.3) {
    for (const [off, amp] of [
      [0, 1],
      [0.2, 0.6],
    ] as const) {
      const d = t - (beat + off);
      if (d >= 0 && d < 0.25) pulse = Math.max(pulse, amp * (1 - d / 0.25));
    }
    beat += interval;
    interval = Math.max(0.45, interval * 0.9);
  }
  const sensor = interpolate(frame, [10, 30], [0, 1], clamp) * (0.6 + Math.sin(frame / 3) * 0.4);
  return (
    <AbsoluteFill>
      <Still src={img("heart.jpg")} dur={dur(5)} scale={[1.18, 1.06]} y={[4, -2]} style={{ transformOrigin: "50% 70%" }} />
      <AbsoluteFill style={{ transform: `scale(${1 + pulse * 0.025})`, transformOrigin: "55% 70%" }}>
        <Glow x={0.56} y={0.7} r={360} color="rgba(255,40,40,0.75)" opacity={pulse} />
      </AbsoluteFill>
      <Glow x={0.385} y={0.255} r={70} color="rgba(255,210,90,1)" opacity={sensor} />
      <Glow x={0.615} y={0.255} r={70} color="rgba(255,210,90,1)" opacity={sensor} />
    </AbsoluteFill>
  );
};

// 7: it passes — calm, bright morning
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const warm = interpolate(frame, [0, 60], [0, 0.35], clamp);
  return (
    <AbsoluteFill>
      <Still src={img("room.jpg")} dur={dur(6)} scale={[1.2, 1.04]} y={[3, 0]} filter={`brightness(${interpolate(frame, [0, 40], [0.7, 1.03], clamp)})`} />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 70% 50% at 20% 15%, rgba(255,200,120,0.9) 0%, rgba(255,200,120,0) 70%)",
          mixBlendMode: "screen",
          opacity: warm,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- text ---------------- */

const HookTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const pop = spring({ frame: frame - 2, fps, config: { damping: 11, stiffness: 170 } });
  const o = interpolate(frame, [0, 3, 100, 112], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.1 }}>
      <div
        style={{
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 82,
          lineHeight: 1.05,
          textAlign: "center",
          color: "#ffd84d",
          WebkitTextStroke: "12px black",
          paintOrder: "stroke",
          maxWidth: 920,
          opacity: o,
          transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
        }}
      >
        WHY DO YOU SEE STARS? ✨
      </div>
    </AbsoluteFill>
  );
};

const WordCaptions: React.FC<{ src: string }> = ({ src }) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const [handle] = useState(() => delayRender("captions"));
  const { fps } = useVideoConfig();
  const load = useCallback(async () => {
    const res = await fetch(src);
    setCaptions((await res.json()) as Caption[]);
    continueRender(handle);
  }, [src, handle]);
  useEffect(() => {
    load();
  }, [load]);
  const pages = useMemo(
    () => (captions ? createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 900 }).pages : []),
    [captions],
  );
  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1] ?? null;
        const from = Math.round((page.startMs / 1000) * fps);
        const endMs = next ? next.startMs : page.startMs + page.durationMs;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, Math.round((endMs / 1000) * fps) - from)} layout="none">
            <CaptionPage page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const CaptionPage: React.FC<{ page: TikTokPage }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const timeMs = (frame / fps) * 1000 + page.startMs;
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 5 });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.64 }}>
      <div
        style={{
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 96,
          textAlign: "center",
          lineHeight: 1.1,
          maxWidth: 900,
          color: "white",
          textTransform: "uppercase",
          WebkitTextStroke: "12px black",
          paintOrder: "stroke",
          textShadow: "0 8px 24px rgba(0,0,0,0.5)",
          transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
        }}
      >
        {page.tokens.map((tk) => {
          const active = tk.fromMs <= timeMs && tk.toMs > timeMs;
          return (
            <span key={tk.fromMs} style={{ color: active ? "#ffd84d" : "white", whiteSpace: "pre-wrap" }}>
              {tk.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
