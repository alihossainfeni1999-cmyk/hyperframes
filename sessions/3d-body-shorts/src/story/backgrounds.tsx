// Flat-2D sets for the village story (1920×1080 SVG). Original art, deterministic (no randomness).
import React from 'react';

const INK = '#2b1d16';
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Palm: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const sway = Math.sin(t * 0.8 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -8 0 C -14 -120, 6 -240, -2 -360 L 14 -360 C 20 -240, 6 -120, 10 0 Z" fill="#8a6a45" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => {
        const a = -150 + k * 50 + sway;
        return (
          <g key={k} transform={`translate(6 -360) rotate(${a})`}>
            <path d="M 0 0 C 60 -30, 130 -10, 170 30 C 120 10, 60 10, 0 6 Z" fill={k % 2 ? '#3f8f3a' : '#4fa446'} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      <circle cx={0} cy={-352} r={9} fill="#6b4a2a" /><circle cx={14} cy={-348} r={9} fill="#6b4a2a" />
    </g>
  );
};

const Banana: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-150} width={16} height={150} fill="#7a9a3a" stroke={INK} strokeWidth={3} />
    {[-1, 1, -0.6, 0.6].map((d, k) => (
      <path key={k} transform={`translate(0 ${-140 + k * 10}) rotate(${d * 55 + Math.sin(t + k) * 2})`} d="M 0 0 C 30 -60, 90 -80, 120 -60 C 90 -40, 40 -20, 0 0 Z" fill="#6cbf45" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);

const Sky: React.FC<{time: string}> = ({time}) => {
  const [top, bottom] = time === 'afternoon' ? ['#f3c27a', '#fde9c3'] : time === 'morning' ? ['#8fd0f2', '#e6f6ff'] : ['#7cc4ee', '#dff2ff'];
  return (
    <>
      <defs>
        <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#sky-${time})`} />
    </>
  );
};

const Clouds: React.FC<{t: number}> = ({t}) => (
  <>
    {[0, 1, 2].map((i) => {
      const x = ((180 + i * 700 + t * 12) % 2300) - 200;
      return (
        <g key={i} transform={`translate(${x} ${110 + i * 40})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="#fff" />
          <ellipse cx={60} cy={-18} rx={70} ry={36} fill="#fff" />
          <ellipse cx={-60} cy={-8} rx={60} ry={28} fill="#fff" />
        </g>
      );
    })}
  </>
);

const TreeLine: React.FC<{y: number}> = ({y}) => (
  <g>
    {Array.from({length: 14}, (_, i) => (
      <ellipse key={i} cx={i * 150 + 40 * hash(i)} cy={y - 30 * hash(i + 9)} rx={110 + 40 * hash(i + 3)} ry={70 + 25 * hash(i + 5)} fill={i % 2 ? '#5a9a4a' : '#4c8c40'} />
    ))}
    <rect x={0} y={y} width={1920} height={60} fill="#4c8c40" />
  </g>
);

const Bricks: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const rows = Math.floor(h / 26);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#b4563a" stroke={INK} strokeWidth={4} />
      {Array.from({length: rows}, (_, r) => (
        <g key={r}>
          <line x1={x} y1={y + r * 26} x2={x + w} y2={y + r * 26} stroke="#8e3f29" strokeWidth={2} />
          {Array.from({length: Math.floor(w / 60)}, (_, c) => (
            <line key={c} x1={x + c * 60 + (r % 2) * 30} y1={y + r * 26} x2={x + c * 60 + (r % 2) * 30} y2={y + r * 26 + 26} stroke="#8e3f29" strokeWidth={2} />
          ))}
        </g>
      ))}
    </g>
  );
};

const BarWindow: React.FC<{x: number; y: number; w?: number; h?: number}> = ({x, y, w = 120, h = 110}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#3a2a20" stroke={INK} strokeWidth={4} />
    {Array.from({length: 5}, (_, i) => <line key={i} x1={x + (i + 1) * (w / 6)} y1={y} x2={x + (i + 1) * (w / 6)} y2={y + h} stroke="#cfcfcf" strokeWidth={5} />)}
  </g>
);

export const Courtyard: React.FC<{t: number; time: string}> = ({t, time}) => (
  <g>
    <Sky time={time} />
    <Clouds t={t} />
    <TreeLine y={520} />
    <Palm x={160} y={640} s={1.1} t={t} />
    <Palm x={1780} y={630} s={1.15} t={t + 2} />
    {/* house */}
    <Bricks x={330} y={330} w={860} h={330} />
    <path d="M 290 345 L 760 180 L 1230 345 Z" fill="#c9a15a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({length: 18}, (_, i) => <line key={i} x1={330 + i * 50} y1={340} x2={760} y2={190} stroke="#a8823f" strokeWidth={3} opacity={0.6} />)}
    <rect x={700} y={450} width={120} height={210} fill="#c7a46a" stroke={INK} strokeWidth={4} />
    <line x1={760} y1={450} x2={760} y2={660} stroke={INK} strokeWidth={3} />
    <BarWindow x={430} y={430} />
    <BarWindow x={960} y={430} />
    {/* courtyard ground */}
    <path d="M 0 640 L 1920 640 L 1920 1080 L 0 1080 Z" fill="#dcbb84" />
    {Array.from({length: 40}, (_, i) => <ellipse key={i} cx={hash(i) * 1920} cy={680 + hash(i + 40) * 380} rx={8 + hash(i + 7) * 14} ry={3 + hash(i + 3) * 4} fill="#c9a46c" />)}
    <Banana x={1320} y={660} t={t} />
    {/* haystack + clothesline */}
    <path d="M 1420 660 C 1440 520, 1600 520, 1620 660 Z" fill="#e3b44a" stroke={INK} strokeWidth={4} />
    <line x1={1240} y1={420} x2={1380} y2={440} stroke="#555" strokeWidth={3} />
    <rect x={1280} y={428} width={40} height={60} fill="#e0553a" stroke={INK} strokeWidth={3} transform="rotate(4 1300 430)" />
  </g>
);

export const Complex: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky time="day" />
    <Clouds t={t} />
    <TreeLine y={500} />
    <Palm x={120} y={620} s={1.05} t={t} />
    <Palm x={1820} y={620} s={1.1} t={t + 1} />
    <rect x={300} y={230} width={1320} height={400} fill="#f2f2ee" stroke={INK} strokeWidth={5} />
    <rect x={300} y={430} width={1320} height={18} fill="#2f9a5a" />
    <rect x={300} y={230} width={1320} height={20} fill="#2f9a5a" />
    <rect x={640} y={262} width={640} height={76} rx={10} fill="#2f9a5a" stroke={INK} strokeWidth={4} />
    <text x={960} y={315} textAnchor="middle" fontFamily="'Noto Sans Bengali', sans-serif" fontWeight={800} fontSize={42} fill="#fff">উপজেলা স্বাস্থ্য কমপ্লেক্স</text>
    {Array.from({length: 7}, (_, i) => i !== 3 && <rect key={i} x={360 + i * 180} y={470} width={110} height={110} fill="#9cc7d8" stroke={INK} strokeWidth={4} />)}
    {Array.from({length: 7}, (_, i) => <rect key={i} x={360 + i * 180} y={360} width={110} height={50} fill="#9cc7d8" stroke={INK} strokeWidth={4} />)}
    <rect x={890} y={470} width={140} height={160} fill="#5a6a7a" stroke={INK} strokeWidth={4} />
    <path d="M 0 630 L 1920 630 L 1920 1080 L 0 1080 Z" fill="#cfb07a" />
    <path d="M 0 760 L 1920 760 L 1920 860 L 0 860 Z" fill="#b7b0a2" />
    {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 170 + 20} y={806} width={90} height={8} fill="#e9e4d8" />)}
  </g>
);

export const Clinic: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1920} height={1080} fill="#cfe6e0" />
    <rect x={0} y={760} width={1920} height={320} fill="#b9c9c2" />
    {Array.from({length: 9}, (_, i) => <line key={i} x1={i * 240} y1={760} x2={i * 240 - 80} y2={1080} stroke="#a7b8b1" strokeWidth={3} />)}
    {/* window */}
    <rect x={160} y={180} width={300} height={260} fill="#a8dcf0" stroke={INK} strokeWidth={5} />
    <line x1={310} y1={180} x2={310} y2={440} stroke={INK} strokeWidth={4} />
    <Palm x={260} y={520} s={0.55} t={t} />
    {/* wall chart + clock */}
    <rect x={1260} y={170} width={220} height={280} fill="#fff" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1290} y={210 + i * 38} width={160 - i * 18} height={14} fill={i === 0 ? '#e0553a' : '#9aa4ad'} />)}
    <circle cx={1660} cy={220} r={52} fill="#fff" stroke={INK} strokeWidth={5} />
    <line x1={1660} y1={220} x2={1660} y2={185} stroke={INK} strokeWidth={5} />
    <line x1={1660} y1={220} x2={1690} y2={232} stroke={INK} strokeWidth={4} />
    {/* bed */}
    <rect x={1500} y={560} width={360} height={60} rx={10} fill="#3aa070" stroke={INK} strokeWidth={4} />
    <rect x={1500} y={620} width={360} height={24} fill="#d8dde2" stroke={INK} strokeWidth={4} />
    <rect x={1510} y={644} width={14} height={120} fill="#9aa4ad" stroke={INK} strokeWidth={3} />
    <rect x={1836} y={644} width={14} height={120} fill="#9aa4ad" stroke={INK} strokeWidth={3} />
    <rect x={1520} y={530} width={110} height={40} rx={14} fill="#fff" stroke={INK} strokeWidth={4} />
    {/* BP monitor on stand */}
    <rect x={540} y={330} width={170} height={130} rx={10} fill="#dfe5ea" stroke={INK} strokeWidth={4} />
    <rect x={560} y={350} width={130} height={70} fill="#1b2a33" />
    <path d={`M 565 390 L 590 390 L 600 365 L 612 412 L 624 390 L 685 390`} stroke="#5ff08a" strokeWidth={3} fill="none" />
    <rect x={618} y={460} width={14} height={300} fill="#9aa4ad" stroke={INK} strokeWidth={3} />
  </g>
);

/** Desk drawn in front of the seated doctor. */
export const Desk: React.FC = () => (
  <g>
    <rect x={560} y={620} width={560} height={40} fill="#9a6a3a" stroke={INK} strokeWidth={5} />
    <rect x={580} y={660} width={520} height={200} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
    <rect x={620} y={590} width={120} height={30} fill="#fff" stroke={INK} strokeWidth={3} />
    <rect x={980} y={575} width={22} height={45} fill="#3d7bd9" stroke={INK} strokeWidth={3} />
  </g>
);

export const Card: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1f6f5c" />
        <stop offset="1" stopColor="#123f52" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#card)" />
    {Array.from({length: 18}, (_, i) => (
      <circle key={i} cx={hash(i) * 1920} cy={((hash(i + 30) * 1080 - t * 20 * (0.5 + hash(i + 2))) % 1200 + 1200) % 1200 - 60} r={6 + hash(i + 4) * 14} fill="#ffffff" opacity={0.06} />
    ))}
  </g>
);
