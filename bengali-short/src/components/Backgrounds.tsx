import React from 'react';
import {Bread, WaterBottle} from './Props';
import {wobble} from '../animations/ease';

const FLOOR_Y = 1300;

/* ---------------------- Dubai migrant accommodation ---------------------- */
export const DubaiRoom: React.FC<{t: number; par?: number}> = ({t, par = 0}) => {
  const fan = (t * 0.55 * 360) % 360; // slowly rotating ceiling fan
  const px = (f: number) => par * f; // parallax offset per layer
  const cars = [0, 1, 2, 3, 4].map((i) => ({x: ((t * (60 + i * 17) + i * 210) % 640) , y: 712 + (i % 2) * 22, c: i % 2 ? '#ff6b5a' : '#fff1c4'}));
  return (
    <g>
      <defs>
        <linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4a59" /><stop offset="1" stopColor="#2a3541" /></linearGradient>
        <linearGradient id="dfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#252d36" /><stop offset="1" stopColor="#171c23" /></linearGradient>
        <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f87a1" /><stop offset="1" stopColor="#c0a98c" /></linearGradient>
        <radialGradient id="dvig" cx="0.5" cy="0.45" r="0.8"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#05080c" stopOpacity={0.75} /></radialGradient>
      </defs>
      {/* back wall + floor */}
      <rect x={-300} y={-200} width={1680} height={FLOOR_Y + 200} fill="url(#dw)" />
      <rect x={-300} y={FLOOR_Y} width={1680} height={900} fill="url(#dfl)" />
      <rect x={-300} y={FLOOR_Y - 18} width={1680} height={26} fill="#1d252e" />
      {/* painted wall: patches, peeling, stains, cracks */}
      <g opacity={0.9}>
        <rect x={-300} y={820} width={1680} height={440} fill="#34414e" opacity={0.7} />
        <path d="M -300 820 L 1380 820" stroke="#566574" strokeWidth={5} opacity={0.6} />
        <path d="M 640 -200 q 20 140 -6 260 q -20 90 14 150" stroke="#222b34" strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M 120 1020 q 30 -60 90 -30 q 60 40 20 100 q -50 40 -100 -10 Z" fill="#4b5a69" opacity={0.7} />
        <path d="M 860 300 q 60 -20 100 30 q 20 70 -40 90 q -80 -10 -60 -120 Z" fill="#2a343f" opacity={0.55} />
        <path d="M 760 1080 q 40 -30 90 -10 l 10 60 q -50 24 -100 0 Z" fill="#3f4e5d" opacity={0.7} />
        <ellipse cx={900} cy={190} rx={150} ry={80} fill="#222c36" opacity={0.35} />
      </g>
      {/* window with moving city traffic */}
      <g transform={`translate(${px(-10)} 0)`}>
        <rect x={72} y={318} width={364} height={470} fill="#10151b" />
        <rect x={86} y={332} width={336} height={442} fill="url(#dsky)" />
        <clipPath id="dwin"><rect x={86} y={332} width={336} height={442} /></clipPath>
        <g clipPath="url(#dwin)">
          {[[96, 560, 60], [150, 500, 70], [214, 540, 54], [262, 470, 80], [330, 520, 60], [380, 580, 50]].map(([x, y, w], i) => (
            <g key={i}><rect x={x} y={y} width={w} height={780 - y} fill="#36465a" />{Array.from({length: 7}).map((_, k) => <rect key={k} x={x + 8 + (k % 2) * 24} y={y + 14 + Math.floor(k / 2) * 32} width={10} height={14} fill="#ffd98a" opacity={0.65 + 0.3 * wobble(t * 0.3 + i + k)} />)}</g>
          ))}
          <rect x={86} y={742} width={336} height={34} fill="#1e2630" />
          {cars.map((c, i) => <g key={i}><rect x={86 + c.x - 40} y={c.y + 20} width={34} height={11} rx={4} fill="#0b0e12" /><circle cx={86 + c.x - 6} cy={c.y + 26} r={5} fill={c.c} opacity={0.95} /></g>)}
        </g>
        <path d="M 254 332 L 254 774 M 86 552 L 422 552" stroke="#10151b" strokeWidth={10} />
        <rect x={72} y={318} width={364} height={470} fill="none" stroke="#586675" strokeWidth={12} />
        <rect x={60} y={780} width={388} height={22} fill="#566371" />
        {/* light spill across the wall/floor */}
        <path d="M 436 400 L 920 700 L 980 1290 L 436 780 Z" fill="#cfe0f2" opacity={0.07} />
      </g>
      {/* hanging work clothes */}
      <g transform={`translate(${px(6)} 0)`}>
        <path d="M 760 420 L 1040 420" stroke="#1b2229" strokeWidth={6} />
        {[800, 900, 990].map((x, i) => (
          <g key={x} transform={`translate(${x} 424) rotate(${wobble(t * 0.9, i + 1) * 2.4})`}>
            <path d="M 0 0 l -8 14 h 16 z" fill="#7a828b" />
            <path d={`M -50 14 L 50 14 L 66 50 L 44 56 L 38 ${i === 1 ? 260 : 300} L -38 ${i === 1 ? 260 : 300} L -44 56 L -66 50 Z`} fill={['#c46a2a', '#8a95a1', '#5e7389'][i]} stroke="#1b2229" strokeOpacity={0.35} />
            <path d="M -14 14 L 0 40 L 14 14" stroke="#1b2229" strokeOpacity={0.4} strokeWidth={3} fill="none" />
            <rect x={-38} y={120} width={76} height={10} fill="#d8d28a" opacity={i === 0 ? 0.9 : 0} />
          </g>
        ))}
      </g>
      {/* ceiling fan (seen from below) */}
      <g transform={`translate(${760 + px(4)} 96)`}>
        <rect x={-6} y={-300} width={12} height={300} fill="#1d252e" />
        <rect x={-34} y={-6} width={68} height={40} rx={14} fill="#46525f" />
        <g transform="translate(0 40)">
          <ellipse cx={0} cy={0} rx={250} ry={50} fill="#000" opacity={0.08} />
          <g transform={`scale(1 0.2) rotate(${fan})`}>
            {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 20 -22 L 250 -34 Q 270 0 250 34 L 20 22 Z" fill="#6c7782" stroke="#2c353f" strokeWidth={5} /></g>)}
            <circle r={36} fill="#566270" />
          </g>
        </g>
      </g>
      {/* mattress, blanket, belongings */}
      <g transform={`translate(${px(14)} 0)`}>
        <path d="M 40 1316 L 1040 1316 L 1110 1432 L -30 1432 Z" fill="#4e5f70" />
        <path d="M 40 1316 L 1040 1316 L 1052 1344 L 28 1344 Z" fill="#6e8296" />
        <path d="M 60 1360 q 120 -30 280 -6 q 120 20 240 -4 q 160 -24 380 14" stroke="#3a4856" strokeWidth={5} fill="none" opacity={0.7} />
        <ellipse cx={908} cy={1338} rx={120} ry={30} fill="#9aa8b6" opacity={0.85} />
        <path d="M 120 1346 q 80 -34 220 -10 l 40 40 q -150 24 -270 4 Z" fill="#7a5a4a" opacity={0.85} />
        <g transform="translate(980 1310)"><WaterBottle /></g>
        <g transform="translate(110 1398)"><ellipse cx={0} cy={0} rx={70} ry={16} fill="#2d3640" /><rect x={-60} y={-20} width={120} height={20} rx={9} fill="#3b4652" /></g>
        <g transform="translate(300 1470) scale(0.9)">
          <rect x={-70} y={-24} width={140} height={44} rx={6} fill="#e8d8b8" opacity={0.9} /><text x={0} y={5} fontSize={18} textAnchor="middle" fill="#6a5a3a" fontFamily="sans-serif">BREAD</text>
        </g>
      </g>
      <rect x={-300} y={-200} width={1680} height={2400} fill="url(#dvig)" />
      <rect x={-300} y={-200} width={1680} height={2400} fill="#1a3350" opacity={0.18} />
    </g>
  );
};

/* ---------------------- Rural Bangladeshi home ---------------------- */
export const VillageHome: React.FC<{t: number; par?: number}> = ({t, par = 0}) => {
  const px = (f: number) => par * f;
  const curtain = (k: number) => Math.sin(t * 1.3 + k) * 10 + Math.sin(t * 0.7 + k * 2) * 6;
  const motes = Array.from({length: 26}).map((_, i) => ({
    x: 640 + ((i * 97 + t * (6 + (i % 5))) % 330), y: 420 + ((i * 53 + t * (4 + (i % 3) * 3)) % 780), r: 1.6 + (i % 3),
  }));
  return (
    <g>
      <defs>
        <linearGradient id="vw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6e4f35" /><stop offset="1" stopColor="#8f6b49" /></linearGradient>
        <linearGradient id="vroof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b4a49" /><stop offset="1" stopColor="#6b5a4c" /></linearGradient>
        <linearGradient id="vtab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a32" /><stop offset="1" stopColor="#6a4222" /></linearGradient>
        <linearGradient id="vsun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe3a8" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd08a" stopOpacity={0} /></linearGradient>
        <radialGradient id="vvig" cx="0.5" cy="0.45" r="0.8"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#2a1608" stopOpacity={0.6} /></radialGradient>
      </defs>
      <rect x={-300} y={-200} width={1680} height={2400} fill="url(#vw)" />
      {/* tin roof, corrugated */}
      <g>
        <path d="M -300 -200 L 1380 -200 L 1380 330 Q 540 280 -300 330 Z" fill="url(#vroof)" />
        {Array.from({length: 34}).map((_, i) => <path key={i} d={`M ${-300 + i * 52} -200 L ${-300 + i * 52} ${320 - Math.abs(i - 17) * 1.2}`} stroke="#2e2d2c" strokeWidth={6} opacity={0.5} />)}
        {Array.from({length: 17}).map((_, i) => <path key={i} d={`M ${-300 + i * 100} ${-120 + (i % 3) * 80} l 60 120`} stroke="#8c4a2a" strokeWidth={6} opacity={0.25} />)}
        <path d="M -300 326 Q 540 276 1380 326" stroke="#2c2018" strokeWidth={14} fill="none" />
      </g>
      {/* mud/plaster wall patches */}
      <g opacity={0.8}>
        <path d="M 60 560 q 70 -50 150 -10 q 40 70 -30 120 q -110 10 -120 -110 Z" fill="#a47a52" opacity={0.6} />
        <path d="M 260 980 q 80 -40 150 0 q 20 70 -60 90 q -100 -10 -90 -90 Z" fill="#7d5738" opacity={0.5} />
        <path d="M 440 360 L 440 1000" stroke="#5a3d26" strokeWidth={3} opacity={0.4} />
      </g>
      {/* wall hangings: framed photo, calendar, lantern */}
      <g transform={`translate(${px(5)} 0)`}>
        <rect x={110} y={470} width={150} height={190} fill="#3a2514" /><rect x={122} y={482} width={126} height={166} fill="#d8c7a6" />
        <circle cx={185} cy={550} r={26} fill="#b97b4d" /><path d="M 150 640 q 35 -50 70 0 Z" fill="#8fb6d8" /><path d="M 160 535 q 25 -26 50 0" fill="#14100e" />
        <rect x={290} y={430} width={90} height={130} fill="#c9b78e" /><rect x={290} y={430} width={90} height={26} fill="#a63b2c" />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={298 + (i % 4) * 20} y={468 + Math.floor(i / 4) * 26} width={14} height={4} fill="#5a4a2a" />)}
        <g transform={`translate(330 640) rotate(${wobble(t, 2) * 1.5})`}><path d="M 0 0 L 0 36" stroke="#2a1608" strokeWidth={4} /><rect x={-16} y={36} width={32} height={60} rx={8} fill="#7a5a2a" /><rect x={-10} y={46} width={20} height={36} fill="#ffcc66" opacity={0.7} /></g>
      </g>
      {/* window with bright afternoon light + swaying curtain */}
      <g transform={`translate(${px(-8)} 0)`}>
        <rect x={604} y={392} width={380} height={470} fill="#3b2412" />
        <rect x={620} y={408} width={348} height={438} fill="#ffe7b0" />
        <rect x={620} y={408} width={348} height={438} fill="#bfe08a" opacity={0.25} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${660 + i * 120} 846 q ${20 + i * 10} -140 ${-30 + i * 40} -260 q ${30 - i * 20} 80 ${60 + i * 6} 140 z`} fill="#4f7d34" opacity={0.7} />)}
        <path d="M 794 408 L 794 846 M 620 626 L 968 626" stroke="#3b2412" strokeWidth={10} />
        <path d={`M 612 400 Q ${664 + curtain(0)} 560 ${650 + curtain(1)} 860 L 700 860 Q ${716 + curtain(2)} 560 ${724 + curtain(3)} 400 Z`} fill="#d9b38a" opacity={0.95} />
        <path d={`M 976 400 Q ${928 + curtain(4)} 560 ${940 + curtain(5)} 860 L 890 860 Q ${880 + curtain(6)} 560 ${868 + curtain(7)} 400 Z`} fill="#d9b38a" opacity={0.95} />
        <rect x={590} y={856} width={408} height={20} fill="#4a2e18" />
      </g>
      {/* sun shafts + dust */}
      <path d="M 620 410 L 968 410 L 600 1400 L 150 1260 Z" fill="url(#vsun)" opacity={0.5} />
      {motes.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#fff1c9" opacity={0.35 + 0.25 * Math.sin(t * 2 + i)} />)}
      {/* floor */}
      <rect x={-300} y={1480} width={1680} height={700} fill="#5a3b24" />
      <rect x={-300} y={1470} width={1680} height={16} fill="#3a2414" />
      <rect x={-300} y={-200} width={1680} height={2400} fill="url(#vvig)" />
      <rect x={-300} y={-200} width={1680} height={2400} fill="#ffb14a" opacity={0.07} />
    </g>
  );
};

/** Old wooden table, drawn in front of the seated mother. */
export const Table: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <path d="M 20 1090 L 1060 1090 L 1140 1360 L -60 1360 Z" fill="url(#vtab)" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${60 + i * 120} 1090 L ${i * 120 - 40 + (i - 4) * 14} 1360`} stroke="#4a2c14" strokeWidth={3} opacity={0.45} />)}
    <path d="M 120 1160 q 260 -18 520 6" stroke="#b37a48" strokeWidth={5} fill="none" opacity={0.35} />
    <rect x={-60} y={1360} width={1200} height={44} fill="#5b3820" />
    <rect x={-20} y={1404} width={60} height={520} fill="#4c2e18" /><rect x={1000} y={1404} width={60} height={520} fill="#4c2e18" />
    <path d="M -60 1360 L 1140 1360" stroke="#c18a55" strokeWidth={4} opacity={0.5} />
    <ellipse cx={560} cy={1270} rx={330} ry={60} fill="#ffd9a0" opacity={0.12} />
    {children}
  </g>
);
