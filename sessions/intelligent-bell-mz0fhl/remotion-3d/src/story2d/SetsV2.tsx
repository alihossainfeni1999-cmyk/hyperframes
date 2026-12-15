import React from "react";
import { INK2, shade } from "./CharacterV2";

const W = 1920;
const H = 1080;

const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#ffffff" opacity={0.85}>
    <ellipse cx={0} cy={0} rx={90} ry={34} />
    <ellipse cx={-50} cy={8} rx={60} ry={26} />
    <ellipse cx={60} cy={6} rx={70} ry={28} />
    <ellipse cx={10} cy={-22} rx={52} ry={30} />
  </g>
);

const Banana: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-10,0 L-6,-230 L10,-230 L12,0 Z" fill="#7d8f4a" stroke={INK2} strokeWidth={2.4} />
    {[-70, -30, 20, 60, 100].map((a, i) => (
      <g key={a} transform={`translate(0,-228) rotate(${a + Math.sin(t * 1.1 + i) * 3})`}>
        <path d="M0,0 Q60,-40 150,-10 Q70,10 0,0 Z" fill={i % 2 ? "#4f8f3a" : "#5fa246"} stroke={INK2} strokeWidth={2.2} />
        <path d="M0,0 Q70,-18 150,-10" stroke="#3a6f2a" strokeWidth={2} fill="none" />
      </g>
    ))}
  </g>
);

const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-16,0 Q-10,-120 -20,-220 L20,-220 Q12,-120 18,0 Z" fill="#6d4c33" stroke={INK2} strokeWidth={2.4} />
    <path d="M-4,-160 Q-40,-200 -70,-210" stroke="#6d4c33" strokeWidth={12} fill="none" />
    {[
      [0, -300, 120, "#3f7a35"], [-90, -250, 90, "#4a8a3c"], [90, -255, 95, "#3f7a35"], [-40, -360, 80, "#56994a"], [50, -350, 85, "#4a8a3c"],
    ].map(([cx, cy, r, c], i) => (
      <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={c as string} />
    ))}
    {[[-30, -320], [40, -290], [-80, -260], [70, -340]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={26} fill="#6db05a" opacity={0.6} />
    ))}
  </g>
);

const Haystack: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-120,0 Q-130,-150 0,-230 Q130,-150 120,0 Z" fill="#d9b25a" stroke={INK2} strokeWidth={3} />
    {[-80, -40, 0, 40, 80].map((xx) => (
      <path key={xx} d={`M${xx},-10 Q${xx * 0.6},-100 ${xx * 0.2},-200`} stroke="#b8913e" strokeWidth={3} fill="none" />
    ))}
    <rect x={-6} y={-270} width={12} height={60} fill="#6d4c33" />
  </g>
);

const ClayPot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={40} ry={8} fill="rgba(0,0,0,0.2)" />
    <path d="M-30,0 Q-56,-40 -30,-70 L30,-70 Q56,-40 30,0 Z" fill="#b8643a" stroke={INK2} strokeWidth={2.6} />
    <ellipse cx={0} cy={-72} rx={24} ry={7} fill="#8f4a28" stroke={INK2} strokeWidth={2.4} />
    <path d="M-38,-40 Q0,-30 38,-40" stroke="#d68a5c" strokeWidth={3} fill="none" />
  </g>
);

/** Detailed village courtyard, warm morning light. */
export const Courtyard2: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <defs>
      <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9cc6e0" />
        <stop offset="0.7" stopColor="#dbe9e6" />
        <stop offset="1" stopColor="#f2e8cf" />
      </linearGradient>
      <linearGradient id="ground2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8c08c" />
        <stop offset="1" stopColor="#c7a96e" />
      </linearGradient>
      <linearGradient id="wall2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#efe6d4" />
        <stop offset="1" stopColor="#ddd0b8" />
      </linearGradient>
      <linearGradient id="rays" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6d8" stopOpacity={0.55} />
        <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
      </linearGradient>
      <pattern id="tin" width={26} height={10} patternUnits="userSpaceOnUse">
        <rect width={26} height={10} fill="#b34a35" />
        <rect width={8} height={10} fill="#cf6a50" />
        <rect x={18} width={4} height={10} fill="#8f3726" />
      </pattern>
    </defs>
    <rect width={W} height={H} fill="url(#sky2)" />
    <Cloud x={300 + t * 6} y={120} s={1.1} />
    <Cloud x={1300 + t * 4} y={90} s={0.8} />
    {/* distant tree line */}
    <path d="M0,600 Q80,520 160,560 Q240,500 330,550 Q420,480 520,540 L1500,540 Q1580,470 1680,530 Q1780,480 1920,540 L1920,640 L0,640 Z" fill="#7ea866" />
    <path d="M0,620 Q120,570 260,600 Q420,560 600,610 L1400,610 Q1600,560 1920,600 L1920,660 L0,660 Z" fill="#6a9a55" />
    <Tree x={150} y={720} s={1.15} />
    <Banana x={1560} y={740} s={1.1} t={t} />
    <Banana x={1730} y={760} s={0.9} t={t + 2} />
    {/* house */}
    <g>
      {/* plinth / veranda */}
      <path d="M440,760 L1480,760 L1500,800 L420,800 Z" fill="#c9b48e" stroke={INK2} strokeWidth={3} />
      <rect x={480} y={290} width={960} height={470} fill="url(#wall2)" stroke={INK2} strokeWidth={4} />
      {/* plaster stains */}
      <path d="M520,700 Q600,660 700,700 L700,760 L520,760 Z" fill="#c9b99a" opacity={0.5} />
      <path d="M1240,320 Q1300,360 1380,330 L1380,300 L1240,300 Z" fill="#c9b99a" opacity={0.4} />
      <rect x={1250} y={560} width={90} height={40} fill="#c46a4a" opacity={0.55} />
      {/* roof with eave shadow */}
      <path d="M410,300 L1510,300 L1440,170 L480,170 Z" fill="url(#tin)" stroke={INK2} strokeWidth={4} />
      <rect x={480} y={300} width={960} height={26} fill="rgba(60,30,10,0.22)" />
      <line x1={410} y1={300} x2={1510} y2={300} stroke={INK2} strokeWidth={5} />
      {/* windows with grille + curtain */}
      {[590, 1180].map((wx) => (
        <g key={wx}>
          <rect x={wx - 10} y={372} width={170} height={170} fill="#7a5233" stroke={INK2} strokeWidth={3} />
          <rect x={wx} y={382} width={150} height={150} fill="#2a3a35" />
          <path d={`M${wx},382 Q${wx + 40},440 ${wx + 20},532 L${wx},532 Z`} fill="#c0504d" opacity={0.85} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={wx + 10 + i * 30} y={382} width={7} height={150} fill="#4f8f5e" />
          ))}
          <rect x={wx - 14} y={538} width={178} height={10} fill="#8a6040" stroke={INK2} strokeWidth={2} />
        </g>
      ))}
      {/* wooden door */}
      <rect x={866} y={360} width={188} height={400} fill="#8a5a36" stroke={INK2} strokeWidth={4} />
      <rect x={878} y={372} width={78} height={376} fill="#9c6a42" stroke={INK2} strokeWidth={2.4} />
      <rect x={964} y={372} width={78} height={376} fill="#9c6a42" stroke={INK2} strokeWidth={2.4} />
      {[400, 520, 640].map((yy) => (
        <g key={yy}>
          <rect x={890} y={yy} width={54} height={90} fill="none" stroke="#6d4428" strokeWidth={3} />
          <rect x={976} y={yy} width={54} height={90} fill="none" stroke="#6d4428" strokeWidth={3} />
        </g>
      ))}
      <circle cx={950} cy={560} r={6} fill="#d8b24a" />
      <circle cx={970} cy={560} r={6} fill="#d8b24a" />
    </g>
    {/* ground */}
    <rect x={0} y={790} width={W} height={290} fill="url(#ground2)" />
    <path d="M420,800 L1500,800 L1560,860 L360,860 Z" fill="rgba(80,50,20,0.12)" />
    {[...Array(40)].map((_, i) => {
      const gx = (i * 347) % W;
      const gy = 820 + ((i * 173) % 250);
      return <ellipse key={i} cx={gx} cy={gy} rx={6 + (i % 3) * 3} ry={2.5} fill="#b8975c" opacity={0.6} />;
    })}
    <Haystack x={1700} y={900} />
    <ClayPot x={1430} y={860} />
    <ClayPot x={1490} y={870} s={0.8} />
    {/* clothesline with a drying sari */}
    <line x1={110} y1={600} x2={110} y2={860} stroke="#6d4c33" strokeWidth={9} />
    <line x1={430} y1={600} x2={430} y2={860} stroke="#6d4c33" strokeWidth={9} />
    <path d="M110,612 Q270,630 430,612" stroke={INK2} strokeWidth={2.4} fill="none" />
    <path d={`M130,618 Q270,636 410,618 L${404 + Math.sin(t * 1.4) * 4},760 Q270,780 ${136 + Math.sin(t * 1.4 + 1) * 4},760 Z`} fill="#3f7fb0" stroke={INK2} strokeWidth={2.6} />
    <path d="M136,740 Q270,762 404,740" stroke="#e0a72c" strokeWidth={10} fill="none" />
    {/* sun rays */}
    <polygon points="1920,0 1300,0 600,1080 1100,1080" fill="url(#rays)" opacity={0.22} />
    {children}
  </g>
);

export const Vignette2: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="vig2" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.6" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#1a0f08" stopOpacity={0.45} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#vig2)" />
  </g>
);

export { shade };
