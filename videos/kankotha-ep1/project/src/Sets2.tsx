import React from 'react';
import { rnd, clamp } from './lib';
import { Sky, Ground, Palm, Banana, TinHouseSet } from './Sets';

const OUT = '#3a2618';
const BN = 'NotoBn';

/* crescent Eid moon */
export const Crescent: React.FC<{ x: number; y: number; r?: number; bg?: string; glow?: number }> = ({ x, y, r = 60, bg = '#141c38', glow = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.2} fill="#fbf3cf" opacity={0.08 * glow} />
    <circle cx={x} cy={y} r={r} fill="#fbf3cf" />
    <circle cx={x + r * 0.42} cy={y - r * 0.22} r={r * 0.86} fill={bg} />
  </g>
);

/* night sky with crescent instead of full moon */
export const NightSky: React.FC<{ f: number; moon?: boolean }> = ({ f, moon = true }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#18224a" />
    {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 50) * 480} r={1.5 + rnd(i + 9) * 2} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i))} />)}
    {moon && <Crescent x={1380} y={180} r={58} bg="#18224a" />}
  </g>
);

/* village tin house yard at night (Eid moon) */
export const YardNight: React.FC<{ f: number; moon?: boolean; mud?: boolean }> = ({ f, moon = true }) => (
  <g>
    <TinHouseSet f={f} hens={false} />
    <rect x={0} y={0} width={1920} height={1080} fill="#0b1030" opacity={0.55} />
    <g opacity={1}>{moon && <Crescent x={1500} y={150} r={50} bg="#28305a" />}</g>
  </g>
);

/* mud puddle in yard */
export const Puddle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={170} ry={34} fill="#6b4a2b" stroke={OUT} strokeWidth={3} />
    <ellipse cx={-30} cy={-6} rx={80} ry={12} fill="#8a6a45" opacity={0.7} />
  </g>
);

/* hurricane lamp */
export const Lantern: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-60} r={160 + Math.sin(f / 5) * 6} fill="#ffd56b" opacity={0.18} />
    <circle cx={0} cy={-60} r={80} fill="#ffe39a" opacity={0.22} />
    <rect x={-40} y={-10} width={80} height={14} fill="#7f6a3a" stroke={OUT} strokeWidth={3} />
    <path d="M-30 -10 Q-40 -60 -26 -100 H26 Q40 -60 30 -10 Z" fill="#fff6c2" stroke={OUT} strokeWidth={3} opacity={0.9} />
    <path d={`M0 -30 q-10 -14 0 ${-28 - Math.sin(f / 3) * 4} q10 14 0 ${28 + Math.sin(f / 3) * 4}`} fill="#f39c12" />
    <rect x={-30} y={-112} width={60} height={14} fill="#7f6a3a" stroke={OUT} strokeWidth={3} />
    <path d="M-22 -112 Q0 -150 22 -112" stroke={OUT} strokeWidth={4} fill="none" />
  </g>
);

/* the envelope — handwritten name/address + tiny moon in the corner */
export const Envelope: React.FC<{ x: number; y: number; s?: number; rot?: number; moon?: boolean; moonGlow?: number; text?: boolean; open?: number; crumple?: number; dirty?: number; writeP?: number }> = ({ x, y, s = 1, rot = 0, moon = true, moonGlow = 0, text = true, open = 0, crumple = 0, dirty = 0, writeP = 1 }) => {
  const W = 300, H = 190;
  const wob = (i: number) => crumple * (rnd(i) - 0.5) * 40;
  const pts = [[-W / 2, -H / 2], [0, -H / 2 - wob(1)], [W / 2, -H / 2], [W / 2 + wob(2), 0], [W / 2, H / 2], [0, H / 2 + wob(3)], [-W / 2, H / 2], [-W / 2 - wob(4), 0]];
  const d = 'M' + pts.map((p, i) => `${p[0] + (i % 2 ? 0 : wob(i + 5) * 0.5)} ${p[1] + (i % 2 ? wob(i + 9) * 0.4 : 0)}`).join(' L') + ' Z';
  const name = 'করিম মিয়া';
  const nm = [...name].slice(0, Math.ceil([...name].length * clamp(writeP * 2))).join('');
  const addrP = clamp(writeP * 2 - 1);
  const addr = 'গ্রাম: চরপাড়া, বাংলাদেশ';
  const ad = [...addr].slice(0, Math.ceil([...addr].length * addrP)).join('');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 - crumple * 0.35)})`}>
      <path d={d} fill="#f6ecd6" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      {/* flap */}
      <path d={`M${-W / 2} ${-H / 2} L0 ${-H / 2 + 80 - open * 160} L${W / 2} ${-H / 2}`} fill={open > 0.5 ? '#e9dcbd' : 'none'} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      {/* airmail stripes */}
      {crumple < 0.5 && Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-W / 2 + 6 + i * 29} y={H / 2 - 12} width={14} height={8} fill={i % 2 ? '#c0392b' : '#2e6db4'} />)}
      {/* stamp */}
      <rect x={W / 2 - 66} y={-H / 2 + 14} width={50} height={60} fill="#e8f3e3" stroke="#2e7d32" strokeWidth={3} strokeDasharray="4 3" />
      <circle cx={W / 2 - 41} cy={-H / 2 + 44} r={14} fill="#2e7d32" opacity={0.7} />
      {text && crumple < 0.6 && (
        <g transform="rotate(-3)">
          <text x={-60} y={10} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={34} fill="#1d2a6b" style={{ fontStyle: 'italic' }}>{nm}</text>
          <text x={-40} y={52} textAnchor="middle" fontFamily={BN} fontWeight={400} fontSize={20} fill="#1d2a6b">{ad}</text>
        </g>
      )}
      {moon && crumple < 0.6 && (
        <g transform={`translate(${-W / 2 + 34} ${-H / 2 + 34})`}>
          {moonGlow > 0 && <circle cx={0} cy={0} r={34} fill="#f1c40f" opacity={0.45 * moonGlow} />}
          <path d="M6 -16 A18 18 0 1 0 6 16 A13 13 0 1 1 6 -16 Z" fill="none" stroke="#1d2a6b" strokeWidth={3} />
        </g>
      )}
      {dirty > 0 && <g opacity={dirty}><ellipse cx={60} cy={40} rx={70} ry={30} fill="#6b4a2b" opacity={0.55} /><ellipse cx={-90} cy={60} rx={30} ry={14} fill="#6b4a2b" opacity={0.5} /></g>}
      {crumple > 0 && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${(rnd(i) - 0.5) * W} ${(rnd(i + 3) - 0.5) * H} l${(rnd(i + 7) - 0.5) * 120} ${(rnd(i + 11) - 0.5) * 80}`} stroke={OUT} strokeWidth={2} opacity={crumple} />)}
    </g>
  );
};

/* tin box with envelopes */
export const TinBox: React.FC<{ x: number; y: number; s?: number; open?: number; n?: number }> = ({ x, y, s = 1, open = 1, n = 13 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-110} width={340} height={110} rx={8} fill="#8fa3ad" stroke={OUT} strokeWidth={4} />
    <path d="M-170 -80 H170 M-170 -30 H170" stroke="#6f8590" strokeWidth={3} />
    <ellipse cx={-120} cy={-60} rx={20} ry={8} fill="#a0522d" opacity={0.5} />
    {open > 0 && Array.from({ length: Math.min(n, 6) }).map((_, i) => (
      <rect key={i} x={-150 + i * 4} y={-118 - i * 7} width={300} height={22} rx={3} fill="#f6ecd6" stroke={OUT} strokeWidth={2} />
    ))}
    {/* lid */}
    <g transform={`translate(-170 -110) rotate(${-open * 100})`}>
      <rect x={0} y={-14} width={340} height={16} rx={4} fill="#9fb3bd" stroke={OUT} strokeWidth={4} />
    </g>
  </g>
);

/* desert camel & goat farm */
const Camel: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean }> = ({ x, y, s = 1, f, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-60, -30, 40, 70].map((lx, i) => <path key={i} d={`M${lx} -60 L${lx + Math.sin(f / 12 + i) * 4} 0`} stroke="#b07a3a" strokeWidth={14} strokeLinecap="round" />)}
    <path d="M-90 -60 Q-90 -150 -30 -150 Q0 -190 30 -150 Q80 -150 90 -90 Q100 -60 80 -55 H-80 Z" fill="#d29a55" stroke={OUT} strokeWidth={4} />
    <path d="M80 -90 Q130 -110 130 -170 Q130 -200 160 -200 Q180 -196 178 -180 L150 -170 Q150 -110 100 -70" fill="#d29a55" stroke={OUT} strokeWidth={4} />
    <circle cx={162} cy={-190} r={4} fill={OUT} />
  </g>
);
const Goat: React.FC<{ x: number; y: number; s?: number; c?: string; f: number; flip?: boolean }> = ({ x, y, s = 1, c = '#f2f2f2', f, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-26, -10, 16, 30].map((lx, i) => <path key={i} d={`M${lx} -24 V0`} stroke="#444" strokeWidth={6} />)}
    <ellipse cx={0} cy={-40} rx={44} ry={24} fill={c} stroke={OUT} strokeWidth={3} />
    <g transform={`rotate(${Math.sin(f / 9) * 8} 40 -50)`}><ellipse cx={52} cy={-58} rx={16} ry={12} fill={c} stroke={OUT} strokeWidth={3} /><path d="M50 -68 l-8 -14 M58 -68 l4 -14" stroke="#555" strokeWidth={4} /></g>
  </g>
);

export const DesertSet: React.FC<{ f: number; night?: boolean; shed?: boolean; animals?: boolean; heat?: boolean }> = ({ f, night, shed = true, animals = true, heat = true }) => (
  <g>
    {night ? <NightSky f={f} moon={false} /> : <Sky f={f} hot />}
    {!night && <g><circle cx={1600} cy={170} r={130} fill="#fff3b0" opacity={0.5} /><circle cx={1600} cy={170} r={80} fill="#ffe066" /></g>}
    <path d="M0 640 Q300 560 620 630 T1300 610 T1920 630 V1080 H0 Z" fill={night ? '#6a5a45' : '#e9c27f'} />
    <path d="M0 720 Q420 660 900 720 T1920 700 V1080 H0 Z" fill={night ? '#7a6850' : '#dcae68'} />
    <rect x={0} y={860} width={1920} height={220} fill={night ? '#857257' : '#d3a35c'} />
    {shed && (
      <g transform="translate(250 0)">
        <rect x={0} y={560} width={420} height={250} fill="#a7b1b5" stroke={OUT} strokeWidth={4} />
        {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 30} 560 V810`} stroke="#8a969b" strokeWidth={4} />)}
        <path d="M-30 570 L210 480 L450 570 Z" fill="#9aa4a8" stroke={OUT} strokeWidth={4} />
        <rect x={160} y={660} width={90} height={150} fill="#5a4a3a" stroke={OUT} strokeWidth={3} />
        {night && <rect x={300} y={630} width={70} height={50} fill="#ffd56b" stroke={OUT} strokeWidth={3} />}
      </g>
    )}
    {/* fence */}
    <g stroke="#7a5a35" strokeWidth={8}>
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${900 + i * 85} 760 V880`} />)}
      <path d="M890 790 H1850 M890 840 H1850" strokeWidth={6} />
    </g>
    {animals && !night && <g><Camel x={1180} y={820} s={0.9} f={f} /><Camel x={1580} y={810} s={0.75} f={f + 20} flip /><Goat x={1050} y={900} f={f} /><Goat x={1380} y={910} c="#5b4636" f={f + 9} flip /><Goat x={1700} y={905} f={f + 4} /></g>}
    {heat && !night && <g opacity={0.25}>{[0, 1, 2].map((i) => <path key={i} d={`M0 ${700 + i * 40 + Math.sin(f / 8 + i) * 6} Q480 ${690 + i * 40} 960 ${700 + i * 40} T1920 ${700 + i * 40}`} stroke="#fff" strokeWidth={4} fill="none" />)}</g>}
  </g>
);

/* sand writing: a crescent being drawn with a finger, then wiped */
export const SandMoon: React.FC<{ x: number; y: number; p: number; wipe?: number }> = ({ x, y, p, wipe = 0 }) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - wipe}>
    <path d="M10 -40 A44 44 0 1 0 10 40 A32 32 0 1 1 10 -40" fill="none" stroke="#8a6a3a" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p)} />
  </g>
);

/* post office counter in a town */
export const PostOfficeSet: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#efe2c4" />
    <rect x={0} y={0} width={1920} height={150} fill="#c0392b" />
    <text x={960} y={100} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={64} fill="#fff">পোস্ট অফিস</text>
    {[260, 820, 1380].map((x, i) => <g key={i}><rect x={x} y={250} width={300} height={220} fill="#a8d8ef" stroke={OUT} strokeWidth={5} /><path d={`M${x + 150} 250 V470`} stroke={OUT} strokeWidth={4} /></g>)}
    <rect x={0} y={640} width={1920} height={60} fill="#8b5a2b" stroke={OUT} strokeWidth={5} />
    <rect x={0} y={700} width={1920} height={200} fill="#a0522d" stroke={OUT} strokeWidth={4} />
    <g transform="translate(1660 900)">
      <rect x={-60} y={-300} width={120} height={300} rx={20} fill="#d63031" stroke={OUT} strokeWidth={5} />
      <rect x={-40} y={-240} width={80} height={14} fill="#2d3436" />
    </g>
    <rect x={0} y={900} width={1920} height={180} fill="#b9a07a" />
  </g>
);

/* Eidgah: green field, white arch wall, buntings */
export const EidgahSet: React.FC<{ f: number; crowd?: boolean }> = ({ f }) => (
  <g>
    <Sky f={f} />
    <rect x={0} y={560} width={1920} height={520} fill="#8cc56a" />
    <g transform="translate(960 0)">
      <rect x={-520} y={360} width={1040} height={300} fill="#fbfbf5" stroke={OUT} strokeWidth={5} />
      <path d="M-120 660 V470 Q0 360 120 470 V660 Z" fill="#dfe6e9" stroke={OUT} strokeWidth={5} />
      {[-380, 380].map((x) => <g key={x}><rect x={x - 26} y={250} width={52} height={410} fill="#fbfbf5" stroke={OUT} strokeWidth={5} /><path d={`M${x - 34} 250 Q${x} 190 ${x + 34} 250 Z`} fill="#27ae60" stroke={OUT} strokeWidth={4} /></g>)}
      <text x={0} y={430} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={50} fill="#1e5631">ঈদগাহ</text>
    </g>
    {[0, 1].map((r) => (
      <g key={r}>
        <path d={`M0 ${150 + r * 60} Q960 ${240 + r * 60} 1920 ${150 + r * 60}`} stroke="#555" strokeWidth={2} fill="none" />
        {Array.from({ length: 30 }).map((_, i) => {
          const x = 30 + i * 64; const y = 150 + r * 60 + Math.sin((x / 1920) * Math.PI) * 88;
          return <path key={i} d={`M${x - 18} ${y} L${x + 18} ${y} L${x} ${y + 34 + Math.sin(f / 8 + i) * 3} Z`} fill={['#e74c3c', '#f1c40f', '#27ae60', '#3498db', '#e84393'][(i + r) % 5]} stroke={OUT} strokeWidth={2} />;
        })}
      </g>
    ))}
    <rect x={0} y={900} width={1920} height={180} fill="#7ab35a" />
  </g>
);

/* school yard (kids taunting) */
export const SchoolSet: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Sky f={f} />
    <Palm x={140} y={720} s={1} f={f} />
    <Ground />
    <g transform="translate(360 0)">
      <rect x={0} y={420} width={1200} height={330} fill="#f3e9cf" stroke={OUT} strokeWidth={5} />
      <path d="M-40 430 L80 330 H1120 L1240 430 Z" fill="#b5523b" stroke={OUT} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={80 + i * 220} y={520} width={130} height={150} fill="#3b4a5a" stroke={OUT} strokeWidth={4} />)}
      <rect x={380} y={440} width={440} height={60} rx={8} fill="#1e6b3a" stroke={OUT} strokeWidth={4} />
      <text x={600} y={484} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={36} fill="#fff">চরপাড়া উচ্চ বিদ্যালয়</text>
    </g>
  </g>
);

/* agent shop: money arrives */
export const AgentShopSet: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Sky f={f} />
    <Ground />
    <Palm x={1780} y={730} s={1.1} f={f} />
    <g transform="translate(460 0)">
      <rect x={0} y={360} width={1000} height={430} fill="#ead9b6" stroke={OUT} strokeWidth={5} />
      <rect x={-30} y={300} width={1060} height={80} fill="#d63384" stroke={OUT} strokeWidth={5} />
      <text x={500} y={356} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff">মোবাইল ব্যাংকিং ও রেমিট্যান্স এজেন্ট</text>
      <rect x={60} y={430} width={880} height={210} fill="#6d553f" />
      {[0, 1].map((r) => <g key={r}>{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={90 + i * 70} y={450 + r * 100} width={50} height={70} rx={5} fill={['#e74c3c', '#f1c40f', '#3498db', '#2ecc71'][(i + r) % 4]} stroke={OUT} strokeWidth={2} />)}</g>)}
      <rect x={300} y={640} width={600} height={150} fill="#a0522d" stroke={OUT} strokeWidth={4} />
    </g>
  </g>
);

/* simple tin room interior at night with chouki (bed) */
export const Chouki: React.FC<{ x: number; y?: number; w?: number }> = ({ x, y = 900, w = 520 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-150} width={w} height={34} fill="#8b5a2b" stroke={OUT} strokeWidth={4} />
    <rect x={-w / 2 + 10} y={-170} width={w - 20} height={22} rx={6} fill="#e8d6b0" stroke={OUT} strokeWidth={3} />
    {[-w / 2 + 16, w / 2 - 34].map((lx) => <rect key={lx} x={lx} y={-118} width={18} height={118} fill="#6d4c2f" stroke={OUT} strokeWidth={3} />)}
  </g>
);

export { Sky, Ground, Palm, Banana };
