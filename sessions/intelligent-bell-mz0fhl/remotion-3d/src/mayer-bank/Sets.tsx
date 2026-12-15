import React from "react";
import { INK } from "./Character";

const W = 1920;
const H = 1080;

const Palm: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,0 Q-10,-160 12,-300" fill="none" stroke="#6d5236" strokeWidth={14} />
    <g transform={`translate(12,-300) rotate(${Math.sin(t * 1.2 + x) * 3})`}>
      {[-150, -110, -60, -20, 25, 70, 120, 160].map((a) => (
        <path key={a} d="M0,0 Q50,-30 110,10" transform={`rotate(${a})`} fill="none" stroke="#3f7a3a" strokeWidth={12} strokeLinecap="round" />
      ))}
    </g>
  </g>
);

const RoundTree: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#4f8a3c" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-14} y={-200} width={28} height={200} fill="#6d5236" />
    <circle cx={0} cy={-260} r={110} fill={c} />
    <circle cx={-80} cy={-210} r={70} fill={c} />
    <circle cx={80} cy={-215} r={74} fill={c} />
    <g fill="#7aa53c">
      <ellipse cx={-30} cy={-200} rx={14} ry={20} />
      <ellipse cx={30} cy={-230} rx={14} ry={20} />
    </g>
  </g>
);

const Chicken: React.FC<{ x: number; y: number; t: number; s?: number; f?: 1 | -1 }> = ({ x, y, t, s = 1, f = 1 }) => {
  const peck = Math.max(0, Math.sin(t * 3 + x)) ** 6;
  return (
    <g transform={`translate(${x},${y}) scale(${s * f},${s})`}>
      <ellipse cx={0} cy={-26} rx={30} ry={22} fill="#fbf7ef" stroke={INK} strokeWidth={3} />
      <path d="M-26,-34 L-44,-50 L-34,-24 Z" fill="#fbf7ef" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${peck * 50}, 18, -36)`}>
        <circle cx={26} cy={-46} r={12} fill="#fbf7ef" stroke={INK} strokeWidth={3} />
        <path d="M36,-46 l10,3 l-10,3 z" fill="#e8a020" />
        <path d="M22,-58 q4,-8 8,0" fill="#d23" />
      </g>
      <line x1={-6} y1={-6} x2={-8} y2={6} stroke="#e8a020" strokeWidth={3} />
      <line x1={8} y1={-6} x2={8} y2={6} stroke="#e8a020" strokeWidth={3} />
    </g>
  );
};

const Cow: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-120} y={-150} width={220} height={90} rx={40} fill="#5a3b2a" stroke={INK} strokeWidth={4} />
    {[-100, -60, 50, 85].map((lx) => (
      <rect key={lx} x={lx} y={-70} width={16} height={70} fill="#4a3022" stroke={INK} strokeWidth={3} />
    ))}
    <g transform={`rotate(${Math.sin(t * 0.8) * 4}, 100, -130)`}>
      <ellipse cx={130} cy={-140} rx={34} ry={44} fill="#5a3b2a" stroke={INK} strokeWidth={4} />
      <ellipse cx={140} cy={-110} rx={22} ry={16} fill="#c99b80" stroke={INK} strokeWidth={3} />
      <path d="M110,-178 q-10,-20 -24,-14 M150,-178 q10,-20 24,-14" stroke="#e8dcc0" strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={140} cy={-148} r={5} fill="#111" />
    </g>
    <path d={`M-118,-130 q-24,${30 + Math.sin(t * 2) * 10} -10,70`} stroke="#4a3022" strokeWidth={6} fill="none" />
  </g>
);

/** Village courtyard: house with red tin roof, tubewell, clothesline, trees. */
export const Courtyard: React.FC<{ t: number; night?: boolean; noCow?: boolean; children?: React.ReactNode }> = ({ t, night, noCow, children }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9dcd8" />
        <stop offset="1" stopColor="#ece3cc" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    <rect x={0} y={560} width={W} height={160} fill="#7fae5a" />
    <RoundTree x={170} y={700} s={1.3} />
    <Palm x={1660} y={700} s={1.1} t={t} />
    <Palm x={1800} y={700} s={0.9} t={t + 1} />
    <RoundTree x={1500} y={640} s={0.8} c="#5d9645" />
    {/* house */}
    <g>
      <rect x={480} y={250} width={960} height={500} fill="#ebe7dc" stroke={INK} strokeWidth={5} />
      <polygon points="430,262 1490,262 1430,170 490,170" fill="#c0503a" stroke={INK} strokeWidth={5} />
      {[540, 620, 700, 780, 860, 940, 1020, 1100, 1180, 1260, 1340, 1420].map((xx) => (
        <line key={xx} x1={xx} y1={172} x2={xx - 8} y2={260} stroke="#9e3c2a" strokeWidth={4} />
      ))}
      {[600, 1180].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={340} width={150} height={150} fill="#2c3b33" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={wx + 12 + i * 28} y={340} width={8} height={150} fill="#3f8a5a" />
          ))}
        </g>
      ))}
      <rect x={880} y={330} width={160} height={380} fill="#6d8fb0" stroke={INK} strokeWidth={5} />
      <line x1={960} y1={330} x2={960} y2={710} stroke={INK} strokeWidth={4} />
      <rect x={840} y={710} width={240} height={22} fill="#cfc8b8" stroke={INK} strokeWidth={4} />
      <rect x={810} y={732} width={300} height={22} fill="#c2baa8" stroke={INK} strokeWidth={4} />
      <rect x={520} y={540} width={110} height={50} fill="#d36b4a" opacity={0.7} />
      <rect x={1300} y={300} width={90} height={40} fill="#d36b4a" opacity={0.6} />
    </g>
    {/* ground */}
    <rect x={0} y={750} width={W} height={330} fill="#dccaa0" />
    {[...Array(26)].map((_, i) => (
      <ellipse key={i} cx={(i * 397) % W} cy={790 + ((i * 131) % 270)} rx={10} ry={4} fill="#c7a86a" opacity={0.6} transform={`rotate(${i * 37}, ${(i * 397) % W}, ${790 + ((i * 131) % 270)})`} />
    ))}
    {/* clothesline */}
    <line x1={150} y1={560} x2={150} y2={800} stroke="#7a5a3a" strokeWidth={8} />
    <line x1={470} y1={560} x2={470} y2={800} stroke="#7a5a3a" strokeWidth={8} />
    <line x1={150} y1={575} x2={470} y2={575} stroke={INK} strokeWidth={3} />
    {[["#d9a030", 175], ["#3d6fb0", 255], ["#c8457a", 340]].map(([c, cx]) => (
      <rect key={cx} x={cx as number} y={575} width={64} height={90} fill={c as string} stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(t * 1.5 + (cx as number)) * 2}, ${cx}, 575)`} />
    ))}
    {/* tubewell */}
    <g transform="translate(330,880)">
      <rect x={-60} y={-12} width={120} height={18} fill="#b8b0a0" stroke={INK} strokeWidth={3} />
      <rect x={-10} y={-150} width={20} height={140} fill="#3e7a52" stroke={INK} strokeWidth={3} />
      <path d="M10,-120 l40,0 l0,16 l-30,0" fill="#3e7a52" stroke={INK} strokeWidth={3} />
      <line x1={-10} y1={-140} x2={-80} y2={-110} stroke="#3e7a52" strokeWidth={10} strokeLinecap="round" />
    </g>
    {!noCow ? <Cow x={1600} y={830} t={t} /> : null}
    <Chicken x={1380} y={990} t={t} s={0.9} />
    <Chicken x={1250} y={1020} t={t + 0.7} s={0.8} f={-1} />
    {children}
    {night ? (
      <g>
        <rect width={W} height={H} fill="#0d1838" opacity={0.62} style={{ mixBlendMode: "multiply" }} />
        <circle cx={1700} cy={140} r={50} fill="#fff6d0" opacity={0.9} />
        <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf6a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffcf6a" stopOpacity={0} />
        </radialGradient>
        <circle cx={820} cy={560} r={520} fill="url(#lamp)" />
      </g>
    ) : null}
  </g>
);

export const Lantern: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const fl = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity={0.75} />
          <stop offset="1" stopColor="#ffd27a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-60} r={420 * fl} fill="url(#glow)" />
      <rect x={-34} y={-8} width={68} height={12} fill="#7a3b1e" stroke={INK} strokeWidth={3} />
      <path d="M-26,-8 Q-40,-60 -20,-104 L20,-104 Q40,-60 26,-8 Z" fill="#fff0b8" opacity={0.85} stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={-46} rx={9 * fl} ry={18 * fl} fill="#ffb02e" />
      <rect x={-24} y={-116} width={48} height={12} fill="#7a3b1e" stroke={INK} strokeWidth={3} />
      <path d="M-18,-116 Q0,-150 18,-116" fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** Dark mud-walled room at night with a lantern (kupi) table. */
export const NightRoom: React.FC<{ t: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ t, children, front }) => (
  <g>
    <rect width={W} height={H} fill="#4a3324" />
    <rect x={0} y={760} width={W} height={320} fill="#3a271b" />
    <rect x={1360} y={220} width={260} height={240} fill="#14213d" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={1380 + i * 62} y={220} width={10} height={240} fill="#6b4a2f" />
    ))}
    <circle cx={1540} cy={290} r={24} fill="#f7efc8" />
    <Lantern x={1120} y={820} t={t} />
    {children}
    {/* table in front */}
    <rect x={520} y={820} width={880} height={34} fill="#7a5233" stroke={INK} strokeWidth={5} />
    <rect x={550} y={854} width={820} height={260} fill="#5e3e26" stroke={INK} strokeWidth={5} />
    {front}
    <rect width={W} height={H} fill="url(#vig)" />
  </g>
);

export const Road: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <rect width={W} height={H} fill="#d6e2dc" />
    <rect x={0} y={520} width={W} height={200} fill="#86b061" />
    {[120, 420, 1500, 1780].map((x, i) => (
      <RoundTree key={x} x={x} y={640} s={0.7 + (i % 2) * 0.2} />
    ))}
    <Palm x={760} y={620} s={0.8} t={t} />
    <rect x={0} y={700} width={W} height={200} fill="#7b7b78" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} x={i * 300 + 40} y={790} width={160} height={14} fill="#e8e2c8" />
    ))}
    <rect x={0} y={900} width={W} height={180} fill="#d8c79c" />
    {children}
  </g>
);

export const Bus: React.FC<{ x: number; y: number; t: number; moving?: boolean; windowContent?: React.ReactNode }> = ({ x, y, t, moving, windowContent }) => {
  const shake = moving ? Math.sin(t * 40) * 1.5 : Math.sin(t * 25) * 0.8;
  return (
    <g transform={`translate(${x},${y + shake})`}>
      <rect x={0} y={-430} width={1100} height={370} rx={40} fill="#d63a2f" stroke={INK} strokeWidth={6} />
      <rect x={0} y={-150} width={1100} height={50} fill="#f2c12e" stroke={INK} strokeWidth={4} />
      {[40, 250, 460, 670].map((wx) => (
        <rect key={wx} x={wx} y={-390} width={180} height={150} rx={14} fill="#bfdbe8" stroke={INK} strokeWidth={5} />
      ))}
      <g>{windowContent}</g>
      <rect x={890} y={-390} width={170} height={300} rx={14} fill="#9cc0d0" stroke={INK} strokeWidth={5} />
      {[200, 860].map((wx) => (
        <g key={wx} transform={`translate(${wx},-60) rotate(${moving ? t * 400 : 0})`}>
          <circle r={70} fill="#222" stroke={INK} strokeWidth={5} />
          <circle r={30} fill="#999" />
          <rect x={-4} y={-30} width={8} height={60} fill="#666" />
        </g>
      ))}
    </g>
  );
};

export const Dubai: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <defs>
      <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2a65a" />
        <stop offset="1" stopColor="#f7dca0" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#dsky)" />
    <circle cx={1580} cy={190} r={110 + Math.sin(t * 2) * 4} fill="#fff2b8" />
    <circle cx={1580} cy={190} r={170} fill="#fff2b8" opacity={0.25} />
    {/* skyline */}
    {[[80, 300], [220, 420], [330, 260], [1250, 380], [1380, 520], [1520, 300], [1700, 440]].map(([x, h], i) => (
      <rect key={i} x={x} y={760 - h} width={110} height={h} fill="#d08a54" opacity={0.6} />
    ))}
    {/* building skeleton */}
    <g stroke="#6b5b4b" strokeWidth={10}>
      {[520, 680, 840, 1000].map((x) => (
        <line key={x} x1={x} y1={200} x2={x} y2={780} />
      ))}
      {[240, 380, 520, 660].map((y) => (
        <line key={y} x1={520} y1={y} x2={1000} y2={y} />
      ))}
    </g>
    {/* crane */}
    <g stroke="#e0a21a" strokeWidth={12}>
      <line x1={1140} y1={780} x2={1140} y2={120} />
      <line x1={760} y1={130} x2={1500} y2={130} />
      <line x1={1300 + Math.sin(t * 0.6) * 40} y1={130} x2={1300 + Math.sin(t * 0.6) * 40} y2={360} strokeWidth={3} stroke="#333" />
    </g>
    <rect x={1270 + Math.sin(t * 0.6) * 40} y={360} width={60} height={40} fill="#8a6a4a" stroke={INK} strokeWidth={3} />
    <rect x={0} y={760} width={W} height={320} fill="#e3c48c" />
    {children}
    {/* heat haze tint */}
    <rect width={W} height={H} fill="#ff9a3a" opacity={0.08 + Math.sin(t * 3) * 0.02} />
  </g>
);

/** Interior bedroom (day) with a wooden bed. */
export const Bedroom: React.FC<{ children?: React.ReactNode; bedContent?: React.ReactNode }> = ({ children, bedContent }) => (
  <g>
    <rect width={W} height={H} fill="#cdb593" />
    <rect x={0} y={0} width={W} height={120} fill="#b89d78" />
    <rect x={0} y={780} width={W} height={300} fill="#8f6e4c" />
    <rect x={1400} y={200} width={300} height={260} fill="#bfe0ea" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={1418 + i * 60} y={200} width={10} height={260} fill="#3f8a5a" />
    ))}
    <rect x={150} y={150} width={240} height={560} fill="#7a5233" stroke={INK} strokeWidth={6} />
    <rect x={240} y={150} width={4} height={560} fill={INK} />
    {/* bed */}
    <g>
      <rect x={560} y={560} width={820} height={60} fill="#8a5a36" stroke={INK} strokeWidth={6} />
      <rect x={580} y={620} width={36} height={220} fill="#7a4e2e" stroke={INK} strokeWidth={5} />
      <rect x={1324} y={620} width={36} height={220} fill="#7a4e2e" stroke={INK} strokeWidth={5} />
      <rect x={560} y={420} width={40} height={200} fill="#8a5a36" stroke={INK} strokeWidth={5} />
      <rect x={580} y={530} width={780} height={40} rx={14} fill="#f0e6d0" stroke={INK} strokeWidth={4} />
      <ellipse cx={680} cy={520} rx={90} ry={36} fill="#fbf6ea" stroke={INK} strokeWidth={4} />
    </g>
    {bedContent}
    {children}
  </g>
);

export const ShopFront: React.FC = () => (
  <g transform="translate(120,180)">
    <rect x={0} y={60} width={520} height={560} fill="#e7dcc4" stroke={INK} strokeWidth={5} />
    <polygon points="-30,70 550,70 520,0 0,0" fill="#4f7fb0" stroke={INK} strokeWidth={5} />
    <rect x={40} y={90} width={440} height={70} rx={10} fill="#f6d046" stroke={INK} strokeWidth={4} />
    <foreignObject x={40} y={92} width={440} height={66}>
      <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 44, textAlign: "center", color: "#7a2a1a", lineHeight: "66px" }}>রফিক স্টোর</div>
    </foreignObject>
    {[200, 300, 400].map((y) => (
      <g key={y}>
        <rect x={40} y={y + 80} width={440} height={10} fill="#7a5233" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={60 + i * 70} y={y + 30} width={44} height={50} rx={6} fill={["#d9534f", "#5cb85c", "#f0ad4e", "#5bc0de", "#e67e22", "#9b59b6"][(i + y / 100) % 6]} stroke={INK} strokeWidth={2} />
        ))}
      </g>
    ))}
    <rect x={20} y={520} width={480} height={100} fill="#8a5a36" stroke={INK} strokeWidth={5} />
  </g>
);

/** Clay money bank (matir bank). */
export const ClayBank: React.FC<{ x: number; y: number; s?: number; shake?: number }> = ({ x, y, s = 1, shake = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${shake})`}>
    <ellipse cx={0} cy={8} rx={120} ry={18} fill="rgba(0,0,0,0.25)" />
    <path d="M-60,0 Q-140,-80 -90,-170 Q-40,-230 0,-232 Q40,-230 90,-170 Q140,-80 60,0 Z" fill="#c4683b" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-236} rx={36} ry={14} fill="#b05a30" stroke={INK} strokeWidth={4} />
    <rect x={-30} y={-176} width={60} height={10} rx={5} fill="#3a1d10" />
    <path d="M-80,-120 Q0,-100 80,-120" fill="none" stroke="#e8a070" strokeWidth={5} />
    <path d="M-72,-60 Q0,-40 72,-60" fill="none" stroke="#e8a070" strokeWidth={5} />
    <ellipse cx={-50} cy={-150} rx={16} ry={30} fill="#e08a5a" opacity={0.5} />
  </g>
);

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#1a0f08" stopOpacity={0.55} />
    </radialGradient>
  </defs>
);
