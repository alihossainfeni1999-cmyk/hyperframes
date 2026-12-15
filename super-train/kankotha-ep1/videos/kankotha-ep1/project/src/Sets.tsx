import React from 'react';
import { rnd } from './lib';

const OUT = '#3a2618';
export const GROUND = 900;

/* ── shared pieces ── */
export const Sky: React.FC<{ f: number; night?: boolean; dusk?: boolean; rain?: boolean; hot?: boolean }> = ({ f, night, dusk, rain, hot }) => {
  const top = night ? '#141c38' : dusk ? '#f0a36b' : hot ? '#f6d9a0' : '#a9d3ea';
  const bot = night ? '#2e3b63' : dusk ? '#f7d39c' : hot ? '#fbecc8' : rain ? '#b8c2c8' : '#e3f1f6';
  const t2 = rain ? '#8c99a3' : top;
  return (
    <g>
      <defs>
        <linearGradient id={`sky${night ? 'n' : dusk ? 'd' : rain ? 'r' : hot ? 'h' : ''}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t2} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#sky${night ? 'n' : dusk ? 'd' : rain ? 'r' : hot ? 'h' : ''})`} />
      {night && Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 50) * 420} r={1.5 + rnd(i + 9) * 2} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i))} />)}
      {night && <g><circle cx={1580} cy={150} r={56} fill="#fbf3cf" /><circle cx={1604} cy={136} r={50} fill="#141c38" opacity={0.0} /></g>}
      {!night && !rain && [0, 1, 2].map((i) => {
        const x = ((i * 700 + f * (0.25 + i * 0.08)) % 2300) - 200;
        return <Cloud key={i} x={x} y={90 + i * 55} s={0.8 + i * 0.25} />;
      })}
      {rain && [0, 1, 2, 3].map((i) => <Cloud key={i} x={i * 520 + ((f * 0.4) % 80)} y={70 + (i % 2) * 40} s={1.6} c="#7f8c95" />)}
      {!night && !rain && [0, 1, 2].map((i) => {
        const x = ((f * (1.6 + i * 0.3) + i * 400) % 2200) - 100;
        const y = 180 + i * 30 + Math.sin(f / 10 + i) * 8;
        const w = Math.sin(f / 3 + i) * 5;
        return <path key={'b' + i} d={`M${x - 14} ${y + w} Q${x - 7} ${y - 6} ${x} ${y} Q${x + 7} ${y - 6} ${x + 14} ${y + w}`} stroke="#333" strokeWidth={3} fill="none" />;
      })}
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#fff' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity={0.95}>
    <ellipse cx={0} cy={0} rx={70} ry={30} />
    <ellipse cx={-40} cy={8} rx={46} ry={24} />
    <ellipse cx={44} cy={8} rx={50} ry={24} />
    <ellipse cx={10} cy={-20} rx={44} ry={28} />
  </g>
);

export const Rain: React.FC<{ f: number; n?: number; op?: number }> = ({ f, n = 120, op = 0.6 }) => (
  <g stroke="#dfe9f0" strokeWidth={3} opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const x = (rnd(i) * 2100 + f * 6) % 2100 - 100;
      const y = (rnd(i + 99) * 1100 + f * 38) % 1150 - 60;
      return <path key={i} d={`M${x} ${y} l-10 34`} />;
    })}
  </g>
);

export const Palm: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => {
  const sway = Math.sin(f / 30 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-10 0 Q-24 -160 6 -330 L20 -330 Q-6 -160 10 0 Z" fill="#8a6a45" stroke={OUT} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = -150 + i * 52 + sway;
        return <path key={i} transform={`translate(13 -330) rotate(${a})`} d="M0 0 Q70 -40 150 20 Q70 -10 0 0 Z" fill={i % 2 ? '#4e8d3a' : '#5ea245'} stroke={OUT} strokeWidth={2.5} />;
      })}
    </g>
  );
};

export const Banana: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-150} width={20} height={150} fill="#7da34a" stroke={OUT} strokeWidth={3} />
    {[-50, -10, 30, 70].map((a, i) => <path key={i} transform={`translate(0 -150) rotate(${a - 20})`} d="M0 0 Q40 -80 20 -170 Q-20 -80 0 0 Z" fill="#6fb04a" stroke={OUT} strokeWidth={2.5} />)}
  </g>
);

export const MangoTree: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 0 Q-20 -140 -10 -220 L14 -220 Q24 -140 30 0 Z" fill="#7a5532" stroke={OUT} strokeWidth={3} />
    <path d="M0 -180 L-70 -260 M6 -200 L80 -270" stroke="#7a5532" strokeWidth={14} strokeLinecap="round" />
    {[[-110, -300, 110], [20, -360, 130], [130, -290, 100], [-40, -420, 110], [60, -230, 90], [-140, -220, 80]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx + Math.sin(f / 40 + i) * 2} cy={cy} r={r} fill={i % 2 ? '#3f7d33' : '#4b9140'} stroke={OUT} strokeWidth={3} />
    ))}
    {[[-60, -270], [50, -300], [110, -250], [-120, -330]].map(([cx, cy], i) => <ellipse key={'m' + i} cx={cx} cy={cy} rx={12} ry={16} fill="#e1b12c" stroke={OUT} strokeWidth={2} />)}
  </g>
);

export const Ground: React.FC<{ c?: string; grass?: string; y?: number }> = ({ c = '#cdb07f', grass = '#7fb069', y = GROUND - 170 }) => (
  <g>
    <rect x={0} y={y} width={1920} height={60} fill={grass} />
    <rect x={0} y={y + 50} width={1920} height={1080 - y} fill={c} />
    {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M${i * 90 + 20} ${y + 58} l6 -16 l6 16`} stroke="#5e9150" strokeWidth={3} fill="none" />)}
  </g>
);

export const Hen: React.FC<{ x: number; y: number; f: number; flip?: boolean; c?: string }> = ({ x, y, f, flip, c = '#f5f5f5' }) => {
  const peck = Math.max(0, Math.sin(f / 7 + x)) > 0.85 ? 18 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx={0} cy={-30} rx={34} ry={24} fill={c} stroke={OUT} strokeWidth={3} />
      <path d="M-30 -40 l-16 -16 l6 22 Z" fill={c} stroke={OUT} strokeWidth={3} />
      <g transform={`rotate(${peck} 22 -40)`}>
        <circle cx={28} cy={-58} r={14} fill={c} stroke={OUT} strokeWidth={3} />
        <path d="M40 -60 l12 4 l-12 4 Z" fill="#f39c12" />
        <path d="M22 -72 q6 -10 12 0" fill="#e74c3c" />
        <circle cx={32} cy={-60} r={2.5} fill="#000" />
      </g>
      <path d="M-6 -8 v8 M6 -8 v8" stroke="#f39c12" strokeWidth={4} />
    </g>
  );
};

/* ── SETS ── */
type SP = { f: number; night?: boolean; rain?: boolean; dusk?: boolean };

/** old tin-roof bamboo house (12 years ago) */
export const TinHouseSet: React.FC<SP & { leak?: boolean; hens?: boolean; car?: number }> = ({ f, rain, hens = true, car }) => (
  <g>
    <Sky f={f} rain={rain} />
    <Palm x={140} y={730} s={1.1} f={f} />
    <Palm x={1760} y={730} s={1.2} f={f} />
    <Banana x={1580} y={735} s={1.1} />
    <Ground />
    {/* house */}
    <g transform="translate(560 0)">
      <rect x={0} y={420} width={760} height={330} fill="#d8b77a" stroke={OUT} strokeWidth={4} />
      <g stroke="#a98652" strokeWidth={3} opacity={0.8}>
        {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M${i * 36} 420 l120 330`} />)}
        {Array.from({ length: 22 }).map((_, i) => <path key={'b' + i} d={`M${i * 36 + 120} 420 l-120 330`} />)}
      </g>
      <path d="M-50 430 L60 290 H700 L810 430 Z" fill="#6c8f5a" stroke={OUT} strokeWidth={4} />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-30 + i * 28} 428 L${70 + i * 21.5} 294`} stroke="#557545" strokeWidth={3} />)}
      {/* rust patches */}
      <ellipse cx={240} cy={360} rx={40} ry={14} fill="#a0522d" opacity={0.6} />
      <ellipse cx={520} cy={330} rx={30} ry={10} fill="#a0522d" opacity={0.6} />
      <rect x={300} y={520} width={150} height={230} fill="#3d6ea5" stroke={OUT} strokeWidth={4} />
      <path d="M375 520 V750" stroke={OUT} strokeWidth={3} />
      <rect x={80} y={520} width={140} height={110} fill="#5a3d24" stroke={OUT} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${100 + i * 32} 520 V630`} stroke="#c9a66b" strokeWidth={6} />)}
      <rect x={540} y={520} width={140} height={110} fill="#5a3d24" stroke={OUT} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${560 + i * 32} 520 V630`} stroke="#c9a66b" strokeWidth={6} />)}
    </g>
    {/* tube well */}
    <g transform="translate(420 760)">
      <rect x={-10} y={-120} width={20} height={120} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
      <path d="M10 -100 h40 v14" stroke="#7f8c8d" strokeWidth={12} fill="none" />
      <path d="M-10 -110 l-50 -20" stroke="#7f8c8d" strokeWidth={10} strokeLinecap="round" />
    </g>
    {hens && <><Hen x={1400} y={830} f={f} /><Hen x={1500} y={860} f={f + 20} c="#c0703a" flip /><Hen x={300} y={880} f={f + 40} c="#e9d8b0" /></>}
    {car !== undefined && <Microbus x={car} y={880} f={f} />}
    {rain && <Rain f={f} />}
  </g>
);

export const Microbus: React.FC<{ x: number; y: number; f: number; flip?: boolean }> = ({ x, y, f, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-200 -40 V-170 Q-200 -200 -170 -200 H120 Q170 -200 200 -120 V-40 Z" fill="#ecf0f1" stroke={OUT} strokeWidth={4} />
    <rect x={-180} y={-180} width={80} height={60} rx={6} fill="#81c7e8" stroke={OUT} strokeWidth={3} />
    <rect x={-90} y={-180} width={80} height={60} rx={6} fill="#81c7e8" stroke={OUT} strokeWidth={3} />
    <rect x={0} y={-180} width={80} height={60} rx={6} fill="#81c7e8" stroke={OUT} strokeWidth={3} />
    <path d="M100 -180 H130 Q165 -180 182 -120 H100 Z" fill="#81c7e8" stroke={OUT} strokeWidth={3} />
    <rect x={-200} y={-100} width={400} height={16} fill="#3498db" />
    {[-120, 120].map((wx) => <g key={wx} transform={`translate(${wx} -36) rotate(${f * 12})`}><circle r={38} fill="#2d3436" stroke={OUT} strokeWidth={3} /><circle r={14} fill="#b2bec3" /><path d="M-14 0 H14 M0 -14 V14" stroke="#636e72" strokeWidth={4} /></g>)}
  </g>
);

/** two-storey pucca house */
export const PakaHouseSet: React.FC<SP & { glowRoom?: number; litN?: number; litRooms?: boolean; pond?: boolean; road?: boolean; windowFigure?: boolean; gate?: boolean }> = ({ f, night, dusk, glowRoom, litN, litRooms, pond = true, road, windowFigure, gate = true }) => {
  const win = (x: number, y: number, i: number) => {
    const lit = litN !== undefined ? [0,1,2,3,4].indexOf(i) < litN : night || litRooms;
    const glow = glowRoom === i ? 0.5 + 0.5 * Math.sin(f / 6) : 0;
    return (
      <g key={i}>
        <rect x={x} y={y} width={120} height={120} fill={lit ? '#ffe39a' : '#7fb3d5'} stroke={OUT} strokeWidth={4} />
        <path d={`M${x + 60} ${y} V${y + 120} M${x} ${y + 60} H${x + 120}`} stroke={OUT} strokeWidth={3} />
        <rect x={x - 10} y={y + 120} width={140} height={14} fill="#bdb2a0" stroke={OUT} strokeWidth={3} />
        {glow > 0 && <rect x={x - 12} y={y - 12} width={144} height={144} fill="none" stroke="#ffd32a" strokeWidth={10} opacity={glow} />}
        {windowFigure && i === 2 && (
          <g>
            <circle cx={x + 60} cy={y + 72} r={30} fill="#3a2a20" opacity={0.85} />
            <rect x={x + 26} y={y + 98} width={68} height={22} rx={10} fill="#3a2a20" opacity={0.85} />
          </g>
        )}
      </g>
    );
  };
  return (
    <g>
      <Sky f={f} night={night} dusk={dusk} />
      <Palm x={120} y={730} s={1.15} f={f} />
      <Palm x={1810} y={730} s={1.0} f={f} />
      <Ground c={night ? '#5e5140' : '#cdb07f'} grass={night ? '#3d5a3a' : '#7fb069'} />
      {/* building */}
      <g transform="translate(560 0)">
        <rect x={0} y={250} width={800} height={500} fill={night ? '#a89a86' : '#f1dfc4'} stroke={OUT} strokeWidth={5} />
        <rect x={-20} y={230} width={840} height={30} fill={night ? '#8a7d6b' : '#d9c4a3'} stroke={OUT} strokeWidth={4} />
        <rect x={-14} y={488} width={828} height={22} fill={night ? '#8a7d6b' : '#d9c4a3'} stroke={OUT} strokeWidth={4} />
        {/* roof rail */}
        {Array.from({ length: 15 }).map((_, i) => <rect key={i} x={-10 + i * 58} y={200} width={14} height={32} fill="#e6d6bb" stroke={OUT} strokeWidth={2} />)}
        <rect x={-20} y={192} width={840} height={12} fill="#e6d6bb" stroke={OUT} strokeWidth={3} />
        {win(60, 310, 0)}{win(340, 310, 1)}{win(620, 310, 2)}
        {/* ground floor veranda */}
        <rect x={0} y={510} width={800} height={240} fill={night ? '#8f826f' : '#e8d3b2'} />
        {win(60, 560, 3)}
        <rect x={330} y={560} width={140} height={190} fill="#8e5b34" stroke={OUT} strokeWidth={4} />
        <circle cx={448} cy={660} r={6} fill="#f1c40f" />
        {win(620, 560, 4)}
        {[0, 260, 520, 780].map((x) => <rect key={x} x={x - 6} y={510} width={26} height={240} fill="#f6ead6" stroke={OUT} strokeWidth={3} />)}
        <rect x={-20} y={740} width={840} height={18} fill="#bfae92" stroke={OUT} strokeWidth={3} />
        <text x={400} y={290} textAnchor="middle" fontSize={22} fill="#8a6f4e" fontFamily="NotoBn" fontWeight={700}>রাশেদ মঞ্জিল</text>
      </g>
      <MangoTree x={330} y={770} s={0.95} f={f} />
      {pond && (
        <g>
          <ellipse cx={1660} cy={820} rx={210} ry={46} fill={night ? '#22405e' : '#5dade2'} stroke={OUT} strokeWidth={4} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${1580 + i * 60 + Math.sin(f / 12 + i) * 8} ${812 + i * 6} q14 -6 28 0`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.7} />)}
        </g>
      )}
      {gate && (
        <g>
          <rect x={1420} y={640} width={20} height={150} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
          <rect x={1500} y={640} width={20} height={150} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
        </g>
      )}
      {road && (
        <g>
          <rect x={0} y={940} width={1920} height={140} fill="#8d8d8d" />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 180 + 30} y={1004} width={90} height={10} fill="#eee" />)}
        </g>
      )}
    </g>
  );
};

/** veranda close (night) */
export const VerandaSet: React.FC<SP & { acOn?: boolean; mosq?: boolean }> = ({ f, acOn = true, mosq = true }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#2a2f45" />
    {/* outside view between pillars */}
    <rect x={0} y={0} width={1920} height={560} fill="#17203d" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 5) * 380} r={2} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 18 + i))} />)}
    <circle cx={1500} cy={140} r={50} fill="#fbf3cf" />
    <path d="M0 470 Q300 430 600 470 T1200 460 T1920 470 V560 H0 Z" fill="#203328" />
    {/* house wall on right */}
    <rect x={1180} y={0} width={740} height={900} fill="#8a7e6c" stroke={OUT} strokeWidth={4} />
    <rect x={1300} y={300} width={200} height={600} fill="#5e3f26" stroke={OUT} strokeWidth={4} />
    <rect x={1300} y={890} width={200} height={10} fill="#ffe39a" opacity={0.9} />
    <rect x={1560} y={360} width={200} height={170} fill="#ffe39a" stroke={OUT} strokeWidth={4} />
    <path d="M1660 360 V530" stroke={OUT} strokeWidth={3} />
    {/* AC outdoor unit */}
    <g transform="translate(1560 600)">
      <rect x={0} y={0} width={220} height={150} rx={8} fill="#dfe6e9" stroke={OUT} strokeWidth={4} />
      <circle cx={80} cy={75} r={58} fill="#b2bec3" stroke={OUT} strokeWidth={3} />
      <g transform={`translate(80 75) rotate(${acOn ? f * 25 : 0})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 Q20 -40 0 -52 Q-14 -30 0 0" fill="#636e72" />)}</g>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M160 ${30 + i * 26} h44`} stroke="#95a5a6" strokeWidth={5} />)}
    </g>
    {/* pillar */}
    <rect x={1100} y={0} width={80} height={900} fill="#b9ad97" stroke={OUT} strokeWidth={4} />
    <rect x={120} y={0} width={80} height={900} fill="#b9ad97" stroke={OUT} strokeWidth={4} />
    <rect x={0} y={0} width={1920} height={40} fill="#b9ad97" stroke={OUT} strokeWidth={4} />
    {/* floor */}
    <rect x={0} y={880} width={1920} height={200} fill="#6f6553" />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${i * 180} 880 l-60 200`} stroke="#5f5645" strokeWidth={3} />)}
    {/* moon light pool */}
    <ellipse cx={640} cy={940} rx={520} ry={80} fill="#9fb3d9" opacity={0.18} />
    {mosq && [0, 1, 2, 3].map((i) => {
      const x = 560 + Math.sin(f / 9 + i * 2) * 160 + i * 40;
      const y = 700 + Math.cos(f / 7 + i) * 70;
      return <g key={i}><circle cx={x} cy={y} r={4} fill="#111" /><path d={`M${x - 8} ${y - 4} l6 2 M${x + 8} ${y - 4} l-6 2`} stroke="#ccc" strokeWidth={2} /></g>;
    })}
  </g>
);

/** generic interior room */
export const RoomSet: React.FC<SP & { wall?: string; floor?: string; window?: boolean; door?: boolean; tin?: boolean; fan?: boolean; lamp?: boolean; bucket?: boolean; drip?: boolean; almirah?: boolean; ac?: boolean }> = ({ f, wall = '#efe0c8', floor = '#a98d6b', window = true, door = true, tin, fan, lamp, night, rain, bucket, drip, almirah, ac }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill={wall} />
    {tin && (
      <g>
        <rect x={0} y={0} width={1920} height={120} fill="#7f8c8d" />
        {Array.from({ length: 48 }).map((_, i) => <path key={i} d={`M${i * 40} 0 V120`} stroke="#6c7a7b" strokeWidth={6} />)}
        <rect x={0} y={110} width={1920} height={14} fill="#6d4c2f" />
        <g stroke="#c9a66b" strokeWidth={3} opacity={0.5}>
          {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M${i * 60} 124 l300 776`} />)}
          {Array.from({ length: 40 }).map((_, i) => <path key={'x' + i} d={`M${i * 60} 124 l-300 776`} />)}
        </g>
      </g>
    )}
    {!tin && <rect x={0} y={0} width={1920} height={30} fill="#d8c7aa" />}
    {window && (
      <g>
        <rect x={260} y={250} width={300} height={260} fill={night ? '#1b2547' : rain ? '#8ea3b0' : '#a8d8ef'} stroke={OUT} strokeWidth={5} />
        {rain && <g clipPath="url(#wclip)"><Rain f={f} n={30} op={0.8} /></g>}
        <defs><clipPath id="wclip"><rect x={260} y={250} width={300} height={260} /></clipPath></defs>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${290 + i * 60} 250 V510`} stroke="#555" strokeWidth={5} />)}
        <rect x={250} y={505} width={320} height={16} fill="#8a6a45" stroke={OUT} strokeWidth={3} />
      </g>
    )}
    {door && <g><rect x={1520} y={360} width={200} height={540} fill="#8e5b34" stroke={OUT} strokeWidth={5} /><circle cx={1690} cy={640} r={8} fill="#f1c40f" /></g>}
    {almirah && <g><rect x={1180} y={420} width={220} height={480} fill="#8b5a2b" stroke={OUT} strokeWidth={5} /><path d="M1290 420 V900" stroke={OUT} strokeWidth={3} /><circle cx={1275} cy={650} r={6} fill="#f1c40f" /><circle cx={1305} cy={650} r={6} fill="#f1c40f" /></g>}
    {ac && <g><rect x={1100} y={140} width={300} height={90} rx={14} fill="#f5f6fa" stroke={OUT} strokeWidth={4} /><path d="M1120 210 h260" stroke="#b2bec3" strokeWidth={4} /><circle cx={1370} cy={168} r={5} fill="#2ecc71" /></g>}
    <rect x={0} y={900} width={1920} height={180} fill={floor} />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
    {fan && (
      <g transform="translate(960 70)">
        <path d="M0 -70 V20" stroke="#555" strokeWidth={8} />
        <circle cx={0} cy={24} r={20} fill="#ddd" stroke={OUT} strokeWidth={3} />
        <g transform={`translate(0 30) scale(1 0.25) rotate(${f * 30})`}>{[0, 120, 240].map((a) => <rect key={a} transform={`rotate(${a})`} x={-12} y={0} width={24} height={170} rx={10} fill="#bbb" stroke={OUT} strokeWidth={3} />)}</g>
      </g>
    )}
    {lamp && <g><ellipse cx={960} cy={120} rx={240} ry={150} fill="#ffe39a" opacity={0.18} /><path d="M960 0 V80" stroke="#333" strokeWidth={4} /><circle cx={960} cy={96} r={20} fill="#fff6c2" /></g>}
    {bucket && (
      <g transform="translate(1000 900)">
        <path d="M-60 -100 L-48 0 H48 L60 -100 Z" fill="#2980b9" stroke={OUT} strokeWidth={4} />
        <ellipse cx={0} cy={-100} rx={60} ry={14} fill="#5dade2" stroke={OUT} strokeWidth={3} />
        <path d="M-56 -100 Q0 -170 56 -100" stroke={OUT} strokeWidth={4} fill="none" />
      </g>
    )}
    {drip && [0, 1, 2].map((i) => {
      const ph = ((f + i * 11) % 34) / 34;
      return <path key={i} d={`M${1000 + (i - 1) * 6} ${130 + ph * 640} q-8 14 0 20 q8 -6 0 -20 Z`} fill="#5dade2" opacity={ph < 0.95 ? 1 : 0} />;
    })}
    {night && <rect x={0} y={0} width={1920} height={1080} fill="#0b1030" opacity={0.35} />}
  </g>
);

/** Oman shop (hot) */
export const OmanShopSet: React.FC<SP & { clock?: number }> = ({ f, clock = 7 }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#f3e2bf" />
    {/* shelves */}
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={120} y={200 + r * 190} width={1100} height={16} fill="#8b5a2b" stroke={OUT} strokeWidth={3} />
        {Array.from({ length: 14 }).map((_, i) => {
          const cs = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22'];
          return <rect key={i} x={140 + i * 76} y={200 + r * 190 - 90 - (i % 3) * 14} width={56} height={90 + (i % 3) * 14} rx={6} fill={cs[(i + r) % 6]} stroke={OUT} strokeWidth={3} />;
        })}
      </g>
    ))}
    {/* clock */}
    <g transform="translate(1500 210)">
      <circle r={80} fill="#fff" stroke={OUT} strokeWidth={6} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -66 V-56" stroke={OUT} strokeWidth={4} />)}
      <path transform={`rotate(${clock * 30})`} d="M0 0 V-40" stroke={OUT} strokeWidth={8} strokeLinecap="round" />
      <path transform={`rotate(${f * 6})`} d="M0 0 V-60" stroke="#c0392b" strokeWidth={4} strokeLinecap="round" />
    </g>
    {/* counter */}
    <rect x={0} y={700} width={1920} height={380} fill="#c7a27a" />
    <rect x={700} y={640} width={900} height={300} fill="#a0522d" stroke={OUT} strokeWidth={5} />
    <rect x={690} y={620} width={920} height={30} fill="#7b3f1d" stroke={OUT} strokeWidth={4} />
    <g transform="translate(1400 600)"><rect x={-70} y={-60} width={140} height={60} rx={6} fill="#2d3436" /><rect x={-56} y={-50} width={80} height={30} fill="#55efc4" /></g>
    {/* heat haze */}
    <rect x={0} y={0} width={1920} height={1080} fill="#f39c12" opacity={0.06 + 0.03 * Math.sin(f / 10)} />
  </g>
);

/** Oman labour room: bunk beds, 8 men */
export const OmanRoomSet: React.FC<SP & { acBroken?: boolean }> = ({ f, acBroken = true }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#d9d2c0" />
    <rect x={820} y={120} width={280} height={180} fill="#f6d98f" stroke={OUT} strokeWidth={5} />
    <path d="M960 120 V300" stroke={OUT} strokeWidth={4} />
    {/* broken AC */}
    <g transform="translate(1250 110)">
      <rect x={0} y={0} width={300} height={90} rx={12} fill="#ecf0f1" stroke={OUT} strokeWidth={4} />
      <path d="M20 70 h260" stroke="#b2bec3" strokeWidth={4} />
      <circle cx={270} cy={26} r={6} fill={acBroken ? '#e74c3c' : '#2ecc71'} opacity={acBroken ? (Math.floor(f / 10) % 2 ? 1 : 0.2) : 1} />
    </g>
    {/* clothes line */}
    <path d="M100 360 Q960 400 1820 360" stroke="#555" strokeWidth={3} fill="none" />
    {[['#e74c3c', 300], ['#3498db', 560], ['#27ae60', 1380], ['#f39c12', 1620]].map(([c, x], i) => (
      <path key={i} d={`M${x} ${370 + (i % 2) * 4} l-40 10 l10 30 l20 -10 v60 h60 v-60 l20 10 l10 -30 l-40 -10 Z`} fill={c as string} stroke={OUT} strokeWidth={3} transform={`rotate(${Math.sin(f / 20 + i) * 2} ${x} 370)`} />
    ))}
    {/* bunk beds */}
    {[150, 560, 1360, 1720].map((x, i) => (
      <g key={i} transform={`translate(${x} 0)`}>
        <rect x={-150} y={500} width={300} height={22} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
        <rect x={-150} y={760} width={300} height={22} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
        <rect x={-146} y={470} width={292} height={32} rx={8} fill="#ecf0f1" stroke={OUT} strokeWidth={3} />
        <rect x={-146} y={730} width={292} height={32} rx={8} fill="#ecf0f1" stroke={OUT} strokeWidth={3} />
        <rect x={-160} y={420} width={16} height={480} fill="#636e72" stroke={OUT} strokeWidth={2} />
        <rect x={144} y={420} width={16} height={480} fill="#636e72" stroke={OUT} strokeWidth={2} />
      </g>
    ))}
    <rect x={0} y={900} width={1920} height={180} fill="#9c8f7a" />
  </g>
);

/** village road with paddy fields, scrolling */
export const RoadSet: React.FC<SP & { speed?: number }> = ({ f, speed = 9 }) => {
  const off = (f * speed) % 400;
  return (
    <g>
      <Sky f={f} />
      <path d="M0 520 Q480 490 960 520 T1920 515 V560 H0 Z" fill="#6aa85a" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Palm key={i} x={((i * 340 - off * 0.6) % 2380 + 2380) % 2380 - 200} y={560} s={0.55} f={f} />)}
      <rect x={0} y={560} width={1920} height={330} fill="#8cc63f" />
      {Array.from({ length: 40 }).map((_, i) => {
        const x = ((i * 60 - off) % 2400 + 2400) % 2400 - 200;
        return <path key={i} d={`M${x} ${600 + (i % 5) * 60} l10 -26 l10 26 M${x + 20} ${620 + (i % 4) * 60} l8 -22 l8 22`} stroke="#5d9b2a" strokeWidth={4} fill="none" />;
      })}
      <rect x={0} y={880} width={1920} height={140} fill="#8d8d8d" />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={((i * 200 - off * 1.4) % 2800 + 2800) % 2800 - 200} y={942} width={110} height={12} fill="#f5f5f5" />)}
      <rect x={0} y={1020} width={1920} height={60} fill="#8cc63f" />
    </g>
  );
};

/** Kamal's tea stall */
export const TeaStallSet: React.FC<SP> = ({ f, dusk }) => (
  <g>
    <Sky f={f} dusk={dusk} />
    {/* bazaar row behind */}
    {[0, 1, 2, 3, 4].map((i) => {
      const cs = ['#e17055', '#00b894', '#fdcb6e', '#74b9ff', '#a29bfe'];
      return (
        <g key={i} transform={`translate(${i * 400 - 40} 0)`}>
          <rect x={0} y={420} width={380} height={330} fill="#e8d5b5" stroke={OUT} strokeWidth={3} />
          <rect x={0} y={400} width={380} height={50} fill={cs[i]} stroke={OUT} strokeWidth={3} />
          <path d={`M0 450 ${Array.from({ length: 10 }).map((_, k) => `q19 30 38 0`).join(' ')}`} fill={cs[i]} stroke={OUT} strokeWidth={3} />
          <rect x={40} y={520} width={300} height={230} fill="#5a4636" opacity={0.6} />
        </g>
      );
    })}
    <Ground />
    {/* stall */}
    <g transform="translate(980 0)">
      <path d="M-40 400 L700 400 L740 460 H-80 Z" fill="#95a5a6" stroke={OUT} strokeWidth={4} />
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${-70 + i * 34} 458 L${-34 + i * 31} 402`} stroke="#7f8c8d" strokeWidth={3} />)}
      <rect x={0} y={460} width={20} height={300} fill="#6d4c2f" />
      <rect x={640} y={460} width={20} height={300} fill="#6d4c2f" />
      <rect x={20} y={460} width={620} height={300} fill="#5a4636" />
      {/* jars */}
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={60 + i * 110} y={520} width={70} height={90} rx={10} fill="#dfe6e9" opacity={0.85} stroke={OUT} strokeWidth={3} /><rect x={66 + i * 110} y={560} width={58} height={44} fill={['#e1b12c', '#e67e22', '#d35400', '#f5cd79', '#c8d6e5'][i]} /></g>)}
      {/* counter + stove */}
      <rect x={-20} y={640} width={700} height={130} fill="#8b5a2b" stroke={OUT} strokeWidth={4} />
      <g transform="translate(520 640)">
        <rect x={-50} y={-30} width={100} height={30} fill="#2d3436" />
        <path d="M-36 -30 Q-40 -110 0 -110 Q40 -110 36 -30 Z" fill="#b2bec3" stroke={OUT} strokeWidth={3} />
        <path d="M36 -70 l40 -16" stroke="#b2bec3" strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2].map((i) => { const ph = ((f + i * 14) % 42) / 42; return <path key={i} d={`M${-10 + i * 12} ${-120 - ph * 90} q-12 -16 0 -30 q12 -14 0 -28`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - ph) * 0.8} />; })}
      </g>
      <text x={320} y={440} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff" fontFamily="NotoBn">কামাল টি স্টল</text>
    </g>
    {/* bench */}
    <g><rect x={200} y={760} width={560} height={26} fill="#8b5a2b" stroke={OUT} strokeWidth={4} /><rect x={220} y={786} width={18} height={110} fill="#6d4c2f" /><rect x={720} y={786} width={18} height={110} fill="#6d4c2f" /></g>
  </g>
);

export const Bench: React.FC<{ x: number; w?: number; y?: number; front?: boolean }> = ({ x, w = 500, y = 790 }) => (
  <g><rect x={x} y={y} width={w} height={26} fill="#8b5a2b" stroke={OUT} strokeWidth={4} /><rect x={x + 20} y={y + 26} width={18} height={900 - y - 26} fill="#6d4c2f" /><rect x={x + w - 38} y={y + 26} width={18} height={900 - y - 26} fill="#6d4c2f" /></g>
);

/** hospital ward */
export const HospitalSet: React.FC<SP> = ({ f, night }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#d7efe6" />
    <rect x={0} y={520} width={1920} height={380} fill="#a8d5c3" />
    <path d="M0 520 H1920" stroke="#7fb8a2" strokeWidth={6} />
    <rect x={1280} y={160} width={340} height={260} fill={night ? '#1b2547' : '#bfe6f7'} stroke={OUT} strokeWidth={5} />
    <path d="M1450 160 V420 M1280 290 H1620" stroke={OUT} strokeWidth={4} />
    <g transform="translate(160 90)"><rect x={0} y={0} width={260} height={64} rx={10} fill="#2e86de" /><text x={130} y={44} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff" fontFamily="NotoBn">ওয়ার্ড ৩</text></g>
    <rect x={0} y={900} width={1920} height={180} fill="#cfd8dc" />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${i * 200} 900 V1080`} stroke="#b0bec5" strokeWidth={3} />)}
    {night && <rect x={0} y={0} width={1920} height={1080} fill="#0b1030" opacity={0.3} />}
  </g>
);

export const HospitalBed: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <g transform={`translate(${x} 0)`}>
    {/* IV stand */}
    <g transform="translate(-380 0)">
      <path d="M0 900 V300 M-40 900 H40" stroke="#95a5a6" strokeWidth={8} />
      <path d="M-30 300 H30" stroke="#95a5a6" strokeWidth={6} />
      <rect x={-34} y={310} width={44} height={80} rx={12} fill="#dff9fb" stroke={OUT} strokeWidth={3} />
      <path d={`M-12 390 Q-20 520 ${120} 620`} stroke="#bdc3c7" strokeWidth={3} fill="none" />
      <circle cx={-12} cy={400 + ((f % 30) / 30) * 20} r={4} fill="#74b9ff" />
    </g>
    <rect x={-340} y={700} width={720} height={60} rx={10} fill="#ecf0f1" stroke={OUT} strokeWidth={4} />
    <rect x={-360} y={600} width={24} height={300} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
    <rect x={364} y={650} width={24} height={250} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
    <rect x={-330} y={660} width={150} height={50} rx={20} fill="#fff" stroke={OUT} strokeWidth={3} />
    <rect x={-340} y={760} width={720} height={14} fill="#95a5a6" />
  </g>
);

/** rented small tin room */
export const RentRoomSet: React.FC<SP & { items?: number }> = ({ f, rain, night, items = 3 }) => (
  <g>
    <RoomSet f={f} tin wall="#dcc8a6" floor="#8c7356" window door rain={rain} night={night} fan={items >= 2} />
    {items >= 1 && (
      <g>
        <rect x={700} y={720} width={560} height={60} fill="#8b5a2b" stroke={OUT} strokeWidth={4} />
        <rect x={700} y={690} width={560} height={40} rx={10} fill="#f5f6fa" stroke={OUT} strokeWidth={3} />
        <rect x={720} y={662} width={120} height={36} rx={14} fill="#fff" stroke={OUT} strokeWidth={3} />
        <rect x={706} y={780} width={20} height={120} fill="#6d4c2f" /><rect x={1234} y={780} width={20} height={120} fill="#6d4c2f" />
      </g>
    )}
    {items >= 3 && (
      <g>
        <rect x={1300} y={700} width={180} height={20} fill="#a0522d" stroke={OUT} strokeWidth={3} />
        <rect x={1310} y={720} width={14} height={180} fill="#6d4c2f" /><rect x={1456} y={720} width={14} height={180} fill="#6d4c2f" />
        <rect x={1340} y={650} width={40} height={50} fill="#dfe6e9" stroke={OUT} strokeWidth={3} />
      </g>
    )}
    {rain && <Rain f={f} n={0} />}
  </g>
);

/** Rashed's grocery shop */
export const GroceryShopSet: React.FC<SP & { sign?: boolean }> = ({ f, dusk, sign = true }) => (
  <g>
    <Sky f={f} dusk={dusk} />
    <Ground />
    <g transform="translate(420 0)">
      <rect x={0} y={330} width={1080} height={460} fill="#e9d3ad" stroke={OUT} strokeWidth={5} />
      <rect x={-30} y={300} width={1140} height={70} fill="#16a085" stroke={OUT} strokeWidth={5} />
      {sign && <text x={540} y={352} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff" fontFamily="NotoBn">রাশেদ জেনারেল স্টোর</text>}
      <rect x={40} y={400} width={1000} height={250} fill="#6d553f" />
      {[0, 1].map((r) => <g key={r}><rect x={50} y={500 + r * 110} width={980} height={12} fill="#8b5a2b" />{Array.from({ length: 16 }).map((_, i) => <rect key={i} x={70 + i * 60} y={430 + r * 110} width={42} height={70} rx={5} fill={['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22'][(i + r) % 5]} stroke={OUT} strokeWidth={2} />)}</g>)}
      {/* sacks */}
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${80 + i * 120} 790)`}><path d="M-50 0 Q-60 -110 -30 -130 H30 Q60 -110 50 0 Z" fill="#e3cfa0" stroke={OUT} strokeWidth={3} /><ellipse cx={0} cy={-126} rx={34} ry={10} fill={['#f5f5f5', '#e1b12c', '#c0392b'][i]} /></g>)}
      <rect x={420} y={640} width={640} height={150} fill="#a0522d" stroke={OUT} strokeWidth={4} />
      <rect x={410} y={624} width={660} height={24} fill="#7b3f1d" stroke={OUT} strokeWidth={3} />
      {/* scale */}
      <g transform="translate(920 600)"><path d="M0 0 V-50 M-60 -50 H60" stroke="#555" strokeWidth={6} /><path d="M-80 -50 l20 30 h-40 Z M80 -50 l-20 30 h40 Z" fill="#bdc3c7" stroke={OUT} strokeWidth={2} transform={`rotate(${Math.sin(f / 30) * 2})`} /></g>
    </g>
  </g>
);

/** dining room in paka house (table occludes lower bodies) */
export const DiningBack: React.FC<SP> = ({ f }) => (
  <g>
    <RoomSet f={f} wall="#e9d7bd" floor="#9b8063" window night door={false} lamp almirah={false} />
    <rect x={1460} y={330} width={300} height={570} fill="#c8b394" stroke={OUT} strokeWidth={4} />
    <text x={1610} y={300} textAnchor="middle" fontSize={26} fill="#8a6f4e" fontFamily="NotoBn" fontWeight={700}>রান্নাঘর</text>
    <rect x={1490} y={360} width={240} height={540} fill="#3d2b1f" />
  </g>
);
export const DiningTable: React.FC<{ plates?: number[] }> = ({ plates = [520, 760, 1000, 1240] }) => (
  <g>
    <rect x={300} y={700} width={1180} height={40} rx={8} fill="#8b5a2b" stroke={OUT} strokeWidth={4} />
    <rect x={320} y={740} width={1140} height={160} fill="#6d4c2f" stroke={OUT} strokeWidth={4} />
    {plates.map((x) => <g key={x}><ellipse cx={x} cy={700} rx={70} ry={16} fill="#ecf0f1" stroke={OUT} strokeWidth={3} /><ellipse cx={x - 8} cy={694} rx={40} ry={8} fill="#fff8e1" /></g>)}
    <g transform="translate(880 690)"><path d="M-60 -10 Q0 40 60 -10 Z" fill="#bdc3c7" stroke={OUT} strokeWidth={3} /><ellipse cx={0} cy={-12} rx={60} ry={12} fill="#d35400" stroke={OUT} strokeWidth={3} /></g>
  </g>
);

/** upstairs corridor */
export const CorridorSet: React.FC<SP & { doorOpen?: number }> = ({ f, doorOpen = 0 }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#efe1c9" />
    <rect x={0} y={0} width={1920} height={40} fill="#d8c7aa" />
    {/* other door */}
    <rect x={200} y={360} width={200} height={540} fill="#8e5b34" stroke={OUT} strokeWidth={5} />
    {/* main door (rashed's room) */}
    <rect x={1080} y={330} width={240} height={570} fill="#2b1d14" stroke={OUT} strokeWidth={5} />
    <rect x={1080} y={330} width={240} height={570} fill="#ffe39a" opacity={doorOpen * 0.5} />
    <g transform={`translate(1080 0) scale(${1 - doorOpen * 0.75} 1)`}>
      <rect x={0} y={330} width={240} height={570} fill="#a0693e" stroke={OUT} strokeWidth={5} />
      <rect x={30} y={370} width={180} height={220} fill="none" stroke="#7b4a26" strokeWidth={6} />
      <rect x={30} y={630} width={180} height={230} fill="none" stroke="#7b4a26" strokeWidth={6} />
      <circle cx={210} cy={620} r={9} fill="#f1c40f" />
    </g>
    <g transform="translate(1200 300)"><rect x={-90} y={-26} width={180} height={44} rx={8} fill="#fff" stroke={OUT} strokeWidth={3} /><text x={0} y={8} textAnchor="middle" fontSize={24} fontWeight={700} fill="#333" fontFamily="NotoBn">দক্ষিণের ঘর</text></g>
    {/* railing */}
    <rect x={1500} y={600} width={420} height={18} fill="#8b5a2b" stroke={OUT} strokeWidth={3} />
    {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={1520 + i * 52} y={618} width={12} height={282} fill="#8b5a2b" />)}
    <rect x={0} y={900} width={1920} height={180} fill="#b8a07e" />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${i * 200} 900 V1080`} stroke="#a58d6b" strokeWidth={3} />)}
  </g>
);

/** airport / plane */
export const AirportSet: React.FC<SP & { plane?: number }> = ({ f, plane = 0 }) => (
  <g>
    <Sky f={f} />
    <rect x={0} y={600} width={1920} height={480} fill="#9aa5ab" />
    <rect x={200} y={360} width={1100} height={260} fill="#dfe6e9" stroke={OUT} strokeWidth={4} />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={230 + i * 106} y={400} width={80} height={160} fill="#74b9ff" stroke={OUT} strokeWidth={3} />)}
    <text x={750} y={348} textAnchor="middle" fontSize={44} fontWeight={800} fill="#2d3436" fontFamily="NotoBn">বিমানবন্দর</text>
    <Plane x={1500 + plane * 900} y={520 - plane * 420} s={1 - plane * 0.3} rot={-plane * 14} />
  </g>
);
export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean }> = ({ x, y, s = 1, rot = 0, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-220 0 Q-220 -40 -160 -40 H170 Q230 -40 240 0 Q230 30 170 30 H-160 Q-220 30 -220 0 Z" fill="#fff" stroke={OUT} strokeWidth={4} />
    <path d="M-40 0 L60 0 L-20 110 H-70 Z" fill="#dfe6e9" stroke={OUT} strokeWidth={4} />
    <path d="M-200 -30 L-240 -110 H-190 L-140 -36 Z" fill="#0984e3" stroke={OUT} strokeWidth={4} />
    {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={-120 + i * 36} cy={-10} r={9} fill="#74b9ff" stroke={OUT} strokeWidth={2} />)}
    <path d="M-160 10 H180" stroke="#0984e3" strokeWidth={6} />
  </g>
);

/** dark vignette void for inserts */
export const Void: React.FC<{ c?: string }> = ({ c = '#2b1f17' }) => (
  <g>
    <defs>
      <radialGradient id="vg" cx="50%" cy="50%" r="70%">
        <stop offset="0" stopColor="#5b4636" />
        <stop offset="1" stopColor={c} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#vg)" />
  </g>
);

export const Chair: React.FC<{ x: number; y?: number; flip?: boolean; c?: string }> = ({ x, y = 900, flip, c = '#8b5a2b' }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <rect x={-70} y={-130} width={140} height={20} fill={c} stroke="#3a2618" strokeWidth={4} />
    <rect x={-66} y={-110} width={14} height={110} fill={c} stroke="#3a2618" strokeWidth={3} />
    <rect x={52} y={-110} width={14} height={110} fill={c} stroke="#3a2618" strokeWidth={3} />
    <rect x={-74} y={-300} width={16} height={180} fill={c} stroke="#3a2618" strokeWidth={3} />
    <rect x={-74} y={-300} width={30} height={18} fill={c} stroke="#3a2618" strokeWidth={3} />
  </g>
);
export const Stool: React.FC<{ x: number; y?: number }> = ({ x, y = 900 }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-60} y={-130} width={120} height={20} fill="#a0522d" stroke="#3a2618" strokeWidth={4} /><path d="M-50 -110 L-60 0 M50 -110 L60 0" stroke="#6d4c2f" strokeWidth={12} /></g>
);
export const Wedding: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#6b0f1a" />
    {Array.from({ length: 26 }).map((_, i) => (
      <g key={i}>
        <path d={`M${40 + i * 72} 0 V${380 + (i % 3) * 60}`} stroke="#f6d365" strokeWidth={2} opacity={0.6} />
        {Array.from({ length: 8 }).map((_, k) => <circle key={k} cx={40 + i * 72} cy={30 + k * 48 + (i % 3) * 8} r={6} fill={(k + i + Math.floor(f / 8)) % 3 ? '#ffe08a' : '#fff6d0'} />)}
      </g>
    ))}
    <rect x={560} y={600} width={800} height={180} rx={40} fill="#f5ead0" stroke="#3a2618" strokeWidth={5} />
    <rect x={520} y={700} width={880} height={150} rx={30} fill="#efe0bd" stroke="#3a2618" strokeWidth={5} />
    <rect x={0} y={900} width={1920} height={180} fill="#4a0a12" />
    {[400, 1520].map((x) => <g key={x}>{Array.from({ length: 7 }).map((_, k) => <circle key={k} cx={x + Math.sin(k) * 30} cy={720 + k * 26} r={22} fill={k % 2 ? '#e84393' : '#fdcb6e'} stroke="#3a2618" strokeWidth={2} />)}</g>)}
  </g>
);
