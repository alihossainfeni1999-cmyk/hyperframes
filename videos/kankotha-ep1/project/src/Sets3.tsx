import React from 'react';
import { Sky, Palm, MangoTree, Cloud } from './Sets';
import { NightSky } from './Sets2';
import { rnd } from './lib';

const OUT = '#2b1d14';
const BN = 'NotoBn';

/* Malaysia construction site, 14th floor: open steel frame, rebar slab, city far below */
export const BuildSet: React.FC<{ f: number; night?: boolean; dusk?: boolean }> = ({ f, night, dusk }) => (
  <g>
    {night ? <NightSky f={f} /> : <Sky f={f} dusk={dusk} hot />}
    {/* far city, low on the horizon (we are high up) */}
    <g opacity={night ? 0.9 : 0.55}>
      {Array.from({ length: 22 }).map((_, i) => {
        const w = 60 + rnd(i) * 70, h = 80 + rnd(i + 9) * 180, x = i * 90 - 20;
        return <g key={i}>
          <rect x={x} y={780 - h} width={w} height={h + 40} fill={night ? '#1d2a44' : '#8fa6bf'} />
          {night && Array.from({ length: 6 }).map((_, k) => rnd(i * 7 + k) > 0.45 && <rect key={k} x={x + 10 + (k % 2) * (w / 2 - 8)} y={790 - h + 16 + Math.floor(k / 2) * 36} width={12} height={14} fill="#f6d77a" opacity={0.8} />)}
        </g>;
      })}
    </g>
    {/* crane */}
    <g stroke={night ? '#3a3f4a' : '#c9a227'} strokeWidth={8} fill="none" opacity={0.9}>
      <path d="M1560 760 V140 M1600 760 V140" />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M1560 ${760 - i * 52} L1600 ${734 - i * 52}`} strokeWidth={4} />)}
      <path d="M1200 150 H1900 M1200 180 H1900" />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${1200 + i * 50} 180 L${1225 + i * 50} 150`} strokeWidth={4} />)}
      <path d={`M${1320 + Math.sin(f / 60) * 20} 180 V420`} strokeWidth={3} stroke="#333" />
    </g>
    {/* steel columns + beams of our floor */}
    <g fill={night ? '#2e3440' : '#6d7883'} stroke={OUT} strokeWidth={4}>
      <rect x={120} y={260} width={46} height={640} />
      <rect x={1760} y={260} width={46} height={640} />
      <rect x={100} y={240} width={1730} height={34} />
    </g>
    {/* safety net hanging from the beam */}
    <path d="M166 274 H1760" stroke="#e67e22" strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
    {/* slab with rebar mesh */}
    <rect x={0} y={900} width={1920} height={180} fill={night ? '#3b3f47' : '#9a9a94'} />
    <rect x={0} y={890} width={1920} height={20} fill={night ? '#4a4f58' : '#b4b3ab'} stroke={OUT} strokeWidth={3} />
    <g stroke={night ? '#6a4a35' : '#8a4f2a'} strokeWidth={5} opacity={0.9}>
      {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M${i * 50} 912 L${i * 50 - 60} 1080`} />)}
      {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M0 ${930 + i * 34} H1920`} />)}
    </g>
    {/* rebar bundle sticking up */}
    <g stroke="#8a4f2a" strokeWidth={6}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${1460 + i * 14} 900 V${700 + i * 6}`} />)}</g>
    <text x={960} y={1050} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={34} fill="#ffffff" opacity={0.7}>১৪ তলা</text>
  </g>
);

/* night paddy field with a raised aisle (ail) to walk on; ground line 900 */
export const FieldNight: React.FC<{ f: number; moon?: boolean }> = ({ f, moon = true }) => (
  <g>
    <NightSky f={f} moon={moon} />
    {/* tree line + far village */}
    <path d="M0 560 Q80 470 160 540 Q240 450 330 530 Q420 470 520 545 Q600 480 700 550 L700 600 L0 600 Z" fill="#14202a" />
    <path d="M1100 560 Q1180 480 1260 545 Q1360 460 1460 540 Q1560 470 1660 545 Q1760 480 1920 540 V600 H1100 Z" fill="#14202a" />
    <rect x={0} y={580} width={1920} height={500} fill="#1d3326" />
    {/* paddy rows */}
    <g stroke="#2f4f37" strokeWidth={3}>
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M0 ${600 + i * 18 + i * i * 0.9} H1920`} opacity={0.7} />)}
    </g>
    <g fill="#3c6a45">{Array.from({ length: 90 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1920} ${640 + rnd(i + 3) * 420} l-6 -18 l6 8 l6 -10 l-2 14 Z`} />)}</g>
    {/* the aisle */}
    <path d="M0 880 Q960 860 1920 884 V928 Q960 910 0 928 Z" fill="#5a4630" stroke="#2a2016" strokeWidth={3} />
    {/* fireflies */}
    {Array.from({ length: 14 }).map((_, i) => {
      const x = (rnd(i) * 1920 + f * (0.6 + rnd(i + 1))) % 1920, y = 600 + rnd(i + 5) * 260 + Math.sin(f / 9 + i) * 14;
      return <circle key={i} cx={x} cy={y} r={3.5} fill="#e9ff7a" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 7 + i))} />;
    })}
  </g>
);

/* outside Rahima khala's tin shed at night; light leaks from the door crack */
export const ShedOut: React.FC<{ f: number; open?: number }> = ({ f, open = 0 }) => (
  <g>
    <NightSky f={f} />
    <rect x={0} y={760} width={1920} height={320} fill="#2c2a26" />
    <path d="M0 760 H1920" stroke="#1a1814" strokeWidth={4} />
    <Palm x={180} y={770} s={0.9} f={f} />
    <Palm x={1760} y={770} s={0.8} f={f + 20} />
    <g transform="translate(960 0)">
      <path d="M-520 330 L0 190 L520 330 Z" fill="#4a5560" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-480} y={330} width={960} height={570} fill="#5f6b76" stroke={OUT} strokeWidth={5} />
      <g stroke="#4b555e" strokeWidth={4}>{Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-470 + i * 32} 334 V896`} />)}</g>
      {/* door */}
      <rect x={-110} y={520} width={220} height={380} fill="#3f4850" stroke={OUT} strokeWidth={5} />
      {/* light from the crack */}
      <polygon points={`${4} 524 ${14 + open * 200} 524 ${14 + open * 200} 896 ${4} 896`} fill="#ffd97a" opacity={0.95} />
      <polygon points={`8 896 ${18 + open * 200} 896 ${330 + open * 300} 1080 ${-80} 1080`} fill="#ffd97a" opacity={0.18} />
      {/* windows glow */}
      <rect x={-380} y={450} width={140} height={60} fill="#ffcf6a" opacity={0.75} stroke={OUT} strokeWidth={4} />
      <rect x={240} y={450} width={140} height={60} fill="#ffcf6a" opacity={0.75} stroke={OUT} strokeWidth={4} />
    </g>
  </g>
);

/* inside the shed: tin walls, one hanging bulb */
export const ShedIn: React.FC<{ f: number; bulb?: boolean }> = ({ f, bulb = true }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#4c5560" />
    <g stroke="#3f4750" strokeWidth={5}>{Array.from({ length: 60 }).map((_, i) => <path key={i} d={`M${i * 33} 0 V900`} />)}</g>
    <rect x={0} y={0} width={1920} height={60} fill="#3a4148" />
    <rect x={0} y={900} width={1920} height={180} fill="#5a4a3a" />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
    {bulb && <g>
      <circle cx={960} cy={250} r={720} fill="#ffd97a" opacity={0.14} />
      <circle cx={960} cy={250} r={360} fill="#ffe7a8" opacity={0.14} />
      <path d="M960 60 V220" stroke="#222" strokeWidth={4} />
      <circle cx={960} cy={240} r={24} fill="#fff4c2" stroke={OUT} strokeWidth={3} />
    </g>}
  </g>
);

/* pile of children's frocks */
export const Frocks: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {['#e74c3c', '#f1c40f', '#27ae60', '#e74c3c', '#f1c40f', '#27ae60', '#e67e22'].map((c, i) => (
      <path key={i} transform={`translate(${(i % 3) * 36 - 40} ${-i * 16}) rotate(${(i % 2 ? 6 : -5)})`} d="M-40 0 L-26 -46 H26 L40 0 Z M-18 -46 L-26 -60 H26 L18 -46" fill={c} stroke={OUT} strokeWidth={2.5} />
    ))}
  </g>
);

/* tailoring shop by the bazaar, daytime */
export const TailorShop: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#f3e6c8" />
    <rect x={0} y={0} width={1920} height={90} fill="#2f8f6e" />
    <text x={960} y={64} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={48} fill="#fff6dc">লাকি টেইলার্স</text>
    {/* window to the bazaar */}
    <g transform="translate(1440 170)">
      <rect x={0} y={0} width={380} height={260} fill="#bfe3f5" stroke={OUT} strokeWidth={5} />
      <rect x={20} y={150} width={110} height={110} fill="#e9a23b" /><rect x={150} y={130} width={110} height={130} fill="#5dade2" /><rect x={280} y={160} width={90} height={100} fill="#e74c3c" />
      <path d="M190 0 V260 M0 130 H380" stroke={OUT} strokeWidth={4} />
    </g>
    {/* cloth shelf */}
    <g transform="translate(120 170)">
      <rect x={0} y={0} width={520} height={300} fill="#b58a5a" stroke={OUT} strokeWidth={5} />
      {[0, 1, 2].map((r) => <rect key={r} x={0} y={96 + r * 100} width={520} height={10} fill="#8b6a45" />)}
      {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={20 + (i % 6) * 84} y={20 + Math.floor(i / 6) * 100} width={70} height={72} rx={10} fill={['#e74c3c', '#2f9a8f', '#f1c40f', '#8a4fa6', '#3f6fa8', '#e67e22'][(i * 5) % 6]} stroke={OUT} strokeWidth={2.5} />)}
    </g>
    <rect x={0} y={900} width={1920} height={180} fill="#c9a27a" />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
  </g>
);

/* moneylender's room: plain plaster wall, iron safe, calendar */
export const MohajonRoom: React.FC<{ f: number; night?: boolean }> = ({ f, night }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill={night ? '#5c5348' : '#d9c7a4'} />
    <rect x={0} y={900} width={1920} height={180} fill={night ? '#3e352c' : '#a8875f'} />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
    <g transform="translate(1500 560)">
      <rect x={0} y={0} width={260} height={340} rx={10} fill="#4a5a4a" stroke={OUT} strokeWidth={5} />
      <circle cx={130} cy={150} r={40} fill="#c9a24a" stroke={OUT} strokeWidth={4} />
      <path d="M130 150 L160 130" stroke={OUT} strokeWidth={5} />
      <rect x={110} y={260} width={40} height={14} fill="#c9a24a" />
    </g>
    <g transform="translate(260 200)">
      <rect x={0} y={0} width={180} height={230} fill="#fff" stroke={OUT} strokeWidth={4} />
      <rect x={0} y={0} width={180} height={50} fill="#c0392b" />
      <text x={90} y={36} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={28} fill="#fff">ফাল্গুন</text>
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={14 + (i % 5) * 32} y={70 + Math.floor(i / 5) * 38} width={22} height={22} fill="#eee" stroke="#bbb" />)}
    </g>
  </g>
);

/* school veranda at night looking across to our yard */
export const VerandaNight: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={420} height={1080} fill="#20242c" />
    <rect x={330} y={0} width={70} height={1080} fill="#2c313b" stroke={OUT} strokeWidth={4} />
    <rect x={0} y={880} width={420} height={200} fill="#2a2e36" />
    <g stroke="#3b414c" strokeWidth={8}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${40 + i * 80} 700 V880`} />)}<path d="M0 700 H330" /></g>
  </g>
);

/* screenshot card (video-call still) */
export const Shot: React.FC<{ x: number; y: number; label: string; children?: React.ReactNode; rot?: number; s?: number; id: string; mark?: React.ReactNode }> = ({ x, y, label, children, rot = 0, s = 1, id, mark }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-230} width={340} height={460} rx={22} fill="#fffdf6" stroke={OUT} strokeWidth={5} />
    <defs><clipPath id={id}><rect x={-150} y={-210} width={300} height={360} rx={10} /></clipPath></defs>
    <rect x={-150} y={-210} width={300} height={360} rx={10} fill="#c8b48e" />
    <g clipPath={`url(#${id})`}>{children}</g>
    {mark}
    <text x={0} y={205} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#1b120c">{label}</text>
  </g>
);

/* receipt (রশিদ) */
export const Receipt: React.FC<{ x: number; y: number; rot?: number; n: number; amt: string; s?: number }> = ({ x, y, rot = 0, n, amt, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-135} y={-80} width={270} height={160} fill="#fdf8e8" stroke={OUT} strokeWidth={3.5} />
    <text x={0} y={-44} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={22} fill="#7a1f1f">হালিম মহাজন — রশিদ</text>
    <text x={-115} y={2} fontFamily={BN} fontWeight={700} fontSize={24} fill="#333">কিস্তি নং {String(n).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c])}</text>
    <text x={-115} y={42} fontFamily={BN} fontWeight={800} fontSize={28} fill="#1b5e20">৳ {amt}</text>
    <circle cx={88} cy={28} r={30} fill="none" stroke="#2e5aa8" strokeWidth={4} opacity={0.7} />
    <text x={88} y={33} textAnchor="middle" fontFamily={BN} fontSize={13.5} fill="#2e5aa8" opacity={0.8}>পরিশোধ</text>
  </g>
);

/* plane ticket */
export const Ticket: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-300} y={-130} width={600} height={260} rx={20} fill="#fff" stroke={OUT} strokeWidth={5} />
    <rect x={-300} y={-130} width={600} height={70} rx={20} fill="#2e86c1" />
    <text x={0} y={-82} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={38} fill="#fff">বিমান টিকেট</text>
    <text x={-260} y={-4} fontFamily={BN} fontWeight={800} fontSize={44} fill="#1b120c">কুয়ালালামপুর ✈ ঢাকা</text>
    <text x={-260} y={80} fontFamily={BN} fontWeight={800} fontSize={54} fill="#c0392b">৳ ৪২,০০০</text>
    <path d="M150 -60 V130" stroke="#999" strokeWidth={3} strokeDasharray="8 8" />
  </g>
);

export { Cloud, MangoTree };
