import React, {useId} from 'react';
import type {Expr} from './expressions';
import {clamp} from '../animations/ease';

/* ------------------------------------------------------------------ *
 *  Layered SVG character rig (shared by Rafiq and the Mother)
 *  Local space: origin = seat point on the floor, +y down, character
 *  is ~600 units tall when seated. Pivots: shoulder, elbow, neck.
 * ------------------------------------------------------------------ */

export interface Look {
  kind: 'rafiq' | 'mother';
  skin: string; skinShade: string; skinLight: string;
  hair: string; hairHi: string;
  lip: string;
  eyeColor: string;
  top: string; topShade: string; topDark: string;
  bottom: string; bottomShade: string;
  border?: string;   // saree border / accents
  blouse?: string;
}

export const RAFIQ: Look = {
  kind: 'rafiq',
  skin: '#b97b4d', skinShade: '#8e5833', skinLight: '#cf9565',
  hair: '#14100e', hairHi: '#2e2724',
  lip: '#8a4a3a', eyeColor: '#2a1a10',
  top: '#8fb6d8', topShade: '#6f98bd', topDark: '#58799b',
  bottom: '#3b3f46', bottomShade: '#2b2e34',
};

export const MOTHER: Look = {
  kind: 'mother',
  skin: '#c08857', skinShade: '#94613a', skinLight: '#d3a273',
  hair: '#a9a6a2', hairHi: '#d4d1cc',
  lip: '#8f5444', eyeColor: '#3a2416',
  top: '#7f9d7c', topShade: '#647f62', topDark: '#4d6a4d',
  bottom: '#7f9d7c', bottomShade: '#647f62',
  border: '#7a1f2b', blouse: '#d9c9a8',
};

export interface ArmPose {a1: number; a2: number; grip?: number; tap?: number; hold?: 'phone' | 'none'}
export interface Pose {
  breath?: number;          // radians phase
  headTilt?: number;        // deg (+ = right ear to shoulder)
  headDX?: number; headDY?: number;
  yaw?: number;             // -1..1, fake three-quarter turn
  lean?: number;            // torso lean deg
  gazeX?: number; gazeY?: number;
  armR: ArmPose; armL: ArmPose;   // R = screen-right, L = screen-left
  expr: Expr;
  blink?: number;           // 0..1
  viseme?: number;          // 0 rest,1 closed,2 open,3 wide,4 round,5 teeth,6 labial
  mouth?: number;           // 0..100 openness
  tearDrop?: number[];      // progress (0..1) of falling tears, [left,right]
  wipe?: number;            // 0..1 anchol dragged to the face (mother)
  sway?: number;            // cloth sway phase
  hunch?: number;           // forward-curved posture (mother)
  phoneOn?: boolean;
  breadInHand?: 'R' | 'L' | null;
  screenGlow?: number;
  sit?: 'floor' | 'stool';
}

const L1 = 150, L2 = 138;
const SH = 112; // shoulder half-width
const SY = -292;

const rad = (d: number) => (d * Math.PI) / 180;

/** forward kinematics for one arm in character space (used for cloth & props) */
export function armFK(side: 'R' | 'L', a: ArmPose, lean = 0) {
  const s = side === 'R' ? 1 : -1;
  const sx = s * SH, sy = SY;
  const p1 = rad(a.a1), p2 = rad(a.a1 + a.a2);
  const ex = sx - s * Math.sin(p1) * L1, ey = sy + Math.cos(p1) * L1;
  const hx = ex - s * Math.sin(p2) * L2, hy = ey + Math.cos(p2) * L2;
  // lean rotates around origin
  const c = Math.cos(rad(lean)), si = Math.sin(rad(lean));
  const rot = (x: number, y: number) => [x * c - y * si, x * si + y * c];
  const [Hx, Hy] = rot(hx, hy);
  return {S: [sx, sy], E: [ex, ey], H: [Hx, Hy], hand: [hx, hy]};
}

/* ----------------------------- face ------------------------------- */

const Eye: React.FC<{look: Look; side: -1 | 1; e: Expr; blink: number; gx: number; gy: number; id: string; yaw: number}> = ({look, side, e, blink, gx, gy, id, yaw}) => {
  const open = clamp(e.eyeOpen * (1 - e.closed) * (1 - blink * 0.97) * (1 - e.squint * 0.28), 0.03, 1.2);
  const rx = 25, ry = 16 * open;
  const cx = side * 46 + yaw * 12 * (side === 1 ? 0.8 : 1.15);
  const cy = -14;
  const droop = clamp(e.lid, 0, 1);
  const clip = `${id}-eye${side}`;
  const tilt = side * e.browTilt * -3.5; // sad eyes slope down at outer corners
  const wetLine = e.wet;
  const irisX = clamp(gx, -1, 1) * 8 + yaw * 6, irisY = clamp(gy, -1, 1) * 4;
  const lidY = -ry + droop * ry * 1.25;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`}>
      {/* dark circles / eye bags */}
      <ellipse cx={0} cy={ry + 6} rx={rx + 2} ry={9 + (look.kind === 'rafiq' ? 5 : 2)} fill={look.skinShade} opacity={look.kind === 'rafiq' ? 0.5 + 0.2 * droop : 0.28} />
      <clipPath id={clip}><ellipse cx={0} cy={0} rx={rx} ry={Math.max(1, ry)} /></clipPath>
      <ellipse cx={0} cy={0} rx={rx} ry={Math.max(1, ry)} fill="#f2ece4" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={irisX} cy={irisY} r={13.5} fill={look.eyeColor} />
        <circle cx={irisX} cy={irisY} r={6.2} fill="#0b0705" />
        <circle cx={irisX - 4} cy={irisY - 5} r={3.2} fill="#fff" opacity={0.9} />
        {/* wetness */}
        <ellipse cx={0} cy={ry * 0.78} rx={rx} ry={Math.max(1.5, ry * 0.32)} fill="#bfe3ff" opacity={0.55 * wetLine} />
        <circle cx={irisX + 5} cy={irisY + 4} r={2} fill="#fff" opacity={0.7 * wetLine} />
        {/* eyelid cover (tiredness) */}
        <rect x={-rx - 2} y={-ry - 2} width={rx * 2 + 4} height={Math.max(0, lidY + ry + 2)} fill={look.skin} />
        <path d={`M ${-rx - 2} ${lidY} Q 0 ${lidY + 3} ${rx + 2} ${lidY}`} stroke={look.skinShade} strokeWidth={3} fill="none" opacity={0.7} />
      </g>
      {/* upper lid line */}
      <path d={`M ${-rx - 1} ${-ry * 0.1 + 0.5} Q 0 ${-ry * 1.25 + droop * ry} ${rx + 1} ${-ry * 0.1}`} stroke="#1a100a" strokeWidth={5.5} fill="none" strokeLinecap="round"
        transform={`translate(0 ${(1 - open) * 0})`} />
      {/* lower lid */}
      <path d={`M ${-rx + 3} ${ry * 0.9} Q 0 ${ry * 1.3 + 2} ${rx - 3} ${ry * 0.9}`} stroke={look.skinShade} strokeWidth={2.4} fill="none" opacity={0.7} />
      {/* outer lash flick */}
      <path d={`M ${side * (rx - 2)} ${-1} l ${side * 7} ${-4}`} stroke="#1a100a" strokeWidth={3} strokeLinecap="round" />
      {look.kind === 'mother' && (
        <g stroke={look.skinShade} strokeWidth={2} opacity={0.55} fill="none" strokeLinecap="round">
          <path d={`M ${side * (rx + 5)} -6 l ${side * 14} -6`} /><path d={`M ${side * (rx + 5)} 2 l ${side * 16} 2`} /><path d={`M ${side * (rx + 4)} 9 l ${side * 13} 9`} />
        </g>
      )}
    </g>
  );
};

const Mouth: React.FC<{look: Look; e: Expr; viseme: number; open: number; id: string; time: number}> = ({look, e, viseme, open, id, time}) => {
  const talking = viseme > 0;
  const o = clamp(open / 100, 0, 1);
  let w = 34 + e.smile * 12, h = e.mouthOpen * 14;
  if (talking) {
    switch (viseme) {
      case 2: w = 28; h = 8 + 34 * o; break;
      case 3: w = 40; h = 5 + 14 * o; break;
      case 4: w = 14 + 5 * o; h = 8 + 20 * o; break;
      case 5: w = 33; h = 5 + 12 * o; break;
      case 6: w = 30; h = 0.5; break;
      case 1: w = 33; h = 1.5 + 4 * o; break;
    }
  }
  const trem = e.tremble * Math.sin(time * 38) * 1.6 + e.tremble * Math.sin(time * 23) * 1.0;
  const corner = -e.smile * 15 + (talking ? -3 : 0) + trem * 0.4;
  const cy = 80;
  const cl = look.lip;
  const upCtl = (talking && viseme === 4 ? -h * 0.5 - 2 : -h * 0.5 + 5 + Math.max(0, e.smile) * 7 - Math.min(0, e.smile) * 9);
  const loCtl = h * 0.5 + 9 + Math.max(0, e.smile) * 10 + trem;
  const upper = `M ${-w} ${cy + corner} Q 0 ${cy + upCtl * 1.6} ${w} ${cy + corner}`;
  const lower = `M ${-w} ${cy + corner} Q 0 ${cy + loCtl * 1.6 + h * 0.4} ${w} ${cy + corner}`;
  const open_ = h > 2.4;
  const cp = `${id}-mouth`;
  return (
    <g>
      {open_ ? (
        <g>
          <clipPath id={cp}><path d={`${upper} L ${w} ${cy + corner} ${lower.replace('M', 'L')} Z`} /></clipPath>
          <path d={`${upper} ${lower.replace(/^M [^Q]+/, '')}`} fill="#2a0d0d" />
          <g clipPath={`url(#${cp})`}>
            {(viseme === 3 || viseme === 5 || (viseme === 2 && h > 18)) && (
              <rect x={-w + 4} y={cy - 6} width={w * 2 - 8} height={Math.min(h * 0.46, 12)} rx={4} fill="#f4efe6" />
            )}
            <ellipse cx={0} cy={cy + h * 0.8 + 6} rx={w * 0.55} ry={Math.max(5, h * 0.4)} fill="#a03c3c" opacity={0.9} />
          </g>
          <path d={upper} stroke={cl} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={lower} stroke={cl} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d={`M ${-w} ${cy + corner} Q 0 ${cy + upCtl * 1.5 + 5} ${w} ${cy + corner}`} stroke={cl} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M ${-w * 0.7} ${cy + 9 + loCtl * 0.25} Q 0 ${cy + loCtl * 1.1} ${w * 0.7} ${cy + 9 + loCtl * 0.25}`} stroke={cl} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
        </g>
      )}
    </g>
  );
};

export const Head: React.FC<{look: Look; pose: Pose; time: number}> = ({look, pose, time}) => {
  const id = useId().replace(/:/g, '');
  const e = pose.expr;
  const yaw = pose.yaw ?? 0;
  const blink = pose.blink ?? 0;
  const gx = pose.gazeX ?? 0, gy = pose.gazeY ?? 0;
  const isR = look.kind === 'rafiq';
  const browBase = -58 + e.browY;
  const brow = (side: -1 | 1) => {
    const cx = side * 46 + yaw * 10;
    const innerUp = e.browTilt * 11;
    const inner = browBase - innerUp, outer = browBase + e.browTilt * 2 + (e.smile < 0 ? 3 : 0);
    const x1 = cx - side * 28, x2 = cx + side * 28; // inner, outer
    return (
      <path d={`M ${x1} ${inner} Q ${cx} ${Math.min(inner, outer) - 9} ${x2} ${outer}`} stroke={isR ? '#14100e' : '#8f8c88'} strokeWidth={isR ? 10 : 8} strokeLinecap="round" fill="none" />
    );
  };
  const nose = (
    <g transform={`translate(${yaw * 14} 0)`}>
      <path d="M -6 -8 Q -11 24 -17 36 Q 0 50 17 36 Q 11 24 6 -8" fill={look.skinShade} opacity={0.18} />
      <path d="M -17 38 Q -9 46 0 41 Q 9 46 17 38" stroke={look.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.75} />
      <ellipse cx={-9} cy={39} rx={4} ry={2.6} fill="#3a2010" opacity={0.55} />
      <ellipse cx={9} cy={39} rx={4} ry={2.6} fill="#3a2010" opacity={0.55} />
    </g>
  );
  const face = 'M -112 -18 C -114 -100 -72 -136 0 -136 C 72 -136 114 -100 112 -18 C 111 52 74 128 0 134 C -74 128 -111 52 -112 -18 Z';
  const wr = look.kind === 'mother' ? 0.6 + 0.3 * e.cheek + 0.25 * e.tremble : 0;
  return (
    <g>
      {/* hair behind */}
      {isR ? (
        <path d="M -116 -30 C -126 -120 -60 -168 0 -166 C 66 -168 128 -118 116 -30 C 112 -70 70 -118 0 -118 C -70 -118 -112 -70 -116 -30 Z" fill={look.hair} />
      ) : (
        <g>
          <circle cx={0} cy={-170} r={56} fill={look.hair} />
          <path d="M -120 -20 C -130 -130 -60 -170 0 -166 C 70 -170 130 -130 120 -20 Z" fill={look.hair} />
          <path d="M -30 -200 q 30 -26 60 0" stroke={look.hairHi} strokeWidth={4} fill="none" opacity={0.7} />
          <path d="M -26 -176 q 26 -16 52 0" stroke={look.hairHi} strokeWidth={3} fill="none" opacity={0.5} />
        </g>
      )}
      {/* ears */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 112 + yaw * 6} 12)`}>
          <ellipse cx={s * 5} cy={0} rx={19} ry={30} fill={look.skin} />
          <path d={`M ${s * 3} -14 q ${s * 12} 14 0 28`} stroke={look.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
      {/* head */}
      <path d={face} fill={look.skin} />
      <path d={face} fill="url(#none)" />
      <path d="M -112 -18 C -111 52 -74 128 0 134 C 30 132 60 118 82 96 C 40 128 -50 120 -96 40 C -108 20 -112 0 -112 -18 Z" fill={look.skinShade} opacity={0.2} />
      <ellipse cx={-54 + yaw * 10} cy={44} rx={30} ry={18 + e.cheek * 6} fill={look.skinLight} opacity={0.35 + e.cheek * 0.3} />
      <ellipse cx={54 + yaw * 10} cy={44} rx={30} ry={18 + e.cheek * 6} fill={look.skinLight} opacity={0.35 + e.cheek * 0.3} />
      {/* rafiq: stubble + beard shadow */}
      {isR && (
        <g>
          <path d="M -104 20 C -100 80 -66 128 0 134 C 66 128 100 80 104 20 C 96 60 60 100 0 104 C -60 100 -96 60 -104 20 Z" fill="#1c1411" opacity={0.55} />
          <path d="M -84 70 Q 0 118 84 70 L 84 100 Q 0 140 -84 100 Z" fill="#1c1411" opacity={0.28} />
        </g>
      )}
      {/* mother: wrinkles */}
      {!isR && (
        <g stroke={look.skinShade} strokeLinecap="round" fill="none" opacity={wr * 0.85} strokeWidth={2.6}>
          <path d="M -62 -92 q 62 -14 124 0" /><path d="M -52 -80 q 52 -10 104 0" opacity={0.7} />
          <path d="M -66 24 q -6 34 8 62" /><path d="M 66 24 q 6 34 -8 62" />
          <path d="M -44 106 q 44 14 88 0" opacity={0.5} />
          <path d="M -28 -28 q 6 -8 0 -18" opacity={0.5} /><path d="M 28 -28 q -6 -8 0 -18" opacity={0.5} />
        </g>
      )}
      {/* features */}
      <g>
        <Eye look={look} side={-1} e={e} blink={blink} gx={gx} gy={gy} id={id} yaw={yaw} />
        <Eye look={look} side={1} e={e} blink={blink} gx={gx} gy={gy} id={id} yaw={yaw} />
        {brow(-1)}{brow(1)}
        {nose}
        <g transform={`translate(${yaw * 12} 0)`}>
          {isR && (
            <path d="M -36 58 C -20 49 -7 52 0 56 C 7 52 20 49 36 58 C 22 62 8 61 0 60 C -8 61 -22 62 -36 58 Z" fill="#14100e" opacity={0.9} />
          )}
          <Mouth look={look} e={e} viseme={pose.viseme ?? 0} open={pose.mouth ?? 0} id={id} time={time} />
        </g>
      </g>
      {/* hair front */}
      {isR ? (
        <g>
          <path d="M -116 -36 C -120 -118 -62 -156 4 -154 C 74 -152 124 -112 116 -34 C 108 -66 94 -90 72 -100 C 56 -86 30 -92 14 -104 C 4 -88 -22 -86 -34 -100 C -52 -92 -76 -80 -92 -66 C -100 -56 -108 -46 -116 -36 Z" fill={look.hair} />
          <path d="M -60 -120 q 16 -20 36 -18 M 10 -126 q 20 -14 38 0 M 54 -112 q 12 -10 26 0" stroke={look.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
          <path d="M -20 -150 l 8 -22 l 10 20 M 26 -150 l 10 -20 l 6 20" fill={look.hair} stroke={look.hair} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <path d="M -116 -34 C -122 -120 -64 -150 0 -148 C 64 -150 122 -120 116 -34 C 100 -80 62 -108 0 -106 C -62 -108 -100 -80 -116 -34 Z" fill={look.hair} />
          <path d="M 0 -148 q -6 20 -2 40" stroke="#7a7773" strokeWidth={3} fill="none" opacity={0.7} />
          <path d="M -80 -96 q 40 -22 80 -8 M 6 -104 q 44 -10 76 12" stroke={look.hairHi} strokeWidth={3.5} fill="none" opacity={0.7} />
        </g>
      )}
      {/* tears */}
      {([-1, 1] as const).map((s, i) => {
        const p = pose.tearDrop?.[i] ?? 0;
        if (p <= 0 || p >= 1) return null;
        const x = s * (52 + p * 12 + yaw * 6), y = 8 + p * 118;
        return (
          <g key={s}>
            <path d={`M ${s * 50 + yaw * 6} 8 Q ${x} ${y * 0.5} ${x} ${y}`} stroke="#bfe3ff" strokeWidth={4} fill="none" opacity={0.55 * (1 - p)} strokeLinecap="round" />
            <path d={`M ${x} ${y - 14} C ${x + 9} ${y} ${x + 8} ${y + 12} ${x} ${y + 13} C ${x - 8} ${y + 12} ${x - 9} ${y} ${x} ${y - 14} Z`} fill="#cfeaff" opacity={0.9} stroke="#8cc3ee" strokeWidth={1.5} />
          </g>
        );
      })}
      {e.wet > 0.6 && (
        <g opacity={(e.wet - 0.6) * 1.2}>
          {([-1, 1] as const).map((s) => <path key={s} d={`M ${s * 36 + yaw * 8} 14 q ${s * 10} 18 ${s * 12} 34`} stroke="#bfe3ff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />)}
        </g>
      )}
    </g>
  );
};

/* ----------------------------- hands ------------------------------ */

const Hand: React.FC<{look: Look; grip: number; tap: number; side: 1 | -1; phone: boolean; bread: boolean; glow: number; cloth?: number; rot?: number}> = ({look, grip, tap, side, phone, bread, glow, cloth = 0, rot = 0}) => {
  const g = clamp(grip);
  const fing = [0, 1, 2, 3].map((i) => {
    const curl = 18 + g * 75 + (i === 1 ? tap * 25 : 0);
    const x = -19 + i * 12.6;
    const len = [26, 30, 28, 22][i];
    return (
      <g key={i} transform={`translate(${x} 20)`}>
        <rect x={-5.2} y={0} width={10.4} height={len * (1 - g * 0.18)} rx={5.2} fill={look.skin} stroke={look.skinShade} strokeWidth={1} transform={`rotate(${curl * 0.4 * side * 0})`} />
      </g>
    );
  });
  return (
    <g>
      {bread && (
        <g transform="translate(-4 34) rotate(-12)">
          <path d="M -40 -2 C -34 -22 30 -24 40 -4 C 44 14 34 24 18 22 L -26 24 C -42 20 -46 8 -40 -2 Z" fill="#c9a06a" stroke="#8d6a3a" strokeWidth={2} />
          <path d="M -22 -6 q 8 -6 16 0 M 4 -8 q 8 -6 16 0" stroke="#e5c791" strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={-12} cy={10} r={2} fill="#8d6a3a" /><circle cx={14} cy={12} r={2} fill="#8d6a3a" /><circle cx={0} cy={6} r={1.6} fill="#8d6a3a" />
        </g>
      )}
      {!phone && !bread && <g>{fing}</g>}
      <ellipse cx={0} cy={14} rx={25} ry={28} fill={look.skin} stroke={look.skinShade} strokeWidth={1.5} />
      {phone && (
        <g transform="translate(0 -4) rotate(-8)">
          <rect x={-24} y={-52} width={50} height={96} rx={9} fill="#16181c" stroke="#3a3f47" strokeWidth={2} />
          <rect x={-20} y={-47} width={42} height={86} rx={6} fill={`rgb(${40 + glow * 90},${60 + glow * 110},${90 + glow * 120})`} />
          <circle cx={1} cy={-6} r={11} fill="#fff" opacity={0.25 + glow * 0.4} />
          <rect x={-12} y={20} width={26} height={7} rx={3.5} fill="#fff" opacity={0.35} />
        </g>
      )}
      {(phone || bread) && (
        <g>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-23 + (side === 1 ? 0 : 0)} y={10 + i * 11 - 6} width={26} height={10} rx={5} fill={look.skin} stroke={look.skinShade} strokeWidth={1} transform={`translate(${side === 1 ? -4 : 4} 0)`} />
          ))}
          <ellipse cx={side * 2} cy={4} rx={9} ry={19} fill={look.skin} stroke={look.skinShade} strokeWidth={1} transform={`rotate(${side * -22} 0 4)`} />
        </g>
      )}
      {!phone && !bread && <ellipse cx={side * -20} cy={14} rx={8.5} ry={21} fill={look.skin} stroke={look.skinShade} strokeWidth={1} transform={`rotate(${side * 28} ${side * -20} 14)`} />}
      {cloth > 0.02 && (
        <g opacity={Math.min(1, cloth * 1.5)} transform={`rotate(${-rot}) scale(${0.6 + cloth * 0.4})`}>
          <path d="M -40 -22 Q 0 -40 42 -22 L 54 78 Q 12 96 -48 80 Z" fill={look.top} stroke={look.topDark} strokeWidth={3} />
          <path d="M -46 62 L 52 62 L 54 78 Q 12 96 -48 80 Z" fill={look.border} />
          <path d="M -26 -14 q 8 40 -4 70 M 4 -20 q 8 40 -2 76 M 28 -16 q 8 36 0 66" stroke={look.topDark} strokeWidth={3} fill="none" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

const Arm: React.FC<{look: Look; side: 'R' | 'L'; a: ArmPose; pose: Pose; sleeveLong?: boolean}> = ({look, side, a, pose}) => {
  const s = side === 'R' ? 1 : -1;
  const isR = look.kind === 'rafiq';
  const sleeve = look.kind === 'rafiq' ? look.top : look.blouse!;
  const sleeveShade = look.kind === 'rafiq' ? look.topShade : '#bfae8c';
  const fore = isR ? 0.45 : 0.3; // fraction of forearm covered by rolled sleeve
  return (
    <g transform={`translate(${s * SH} ${SY}) rotate(${s * a.a1})`}>
      {/* upper arm */}
      <rect x={-27} y={-10} width={54} height={L1 + 14} rx={27} fill={sleeve} />
      <rect x={s > 0 ? -27 : 8} y={0} width={19} height={L1} rx={9} fill={sleeveShade} opacity={0.55} />
      {isR && <path d="M -20 40 q 14 8 28 0 M -16 90 q 12 6 24 0" stroke={look.topDark} strokeWidth={3} fill="none" opacity={0.6} />}
      <g transform={`translate(0 ${L1}) rotate(${s * a.a2})`}>
        <circle cx={0} cy={0} r={25} fill={sleeve} />
        {/* forearm */}
        <rect x={-21} y={-6} width={42} height={L2 + 12} rx={21} fill={look.skin} />
        <rect x={s > 0 ? -21 : 4} y={0} width={17} height={L2} rx={8} fill={look.skinShade} opacity={0.3} />
        {isR && <rect x={-25} y={-8} width={50} height={L2 * fore} rx={14} fill={look.top} stroke={look.topDark} strokeWidth={2} />}
        {!isR && <rect x={-23} y={-8} width={46} height={L2 * fore} rx={14} fill={look.blouse} />}
        {!isR && <g stroke="#e8e0d0" strokeWidth={3} opacity={0.9}><path d={`M -19 ${L2 * 0.62} q 19 6 38 0`} /><path d={`M -20 ${L2 * 0.72} q 20 6 40 0`} /></g>}
        <g transform={`translate(0 ${L2 - 2})`}>
          <Hand look={look} grip={a.grip ?? 0.2} tap={a.tap ?? 0} side={s as 1 | -1} phone={a.hold === 'phone'} bread={pose.breadInHand === side} glow={pose.screenGlow ?? 0} cloth={side === 'R' && !isR ? pose.wipe ?? 0 : 0} rot={s * (a.a1 + a.a2)} />
        </g>
      </g>
    </g>
  );
};

/* ----------------------------- body ------------------------------- */

const RafiqBody: React.FC<{look: Look; pose: Pose}> = ({look, pose}) => {
  const b = 1 + 0.012 * Math.sin(pose.breath ?? 0);
  return (
    <g transform={`scale(1 ${b})`}>
      {/* torso: slightly slim, worn shirt */}
      <path d="M -112 -300 C -126 -240 -112 -120 -98 -4 L 98 -4 C 112 -120 126 -240 112 -300 C 70 -322 -70 -322 -112 -300 Z" fill={look.top} />
      <path d="M -112 -300 C -126 -240 -112 -120 -98 -4 L -60 -4 C -76 -130 -90 -240 -86 -306 Z" fill={look.topShade} opacity={0.45} />
      {/* collar + placket + buttons */}
      <path d="M -34 -322 L 0 -262 L 34 -322 L 56 -314 L 14 -250 L 0 -240 L -14 -250 L -56 -314 Z" fill="#a7c7e3" stroke={look.topDark} strokeWidth={2.5} />
      <path d="M 0 -262 L 0 -4" stroke={look.topDark} strokeWidth={3} />
      {[-212, -150, -88, -30].map((y) => <circle key={y} cx={6} cy={y} r={4.5} fill="#dfe9f2" stroke={look.topDark} strokeWidth={1.5} />)}
      {/* worn creases + stains */}
      <path d="M -76 -180 q 24 14 52 4 M 40 -120 q 24 10 52 -2 M -60 -70 q 20 10 40 2 M 14 -200 q 18 8 40 -2" stroke={look.topDark} strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
      <ellipse cx={-66} cy={-60} rx={26} ry={12} fill={look.topDark} opacity={0.28} />
      <path d="M 44 -150 q 14 -2 20 8" stroke="#6b8bad" strokeWidth={5} fill="none" opacity={0.4} />
      {/* neck */}
      <path d="M -34 -330 L -34 -290 Q 0 -262 34 -290 L 34 -330 Z" fill={look.skinShade} />
      <path d="M -26 -336 L -30 -286 Q 0 -258 30 -286 L 26 -336 Z" fill={look.skin} />
    </g>
  );
};

const MotherBody: React.FC<{look: Look; pose: Pose; time: number}> = ({look, pose, time}) => {
  const b = 1 + 0.011 * Math.sin(pose.breath ?? 0);
  const border = look.border!;
  const sway = Math.sin((pose.sway ?? time) * 1.4) * 3;
  const wipe = clamp(pose.wipe ?? 0);
  const arm = armFK('R', pose.armR);
  // anchol: hangs from screen-right shoulder; hem follows the hand while wiping
  const hang = {x: 128, y: -60 + sway};
  const hem = {x: hang.x + (arm.hand[0] - hang.x) * wipe, y: hang.y + (arm.hand[1] + 30 - hang.y) * wipe};
  const ctrlX = (112 + hem.x) / 2 + 26 - wipe * 20, ctrlY = (-290 + hem.y) / 2;
  return (
    <g transform={`scale(1 ${b})`}>
      {/* blouse / torso base */}
      <path d="M -108 -296 C -122 -230 -108 -110 -100 -4 L 100 -4 C 108 -110 122 -230 108 -296 C 66 -318 -66 -318 -108 -296 Z" fill={look.top} />
      {/* saree wrap across the body */}
      <path d="M -108 -296 C -122 -230 -110 -110 -100 -4 L 100 -4 L 40 -150 C 10 -200 -40 -250 -80 -308 Z" fill={look.topShade} opacity={0.5} />
      <path d="M 108 -296 C 122 -230 108 -110 100 -4 L 70 -4 C 80 -120 80 -220 66 -306 Z" fill={look.topDark} opacity={0.35} />
      {/* pleats */}
      <path d="M -30 -4 L -26 -120 M -10 -4 L -8 -110 M 10 -4 L 10 -110 M 30 -4 L 26 -118" stroke={look.topDark} strokeWidth={4} opacity={0.6} />
      {/* diagonal pallu band with maroon border */}
      <path d="M 96 -300 L 112 -280 L -92 -30 L -108 -52 Z" fill={look.top} stroke={border} strokeWidth={0} />
      <path d="M 96 -300 L 106 -288 L -98 -42 L -108 -54 Z" fill={border} />
      <path d="M 88 -304 L 94 -298 L -106 -48 L -112 -56 Z" fill="#c9a24a" opacity={0.75} />
      {/* worn spots */}
      <path d="M -50 -140 q 20 12 46 2 M 30 -60 q 20 10 40 0" stroke={look.topDark} strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
      {/* neck */}
      <path d="M -32 -330 L -34 -290 Q 0 -266 34 -290 L 32 -330 Z" fill={look.skinShade} />
      <path d="M -26 -334 L -30 -286 Q 0 -260 30 -286 L 26 -334 Z" fill={look.skin} />
      {/* anchol (hangs over the screen-right shoulder, follows the hand) */}
      <g>
        <path d={`M 76 -312 C 120 -318 144 -300 146 -270 Q ${ctrlX + 30} ${ctrlY} ${hem.x + 22} ${hem.y} L ${hem.x - 34} ${hem.y + 4} Q ${ctrlX - 30} ${ctrlY + 10} 96 -288 Z`} fill={look.top} stroke={look.topDark} strokeWidth={2} />
        <path d={`M ${hem.x + 22} ${hem.y} L ${hem.x - 34} ${hem.y + 4}`} stroke={border} strokeWidth={14} strokeLinecap="butt" />
        <path d={`M 146 -270 Q ${ctrlX + 30} ${ctrlY} ${hem.x + 22} ${hem.y}`} stroke={border} strokeWidth={7} fill="none" />
        <path d={`M 112 -296 Q ${ctrlX} ${ctrlY - 20} ${hem.x - 6} ${hem.y - 8}`} stroke={look.topDark} strokeWidth={3} fill="none" opacity={0.5} />
      </g>
    </g>
  );
};

/* --------------------------- legs (seated) ------------------------- */

const LegsFloor: React.FC<{look: Look}> = ({look}) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {/* cross-legged: thigh out to knee, shin crosses back to the other foot */}
    <path d="M 52 -24 L 196 22" stroke={look.bottomShade} strokeWidth={84} />
    <path d="M 196 22 L -26 66" stroke={look.bottomShade} strokeWidth={66} />
    <path d="M -52 -24 L -196 22" stroke={look.bottom} strokeWidth={84} />
    <path d="M -196 22 L 26 70" stroke={look.bottom} strokeWidth={66} />
    <path d="M -60 -34 L -170 8" stroke="#555a62" strokeWidth={8} opacity={0.5} />
    <path d="M 60 -34 L 170 8" stroke="#555a62" strokeWidth={8} opacity={0.4} />
    <ellipse cx={-34} cy={72} rx={34} ry={20} fill={look.skin} />
    <ellipse cx={34} cy={68} rx={34} ry={20} fill={look.skinShade} />
    <path d="M -60 70 q 26 14 52 0" stroke="#2a1608" strokeWidth={3} opacity={0.5} fill="none" />
    <path d="M 8 66 q 26 14 52 0" stroke="#2a1608" strokeWidth={3} opacity={0.5} fill="none" />
  </g>
);

/* ----------------------------- Person ------------------------------ */

export const Person: React.FC<{
  look: Look; pose: Pose; time: number;
  x: number; y: number; scale?: number; flip?: boolean;
  occluder?: React.ReactNode;
}> = ({look, pose, time, x, y, scale = 1, flip = false, occluder}) => {
  const isR = look.kind === 'rafiq';
  const lean = pose.lean ?? 0;
  const hunch = pose.hunch ?? 0;
  const headTilt = pose.headTilt ?? 0;
  const neckX = (pose.headDX ?? 0) + hunch * 8, neckY = (pose.headDY ?? 0);
  const breathLift = Math.sin(pose.breath ?? 0) * 2.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* contact shadow */}
      <ellipse cx={0} cy={isR ? 70 : 24} rx={isR ? 300 : 190} ry={isR ? 38 : 26} fill="#000" opacity={isR ? 0.32 : 0.22} />
      {isR && <LegsFloor look={look} />}
      <g transform={`rotate(${lean + hunch * 3})`}>
        <g transform={`translate(0 ${-breathLift * 0.4})`}>
          {isR ? <RafiqBody look={look} pose={pose} /> : <MotherBody look={look} pose={pose} time={time} />}
          {/* head: pivot at neck base */}
          <g transform={`translate(${neckX} ${neckY + breathLift * 0.5}) rotate(${headTilt + hunch * 4} 0 -320)`}>
            <g transform={`translate(0 ${-448 + 6})`}>
              <Head look={look} pose={pose} time={time} />
            </g>
          </g>
        </g>
      </g>
      {occluder}
      {/* arms are drawn after the occluder so hands rest ON tables / face */}
      <g transform={`rotate(${lean + hunch * 3})`}>
        <Arm look={look} side="L" a={pose.armL} pose={pose} />
        <Arm look={look} side="R" a={pose.armR} pose={pose} />
      </g>
    </g>
  );
};
