import React from "react";
import { INK2 } from "./CharacterV2";

const W = 1920;
const H = 1080;

export type Light = "day" | "evening" | "night";

const lightTint = (l: Light) => (l === "night" ? { c: "#1a2550", o: 0.32 } : l === "evening" ? { c: "#ff9a3c", o: 0.16 } : null);

export const LightOverlay: React.FC<{ light: Light; lampX?: number; lampY?: number }> = ({ light, lampX = 1500, lampY = 560 }) => {
  const tnt = lightTint(light);
  if (!tnt) return null;
  return (
    <g>
      <defs>
        <radialGradient id={`lamp-${lampX}-${lampY}`} cx={lampX / W} cy={lampY / H} r="0.55" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#ffd08a" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffc86a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={tnt.c} opacity={tnt.o} style={{ mixBlendMode: "multiply" }} />
      {light === "night" ? <rect width={W} height={H} fill={`url(#lamp-${lampX}-${lampY})`} /> : null}
    </g>
  );
};

export const Kupi: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const fl = 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 7.1) * 0.05;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-70} r={140 * fl} fill="#ffcf73" opacity={0.18} />
      <path d="M-26,0 Q-34,-40 -14,-56 L14,-56 Q34,-40 26,0 Z" fill="#7a4a2a" stroke={INK2} strokeWidth={2.6} />
      <rect x={-3} y={-74} width={6} height={18} fill="#3a2a20" />
      <ellipse cx={0} cy={-84 * fl} rx={8 * fl} ry={16 * fl} fill="#ffb02e" />
      <ellipse cx={0} cy={-80} rx={4} ry={8} fill="#fff3c0" />
    </g>
  );
};

/** Woven floor mat (pati). */
export const Mat: React.FC<{ x: number; y: number; w: number; h: number; stain?: number }> = ({ x, y, w, h, stain = 0 }) => (
  <g>
    <defs>
      <pattern id="pati" width={30} height={30} patternUnits="userSpaceOnUse">
        <rect width={30} height={30} fill="#d9b878" />
        <rect width={30} height={6} fill="#c79f5c" />
        <rect y={15} width={30} height={3} fill="#b8433a" opacity={0.6} />
      </pattern>
    </defs>
    <path d={`M${x + 40},${y} L${x + w - 40},${y} L${x + w},${y + h} L${x},${y + h} Z`} fill="url(#pati)" stroke={INK2} strokeWidth={3} />
    <path d={`M${x + 40},${y + 8} L${x + w - 40},${y + 8}`} stroke="#b8433a" strokeWidth={6} />
    <path d={`M${x + 4},${y + h - 10} L${x + w - 4},${y + h - 10}`} stroke="#b8433a" strokeWidth={6} />
    {stain > 0 ? <ellipse cx={x + w * 0.38} cy={y + h * 0.55} rx={90 * stain} ry={26 * stain} fill="#c9771f" opacity={0.75} /> : null}
  </g>
);

export const TinPlate: React.FC<{ x: number; y: number; s?: number; rot?: number; food?: boolean }> = ({ x, y, s = 1, rot = 0, food }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={60} ry={18} fill="#8e979c" stroke={INK2} strokeWidth={3} />
    <ellipse cx={0} cy={-3} rx={46} ry={12} fill="#aeb6ba" />
    <path d="M-40,-6 l12,4 M22,-8 l9,5 M-6,6 l10,-3" stroke="#6f777b" strokeWidth={2.4} />
    {food ? <ellipse cx={-6} cy={-9} rx={26} ry={9} fill="#fffdf4" stroke="#d8d2c0" strokeWidth={1.5} /> : null}
  </g>
);

export const Plate: React.FC<{ x: number; y: number; s?: number; curry?: boolean }> = ({ x, y, s = 1, curry }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={56} ry={17} fill="#eef1f2" stroke={INK2} strokeWidth={2.6} />
    <ellipse cx={-10} cy={-7} rx={28} ry={9} fill="#fffdf4" stroke="#d8d2c0" strokeWidth={1.5} />
    {curry ? <ellipse cx={22} cy={-4} rx={16} ry={6} fill="#d98c3a" /> : null}
  </g>
);

export const Glass: React.FC<{ x: number; y: number; tip?: number; s?: number }> = ({ x, y, tip = 0, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${tip * 90}, 0, 0)`}>
    <path d="M-14,0 L-17,-46 L17,-46 L14,0 Z" fill="#c6ced2" stroke={INK2} strokeWidth={2.4} />
    <rect x={-15} y={-30} width={30} height={4} fill="#e8eef0" />
  </g>
);

export const Bowl: React.FC<{ x: number; y: number; tip?: number }> = ({ x, y, tip = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${tip * 100})`}>
    <path d="M-34,-20 Q-30,10 0,10 Q30,10 34,-20 Z" fill="#b8bfc3" stroke={INK2} strokeWidth={2.4} />
    <ellipse cx={0} cy={-20} rx={34} ry={9} fill="#d98c3a" stroke={INK2} strokeWidth={2} />
  </g>
);

/** Interior: plastered mud wall, window, shelf, open door on the right, floor. */
export const Room: React.FC<{ t: number; light?: Light; plateOnWall?: boolean; children?: React.ReactNode; doorGlow?: boolean }> = ({ t, light = "night", plateOnWall, children, doorGlow }) => (
  <g>
    <defs>
      <linearGradient id="roomWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d9c39a" />
        <stop offset="1" stopColor="#c7ab7d" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#roomWall)" />
    {/* plaster patches */}
    <path d="M120,140 Q240,100 360,150 L360,260 L120,240 Z" fill="#cdb48a" opacity={0.6} />
    <path d="M1180,620 Q1260,590 1340,630 L1340,700 L1180,690 Z" fill="#cdb48a" opacity={0.6} />
    {/* bamboo ceiling beams */}
    <rect x={0} y={0} width={W} height={60} fill="#8a6a44" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} x={i * 300} y={0} width={18} height={60} fill="#6e5235" />
    ))}
    {/* window */}
    <rect x={260} y={230} width={260} height={230} fill="#7a5233" stroke={INK2} strokeWidth={4} />
    <rect x={276} y={246} width={228} height={198} fill={light === "night" ? "#18264a" : "#bfe0ea"} />
    {light === "night" ? <circle cx={440} cy={300} r={22} fill="#f6efcc" /> : null}
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={290 + i * 46} y={246} width={8} height={198} fill="#4f8f5e" />
    ))}
    {/* shelf with pots */}
    <rect x={700} y={300} width={360} height={14} fill="#7a5233" stroke={INK2} strokeWidth={2.4} />
    {[740, 820, 900, 990].map((x, i) => (
      <g key={x}>
        <path d={`M${x - 22},300 Q${x - 30},${270 - i * 4} ${x - 14},${260 - i * 4} L${x + 14},${260 - i * 4} Q${x + 30},${270 - i * 4} ${x + 22},300 Z`} fill={["#b8643a", "#a9b0b4", "#c99a4a", "#8f4a28"][i]} stroke={INK2} strokeWidth={2.4} />
      </g>
    ))}
    {/* hanging tin plate on the wall */}
    {plateOnWall ? (
      <g>
        <line x1={1010} y1={400} x2={1010} y2={420} stroke={INK2} strokeWidth={3} />
        <circle cx={1010} cy={398} r={5} fill="#5a4030" />
        <g transform="translate(1010,500)">
          <circle r={78} fill="#8e979c" stroke={INK2} strokeWidth={3.5} />
          <circle r={60} fill="#aeb6ba" />
          <path d="M-40,-20 l14,6 M20,30 l12,-6 M-10,40 l10,-4" stroke="#6f777b" strokeWidth={3} />
          <ellipse cx={-24} cy={-28} rx={16} ry={8} fill="#d9e0e3" opacity={0.7} />
        </g>
      </g>
    ) : null}
    {/* open door to the veranda */}
    <rect x={1500} y={190} width={260} height={600} fill={doorGlow ? "#2a3550" : light === "night" ? "#141c33" : "#a8c9a0"} stroke={INK2} strokeWidth={5} />
    <path d="M1500,190 L1440,215 L1440,815 L1500,790 Z" fill="#8a5a36" stroke={INK2} strokeWidth={3} />
    {/* floor */}
    <rect x={0} y={780} width={W} height={300} fill="#a98a62" />
    <rect x={0} y={780} width={W} height={10} fill="#8f7250" />
    {children}
    <LightOverlay light={light} lampX={1100} lampY={420} />
    {light === "night" ? <Kupi x={1110} y={300} t={t} s={1.0} /> : null}
  </g>
);

/** Veranda corner outside the house: wall, wooden post, plinth edge, door with warm light. */
export const Veranda: React.FC<{ t: number; light?: Light; rain?: boolean; doorOpen?: number; inside?: React.ReactNode; children?: React.ReactNode }> = ({ t, light = "night", rain, doorOpen = 1, inside, children }) => (
  <g>
    <rect width={W} height={H} fill={light === "night" ? "#2a3550" : "#cfe2e8"} />
    {/* house wall */}
    <rect x={0} y={80} width={1500} height={760} fill="#e6dcc6" stroke={INK2} strokeWidth={4} />
    <rect x={0} y={60} width={1560} height={40} fill="#b34a35" stroke={INK2} strokeWidth={3} />
    <path d="M60,700 Q200,660 360,700 L360,840 L60,840 Z" fill="#cdbf9f" opacity={0.6} />
    {/* doorway with the family inside */}
    <g>
      <rect x={560} y={260} width={330} height={560} fill="#f5c46b" stroke={INK2} strokeWidth={5} />
      <g>
        <clipPath id="doorClip">
          <rect x={560} y={260} width={330} height={560} />
        </clipPath>
        <g clipPath="url(#doorClip)">
          <rect x={560} y={260} width={330} height={560} fill="#e8b65a" />
          <rect x={560} y={700} width={330} height={120} fill="#b08a5c" />
          {inside}
        </g>
      </g>
      <path d={`M560,260 L${560 - 120 * doorOpen},300 L${560 - 120 * doorOpen},860 L560,820 Z`} fill="#8a5a36" stroke={INK2} strokeWidth={3} />
      <path d={`M890,260 L${890 + 110 * doorOpen},300 L${890 + 110 * doorOpen},860 L890,820 Z`} fill="#8a5a36" stroke={INK2} strokeWidth={3} />
      {/* light spill on the floor */}
      <path d="M560,820 L890,820 L1060,1080 L420,1080 Z" fill="#ffc86a" opacity={0.25} />
    </g>
    {/* plinth floor */}
    <rect x={0} y={820} width={1560} height={260} fill="#bba57c" stroke={INK2} strokeWidth={3} />
    <rect x={0} y={820} width={1560} height={14} fill="#a8916a" />
    {/* wooden post at the corner */}
    <rect x={1430} y={90} width={40} height={740} fill="#7a5233" stroke={INK2} strokeWidth={3} />
    {/* outside: yard in the dark */}
    <rect x={1560} y={100} width={360} height={980} fill={light === "night" ? "#1d2742" : "#a9c98e"} />
    {children}
    <LightOverlay light={light} lampX={725} lampY={520} />
    {rain ? <Rain t={t} /> : null}
  </g>
);

export const Rain: React.FC<{ t: number }> = ({ t }) => {
  const drops = [...Array(140)].map((_, i) => {
    const x = (i * 137.5) % W;
    const sp = 1400 + (i % 7) * 120;
    const y = ((t * sp + i * 97) % (H + 200)) - 100;
    return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 46} stroke="#c9dcf2" strokeWidth={2.2} opacity={0.55} />;
  });
  const flash = Math.max(0, 1 - Math.abs(t - 2.2) * 6) + Math.max(0, 1 - Math.abs(t - 2.45) * 8) * 0.6;
  return (
    <g>
      {drops}
      <rect width={W} height={H} fill="#ffffff" opacity={flash * 0.45} />
    </g>
  );
};

/** Village road to school with a field and a small school building. */
export const SchoolRoad: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <defs>
      <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a8d0ea" />
        <stop offset="1" stopColor="#eef3e2" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky3)" />
    <g fill="#fff" opacity={0.85}>
      <ellipse cx={400 + t * 5} cy={120} rx={110} ry={34} />
      <ellipse cx={1400 + t * 3} cy={90} rx={90} ry={28} />
    </g>
    <rect x={0} y={520} width={W} height={300} fill="#8fbf5a" />
    {[...Array(14)].map((_, i) => (
      <path key={i} d={`M${i * 150},560 q20,-30 40,0 q20,-30 40,0`} stroke="#6ea044" strokeWidth={4} fill="none" />
    ))}
    {/* school */}
    <g transform="translate(1380,560)">
      <rect x={0} y={-220} width={420} height={220} fill="#efe3c8" stroke={INK2} strokeWidth={4} />
      <polygon points="-30,-220 450,-220 410,-290 10,-290" fill="#3f6f9e" stroke={INK2} strokeWidth={4} />
      {[40, 140, 240, 330].map((x) => (
        <rect key={x} x={x} y={-160} width={56} height={70} fill="#3c5f4a" stroke={INK2} strokeWidth={2.6} />
      ))}
      <line x1={-80} y1={0} x2={-80} y2={-330} stroke="#7a6a5a" strokeWidth={6} />
      <g transform={`translate(-80,-330) skewY(${Math.sin(t * 3) * 3})`}>
        <rect x={0} y={0} width={110} height={66} fill="#006a4e" stroke={INK2} strokeWidth={2} />
        <circle cx={48} cy={33} r={20} fill="#f42a41" />
      </g>
    </g>
    {/* road */}
    <path d="M0,820 Q960,760 1920,820 L1920,1080 L0,1080 Z" fill="#d4b98a" />
    <path d="M0,860 Q960,800 1920,860" stroke="#c2a473" strokeWidth={6} fill="none" />
    {[200, 700, 1200].map((x, i) => (
      <g key={x} transform={`translate(${x},${560 + i * 6})`}>
        <rect x={-12} y={-180} width={24} height={180} fill="#6d4c33" />
        <circle cx={0} cy={-230} r={90} fill="#4f8f3c" />
        <circle cx={-60} cy={-190} r={56} fill="#5a9a45" />
        <circle cx={60} cy={-195} r={60} fill="#4a8a3c" />
      </g>
    ))}
    {children}
  </g>
);

/** Eid paper bunting strung across the frame. */
export const Bunting: React.FC<{ t: number; y?: number }> = ({ t, y = 120 }) => (
  <g>
    <path d={`M0,${y} Q960,${y + 80} 1920,${y}`} stroke={INK2} strokeWidth={2} fill="none" />
    {[...Array(24)].map((_, i) => {
      const x = 40 + i * 80;
      const yy = y + Math.sin((x / 1920) * Math.PI) * 80 - 4;
      const c = ["#e74c3c", "#f1c40f", "#2ecc71", "#3498db", "#9b59b6", "#e67e22"][i % 6];
      return <path key={i} d={`M${x - 20},${yy} L${x + 20},${yy} L${x},${yy + 40 + Math.sin(t * 3 + i) * 4} Z`} fill={c} stroke={INK2} strokeWidth={1.6} />;
    })}
  </g>
);

export const Leaves: React.FC<{ t: number; strength?: number }> = ({ t, strength = 1 }) => (
  <g>
    {[...Array(18)].map((_, i) => {
      const x = ((t * 420 * strength + i * 173) % 2200) - 140;
      const y = 300 + ((i * 97) % 600) + Math.sin(t * 3 + i) * 40;
      return <ellipse key={i} cx={x} cy={y} rx={12} ry={5} fill={i % 2 ? "#c9a04a" : "#7aa53c"} transform={`rotate(${t * 200 + i * 40}, ${x}, ${y})`} opacity={0.85} />;
    })}
  </g>
);
