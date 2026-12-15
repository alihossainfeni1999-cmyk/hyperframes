import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const INK = "#1c1c1c";

/**
 * Chibi boy: big round face, dot eyes, prayer cap (tupi), cream panjabi,
 * green vest with a gold mosque emblem, holding a red toy car.
 * Origin = between the feet. `t` in seconds drives blink / bob / head tilt.
 */
export const ChibiBoy: React.FC<{
  x: number;
  y: number;
  t: number;
  s?: number;
  mood?: "smile" | "happy" | "sad" | "talk";
  holdCar?: boolean;
  wave?: boolean;
}> = ({ x, y, t, s = 1, mood = "smile", holdCar = true, wave = false }) => {
  const bob = Math.sin(t * 2.2) * 4;
  const tilt = Math.sin(t * 0.9) * 3;
  const blink = (t % 3.4) < 0.12;
  const talk = mood === "talk" ? (Math.sin(t * 20) + 1) / 2 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={180} ry={20} fill="rgba(120,80,40,0.18)" />
      {/* sandals + socks */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M${d * 70 - 50},-6 h100 q10,0 10,8 v6 h-120 v-6 q0,-8 10,-8z`} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
          <path d={`M${d * 70 - 38},-60 h76 v52 h-76 z`} fill="#fff" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <g transform={`translate(0,${bob * 0.3})`}>
        {/* pajama */}
        <path d="M-110,-330 L110,-330 L120,-56 L20,-56 L0,-250 L-20,-56 L-120,-56 Z" fill="#f1e2c0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* panjabi */}
        <path d="M-120,-720 Q0,-740 120,-720 L150,-300 Q0,-280 -150,-300 Z" fill="#f4e6c6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-14} y={-728} width={28} height={190} rx={6} fill="#efdcb2" stroke={INK} strokeWidth={4} />
        {[-700, -660, -620, -580].map((yy) => (
          <circle key={yy} cx={0} cy={yy} r={6} fill={INK} />
        ))}
        <path d="M-40,-736 Q0,-752 40,-736 L36,-712 Q0,-724 -36,-712 Z" fill="#f4e6c6" stroke={INK} strokeWidth={5} />
        {/* vest */}
        {[-1, 1].map((d) => (
          <path
            key={d}
            d={`M${d * 30},-716 L${d * 122},-712 L${d * 138},-420 L${d * 40},-420 Z`}
            fill="#1f4a35"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ))}
        {[-1, 1].map((d) => (
          <path key={d} d={`M${d * 36},-712 L${d * 44},-424`} stroke="#f1e2c0" strokeWidth={8} />
        ))}
        {/* gold mosque emblem */}
        <g transform="translate(-92,-500) scale(0.9)" fill="#c9a24a">
          <path d="M-28,0 v-22 q28,-34 56,0 v22 z" />
          <rect x={-40} y={-14} width={8} height={14} />
          <rect x={32} y={-14} width={8} height={14} />
          <rect x={-2} y={-52} width={4} height={12} />
          <path d="M6,-66 a8,8 0 1,0 0,12 a6,6 0 1,1 0,-12z" />
        </g>
        {/* sleeves + arms */}
        {[-1, 1].map((d) => (
          <path key={d} d={`M${d * 118},-712 L${d * 178},-640 L${d * 140},-600 L${d * 112},-640 Z`} fill="#f4e6c6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        ))}
        {wave ? (
          <g>
            <path d={`M158,-626 Q210,-700 ${230 + Math.sin(t * 9) * 20},-790`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={`M158,-626 Q210,-700 ${230 + Math.sin(t * 9) * 20},-790`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
            <circle cx={230 + Math.sin(t * 9) * 20} cy={-800} r={30} fill="#fff" stroke={INK} strokeWidth={6} />
          </g>
        ) : (
          <g>
            <path d="M158,-626 Q170,-560 100,-500" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d="M158,-626 Q170,-560 100,-500" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        )}
        <path d="M-158,-626 Q-150,-560 -60,-500" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M-158,-626 Q-150,-560 -60,-500" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
        {holdCar ? (
          <g transform={`translate(30,${-540 + Math.sin(t * 2.2 + 1) * 4})`}>
            <path d="M-110,0 L-100,-40 L-60,-48 L-40,-90 L50,-90 L80,-48 L110,-40 L114,0 Z" fill="#e0443e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-30,-82 L-50,-50 L0,-50 L0,-82 Z M10,-82 L10,-50 L66,-50 L44,-82 Z" fill="#8fd3f2" stroke={INK} strokeWidth={4} />
            {[-64, 70].map((wx) => (
              <g key={wx}>
                <circle cx={wx} cy={4} r={24} fill="#2a2a2a" stroke={INK} strokeWidth={5} />
                <circle cx={wx} cy={4} r={9} fill="#bbb" />
              </g>
            ))}
          </g>
        ) : null}
        {/* hands */}
        <circle cx={-56} cy={-500} r={32} fill="#fff" stroke={INK} strokeWidth={6} />
        {!wave ? <circle cx={104} cy={-500} r={32} fill="#fff" stroke={INK} strokeWidth={6} /> : null}
      </g>
      {/* head */}
      <g transform={`translate(0,${bob}) rotate(${tilt}, 0, -760)`}>
        <rect x={-18} y={-770} width={36} height={40} fill="#fff" stroke={INK} strokeWidth={6} />
        <defs>
          <radialGradient id="faceShade" cx="0.42" cy="0.4" r="0.7">
            <stop offset="0.6" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e3dcf0" />
          </radialGradient>
        </defs>
        <circle cx={0} cy={-1010} r={250} fill="url(#faceShade)" stroke={INK} strokeWidth={8} />
        {/* hair: side locks + spiky fringe under the cap */}
        <path d="M-244,-1060 Q-250,-1140 -200,-1150 L-170,-1060 Q-196,-1010 -236,-980 Z" fill="#141414" />
        <path d="M244,-1060 Q250,-1140 200,-1150 L176,-1070 Q204,-1020 238,-990 Z" fill="#141414" />
        <path d="M-200,-1150 L-150,-1080 L-120,-1130 L-70,-1056 L-40,-1126 L10,-1064 L40,-1130 L90,-1070 L120,-1128 L170,-1080 L200,-1150 Z" fill="#141414" />
        {/* tupi (prayer cap) */}
        <g transform="translate(0,36) rotate(-6, 0, -1180)">
          <path d="M-250,-1150 Q-250,-1330 10,-1340 Q250,-1330 250,-1150 Q0,-1100 -250,-1150 Z" fill="#f7f7f4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-236,-1170 Q0,-1124 236,-1170" fill="none" stroke="#999" strokeWidth={3} strokeDasharray="10 8" />
          {[-170, -85, 0, 85, 170].map((cx) => (
            <path key={cx} d={`M${cx - 42},-1170 Q${cx},-1250 ${cx + 42},-1170`} fill="none" stroke="#aaa" strokeWidth={3} strokeDasharray="8 7" />
          ))}
        </g>
        {/* brows */}
        <path d="M-140,-1060 q40,-26 80,-6" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M70,-1068 q40,-22 80,4" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {/* eyes */}
        {blink ? (
          <g stroke={INK} strokeWidth={8} strokeLinecap="round">
            <line x1={-120} y1={-1000} x2={-80} y2={-1000} />
            <line x1={90} y1={-1000} x2={130} y2={-1000} />
          </g>
        ) : mood === "happy" ? (
          <g fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round">
            <path d="M-124,-994 q24,-30 48,0" />
            <path d="M86,-994 q24,-30 48,0" />
          </g>
        ) : (
          <g fill={INK}>
            <ellipse cx={-100} cy={-1000} rx={20} ry={24} />
            <ellipse cx={110} cy={-1000} rx={20} ry={24} />
          </g>
        )}
        {/* blush */}
        {[-150, 160].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={-930} rx={36} ry={20} fill="#f6b8bf" opacity={0.8} />
            <path d={`M${cx - 12},-940 l-6,14 M${cx},-940 l-6,14 M${cx + 12},-940 l-6,14`} stroke="#e58a95" strokeWidth={3} />
          </g>
        ))}
        {/* mouth */}
        {talk > 0.2 ? (
          <ellipse cx={20} cy={-920} rx={22} ry={8 + talk * 16} fill="#8a2c2c" stroke={INK} strokeWidth={5} />
        ) : mood === "sad" ? (
          <path d="M-10,-912 q30,-24 60,0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        ) : (
          <path d="M-10,-930 q30,26 60,0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

/** Demo: 9:16 shot of the boy on a warm background, 4 s. */
export const ChibiDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const mood = t < 1.6 ? "smile" : t < 3.2 ? "talk" : "happy";
  const zoom = interpolate(frame, [0, 4 * fps], [1, 1.05]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#fbf1e6" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <radialGradient id="bgglow" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor="#fffaf2" />
            <stop offset="1" stopColor="#f3e2cc" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#bgglow)" />
        <g transform={`translate(540,1000) scale(${zoom}) translate(-540,-1000)`}>
          <ChibiBoy x={540} y={1780} t={t} s={1.05} mood={mood} wave={t > 3.2} holdCar={t <= 3.2} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
