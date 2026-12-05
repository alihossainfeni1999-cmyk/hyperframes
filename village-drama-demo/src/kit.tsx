import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);
export const W = 1080;
export const H = 1920;

export const SKIN = "#EBC9A2";
export const LINE = "#4A3423";
export const FONT = "'Hind Siliguri', 'Noto Sans Bengali', sans-serif";

export const FontFaces: React.FC = () => (
  <style>{`
@font-face{font-family:'Hind Siliguri';font-weight:600;src:url(${staticFile("fonts/hind-siliguri-bengali-600-normal.woff2")}) format('woff2');}
@font-face{font-family:'Hind Siliguri';font-weight:700;src:url(${staticFile("fonts/hind-siliguri-bengali-700-normal.woff2")}) format('woff2');}
@font-face{font-family:'Noto Sans Bengali';font-weight:800;src:url(${staticFile("fonts/noto-sans-bengali-bengali-800-normal.woff2")}) format('woff2');}
`}</style>
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (fr: number, a: number, b: number, v0: number, v1: number, easing?: (t: number) => number) =>
  interpolate(fr, [a, b], [v0, v1], { ...clamp, easing });
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/* ---------- Background set ----------
   Draws a 1280x720 set at `scale`, centred on set-x `focusX`, top at `top`.
   Bands above/below are filled with the set's own top/bottom colour so the
   flat stage extends seamlessly into the vertical frame. */
export const SetBg: React.FC<{
  name: string;
  scale: number;
  focusX: number;
  top: number;
  topColor: string;
  bottomColor: string;
  width?: number;
  height?: number;
  tint?: string;
  blur?: number;
  occludeFromY?: number; // set-px y: redraw everything below this on top (counter/desk occlusion)
  children?: React.ReactNode;
}> = ({ name, scale, focusX, top, topColor, bottomColor, width = W, height = H, tint, blur, children, occludeFromY }) => {
  const sw = 1280 * scale;
  const sh = 720 * scale;
  const left = width / 2 - focusX * scale;
  const img = (
    <Img
      src={staticFile(`sets/${name}.png`)}
      style={{ position: "absolute", left, top, width: sw, height: sh }}
    />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", width, height, filter: blur ? `blur(${blur}px)` : undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width, height: top + 2, background: topColor }} />
      <div style={{ position: "absolute", left: 0, top: top + sh - 2, width, height: height, background: bottomColor }} />
      {img}
      {tint ? <AbsoluteFill style={{ background: tint }} /> : null}
      {children}
      {occludeFromY !== undefined ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: top + occludeFromY * scale,
            width,
            height: height,
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile(`sets/${name}.png`)}
            style={{ position: "absolute", left, top: -occludeFromY * scale, width: sw, height: sh }}
          />
          <div style={{ position: "absolute", left: 0, top: sh - occludeFromY * scale - 2, width, height, background: bottomColor }} />
          {tint ? <div style={{ position: "absolute", inset: 0, background: tint }} /> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- Puppet: one locked PNG per pose + face-kit overlays ---------- */
export type Mouth = "none" | "talk" | "smile" | "sad" | "open";
export type Lids = "auto" | "half" | "closed" | "open";
export type Brows = "none" | "angry" | "worry" | "raise";

export const Puppet: React.FC<{
  pose: string; // file name in /chars
  x: number; // centre x
  footY: number; // y of the bottom of the image
  h: number; // rendered image height (900 src px)
  flip?: boolean;
  rotate?: number;
  mouth?: Mouth;
  talk?: [number, number]; // frames during which mouth flaps (overrides mouth)
  lids?: Lids;
  brows?: Brows;
  look?: [number, number]; // pupil offset in src px
  tears?: boolean;
  bob?: boolean;
  seed?: number;
  opacity?: number;
}> = ({
  pose,
  x,
  footY,
  h,
  flip,
  rotate = 0,
  mouth = "none",
  talk,
  lids = "auto",
  brows = "none",
  look,
  tears,
  bob = true,
  seed = 0,
  opacity = 1,
}) => {
  const fr = useCurrentFrame();
  const s = h / 900;
  const talking = talk && fr >= talk[0] && fr < talk[1];
  const breathe = bob ? Math.sin((fr + seed * 17) / 22) * 0.006 : 0;
  const speakBob = talking ? Math.abs(Math.sin(fr / 3.2)) * 6 : 0;
  // blink every ~4s (varied by seed), 4 frames long
  const period = 118 + seed * 23;
  const blink = lids === "auto" && (fr + seed * 41) % period < 4;
  const lidLevel = lids === "closed" || blink ? 1 : lids === "half" ? 0.5 : 0;
  const mouthNow: Mouth = talking ? (Math.floor(fr / 4) % 2 === 0 ? "open" : "talk") : mouth;

  const eyes = [
    { cx: 234, cy: 222 },
    { cx: 366, cy: 222 },
  ];
  const rx = 35;
  const ry = 42;
  const [lx, ly] = look ?? [0, 0];

  return (
    <div
      style={{
        position: "absolute",
        left: x - 300 * s,
        top: footY - h - speakBob,
        width: 600 * s,
        height: h,
        opacity,
        transform: `rotate(${rotate}deg) scaleX(${flip ? -1 : 1}) scaleY(${1 + breathe})`,
        transformOrigin: rotate ? "50% 50%" : "50% 100%",
      }}
    >
      <div style={{ width: 600, height: 900, transform: `scale(${s})`, transformOrigin: "0 0", position: "relative" }}>
        <Img src={staticFile(`chars/${pose}.png`)} style={{ position: "absolute", width: 600, height: 900 }} />
        <svg width={600} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            {eyes.map((e, i) => (
              <clipPath id={`eye${i}-${seed}`} key={i}>
                <ellipse cx={e.cx} cy={e.cy} rx={rx} ry={ry} />
              </clipPath>
            ))}
          </defs>
          {/* pupils re-drawn only when looking somewhere */}
          {look
            ? eyes.map((e, i) => (
                <g key={i} clipPath={`url(#eye${i}-${seed})`}>
                  <ellipse cx={e.cx} cy={e.cy} rx={rx + 2} ry={ry + 2} fill="#fff" />
                  <circle cx={e.cx + lx} cy={e.cy + 13 + ly} r={15} fill="#1E1A17" />
                </g>
              ))
            : null}
          {/* eyelids */}
          {lidLevel > 0
            ? eyes.map((e, i) => {
                const lidY = e.cy - ry - 4 + (2 * ry + 8) * lidLevel;
                return (
                  <g key={`l${i}`}>
                    <g clipPath={`url(#eye${i}-${seed})`}>
                      <rect x={e.cx - rx - 6} y={e.cy - ry - 8} width={2 * rx + 12} height={lidY - (e.cy - ry - 8)} fill={SKIN} />
                    </g>
                    <path
                      d={
                        lidLevel >= 1
                          ? `M${e.cx - rx} ${e.cy + 6} Q${e.cx} ${e.cy + 26} ${e.cx + rx} ${e.cy + 6}`
                          : `M${e.cx - rx - 2} ${lidY} L${e.cx + rx + 2} ${lidY}`
                      }
                      stroke={LINE}
                      strokeWidth={7}
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                );
              })
            : null}
          {/* brows */}
          {brows !== "none" ? (
            <g>
              <rect x={190} y={140} width={92} height={30} fill={SKIN} />
              <rect x={318} y={140} width={92} height={30} fill={SKIN} />
              {brows === "angry" && (
                <>
                  <path d="M200 146 L268 164" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
                  <path d="M400 146 L332 164" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
                </>
              )}
              {brows === "worry" && (
                <>
                  <path d="M200 164 L268 146" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
                  <path d="M400 164 L332 146" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
                </>
              )}
              {brows === "raise" && (
                <>
                  <path d="M202 152 Q234 128 268 150" stroke={LINE} strokeWidth={9} strokeLinecap="round" fill="none" />
                  <path d="M332 150 Q366 128 398 152" stroke={LINE} strokeWidth={9} strokeLinecap="round" fill="none" />
                </>
              )}
            </g>
          ) : null}
          {/* mouth */}
          {mouthNow !== "none" ? (
            <g>
              <rect x={252} y={326} width={96} height={20} fill={SKIN} />
              {mouthNow === "talk" && <path d="M268 336 L332 336" stroke={LINE} strokeWidth={9} strokeLinecap="round" />}
              {mouthNow === "open" && <ellipse cx={300} cy={338} rx={20} ry={14} fill="#5A2A22" stroke={LINE} strokeWidth={6} />}
              {mouthNow === "smile" && (
                <path d="M266 330 Q300 356 334 330" stroke={LINE} strokeWidth={9} strokeLinecap="round" fill="none" />
              )}
              {mouthNow === "sad" && (
                <path d="M270 344 Q300 324 330 344" stroke={LINE} strokeWidth={9} strokeLinecap="round" fill="none" />
              )}
            </g>
          ) : null}
          {/* tears */}
          {tears
            ? [0, 1].map((i) => {
                const t = ((fr + i * 22) % 44) / 44;
                const e = eyes[i];
                return (
                  <path
                    key={`t${i}`}
                    d={`M${e.cx + (i ? -10 : 10)} ${e.cy + 40 + t * 70} q-9 16 0 22 q9 -6 0 -22z`}
                    fill="#6FB7E8"
                    stroke="#2F6F9F"
                    strokeWidth={3}
                    opacity={t < 0.85 ? 1 : (1 - t) / 0.15}
                  />
                );
              })
            : null}
        </svg>
      </div>
    </div>
  );
};

/* ---------- Speech bubble ---------- */
export const Bubble: React.FC<{
  text: string;
  from: number;
  to: number;
  x: number; // bubble centre
  y: number; // bubble top
  tail: [number, number]; // point the tail touches
  width?: number;
  size?: number;
  name?: string;
}> = ({ text, from, to, x, y, tail, width = 760, size = 62, name }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fr < from || fr >= to) return null;
  const sc = spring({ frame: fr - from, fps, config: { damping: 12, stiffness: 180 } });
  const boxH = size * 1.55 + 60;
  const cx = x;
  const baseY = y + boxH - 6;
  const tw = 34;
  const bx = Math.max(x - width / 2 + 60, Math.min(x + width / 2 - 60, tail[0] * 0.5 + cx * 0.5));
  const up = tail[1] < y; // tail goes upwards
  const by = up ? y + 6 : baseY;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: `${tail[0]}px ${tail[1]}px`, transform: `scale(${0.6 + 0.4 * sc})`, opacity: Math.min(1, sc * 1.4) }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d={`M${bx - tw} ${by} L${tail[0]} ${tail[1]} L${bx + tw} ${by} Z`}
          fill="#fff"
          stroke={LINE}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - width / 2,
          top: y,
          width,
          minHeight: boxH,
          background: "#fff",
          border: `6px solid ${LINE}`,
          borderRadius: 44,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "18px 34px",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.35,
          color: "#16110D",
          textAlign: "center",
        }}
      >
        {text}
      </div>
      {/* cover the tail joint so it merges with the box */}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${bx - tw + 7} ${by} L${bx + tw - 7} ${by}`} stroke="#fff" strokeWidth={10} />
      </svg>
      {name ? (
        <div
          style={{
            position: "absolute",
            left: cx - width / 2 + 30,
            top: y - 34,
            background: "#E8B04A",
            border: `5px solid ${LINE}`,
            borderRadius: 18,
            padding: "0 20px",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 38,
            color: "#16110D",
          }}
        >
          {name}
        </div>
      ) : null}
    </div>
  );
};

/* ---------- Chapter / location card (top-centre pill) ---------- */
export const Card: React.FC<{ text: string; from: number; to: number; y?: number; size?: number }> = ({
  text,
  from,
  to,
  y = 120,
  size = 58,
}) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fr < from || fr >= to) return null;
  const sc = spring({ frame: fr - from, fps, config: { damping: 13, stiffness: 160 } });
  const out = lerp(fr, to - 8, to, 1, 0);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", justifyContent: "center", opacity: out }}>
      <div
        style={{
          transform: `translateY(${(1 - sc) * -60}px) scale(${0.7 + 0.3 * sc})`,
          background: "#FBF6EA",
          border: `6px solid ${LINE}`,
          borderRadius: 999,
          padding: "6px 48px",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: size,
          color: "#16110D",
          boxShadow: "0 8px 0 rgba(0,0,0,0.25)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ---------- SFX onomatopoeia text ---------- */
export const Sfx: React.FC<{ text: string; from: number; to: number; x: number; y: number; rot?: number; size?: number; color?: string }> = ({
  text,
  from,
  to,
  x,
  y,
  rot = -8,
  size = 84,
  color = "#FFE9A8",
}) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fr < from || fr >= to) return null;
  const sc = spring({ frame: fr - from, fps, config: { damping: 8, stiffness: 220 } });
  const shake = Math.sin(fr * 2.1) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot + shake * 0.4}deg) scale(${sc})`,
        fontFamily: "'Noto Sans Bengali', 'Hind Siliguri'",
        fontWeight: 800,
        fontSize: size,
        color,
        WebkitTextStroke: `10px ${LINE}`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
        textShadow: "0 6px 0 rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
};

/* ---------- Kinetic words (each pops on its spoken word) ---------- */
export const Kinetic: React.FC<{ words: { w: string; at: number }[]; y: number; size?: number; color?: string; until: number; highlight?: number }> = ({
  words,
  y,
  size = 78,
  color = "#FBF6EA",
  until,
  highlight,
}) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fr < words[0].at || fr >= until) return null;
  const out = lerp(fr, until - 8, until, 1, 0);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        width: W - 120,
        top: y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 22px",
        opacity: out,
      }}
    >
      {words.map((w, i) => {
        const sc = fr >= w.at ? spring({ frame: fr - w.at, fps, config: { damping: 10, stiffness: 200 } }) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${sc}) translateY(${(1 - sc) * 30}px)`,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: size,
              color: i === highlight ? "#FFCB52" : color,
              WebkitTextStroke: `9px #1A120C`,
              paintOrder: "stroke fill",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- Dark vignette void / spotlight ---------- */
export const Void: React.FC<{ glow?: string }> = ({ glow = "#4A3527" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 48%, ${glow} 0%, #24180F 60%, #0C0805 100%)` }} />
);
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 45%, rgba(18,10,5,${strength}) 100%)` }}
  />
);

/* ---------- Crossfade-in wrapper ---------- */
export const XIn: React.FC<{ dur?: number; children: React.ReactNode }> = ({ dur = 10, children }) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: lerp(fr, 0, dur, 0, 1) }}>{children}</AbsoluteFill>;
};

/* ---------- Ambient: floating dust motes in a light pool ---------- */
export const Motes: React.FC<{ n?: number; color?: string; area?: [number, number, number, number] }> = ({
  n = 18,
  color = "rgba(255,240,200,0.55)",
  area = [0, 0, W, H],
}) => {
  const fr = useCurrentFrame();
  const [ax, ay, aw, ah] = area;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = Math.sin(i * 12.9898) * 43758.5453;
        const r = r1 - Math.floor(r1);
        const r2 = Math.sin(i * 78.233) * 12543.123;
        const q = r2 - Math.floor(r2);
        const x = ax + ((r * aw + Math.sin((fr + i * 30) / 50) * 30) % aw);
        const y = ay + ((q * ah - fr * (0.4 + r * 0.6)) % ah + ah) % ah;
        const size = 4 + r * 7;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: 99, background: color }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Props: smartphone, clock, paper stack, heart ---------- */
export const Phone: React.FC<{ w: number; screen: React.ReactNode; glow?: boolean }> = ({ w, screen, glow }) => {
  const h = w * 2;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#22272E",
          border: `8px solid ${LINE}`,
          borderRadius: w * 0.14,
          boxShadow: glow ? "0 0 90px rgba(140,220,255,0.55)" : "0 16px 0 rgba(0,0,0,0.35)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: w * 0.07,
          top: w * 0.16,
          width: w * 0.86,
          height: h - w * 0.32,
          background: "#0F1820",
          borderRadius: w * 0.05,
          overflow: "hidden",
        }}
      >
        {screen}
      </div>
      <div style={{ position: "absolute", left: w / 2 - 30, top: w * 0.06, width: 60, height: 10, borderRadius: 9, background: "#555" }} />
    </div>
  );
};

export const Clock: React.FC<{ r: number; minuteAngle: number; hourAngle: number }> = ({ r, minuteAngle, hourAngle }) => (
  <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`}>
    <circle r={r} fill="#FBF6EA" stroke={LINE} strokeWidth={16} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const r0 = i % 3 === 0 ? r * 0.78 : r * 0.85;
      return (
        <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * r * 0.92} y2={-Math.cos(a) * r * 0.92} stroke={LINE} strokeWidth={i % 3 === 0 ? 12 : 6} strokeLinecap="round" />
      );
    })}
    <line x1={0} y1={0} x2={Math.sin((hourAngle * Math.PI) / 180) * r * 0.5} y2={-Math.cos((hourAngle * Math.PI) / 180) * r * 0.5} stroke="#1E1A17" strokeWidth={18} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin((minuteAngle * Math.PI) / 180) * r * 0.74} y2={-Math.cos((minuteAngle * Math.PI) / 180) * r * 0.74} stroke="#B23A2E" strokeWidth={11} strokeLinecap="round" />
    <circle r={16} fill={LINE} />
  </svg>
);

export const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88Z" fill="#D9443A" stroke={LINE} strokeWidth={6} />
  </svg>
);

export const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>
);
