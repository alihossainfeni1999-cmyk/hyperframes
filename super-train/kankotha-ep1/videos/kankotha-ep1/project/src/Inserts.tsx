import React from 'react';
import { Actor, ItemShape } from './Puppet';
import { clamp, popIn, lerp, easeOut, rnd, prog } from './lib';

const OUT = '#2b1d14';
const BN = 'NotoBn';

/** comic sound-effect text (svg, world coords) */
export const SFX: React.FC<{ t: number; at: number; dur?: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string }> = ({ t, at, dur = 1.4, text, x, y, rot = -8, size = 64, color = '#fff3c4' }) => {
  if (t < at || t > at + dur) return null;
  const p = popIn(t, at, 0.25);
  const shake = Math.sin(t * 40) * 3;
  return (
    <g transform={`translate(${x + shake} ${y}) rotate(${rot}) scale(${p})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={size} fill={color} stroke={OUT} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{text}</text>
    </g>
  );
};

/** big kinetic text card (svg) */
export const KText: React.FC<{ t: number; at: number; text: string; x?: number; y?: number; size?: number; color?: string; bg?: string; until?: number; rot?: number }> = ({ t, at, text, x = 960, y = 540, size = 84, color = '#fff', bg, until = 1e9, rot = 0 }) => {
  if (t < at || t > until) return null;
  const p = popIn(t, at, 0.35);
  const o = clamp((until - t) / 0.25);
  const w = [...text].length * size * 0.56 + 80;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`} opacity={o}>
      {bg && <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.5} rx={22} fill={bg} stroke={OUT} strokeWidth={5} />}
      <text x={0} y={size * 0.12} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={size} fill={color} stroke={bg ? 'none' : OUT} strokeWidth={bg ? 0 : 10} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** smartphone frame; children in local coords (0..300 x 0..600 screen) */
export const Phone: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; bg?: string; id?: string; rot?: number }> = ({ x, y, s = 1, children, bg = '#dfeefc', id = 'ph', rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-176} y={-340} width={352} height={680} rx={46} fill="#1e1e24" stroke={OUT} strokeWidth={6} />
    <defs><clipPath id={id}><rect x={-150} y={-300} width={300} height={600} rx={18} /></clipPath></defs>
    <rect x={-150} y={-300} width={300} height={600} rx={18} fill={bg} />
    <g clipPath={`url(#${id})`}><g transform="translate(-150 -300)">{children}</g></g>
    <rect x={-40} y={-326} width={80} height={12} rx={6} fill="#444" />
  </g>
);

/** call screen content (inside Phone) */
export const CallScreen: React.FC<{ name: string; sub?: string; face: React.ReactNode; f: number; video?: boolean; buttons?: boolean }> = ({ name, sub = 'কল চলছে…', face, f, buttons = true }) => (
  <g>
    <rect x={0} y={0} width={300} height={600} fill="#2d3e50" />
    <circle cx={150} cy={190} r={96} fill="#e9dcc3" stroke="#fff" strokeWidth={5} />
    <defs><clipPath id={'fc' + name}><circle cx={150} cy={190} r={93} /></clipPath></defs>
    <g clipPath={`url(#fc${name})`}>{face}</g>
    <circle cx={150} cy={190} r={104 + (f % 30) * 0.8} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - (f % 30) / 30} />
    <text x={150} y={340} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={36} fill="#fff">{name}</text>
    <text x={150} y={380} textAnchor="middle" fontFamily={BN} fontWeight={400} fontSize={22} fill="#cfd8dc">{sub}</text>
    {buttons && <g><circle cx={150} cy={500} r={36} fill="#e74c3c" /><path d="M128 504 q22 -18 44 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" /></g>}
  </g>
);

/** head-only face for phone screens: render actor scaled so head fills circle */
export const Face: React.FC<{ c: string; f: number; x: number; y: number; s: number; expr?: any; talking?: boolean; flip?: boolean; look?: number }> = ({ c, f, x, y, s, expr, talking, flip, look }) => (
  <Actor c={c} frame={f} x={x} y={y + 400 * s} s={s} expr={expr} talking={talking} flip={flip} look={look} />
);

/** remittance: money notes flying from (x0,y0) to (x1,y1) */
export const MoneyFly: React.FC<{ t: number; at: number; dur?: number; x0: number; y0: number; x1: number; y1: number; n?: number }> = ({ t, at, dur = 1.6, x0, y0, x1, y1, n = 6 }) => {
  if (t < at || t > at + dur + 0.4) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const p = clamp((t - at - i * 0.12) / dur);
        if (p <= 0 || p >= 1) return null;
        const e = easeOut(p);
        const x = lerp(x0, x1, e);
        const y = lerp(y0, y1, e) - Math.sin(p * Math.PI) * (160 + rnd(i) * 80);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${p * 360 + i * 30})`}><ItemShape it="money" x={0} y={0} s={1.2} /></g>;
      })}
    </g>
  );
};

/** "টাকা পাঠাইলাম" stamp card */
export const SentStamp: React.FC<{ t: number; at: number; x: number; y: number; text?: string; amount?: string; until?: number }> = ({ t, at, x, y, text = 'টাকা পাঠাইলাম', amount, until = 1e9 }) => {
  if (t < at || t > until) return null;
  const p = popIn(t, at, 0.3);
  return (
    <g transform={`translate(${x} ${y}) rotate(-6) scale(${p})`} opacity={clamp((until - t) / 0.2)}>
      <rect x={-210} y={-70} width={420} height={amount ? 150 : 110} rx={18} fill="#fffaf0" stroke="#27ae60" strokeWidth={8} />
      <text x={0} y={2} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={46} fill="#1e7a3e">{text}</text>
      {amount && <text x={0} y={64} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#c0392b">{amount}</text>}
    </g>
  );
};

/** six-room grid. occ: list of labels (null = empty), mark: index highlighted as rashed's */
export const RoomGrid: React.FC<{ t: number; at: number[]; labels: string[]; icons?: React.ReactNode[]; mine?: number; mineAt?: number; x?: number; y?: number }> = ({ t, at, labels, icons = [], mine, mineAt = 1e9, x = 960, y = 560 }) => (
  <g transform={`translate(${x} ${y})`}>
    <text x={0} y={-330} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={56} fill="#fff" stroke={OUT} strokeWidth={8} paintOrder="stroke">ছয়টা ঘর</text>
    {labels.map((lb, i) => {
      const cx = -560 + (i % 3) * 560;
      const cy = -150 + Math.floor(i / 3) * 330;
      const p = t >= at[i] ? popIn(t, at[i], 0.35) : 0;
      return (
        <g key={i}>
          <rect x={cx - 250} y={cy - 130} width={500} height={270} rx={24} fill="#3b2c22" stroke="#7d6a58" strokeWidth={4} strokeDasharray="14 10" />
          <text x={cx} y={cy + 10} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={40} fill="#7d6a58">ঘর {['১', '২', '৩', '৪', '৫', '৬'][i]}</text>
          {p > 0 && (
            <g transform={`translate(${cx} ${cy}) scale(${p})`}>
              <rect x={-250} y={-130} width={500} height={270} rx={24} fill="#fffaf0" stroke={OUT} strokeWidth={5} />
              <g transform="translate(0 -30)">{icons[i]}</g>
              <text x={0} y={110} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={36} fill="#1b120c">{lb}</text>
            </g>
          )}
        </g>
      );
    })}
    {mine !== undefined && t >= mineAt && (
      <g transform={`scale(${popIn(t, mineAt, 0.35)})`}>
        <rect x={-430} y={330} width={860} height={110} rx={24} fill="#c0392b" stroke={OUT} strokeWidth={5} />
        <text x={0} y={402} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={52} fill="#fff">রাশেদের ঘর: নাই ✕</text>
      </g>
    )}
  </g>
);

/** land deed card */
export const DeedCard: React.FC<{ t: number; at: number; x?: number; y?: number; name?: string; stampAt?: number; title?: string }> = ({ t, at, x = 960, y = 540, name = 'সোহেল', stampAt = 1e9, title = 'দলিল' }) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) rotate(-3)`}>
      <rect x={-300} y={-360} width={600} height={720} rx={10} fill="#f8efd4" stroke={OUT} strokeWidth={6} />
      <rect x={-270} y={-330} width={540} height={660} fill="none" stroke="#b9975b" strokeWidth={4} />
      <text x={0} y={-250} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={70} fill="#5a3d1e">{title}</text>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-220} y={-180 + i * 50} width={440 - (i % 3) * 60} height={12} rx={6} fill="#d8c49a" />)}
      <text x={0} y={180} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={40} fill="#5a3d1e">মালিক: <tspan fill="#c0392b" fontWeight={800}>{name}</tspan></text>
      {t >= stampAt && <g transform={`translate(150 270) rotate(-14) scale(${popIn(t, stampAt, 0.25)})`}><circle r={70} fill="none" stroke="#c0392b" strokeWidth={8} /><text x={0} y={14} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={38} fill="#c0392b">সিল</text></g>}
    </g>
  );
};

/** years timeline bar with a moving marker */
export const YearsBar: React.FC<{ p: number; from: string; to: string; y?: number; label?: string }> = ({ p, from, to, y = 900, label }) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={260} y={-14} width={1400} height={28} rx={14} fill="#3b2c22" stroke="#fff" strokeWidth={4} />
    <rect x={260} y={-14} width={1400 * clamp(p)} height={28} rx={14} fill="#f1c40f" />
    <circle cx={260 + 1400 * clamp(p)} cy={0} r={26} fill="#fff" stroke={OUT} strokeWidth={5} />
    <text x={260} y={70} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={38} fill="#fff">{from}</text>
    <text x={1660} y={70} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={38} fill="#fff">{to}</text>
    {label && <text x={960} y={-50} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff" stroke={OUT} strokeWidth={8} paintOrder="stroke">{label}</text>}
  </g>
);

/** icon card row */
export const IconCard: React.FC<{ t: number; at: number; x: number; y: number; label: string; icon: React.ReactNode; strike?: number; w?: number }> = ({ t, at, x, y, label, icon, strike = 1e9, w = 360 }) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-w / 2} y={-200} width={w} height={400} rx={26} fill="#fffaf0" stroke={OUT} strokeWidth={5} />
      <g transform="translate(0 -40)">{icon}</g>
      <text x={0} y={150} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#1b120c">{label}</text>
      {t >= strike && <path d={`M${-w / 2 + 30} -170 L${w / 2 - 30} 170 M${w / 2 - 30} -170 L${-w / 2 + 30} 170`} stroke="#c0392b" strokeWidth={16} strokeLinecap="round" opacity={prog(t, strike, strike + 0.3)} />}
    </g>
  );
};

/* simple icon drawings */
export const Icons = {
  bed: (c = '#3498db') => <g><rect x={-120} y={-10} width={240} height={50} rx={8} fill={c} stroke={OUT} strokeWidth={4} /><rect x={-120} y={-60} width={20} height={130} fill="#8b5a2b" /><rect x={100} y={-30} width={20} height={100} fill="#8b5a2b" /><rect x={-96} y={-40} width={70} height={30} rx={12} fill="#fff" stroke={OUT} strokeWidth={3} /></g>,
  box: () => <g>{[[-70, 10], [40, 10], [-15, -70]].map(([x, y], i) => <g key={i}><rect x={x - 50} y={y - 40} width={100} height={80} fill="#d4a373" stroke={OUT} strokeWidth={4} /><path d={`M${x - 50} ${y - 10} h100`} stroke="#a47148" strokeWidth={4} /></g>)}</g>,
  sack: () => <g>{[-70, 0, 70].map((x, i) => <g key={i}><path d={`M${x - 40} 60 Q${x - 50} -40 ${x - 24} -60 H${x + 24} Q${x + 50} -40 ${x + 40} 60 Z`} fill="#e3cfa0" stroke={OUT} strokeWidth={4} /></g>)}</g>,
  shirt: (c = '#3498db') => <path d="M-40 -70 l-60 30 l20 50 l30 -14 v90 h100 v-90 l30 14 l20 -50 l-60 -30 q-40 30 -80 0 Z" fill={c} stroke={OUT} strokeWidth={4} />,
  plane: () => <g transform="scale(0.5)"><path d="M-220 0 Q-220 -40 -160 -40 H170 Q230 -40 240 0 Q230 30 170 30 H-160 Q-220 30 -220 0 Z" fill="#fff" stroke={OUT} strokeWidth={6} /><path d="M-40 0 L60 0 L-20 110 H-70 Z" fill="#dfe6e9" stroke={OUT} strokeWidth={6} /><path d="M-200 -30 L-240 -110 H-190 L-140 -36 Z" fill="#0984e3" stroke={OUT} strokeWidth={6} /></g>,
  bike: () => <g><circle cx={-70} cy={40} r={40} fill="none" stroke={OUT} strokeWidth={10} /><circle cx={70} cy={40} r={40} fill="none" stroke={OUT} strokeWidth={10} /><path d="M-70 40 L-20 -20 H50 L70 40 M-20 -20 L10 40 H-70" stroke="#c0392b" strokeWidth={12} fill="none" strokeLinejoin="round" /><path d="M40 -20 l20 -30 h20" stroke={OUT} strokeWidth={8} fill="none" /></g>,
  shop: () => <g><rect x={-110} y={-40} width={220} height={110} fill="#e9d3ad" stroke={OUT} strokeWidth={4} /><path d="M-130 -40 L-110 -90 H110 L130 -40 Z" fill="#16a085" stroke={OUT} strokeWidth={4} /><rect x={-30} y={10} width={60} height={60} fill="#6d553f" /></g>,
  roof: () => <g><path d="M-130 20 L-90 -70 H90 L130 20 Z" fill="#95a5a6" stroke={OUT} strokeWidth={5} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-110 + i * 36} 18 L${-80 + i * 27} -66`} stroke="#7f8c8d" strokeWidth={4} />)}<rect x={-100} y={20} width={200} height={60} fill="#d8b77a" stroke={OUT} strokeWidth={4} /></g>,
  book: () => <g><rect x={-80} y={-60} width={160} height={120} rx={6} fill="#2980b9" stroke={OUT} strokeWidth={5} /><path d="M0 -60 V60" stroke="#fff" strokeWidth={5} /><text x={0} y={100} fontSize={1}> </text></g>,
  ring: () => <g><circle cx={0} cy={10} r={50} fill="none" stroke="#f1c40f" strokeWidth={16} /><path d="M-20 -46 L0 -72 L20 -46 Z" fill="#74b9ff" stroke={OUT} strokeWidth={4} /></g>,
  chain: () => <g>{Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={-100 + i * 25} cy={Math.sin(i / 8 * Math.PI) * 40} rx={16} ry={10} fill="none" stroke="#f1c40f" strokeWidth={7} />)}</g>,
  gift: (c = '#e84393') => <g><rect x={-60} y={-40} width={120} height={100} fill={c} stroke={OUT} strokeWidth={5} /><rect x={-70} y={-60} width={140} height={30} fill={c} stroke={OUT} strokeWidth={5} /><path d="M0 -60 V60" stroke="#fdcb6e" strokeWidth={14} /><path d="M0 -60 q-40 -40 -50 -10 q10 14 50 10 q40 -40 50 -10 q-10 14 -50 10" fill="#fdcb6e" stroke={OUT} strokeWidth={3} /></g>,
  perfume: () => <g><rect x={-40} y={-40} width={80} height={100} rx={14} fill="#a29bfe" stroke={OUT} strokeWidth={5} /><rect x={-14} y={-66} width={28} height={28} fill="#636e72" stroke={OUT} strokeWidth={4} /></g>,
  choco: () => <g><rect x={-80} y={-50} width={160} height={100} rx={6} fill="#6d4c41" stroke={OUT} strokeWidth={5} />{[0, 1, 2].map((i) => <path key={i} d={`M${-80 + i * 53} -50 V50`} stroke="#4e342e" strokeWidth={4} />)}<path d="M-80 0 H80" stroke="#4e342e" strokeWidth={4} /></g>,
  ticket: () => <g><rect x={-120} y={-60} width={240} height={120} rx={12} fill="#fff" stroke={OUT} strokeWidth={5} /><path d="M40 -60 V60" stroke={OUT} strokeWidth={4} strokeDasharray="10 8" /><text x={-40} y={14} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={36} fill="#0984e3">ঢাকা</text><g transform="translate(80 0) scale(0.18)"><path d="M-220 0 Q-220 -40 -160 -40 H170 Q230 -40 240 0 Q230 30 170 30 H-160 Q-220 30 -220 0 Z" fill="#0984e3" /></g></g>,
  ac: () => <g><rect x={-120} y={-40} width={240} height={80} rx={14} fill="#f5f6fa" stroke={OUT} strokeWidth={5} /><path d="M-100 20 h200" stroke="#b2bec3" strokeWidth={5} /><circle cx={100} cy={-16} r={6} fill="#2ecc71" /></g>,
  heart: (c = '#e74c3c') => <path d="M0 50 C-90 -10 -60 -80 0 -40 C60 -80 90 -10 0 50 Z" fill={c} stroke={OUT} strokeWidth={5} />,
  money: () => <g><g transform="translate(-30 -16) rotate(-10)"><ItemShape it="money" x={0} y={0} s={2.2} /></g><g transform="translate(30 16) rotate(8)"><ItemShape it="money" x={0} y={0} s={2.2} /></g></g>,
};

/** End card */
export const EndCard: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.5);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp((t - at) / 0.5) }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * p})`, background: '#fffaf0', border: '5px solid #2b1d14', borderRadius: 26, padding: '14px 80px', fontFamily: BN, fontWeight: 800, fontSize: 96, color: '#1b120c' }}>শেষ</div>
    </div>
  );
};
