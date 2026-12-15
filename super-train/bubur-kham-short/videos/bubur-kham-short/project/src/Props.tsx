import React from 'react';
import { Sky, Ground, Palm, Banana, Rain, Cloud } from './Sets';
import { ItemShape, Actor, headTop } from './Puppet';
import { clamp, lerp, rnd, popIn, prog, easeIO } from './lib';

const OUT = '#2b1d14';
const BN = 'NotoBn';

/* ───────────── small props ───────────── */

/** plain white salary envelope; label lines (date / amount) optional */
export const WEnv: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number; fold?: number; date?: string; amt?: string; glow?: number; fat?: number }> = ({ x, y, s = 1, rot = 0, open = 0, fold = 0, date, amt, glow = 0, fat = 0 }) => {
  const W = 300, H = 180;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 - fold * 0.45)} ${s})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={W * 0.75} ry={H * 0.85} fill="#fff3b0" opacity={0.35 * glow} />}
      {/* money peeking out */}
      {open > 0.3 && fat > 0 && <g transform={`translate(0 ${-H / 2 + 10 - 40 * clamp((open - 0.3) / 0.7)})`}>
        {[0, 1, 2].map((i) => <rect key={i} x={-120 + i * 8} y={-30 + i * 6} width={230} height={60} rx={4} fill={['#9ccf8a', '#b7d99a', '#8fc57c'][i]} stroke={OUT} strokeWidth={2.5} />)}
        <circle cx={-20} cy={0} r={14} fill="none" stroke="#4f7d3c" strokeWidth={3} />
      </g>}
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={6} fill="#fbf8f0" stroke={OUT} strokeWidth={4.5} />
      <path d={`M${-W / 2 + 4} ${H / 2 - 4} L0 ${10} L${W / 2 - 4} ${H / 2 - 4}`} fill="none" stroke="#d9d1bf" strokeWidth={3} />
      {/* flap */}
      <path d={`M${-W / 2} ${-H / 2} L0 ${-H / 2 + 86 - open * 172} L${W / 2} ${-H / 2} Z`} fill={open > 0.5 ? '#efe8d8' : '#f5f0e4'} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      {date && <text x={-W / 2 + 22} y={H / 2 - 50} fontFamily={BN} fontWeight={700} fontSize={30} fill="#1d2a6b">{date}</text>}
      {amt && <text x={W / 2 - 22} y={H / 2 - 18} textAnchor="end" fontFamily={BN} fontWeight={800} fontSize={34} fill="#1d2a6b">{amt}</text>}
      {fold > 0.2 && <path d={`M0 ${-H / 2} V${H / 2}`} stroke="#cfc6b2" strokeWidth={3} />}
    </g>
  );
};

/** banknote fan */
export const Notes: React.FC<{ x: number; y: number; s?: number; n?: number; spread?: number; rot?: number }> = ({ x, y, s = 1, n = 5, spread = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i - (n - 1) / 2) * 9 * spread;
      return <g key={i} transform={`rotate(${a}) translate(0 ${-50})`}>
        <rect x={-55} y={-110} width={110} height={220} rx={6} fill={i % 2 ? '#9ccf8a' : '#b7d99a'} stroke={OUT} strokeWidth={3} />
        <circle cx={0} cy={-30} r={24} fill="none" stroke="#4f7d3c" strokeWidth={4} />
        <text x={0} y={60} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#3b6b2a">৫০০</text>
      </g>;
    })}
  </g>
);

/** school bag with optional dust */
export const SchoolBag: React.FC<{ x: number; y: number; s?: number; dust?: number; rot?: number }> = ({ x, y, s = 1, dust = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60 -150 Q-60 -190 0 -190 Q60 -190 60 -150" stroke="#2c4a7a" strokeWidth={12} fill="none" />
    <rect x={-95} y={-160} width={190} height={160} rx={26} fill="#3d6ea5" stroke={OUT} strokeWidth={4.5} />
    <rect x={-70} y={-90} width={140} height={74} rx={14} fill="#335e8f" stroke={OUT} strokeWidth={3.5} />
    <path d="M-95 -110 H95" stroke="#2c4a7a" strokeWidth={4} />
    <rect x={-14} y={-104} width={28} height={16} rx={4} fill="#e9c46a" stroke={OUT} strokeWidth={2} />
    {dust > 0 && <g opacity={dust}>
      <rect x={-95} y={-160} width={190} height={160} rx={26} fill="#b9a789" opacity={0.65} />
      {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={-85 + rnd(i) * 170} cy={-150 + rnd(i + 30) * 140} r={2 + rnd(i + 7) * 3} fill="#8a7a60" opacity={0.7} />)}
      {[0, 1, 2].map((i) => <path key={'c' + i} d={`M${60 + i * 6} ${-170 + i * 4} q20 -30 50 -20`} stroke="#ddd" strokeWidth={1.5} fill="none" opacity={0.8} />)}
    </g>}
  </g>
);

/** pen (fountain-ish) */
export const Pen: React.FC<{ x: number; y: number; s?: number; rot?: number; drop?: number }> = ({ x, y, s = 1, rot = 30, drop = -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${rot})`}>
      <rect x={-12} y={-260} width={24} height={200} rx={10} fill="#1d2a6b" stroke={OUT} strokeWidth={3} />
      <rect x={-13} y={-270} width={26} height={40} rx={8} fill="#c9a24a" stroke={OUT} strokeWidth={3} />
      <path d="M-12 -60 L0 0 L12 -60 Z" fill="#d4a531" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
      <path d="M0 -50 V-8" stroke={OUT} strokeWidth={2} />
    </g>
    {drop >= 0 && drop <= 1 && <path transform={`translate(0 ${10 + drop * 90}) scale(${0.6 + drop * 0.5})`} d="M0 -14 Q10 2 0 10 Q-10 2 0 -14 Z" fill="#1d2a6b" opacity={1 - drop * 0.3} />}
  </g>
);

/** wedding card list paper (names written progressively) */
export const NameList: React.FC<{ x: number; y: number; s?: number; names: string[]; p: number; blankAt?: number; blankP?: number; strike?: number; title?: string }> = ({ x, y, s = 1, names, p, blankAt = -1, blankP = 0, title = 'দাওয়াতের কার্ড — নামের তালিকা' }) => {
  const shown = p * names.length;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-1.5)`}>
      <rect x={-330} y={-400} width={660} height={800} rx={8} fill="#fbf6e6" stroke={OUT} strokeWidth={5} />
      <rect x={-330} y={-400} width={660} height={90} rx={8} fill="#a8465a" />
      <text x={0} y={-342} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={36} fill="#fff">{title}</text>
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M-280 ${-250 + i * 74} H280`} stroke="#c9d6e3" strokeWidth={3} />)}
      {names.map((nm, i) => {
        const fr = clamp(shown - i);
        if (fr <= 0) return null;
        const ch = [...nm];
        return <text key={i} x={-260} y={-262 + i * 74} fontFamily={BN} fontWeight={600} fontSize={46} fill="#1d2a6b">{`${'১২৩৪৫৬৭৮৯'[i]}. ` + ch.slice(0, Math.ceil(ch.length * fr)).join('')}</text>;
      })}
      {blankAt >= 0 && blankP > 0 && <g opacity={blankP}>
        <text x={-260} y={-262 + blankAt * 74} fontFamily={BN} fontWeight={600} fontSize={46} fill="#1d2a6b">{`${'১২৩৪৫৬৭৮৯'[blankAt]}.`}</text>
        <rect x={-200} y={-310 + blankAt * 74} width={300} height={60} rx={8} fill="none" stroke="#c0392b" strokeWidth={4} strokeDasharray="12 9" />
        <text x={-50} y={-264 + blankAt * 74} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={48} fill="#c0392b">?</text>
      </g>}
    </g>
  );
};

/** wedding card (closed) */
export const WedCard: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number; names?: string[] }> = ({ x, y, s = 1, rot = 0, open = 0, names }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {open > 0 && names && <g>
      <rect x={-260} y={-180} width={520} height={360} rx={10} fill="#fff8e6" stroke={OUT} strokeWidth={4} />
      <text x={0} y={-118} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={30} fill="#8a1c2c">শুভ বিবাহ</text>
      <path d="M-140 -100 H140" stroke="#d4a531" strokeWidth={3} />
      {names.map((n, i) => <text key={i} x={0} y={-58 + i * 44} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={28} fill="#3a2a20">{n}</text>)}
    </g>}
    {open < 1 && <g transform={`scale(${1 - open} 1)`}>
      <rect x={-260} y={-180} width={520} height={360} rx={10} fill="#8a1c2c" stroke={OUT} strokeWidth={4} />
      <rect x={-236} y={-156} width={472} height={312} rx={6} fill="none" stroke="#d4a531" strokeWidth={4} />
      <circle cx={0} cy={-20} r={66} fill="none" stroke="#d4a531" strokeWidth={4} />
      <text x={0} y={-6} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#f6d365">শুভ</text>
      <text x={0} y={36} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#f6d365">বিবাহ</text>
      <path d="M-90 110 q90 -40 180 0" stroke="#d4a531" strokeWidth={3} fill="none" />
    </g>}
  </g>
);

/** old exercise notebook (khata) with handwriting lines */
export const Khata: React.FC<{ x: number; y: number; s?: number; rot?: number; open?: number; lines?: { t: string; p: number; c?: string; size?: number }[]; date?: string; envs?: number }> = ({ x, y, s = 1, rot = 0, open = 1, lines = [], date, envs = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {open < 0.5 ? (
      <g>
        <rect x={-210} y={-280} width={420} height={560} rx={8} fill="#7a4a8a" stroke={OUT} strokeWidth={5} />
        <rect x={-150} y={-200} width={300} height={130} rx={8} fill="#f6f0dc" stroke={OUT} strokeWidth={3} />
        <text x={0} y={-150} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={34} fill="#3a2a20">খাতা</text>
        <text x={0} y={-104} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={26} fill="#3a2a20">নাম: বুবু</text>
        {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={-196} cy={-220 + i * 88} r={7} fill="#2b1d14" />)}
      </g>
    ) : (
      <g>
        {envs > 0 && Array.from({ length: Math.min(envs, 7) }).map((_, i) => <rect key={i} x={-420 + i * 6} y={-262 - i * 6} width={820} height={530} rx={6} fill="#fbf8f0" stroke={OUT} strokeWidth={2.5} />)}
        <rect x={-420} y={-280} width={840} height={560} rx={8} fill="#f6f0dc" stroke={OUT} strokeWidth={5} />
        <path d="M0 -280 V280" stroke="#c9b99a" strokeWidth={6} />
        {Array.from({ length: 10 }).map((_, i) => <g key={i}><path d={`M-390 ${-200 + i * 48} H-20`} stroke="#c9d6e3" strokeWidth={2.5} /><path d={`M20 ${-200 + i * 48} H390`} stroke="#c9d6e3" strokeWidth={2.5} /></g>)}
        <path d="M-360 -260 V260" stroke="#e8a0a0" strokeWidth={2.5} />
        {lines.map((l, i) => {
          const ch = [...l.t];
          return <text key={i} x={-210} y={-150 + i * 96} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={l.size ?? 40} fill={l.c ?? '#1d2a6b'} style={{ fontStyle: 'italic' }}>{ch.slice(0, Math.ceil(ch.length * clamp(l.p))).join('')}</text>;
        })}
        {date && <text x={-60} y={230} textAnchor="end" fontFamily={BN} fontWeight={600} fontSize={28} fill="#5a4a6b">{date}</text>}
      </g>
    )}
  </g>
);

/** tin trunk (side view on floor); open 0..1 */
export const Trunk: React.FC<{ x: number; y?: number; s?: number; open?: number; inside?: boolean }> = ({ x, y = 900, s = 1, open = 0, inside = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-170} width={340} height={170} rx={6} fill="#3f6e8a" stroke={OUT} strokeWidth={4.5} />
    <path d="M-170 -120 H170 M-170 -50 H170" stroke="#2f5670" strokeWidth={4} />
    {[-130, 130].map((cx) => <rect key={cx} x={cx - 12} y={-170} width={24} height={170} fill="#2f5670" />)}
    <path d="M-60 -70 q60 30 120 0" stroke="#d6a84c" strokeWidth={4} fill="none" />
    <ellipse cx={90} cy={-30} rx={22} ry={8} fill="#a0522d" opacity={0.5} />
    {open > 0.05 && inside && <g>
      <rect x={-160} y={-186} width={320} height={22} fill="#e9d6b0" stroke={OUT} strokeWidth={2} />
      <rect x={-120} y={-198} width={150} height={16} fill="#7a4a8a" stroke={OUT} strokeWidth={2} />
      <rect x={40} y={-194} width={100} height={12} fill="#f6f0dc" stroke={OUT} strokeWidth={2} />
    </g>}
    <g transform={`translate(-170 -170) rotate(${-open * 105})`}>
      <path d="M0 0 V-36 Q0 -60 30 -60 H310 Q340 -60 340 -36 V0 Z" fill="#4a7d9a" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      <rect x={150} y={-12} width={40} height={22} rx={4} fill="#d6a84c" stroke={OUT} strokeWidth={2.5} />
    </g>
  </g>
);

/** wall clock */
export const WallClock: React.FC<{ x: number; y: number; s?: number; h: number; m?: number; spin?: number }> = ({ x, y, s = 1, h, m = 0, spin = 0 }) => {
  const mm = m + spin * 60;
  const hh = h + mm / 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={74} fill="#fffaf0" stroke={OUT} strokeWidth={6} />
      <circle r={64} fill="none" stroke="#c9b99a" strokeWidth={2} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -60 V-50" stroke={OUT} strokeWidth={i % 3 ? 3 : 6} />)}
      <path transform={`rotate(${hh * 30})`} d="M0 6 V-34" stroke={OUT} strokeWidth={8} strokeLinecap="round" />
      <path transform={`rotate(${mm * 6})`} d="M0 8 V-52" stroke={OUT} strokeWidth={5} strokeLinecap="round" />
      <circle r={6} fill="#c0392b" />
    </g>
  );
};

/** wrist watch in a gift box */
export const WatchBox: React.FC<{ x: number; y: number; s?: number; open?: number; shine?: number }> = ({ x, y, s = 1, open = 1, shine = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-90} width={320} height={180} rx={14} fill="#1f3a5a" stroke={OUT} strokeWidth={5} />
    <rect x={-140} y={-70} width={280} height={140} rx={10} fill="#f3ead2" />
    {open > 0.3 && <g>
      <rect x={-120} y={-22} width={240} height={44} rx={16} fill="#5a3a22" stroke={OUT} strokeWidth={3} />
      <circle r={52} fill="#d4a531" stroke={OUT} strokeWidth={4} />
      <circle r={40} fill="#fffaf0" stroke={OUT} strokeWidth={3} />
      <path d="M0 0 V-28 M0 0 L18 8" stroke={OUT} strokeWidth={4} strokeLinecap="round" />
      {shine > 0 && <path d={`M-26 -30 l14 -14 M30 -34 l10 -10`} stroke="#fff" strokeWidth={4} opacity={shine} />}
    </g>}
    {open <= 1 && <g transform={`translate(0 -90) scale(1 ${1 - open})`}><rect x={-166} y={-30} width={332} height={44} rx={10} fill="#28496e" stroke={OUT} strokeWidth={5} /></g>}
  </g>
);

/** wall calendar / notice */
export const Notice: React.FC<{ x: number; y: number; s?: number; title: string; rows: string[]; hi?: number; stamp?: string; stampP?: number }> = ({ x, y, s = 1, title, rows, hi = -1, stamp, stampP = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-1)`}>
    <rect x={-360} y={-260} width={720} height={520} rx={10} fill="#fffdf6" stroke={OUT} strokeWidth={5} />
    <rect x={-360} y={-260} width={720} height={96} rx={10} fill="#1e6b3a" />
    <text x={0} y={-196} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#fff">{title}</text>
    {rows.map((r, i) => <g key={i}>
      {i === hi && <rect x={-330} y={-130 + i * 90} width={660} height={74} rx={10} fill="#ffe08a" />}
      <text x={-310} y={-80 + i * 90} fontFamily={BN} fontWeight={700} fontSize={42} fill="#1b120c">{r}</text>
    </g>)}
    {stamp && stampP > 0 && <g transform={`translate(190 150) rotate(-14) scale(${1.6 - 0.6 * clamp(stampP)})`} opacity={clamp(stampP * 2)}>
      <rect x={-150} y={-46} width={300} height={92} rx={12} fill="none" stroke="#c0392b" strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={50} fill="#c0392b">{stamp}</text>
    </g>}
  </g>
);

/** rickshaw (parked / moving) */
export const Rickshaw: React.FC<{ x: number; y?: number; s?: number; f?: number; flip?: boolean; moving?: boolean; covered?: boolean }> = ({ x, y = 900, s = 1, f = 0, flip, moving, covered }) => {
  const rot = moving ? f * 9 : 0;
  const wheel = (cx: number, r: number) => (
    <g transform={`translate(${cx} ${-r})`}>
      <circle r={r} fill="none" stroke={OUT} strokeWidth={8} />
      <g transform={`rotate(${rot})`}>{[0, 30, 60, 90, 120, 150].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r} V${r}`} stroke="#9aa0a8" strokeWidth={2} />)}</g>
      <circle r={8} fill="#9aa0a8" stroke={OUT} strokeWidth={2} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {wheel(-150, 80)}
      {wheel(150, 80)}
      <path d="M-230 -110 L-60 -110 L-10 -200" stroke={OUT} strokeWidth={8} fill="none" />
      <rect x={-40} y={-230} width={60} height={14} rx={6} fill="#c0392b" stroke={OUT} strokeWidth={3} />
      <path d="M40 -150 H240 L250 -90 H40 Z" fill="#2f9a8f" stroke={OUT} strokeWidth={4} />
      <path d="M60 -150 L80 -250 H230 L240 -150 Z" fill="#c0392b" stroke={OUT} strokeWidth={4} />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={95 + i * 24} cy={-200} r={7} fill={i % 2 ? '#f1c40f' : '#fff'} />)}
      {/* hood */}
      <path d="M60 -250 Q150 -380 270 -250" fill={covered ? '#7f8c8d' : '#2b2b33'} stroke={OUT} strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${100 + i * 50} -255 Q${150} ${-350 + i * 8} ${170 + i * 30} -255`} stroke="#555" strokeWidth={2} fill="none" />)}
      <path d="M-230 -110 h-20 v-40" stroke={OUT} strokeWidth={6} fill="none" />
    </g>
  );
};

/** grave mound with bamboo fence */
export const Grave: React.FC<{ x: number; y?: number; s?: number; wet?: number; f?: number }> = ({ x, y = 900, s = 1, wet = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-10} rx={240} ry={70} fill={wet ? '#6b4a2b' : '#8b6a45'} stroke={OUT} strokeWidth={4} />
    <ellipse cx={-30} cy={-30} rx={120} ry={22} fill="#7d5a36" opacity={0.7} />
    {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-200 + rnd(i) * 400} cy={-40 + rnd(i + 3) * 50} r={4 + rnd(i + 9) * 5} fill="#5a3d22" opacity={0.7} />)}
    {/* fence */}
    {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={-270 + i * 54} y={-160} width={12} height={150} fill="#c9a66b" stroke={OUT} strokeWidth={2} />)}
    <path d="M-280 -130 H290 M-280 -70 H290" stroke="#a98652" strokeWidth={8} />
    <path d="M-20 -60 v-90 M-50 -120 h60" stroke="#e9e4d8" strokeWidth={0} />
    {/* small green sapling */}
    <path d="M60 -40 v-40" stroke="#4f7d3c" strokeWidth={4} />
    <ellipse cx={50} cy={-84} rx={14} ry={7} fill="#6fa85a" transform="rotate(-30 50 -84)" />
    <ellipse cx={72} cy={-80} rx={14} ry={7} fill="#6fa85a" transform="rotate(30 72 -80)" />
  </g>
);

/* ───────────── sets ───────────── */

/** garments factory floor with rows of sewing machines; workers drawn by caller */
export const FactorySet: React.FC<{ f: number; clockH?: number; spin?: number; night?: boolean; banner?: boolean }> = ({ f, clockH = 8, spin = 0, night, banner = true }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#d9dfe0" />
    <rect x={0} y={0} width={1920} height={90} fill="#b8c2c4" />
    {/* tube lights */}
    {[260, 760, 1260, 1760].map((x) => <g key={x}><rect x={x - 120} y={96} width={240} height={16} rx={8} fill="#fdfdf6" stroke={OUT} strokeWidth={2} /><ellipse cx={x} cy={150} rx={220} ry={50} fill="#fff" opacity={0.25} /></g>)}
    {/* back windows */}
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={120 + i * 300} y={200} width={170} height={120} fill={night ? '#1b2547' : '#bfe0ef'} stroke={OUT} strokeWidth={4} />)}
    {banner && <g><rect x={640} y={350} width={640} height={60} rx={6} fill="#c0392b" stroke={OUT} strokeWidth={3} /><text x={960} y={392} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={34} fill="#fff">নিরাপদ কর্মস্থল · মান সম্পন্ন উৎপাদন</text></g>}
    <WallClock x={1700} y={420} s={0.9} h={clockH} spin={spin} />
    {/* back row of machines with tiny worker silhouettes */}
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i} transform={`translate(${130 + i * 240} 600)`}>
        <circle cx={0} cy={-70} r={26} fill="#6d7f86" />
        <rect x={-34} y={-46} width={68} height={70} rx={14} fill={['#3f9a6e', '#d8473a', '#2f7fc1', '#e98a2f'][i % 4]} opacity={0.75} />
        <rect x={-90} y={10} width={180} height={18} fill="#8b9aa0" stroke={OUT} strokeWidth={2} />
        <path d="M-40 10 v-26 h60 v12" stroke="#4a5a60" strokeWidth={9} fill="none" />
      </g>
    ))}
    <rect x={0} y={640} width={1920} height={20} fill="#aab4b6" />
    <rect x={0} y={900} width={1920} height={180} fill="#9aa4a6" />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
    {/* cloth piles */}
    {[300, 1600].map((x, k) => <g key={x}>{[0, 1, 2, 3].map((i) => <rect key={i} x={x - 70 + (i % 2) * 6} y={860 - i * 18} width={140} height={20} rx={4} fill={['#5dade2', '#f1948a', '#f7dc6f', '#82e0aa'][(i + k) % 4]} stroke={OUT} strokeWidth={2} />)}</g>)}
  </g>
);

/** single sewing machine table in front of a seated worker; needle bobs */
export const SewTable: React.FC<{ x: number; y?: number; f: number; run?: boolean; s?: number; cloth?: string }> = ({ x, y = 900, f, run = true, s = 1, cloth = '#5dade2' }) => {
  const bob = run ? Math.abs(Math.sin(f * 1.4)) * 7 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-190} y={-180} width={380} height={20} fill="#8b6a45" stroke={OUT} strokeWidth={4} />
      <path d="M-170 -160 V0 M170 -160 V0" stroke="#5a4a3a" strokeWidth={12} />
      {/* machine to the right side so the face stays clear */}
      <g transform="translate(110 0)">
        <path d="M-70 -180 V-236 Q-70 -250 -56 -250 H56 Q70 -250 70 -236 V-214 H36 V-226 H-44 V-180 Z" fill="#2b2b33" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M-62 -242 H48" stroke="#d4a531" strokeWidth={2.5} />
        <rect x={46} y={-214 + bob} width={8} height={30} fill="#9aa0a8" stroke={OUT} strokeWidth={1.5} />
        <circle cx={-62} cy={-214} r={16} fill="#555" stroke={OUT} strokeWidth={2.5} />
        <path transform={`rotate(${run ? f * 40 : 0} -62 -214)`} d="M-62 -230 V-198" stroke="#999" strokeWidth={3} />
      </g>
      <path d="M-120 -184 q70 -14 170 -4 l60 4" fill={cloth} stroke={OUT} strokeWidth={2.5} />
    </g>
  );
};

/** Dhaka city street: tall buildings, billboards */
export const CitySet: React.FC<{ f: number; night?: boolean; campus?: boolean }> = ({ f, night, campus }) => (
  <g>
    <Sky f={f} night={night} />
    {Array.from({ length: 9 }).map((_, i) => {
      const w = 160 + rnd(i) * 90, h = 380 + rnd(i + 5) * 300, x = i * 220 - 40;
      return <g key={i}>
        <rect x={x} y={730 - h} width={w} height={h} fill={['#b9c4cc', '#d7cbb8', '#a9b6a8', '#c7b2a8'][i % 4]} stroke={OUT} strokeWidth={3} />
        {Array.from({ length: Math.floor(h / 70) }).map((_, r) => Array.from({ length: 3 }).map((_, c) => <rect key={`${r}${c}`} x={x + 20 + c * (w - 40) / 3} y={750 - h + r * 70} width={(w - 40) / 3 - 14} height={36} fill={night && rnd(i * 31 + r * 7 + c) > 0.4 ? '#ffe08a' : '#5d7383'} />))}
      </g>;
    })}
    {campus && <g>
      <rect x={480} y={450} width={960} height={300} fill="#e9dcc0" stroke={OUT} strokeWidth={5} />
      <rect x={430} y={420} width={1060} height={44} fill="#b5523b" stroke={OUT} strokeWidth={4} />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={530 + i * 112} y={500} width={60} height={200} rx={30} fill="#8b6a45" stroke={OUT} strokeWidth={3} />)}
      <rect x={700} y={370} width={520} height={56} rx={8} fill="#1d2a6b" stroke={OUT} strokeWidth={3} />
      <text x={960} y={410} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={30} fill="#fff">প্রকৌশল বিশ্ববিদ্যালয়</text>
    </g>}
    <rect x={0} y={730} width={1920} height={170} fill="#7d8a8f" />
    <rect x={0} y={880} width={1920} height={200} fill="#b5b0a2" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={((i * 220 - f * 3) % 2400 + 2400) % 2400 - 200} y={808} width={110} height={10} fill="#e9e4d8" />)}
    <path d="M0 880 H1920" stroke={OUT} strokeWidth={4} />
  </g>
);

/** office: desk with laptop */
export const OfficeSet: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#e8eef2" />
    <rect x={180} y={160} width={680} height={420} fill="#bcd9ec" stroke={OUT} strokeWidth={5} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={220 + i * 105} y={260 + (i % 3) * 40} width={80} height={320 - (i % 3) * 40} fill="#8fa9bb" />)}
    <path d="M520 160 V580 M180 370 H860" stroke={OUT} strokeWidth={4} />
    <g transform="translate(1400 300)"><rect x={-130} y={-80} width={260} height={160} fill="#fff" stroke={OUT} strokeWidth={4} /><path d="M-100 40 L-40 -10 L10 20 L90 -50" stroke="#27ae60" strokeWidth={8} fill="none" /></g>
    <rect x={0} y={900} width={1920} height={180} fill="#8e99a3" />
    <path d="M0 900 H1920" stroke={OUT} strokeWidth={4} />
    <g transform="translate(1260 0)">
      <rect x={1300 - 1260 - 400} y={740} width={600} height={26} fill="#6d4c2f" stroke={OUT} strokeWidth={4} />
      <path d={`M-340 766 V900 M180 766 V900`} stroke="#4a3320" strokeWidth={14} />
      <path d="M-200 740 L-180 640 H20 L40 740 Z" fill="#3a3f48" stroke={OUT} strokeWidth={4} />
      <rect x={-170} y={652} width={180} height={78} fill="#7fb3d5" />
    </g>
  </g>
);

/** wedding venue gate (outside), lights and flowers */
export const GateSet: React.FC<{ f: number; inside?: boolean; signs?: boolean }> = ({ f, signs = true }) => (
  <g>
    <Sky f={f} />
    <Ground c="#cdb894" grass="#8fbf75" />
    <Palm x={120} y={730} s={1} f={f} />
    <Palm x={1800} y={730} s={1.1} f={f} />
    {/* building behind */}
    <rect x={560} y={330} width={1100} height={420} fill="#f3e3cf" stroke={OUT} strokeWidth={4} />
    {signs && <text x={1110} y={400} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#8a1c2c">স্বপ্নপুরী কমিউনিটি সেন্টার</text>}
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={620 + i * 170} y={450} width={110} height={150} fill="#f6d78a" stroke={OUT} strokeWidth={3} opacity={0.9} />)}
    {/* gate arch */}
    <g transform="translate(700 0)">
      <rect x={-200} y={430} width={50} height={470} fill="#e84393" stroke={OUT} strokeWidth={4} />
      <rect x={150} y={430} width={50} height={470} fill="#e84393" stroke={OUT} strokeWidth={4} />
      <path d="M-220 440 Q0 260 220 440 L190 470 Q0 310 -190 470 Z" fill="#f6d365" stroke={OUT} strokeWidth={4} />
      {Array.from({ length: 13 }).map((_, i) => {
        const a = Math.PI * (i / 12);
        return <circle key={i} cx={-Math.cos(a) * 205} cy={455 - Math.sin(a) * 160} r={14} fill={(i + Math.floor(f / 6)) % 2 ? '#fff6d0' : '#e74c3c'} stroke={OUT} strokeWidth={2} />;
      })}
      {[-175, 175].map((gx) => Array.from({ length: 9 }).map((_, k) => <circle key={`${gx}${k}`} cx={gx} cy={470 + k * 46} r={12} fill={(k + Math.floor(f / 5)) % 2 ? '#fdcb6e' : '#fff'} stroke={OUT} strokeWidth={2} />))}
      {signs && <g><rect x={-130} y={360} width={260} height={56} rx={10} fill="#8a1c2c" stroke={OUT} strokeWidth={3} />
      <text x={0} y={399} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={34} fill="#f6d365">শুভ বিবাহ</text></g>}
    </g>
    {/* red carpet */}
    <path d="M600 900 L560 1080 H840 L800 900 Z" fill="#b03a48" />
  </g>
);

/** coaching center front with signboard */
export const CoachingSet: React.FC<{ f: number; signP?: number }> = ({ f, signP = 1 }) => (
  <g>
    <Sky f={f} />
    <Palm x={160} y={730} s={1} f={f} />
    <Banana x={1760} y={735} s={1.1} />
    <Ground />
    <rect x={460} y={380} width={1000} height={370} fill="#f2ead6" stroke={OUT} strokeWidth={5} />
    <path d="M420 390 L520 300 H1400 L1500 390 Z" fill="#6c8f5a" stroke={OUT} strokeWidth={5} />
    {[0, 1, 2].map((i) => <rect key={i} x={520 + i * 300} y={560} width={180} height={140} fill="#3b4a5a" stroke={OUT} strokeWidth={4} />)}
    <rect x={1250} y={520} width={140} height={230} fill="#8e5b34" stroke={OUT} strokeWidth={4} />
    <g transform={`translate(960 450) scale(${popIn(signP, 0, 1)})`}>
      <rect x={-380} y={-58} width={760} height={116} rx={12} fill="#1e6b3a" stroke={OUT} strokeWidth={5} />
      <rect x={-366} y={-44} width={732} height={88} rx={8} fill="none" stroke="#f6d365" strokeWidth={3} />
      <text x={0} y={-4} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={50} fill="#fff">বুবুর খাম বৃত্তি</text>
      <text x={0} y={36} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={26} fill="#f6d365">গরিব মেয়েদের পড়ালেখার জন্য</text>
    </g>
  </g>
);

/** dark spotlight void with warm floor glow */
export const Spot: React.FC<{ c?: string; glow?: string }> = ({ c = '#1b120c', glow = '#5b4636' }) => (
  <g>
    <defs>
      <radialGradient id="spotg" cx="50%" cy="55%" r="65%">
        <stop offset="0" stopColor={glow} />
        <stop offset="1" stopColor={c} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#spotg)" />
  </g>
);

/** night lamp room glow overlay (hurricane lamp) */
export const Hurricane: React.FC<{ x: number; y: number; s?: number; f?: number; off?: boolean }> = ({ x, y, s = 1, f = 0, off }) => {
  const fl = 1 + Math.sin(f * 0.9) * 0.04 + Math.sin(f * 2.3) * 0.03;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {!off && <><defs><radialGradient id="hglow"><stop offset="0" stopColor="#ffcf6a" stopOpacity={0.42} /><stop offset="1" stopColor="#ffcf6a" stopOpacity={0} /></radialGradient></defs><ellipse cx={0} cy={-60} rx={300 * fl} ry={260 * fl} fill="url(#hglow)" /></>}
      <rect x={-34} y={-10} width={68} height={16} rx={4} fill="#7a5a2a" stroke={OUT} strokeWidth={3} />
      <path d="M-28 -10 Q-40 -60 -20 -96 H20 Q40 -60 28 -10 Z" fill="#fff3c4" opacity={0.85} stroke={OUT} strokeWidth={3} />
      {!off && <path d={`M0 -24 Q-10 -44 0 ${-64 * fl} Q10 -44 0 -24 Z`} fill="#f39c12" />}
      <rect x={-22} y={-110} width={44} height={14} rx={4} fill="#7a5a2a" stroke={OUT} strokeWidth={3} />
      <path d="M-18 -110 Q0 -140 18 -110" stroke={OUT} strokeWidth={3} fill="none" />
    </g>
  );
};

/** title card (svg) */
export const TitleCard: React.FC<{ t: number; at: number; until?: number }> = ({ t, at, until = 1e9 }) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.6);
  const o = clamp((until - t) / 0.4);
  return (
    <g opacity={o}>
      <rect x={0} y={0} width={1920} height={1080} fill="#120b07" opacity={0.55 * clamp((t - at) / 0.4)} />
      <g transform={`translate(960 520) scale(${0.85 + 0.15 * p})`}>
        <WEnv x={0} y={-150} s={0.9} rot={-4} />
        <text x={0} y={90} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={120} fill="#fff3c4" stroke={OUT} strokeWidth={14} paintOrder="stroke">বুবুর বেতনের খাম</text>
        <text x={0} y={170} textAnchor="middle" fontFamily={BN} fontWeight={600} fontSize={40} fill="#f1e4c8" opacity={clamp((t - at - 0.8) / 0.5)}>একটা কলম · একটা নাম · একটা জীবন</text>
      </g>
    </g>
  );
};

/** subscribe / comment end card (html) */
export const SubCard: React.FC<{ t: number; at: number; f: number }> = ({ t, at, f }) => {
  if (t < at) return null;
  const p = popIn(t, at, 0.45);
  const pulse = 1 + Math.sin(f / 4) * 0.03;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 90, gap: 40, opacity: clamp((t - at) / 0.3) }}>
      <div style={{ transform: `scale(${p})`, background: '#fffaf0', border: '5px solid #2b1d14', borderRadius: 26, padding: '16px 40px', fontFamily: BN, fontWeight: 800, fontSize: 52, color: '#1b120c', display: 'flex', alignItems: 'center', gap: 18 }}>
        <svg width={56} height={50}><path d='M4 6 H52 V36 H22 L10 48 V36 H4 Z' fill='#2f7fc1' stroke='#2b1d14' strokeWidth={4} strokeLinejoin='round'/></svg> কমেন্টে লিখুন
      </div>
      <div style={{ transform: `scale(${p * pulse})`, background: '#d63031', border: '5px solid #2b1d14', borderRadius: 26, padding: '16px 44px', fontFamily: BN, fontWeight: 800, fontSize: 52, color: '#fff', display: 'flex', alignItems: 'center', gap: 18 }}>
        <svg width={50} height={50}><path d='M25 4 Q40 6 40 24 V34 L46 42 H4 L10 34 V24 Q10 6 25 4 Z' fill='#fff' stroke='#2b1d14' strokeWidth={4}/><circle cx={25} cy={46} r={4} fill='#fff'/></svg> সাবস্ক্রাইব
      </div>
    </div>
  );
};

/** framed face disc built from the real puppet */
export const FaceDisc: React.FC<{ c: string; f: number; x: number; y: number; r?: number; s?: number; expr?: any; id: string; ring?: string; look?: number }> = ({ c, f, x, y, r = 130, s = 1.6, expr, id, ring = '#fffaf0', look }) => {
  const ht = headTop({ c, x: 0, y: 0, s, frame: f } as any);
  const dy = -(ht.y + 82 * s);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
      <circle r={r} fill={ring} />
      <g clipPath={`url(#${id})`}><Actor c={c} x={0} y={dy} s={s} frame={f} expr={expr} look={look} /></g>
      <circle r={r} fill="none" stroke={OUT} strokeWidth={6} />
    </g>
  );
};

export { Rain, Cloud, Sky, Ground, Palm, Banana, easeIO, lerp, prog };
