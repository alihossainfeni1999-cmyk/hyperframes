// Original flat-2D Bangladeshi village characters, v2.
// Two-bone IK arms and legs (elbows/knees bend), expressive faces (mood + lip-sync + gaze + blinks),
// clothing detail with soft shading. Local coords: feet at (0,0), up is -y, character faces +x.
import React from 'react';

export type Who = 'rahima' | 'sohel' | 'salma' | 'dadi' | 'doctor' | 'karim' | 'nurse' | 'shopkeeper';
export type Mood = 'neutral' | 'happy' | 'worried' | 'sick' | 'surprised' | 'stern';
export type Gesture = 'none' | 'explain' | 'point' | 'chest' | 'forehead' | 'wave' | 'hips' | 'write' | 'pray';
export type Pose = {
  t?: number;           // seconds (idle motion)
  mouth?: number;       // 0..1 lip opening from the speech envelope
  speaking?: boolean;
  blink?: number;       // 0..1
  walk?: number | null; // walk phase (radians) or null
  mood?: Mood;
  gesture?: Gesture;
  gaze?: number;        // -1..1 eye direction (screen-local, +1 = facing direction)
};

const INK = '#2a1c15';
const SW = 3.5;
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `#${((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0')}`;
};

type Spec = {
  skin: string; H: number; head: number; child?: boolean; wide?: number;
  top: 'blouse' | 'shirt' | 'coat' | 'kurta' | 'kameez' | 'vest';
  bottom: 'sari' | 'shorts' | 'trousers' | 'lungi' | 'salwar';
  c1: string; c2: string; c3?: string;   // main / accent / extra colour
  hair: 'cover' | 'bun' | 'boy' | 'side' | 'short' | 'nurse' | 'bald';
  hairColor: string; cover?: string; glasses?: boolean; mustache?: boolean; stubble?: boolean;
  wrinkles?: boolean; gamchha?: boolean; stethoscope?: boolean;
};
export const SPECS: Record<Who, Spec> = {
  rahima: {skin: '#c98b62', H: 345, head: 50, top: 'blouse', bottom: 'sari', c1: '#1f8a87', c2: '#e6c34a', c3: '#a33b3b', hair: 'cover', hairColor: '#1b1410', cover: '#1f8a87'},
  sohel: {skin: '#c48458', H: 238, head: 47, child: true, top: 'shirt', bottom: 'shorts', c1: '#3b6fd1', c2: '#22305a', hair: 'boy', hairColor: '#151010'},
  salma: {skin: '#b9774f', H: 338, head: 50, top: 'blouse', bottom: 'sari', c1: '#7b3fa0', c2: '#f29a3a', c3: '#e8b23a', hair: 'bun', hairColor: '#151010'},
  dadi: {skin: '#c08a68', H: 318, head: 49, top: 'blouse', bottom: 'sari', c1: '#f4f1ea', c2: '#3a9a5a', c3: '#e9e4da', hair: 'cover', hairColor: '#d6d6d6', cover: '#f4f1ea', glasses: true, wrinkles: true},
  doctor: {skin: '#b57650', H: 360, head: 50, top: 'coat', bottom: 'trousers', c1: '#fbfbfb', c2: '#5b8fd9', c3: '#2b3a55', hair: 'side', hairColor: '#141010', mustache: true, stethoscope: true},
  karim: {skin: '#a96c46', H: 360, head: 51, wide: 1.06, top: 'kurta', bottom: 'lungi', c1: '#efe6d2', c2: '#2f6b8f', c3: '#c0392b', hair: 'short', hairColor: '#141010', mustache: true, stubble: true, gamchha: true},
  nurse: {skin: '#c78d66', H: 335, head: 49, top: 'kameez', bottom: 'salwar', c1: '#f7f9fb', c2: '#3d7bd9', hair: 'nurse', hairColor: '#151010'},
  shopkeeper: {skin: '#b07048', H: 340, head: 52, wide: 1.2, top: 'vest', bottom: 'lungi', c1: '#5a7a3a', c2: '#3d5a8a', c3: '#f2efe6', hair: 'bald', hairColor: '#cfcfcf', mustache: true, wrinkles: true},
};

/** Two-bone IK: from root R to target T with segment lengths a, b. bend = +1/-1 picks the elbow side. */
const ik = (R: [number, number], T: [number, number], a: number, b: number, bend: number) => {
  const dx = T[0] - R[0], dy = T[1] - R[1];
  const d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const ang = base + bend * Math.acos(cosA);
  const E: [number, number] = [R[0] + a * Math.cos(ang), R[1] + a * Math.sin(ang)];
  const dir = Math.atan2(T[1] - E[1], T[0] - E[0]);
  const H: [number, number] = [E[0] + b * Math.cos(dir), E[1] + b * Math.sin(dir)];
  return {E, H};
};

const Limb: React.FC<{pts: [number, number][]; w: number; color: string}> = ({pts, w, color}) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + SW * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

const lerp = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const Character: React.FC<{who: Who; x: number; y: number; scale?: number; facing?: 1 | -1; pose?: Pose}> = ({
  who, x, y, scale = 1, facing = 1, pose = {},
}) => {
  const S = SPECS[who];
  const {t = 0, mouth = 0, speaking = false, blink = 0, walk = null, mood = 'neutral', gesture = 'none', gaze = 0.4} = pose;
  const child = !!S.child;
  const W = (child ? 58 : 74) * (S.wide ?? 1);
  const r = S.head;
  const headCY = -S.H + r + 6;
  const shoulderY = headCY + r + 22;
  const hipY = -S.H * (child ? 0.37 : 0.44);
  const breathe = Math.sin(t * 1.7 + S.H) * 1.6;
  const sway = walk === null ? Math.sin(t * 0.9 + S.H) * 0.6 : 0;
  const bob = walk === null ? 0 : -Math.abs(Math.cos(walk)) * 7;
  const nod = speaking ? Math.sin(t * 6.3) * 2.2 * (0.4 + mouth) : 0;

  // ---------- legs (IK) ----------
  const thigh = -hipY * 0.505, shin = -hipY * 0.505; // ≈ straight when standing, knees bend when walking
  const legTarget = (side: number): [number, number] => {
    const hx = side * W * 0.2;
    if (walk === null) return [hx + side * 3, 0];
    const ph = walk + (side > 0 ? 0 : Math.PI);
    return [hx + Math.sin(ph) * 32, -2 - Math.max(0, Math.cos(ph)) * 22];
  };
  const legs = [-1, 1].map((side) => {
    const R: [number, number] = [side * W * 0.2, hipY];
    const T = legTarget(side);
    const {E, H} = ik(R, T, thigh, shin, -1); // knees bend forward (+x)
    return {side, R, E, H};
  });
  const legColor = S.bottom === 'trousers' ? S.c3! : S.bottom === 'salwar' ? S.c1 : S.skin;
  const legW = child ? 20 : 22;

  // ---------- arms (IK with gesture targets) ----------
  const upper = child ? 50 : 66, fore = child ? 46 : 60;
  const shL: [number, number] = [-W / 2 + 8, shoulderY + 8];
  const shR: [number, number] = [W / 2 - 8, shoulderY + 8];
  const wv = Math.sin(t * 7) * 18;
  const ex = Math.sin(t * 3.2) * 10;
  const swing = walk === null ? 0 : Math.sin(walk) * 26;
  const rest = (sh: [number, number], side: number): [number, number] => [sh[0] + side * 7 + swing * side * -1, sh[1] + upper + fore - 5 + breathe * 0.5];
  let tF: [number, number] = rest(shR, 1); // front arm (towards facing)
  let tB: [number, number] = rest(shL, -1); // back arm
  switch (gesture) {
    case 'explain': tF = [shR[0] + 58 + ex, shoulderY + 52 - ex * 0.6]; break;
    case 'point': tF = [shR[0] + upper + fore - 8, shoulderY - 6]; break;
    case 'chest': tF = [-4, shoulderY + 34]; break;
    case 'forehead': tF = [r * 0.45, headCY - r * 0.42]; break;
    case 'wave': tF = [shR[0] + 30 + wv, headCY - r * 0.6]; break;
    case 'hips': tF = [shR[0] + 16, hipY - 6]; tB = [shL[0] - 16, hipY - 6]; break;
    case 'write': tF = [shR[0] + 70, shoulderY + 92 + Math.sin(t * 9) * 3]; break;
    case 'pray': tF = [16, shoulderY + 44]; tB = [10, shoulderY + 46]; break;
  }
  const armF = ik(shR, tF, upper, fore, gesture === 'forehead' || gesture === 'chest' ? -1 : 1);
  const armB = ik(shL, tB, upper, fore, 1);
  const longSleeve = S.top === 'coat' || S.top === 'kurta' || S.top === 'kameez';
  const sleeveColor = S.top === 'blouse' ? S.c3 ?? S.c2 : S.top === 'coat' ? S.c1 : S.top === 'vest' ? S.c3! : S.c1;
  const armW = child ? 17 : 19;
  const drawArm = (sh: [number, number], a: {E: [number, number]; H: [number, number]}) => (
    <g>
      <Limb pts={[sh, a.E, a.H]} w={armW} color={S.skin} />
      {longSleeve ? <Limb pts={[sh, a.E, lerp(a.E, a.H, 0.78)]} w={armW + 3} color={sleeveColor} /> : <Limb pts={[sh, lerp(sh, a.E, 0.55)]} w={armW + 4} color={sleeveColor} />}
      <circle cx={a.H[0]} cy={a.H[1]} r={armW * 0.62} fill={S.skin} stroke={INK} strokeWidth={SW} />
    </g>
  );

  // ---------- torso + clothes ----------
  const torsoPath = `M ${-W / 2} ${shoulderY + 14} Q ${-W / 2} ${shoulderY} ${-W / 2 + 16} ${shoulderY} L ${W / 2 - 16} ${shoulderY} Q ${W / 2} ${shoulderY} ${W / 2} ${shoulderY + 14} L ${W / 2 - 4} ${hipY + 6} L ${-W / 2 + 4} ${hipY + 6} Z`;
  const clipId = `torso-${who}`;
  const topColor = S.top === 'blouse' ? S.c3 ?? S.c2 : S.top === 'coat' ? S.c2 : S.top === 'vest' ? S.c3! : S.c1;
  const lowerY = S.top === 'kurta' || S.top === 'kameez' || S.top === 'coat' ? hipY + 70 : hipY + 6;

  const bottom = (() => {
    const swayB = walk === null ? 0 : Math.sin(walk) * 8;
    if (S.bottom === 'sari') {
      const p = `M ${-W / 2 - 2} ${hipY - 4} L ${W / 2 + 2} ${hipY - 4} L ${W / 2 + 20 + swayB} -6 L ${-W / 2 - 20 + swayB} -6 Z`;
      return (
        <g>
          <path d={p} fill={S.c1} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          {[-0.25, 0, 0.25].map((k) => <path key={k} d={`M ${k * W * 0.7} ${hipY + 4} L ${k * W * 0.95 + swayB * 0.6} -10`} stroke={shade(S.c1, 0.8)} strokeWidth={3} />)}
          <path d={`M ${-W / 2 - 18 + swayB} -18 L ${W / 2 + 18 + swayB} -18`} stroke={S.c2} strokeWidth={10} />
        </g>
      );
    }
    if (S.bottom === 'lungi') {
      const p = `M ${-W / 2 - 2} ${hipY - 4} L ${W / 2 + 2} ${hipY - 4} L ${W / 2 + 10 + swayB} -30 L ${-W / 2 - 10 + swayB} -30 Z`;
      return (
        <g>
          <path d={p} fill={S.c2} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          {Array.from({length: 5}, (_, i) => <line key={`v${i}`} x1={-W / 2 + 6 + i * (W / 4.4)} y1={hipY} x2={-W / 2 + 4 + i * (W / 4.2) + swayB} y2={-32} stroke={shade(S.c2, 1.35)} strokeWidth={3} opacity={0.7} />)}
          {Array.from({length: 4}, (_, i) => <line key={`h${i}`} x1={-W / 2 - 4} y1={hipY + 22 + i * ((-hipY - 52) / 3)} x2={W / 2 + 6} y2={hipY + 22 + i * ((-hipY - 52) / 3)} stroke={shade(S.c2, 1.35)} strokeWidth={3} opacity={0.7} />)}
        </g>
      );
    }
    if (S.bottom === 'shorts') {
      return <path d={`M ${-W / 2} ${hipY - 4} L ${W / 2} ${hipY - 4} L ${W / 2 + 4} ${hipY + thigh * 0.62} L 4 ${hipY + thigh * 0.62} L 0 ${hipY + 14} L -4 ${hipY + thigh * 0.62} L ${-W / 2 - 4} ${hipY + thigh * 0.62} Z`} fill={S.c2} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
    }
    return null;
  })();

  // ---------- face ----------
  const eyeOpen = Math.max(0.06, 1 - blink) * (mood === 'sick' ? 0.75 : mood === 'surprised' ? 1.15 : 1);
  const brow = (side: number) => {
    const inner = mood === 'worried' || mood === 'sick' ? -6 : mood === 'stern' ? 5 : mood === 'surprised' ? -9 : 0;
    const outer = mood === 'happy' ? -4 : mood === 'surprised' ? -9 : 0;
    const by = headCY - 16;
    return <path d={`M ${side * 7} ${by + inner} Q ${side * 16} ${by - 6 + (inner + outer) / 2} ${side * 25} ${by + outer}`} stroke={S.hair === 'bald' || S.hairColor === '#d6d6d6' ? '#9a9a9a' : INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  };
  const eye = (side: number) => {
    const ex0 = side * 16, ey = headCY + 1;
    const g = gaze * 3;
    return (
      <g key={side}>
        <ellipse cx={ex0} cy={ey} rx={8.5} ry={10 * eyeOpen} fill="#fff" stroke={INK} strokeWidth={2.2} />
        {eyeOpen > 0.25 && <circle cx={ex0 + g} cy={ey + 1} r={5.6} fill="#3a2414" />}
        {eyeOpen > 0.25 && <circle cx={ex0 + g + 1.8} cy={ey - 1.6} r={1.8} fill="#fff" />}
        <path d={`M ${ex0 - 9.5} ${ey - 10 * eyeOpen + 1} Q ${ex0} ${ey - 13 * eyeOpen} ${ex0 + 9.5} ${ey - 10 * eyeOpen + 1}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const mouthShape = (() => {
    const my = headCY + 29;
    if (mouth > 0.06) {
      const h = 3 + mouth * 13, w = 9 + mouth * 4;
      return (
        <g>
          <ellipse cx={0} cy={my} rx={w} ry={h} fill="#6a1f1c" stroke={INK} strokeWidth={2.5} />
          {mouth > 0.35 && <rect x={-w * 0.7} y={my - h + 1} width={w * 1.4} height={Math.min(5, h * 0.35)} rx={2} fill="#fff" />}
          {mouth > 0.45 && <ellipse cx={0} cy={my + h * 0.55} rx={w * 0.55} ry={h * 0.32} fill="#e0707a" />}
        </g>
      );
    }
    const curve = mood === 'happy' ? 9 : mood === 'worried' || mood === 'sick' ? -5 : mood === 'stern' ? -1 : mood === 'surprised' ? 0 : 4;
    if (mood === 'surprised') return <ellipse cx={0} cy={my} rx={6} ry={7} fill="#6a1f1c" stroke={INK} strokeWidth={2.5} />;
    return <path d={`M -11 ${my - curve / 3} Q 0 ${my + curve} 11 ${my - curve / 3}`} stroke={INK} strokeWidth={3.6} fill={mood === 'happy' ? '#fff' : 'none'} strokeLinecap="round" />;
  })();

  const hairBack = (() => {
    if (S.hair === 'cover') {
      // ghomta: sari end draped over the head and down the back
      return <path d={`M ${-r - 12} ${headCY + r + 30} C ${-r - 22} ${headCY - r - 26}, ${r + 22} ${headCY - r - 26}, ${r + 12} ${headCY + r + 30} Z`} fill={S.cover} stroke={INK} strokeWidth={SW} />;
    }
    if (S.hair === 'bun') return <circle cx={-r * 0.85} cy={headCY - r * 0.25} r={22} fill={S.hairColor} stroke={INK} strokeWidth={SW} />;
    if (S.hair === 'nurse') return <circle cx={-r * 0.85} cy={headCY - r * 0.1} r={19} fill={S.hairColor} stroke={INK} strokeWidth={SW} />;
    return null;
  })();
  const hairFront = (() => {
    const top = `M ${-r * 0.98} ${headCY - 2}`;
    switch (S.hair) {
      case 'cover':
        return (
          <g>
            <path d={`M ${-r * 0.8} ${headCY - r * 0.42} Q 0 ${headCY - r * 0.82} ${r * 0.8} ${headCY - r * 0.42}`} stroke={S.hairColor} strokeWidth={11} fill="none" strokeLinecap="round" />
            <path d={`M ${-r - 6} ${headCY + 8} C ${-r - 8} ${headCY - r - 14}, ${r + 8} ${headCY - r - 14}, ${r + 6} ${headCY + 8}`} stroke={S.cover} strokeWidth={15} fill="none" strokeLinecap="round" />
            <path d={`M ${-r - 6} ${headCY + 8} C ${-r - 8} ${headCY - r - 14}, ${r + 8} ${headCY - r - 14}, ${r + 6} ${headCY + 8}`} stroke={S.c2} strokeWidth={4} fill="none" transform="translate(0 -7)" />
          </g>
        );
      case 'bun':
      case 'nurse':
        return <path d={`${top} C ${-r} ${headCY - r - 8}, ${r} ${headCY - r - 8}, ${r * 0.98} ${headCY - 2} C ${r * 0.6} ${headCY - r * 0.55}, 4 ${headCY - r * 0.75}, 0 ${headCY - r * 0.62} C -4 ${headCY - r * 0.75}, ${-r * 0.6} ${headCY - r * 0.55}, ${-r * 0.98} ${headCY - 2} Z`} fill={S.hairColor} stroke={INK} strokeWidth={SW - 0.5} />;
      case 'boy':
        return <path d={`${top} C ${-r * 1.05} ${headCY - r - 18}, ${r * 1.05} ${headCY - r - 18}, ${r} ${headCY - 6} L ${r * 0.7} ${headCY - r * 0.5} L ${r * 0.45} ${headCY - r * 0.32} L ${r * 0.2} ${headCY - r * 0.55} L 0 ${headCY - r * 0.36} L ${-r * 0.3} ${headCY - r * 0.55} L ${-r * 0.6} ${headCY - r * 0.38} Z`} fill={S.hairColor} stroke={INK} strokeWidth={SW - 0.5} strokeLinejoin="round" />;
      case 'side':
        return <path d={`${top} C ${-r} ${headCY - r - 12}, ${r * 1.05} ${headCY - r - 14}, ${r} ${headCY - 8} C ${r * 0.7} ${headCY - r * 0.6}, ${-r * 0.1} ${headCY - r * 0.72}, ${-r * 0.35} ${headCY - r * 0.48} C ${-r * 0.6} ${headCY - r * 0.4}, ${-r * 0.8} ${headCY - r * 0.2}, ${-r * 0.98} ${headCY - 2} Z`} fill={S.hairColor} stroke={INK} strokeWidth={SW - 0.5} />;
      case 'short':
        return <path d={`${top} C ${-r} ${headCY - r - 10}, ${r} ${headCY - r - 10}, ${r * 0.98} ${headCY - 2} C ${r * 0.8} ${headCY - r * 0.66}, ${-r * 0.8} ${headCY - r * 0.66}, ${-r * 0.98} ${headCY - 2} Z`} fill={S.hairColor} stroke={INK} strokeWidth={SW - 0.5} />;
      case 'bald':
        return <path d={`M ${-r * 0.98} ${headCY + 6} C ${-r * 1.02} ${headCY - r * 0.4}, ${-r * 0.7} ${headCY - r * 0.6}, ${-r * 0.55} ${headCY - r * 0.5} M ${r * 0.98} ${headCY + 6} C ${r * 1.02} ${headCY - r * 0.4}, ${r * 0.7} ${headCY - r * 0.6}, ${r * 0.55} ${headCY - r * 0.5}`} stroke={S.hairColor} strokeWidth={10} fill="none" strokeLinecap="round" />;
    }
    return null;
  })();

  const head = (
    <g transform={`translate(0 ${breathe * 0.5 + nod}) rotate(${mood === 'sick' ? 4 : 0} 0 ${headCY + r})`}>
      {hairBack}
      <rect x={-10} y={headCY + r - 10} width={20} height={26} fill={shade(S.skin, 0.88)} stroke={INK} strokeWidth={SW} />
      {[-1, 1].map((s) => <ellipse key={s} cx={s * r * 0.95} cy={headCY + 4} rx={9} ry={12} fill={S.skin} stroke={INK} strokeWidth={SW} />)}
      <path d={`M ${-r} ${headCY - 4} C ${-r} ${headCY - r * 1.25}, ${r} ${headCY - r * 1.25}, ${r} ${headCY - 4} C ${r} ${headCY + r * 0.7}, ${r * 0.45} ${headCY + r * 1.02}, 0 ${headCY + r * 1.02} C ${-r * 0.45} ${headCY + r * 1.02}, ${-r} ${headCY + r * 0.7}, ${-r} ${headCY - 4} Z`} fill={S.skin} stroke={INK} strokeWidth={SW} />
      {hairFront}
      {S.hair === 'nurse' && (
        <g>
          <path d={`M ${-r * 0.75} ${headCY - r * 0.72} L ${r * 0.75} ${headCY - r * 0.72} L ${r * 0.55} ${headCY - r * 1.18} L ${-r * 0.55} ${headCY - r * 1.18} Z`} fill="#fff" stroke={INK} strokeWidth={SW} />
          <line x1={-r * 0.68} y1={headCY - r * 0.86} x2={r * 0.68} y2={headCY - r * 0.86} stroke={S.c2} strokeWidth={5} />
        </g>
      )}
      <g transform={`translate(${6} 0)`}>
        {S.stubble && <path d={`M ${-r * 0.75} ${headCY + 18} C ${-r * 0.5} ${headCY + r * 1.0}, ${r * 0.5} ${headCY + r * 1.0}, ${r * 0.75} ${headCY + 18}`} fill={shade(S.skin, 0.8)} opacity={0.55} />}
        {[-1, 1].map((s) => <ellipse key={`c${s}`} cx={s * 26} cy={headCY + 19} rx={9} ry={5.5} fill={mood === 'sick' ? '#e0605a' : '#e08a7a'} opacity={mood === 'sick' ? 0.55 : 0.32} />)}
        {eye(-1)}
        {eye(1)}
        {brow(-1)}
        {brow(1)}
        {S.glasses && (
          <g fill="none" stroke="#6a4a2a" strokeWidth={3}>
            <circle cx={-16} cy={headCY + 1} r={13} />
            <circle cx={16} cy={headCY + 1} r={13} />
            <line x1={-3} y1={headCY} x2={3} y2={headCY} />
          </g>
        )}
        {S.wrinkles && <path d={`M -34 ${headCY + 14} q 6 3 10 0 M 24 ${headCY + 14} q 6 3 10 0 M -10 ${headCY - 30} q 10 -3 20 0`} stroke={shade(S.skin, 0.65)} strokeWidth={2} fill="none" />}
        <path d={`M 2 ${headCY + 4} q 6 9 -1 14`} stroke={shade(S.skin, 0.6)} strokeWidth={3} fill="none" strokeLinecap="round" />
        {S.mustache && <path d={`M -15 ${headCY + 22} q 15 -8 30 0 q -15 3 -30 0`} fill={S.hair === 'bald' ? '#bdbdbd' : INK} stroke={INK} strokeWidth={2} />}
        {mouthShape}
        {mood === 'sick' && [0, 1].map((k) => <path key={k} d={`M ${-26 + k * 50} ${headCY - r * 0.55 + k * 8} q 6 11 0 15 q -6 -4 0 -15 Z`} fill="#7cc9ff" stroke={INK} strokeWidth={2} />)}
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale * facing} ${scale}) rotate(${sway})`}>
      <defs>
        <clipPath id={clipId}><path d={torsoPath} /></clipPath>
      </defs>
      <ellipse cx={0} cy={2} rx={child ? 44 : 58} ry={10} fill="#000" opacity={0.17} />
      {drawArm(shL, armB)}
      {legs.map(({side, R, E, H}) => (
        <g key={side}>
          <Limb pts={[R, E, H]} w={legW} color={legColor} />
          <path d={`M ${H[0] - 8} ${H[1] + 2} Q ${H[0] - 6} ${H[1] - 12} ${H[0] + 10} ${H[1] - 8} Q ${H[0] + 24} ${H[1] - 5} ${H[0] + 24} ${H[1] + 3} Z`} fill={S.top === 'coat' ? '#1d1d1d' : '#6b4226'} stroke={INK} strokeWidth={SW} />
        </g>
      ))}
      {bottom}
      {/* torso with soft side shading */}
      <g transform={`translate(0 ${breathe * 0.3}) scale(1 ${1 + breathe * 0.004})`}>
        <path d={torsoPath} fill={topColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <rect x={W * 0.12} y={shoulderY - 4} width={W} height={hipY - shoulderY + 20} fill="#000" opacity={0.1} clipPath={`url(#${clipId})`} />
        {(S.top === 'kurta' || S.top === 'kameez') && (
          <path d={`M ${-W / 2 + 2} ${hipY} L ${W / 2 - 2} ${hipY} L ${W / 2 + 6} ${lowerY} L ${-W / 2 - 6} ${lowerY} Z`} fill={S.c1} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        )}
        {S.top === 'kameez' && <path d={`M ${-W / 2 - 4} ${lowerY - 8} L ${W / 2 + 4} ${lowerY - 8}`} stroke={S.c2} strokeWidth={8} />}
        {S.top === 'kurta' && [0, 1, 2].map((k) => <circle key={k} cx={0} cy={shoulderY + 16 + k * 16} r={3} fill={shade(S.c1, 0.6)} />)}
        {S.top === 'shirt' && (
          <g>
            <path d={`M -14 ${shoulderY} L 0 ${shoulderY + 16} L 14 ${shoulderY} L 8 ${shoulderY - 2} L 0 ${shoulderY + 8} L -8 ${shoulderY - 2} Z`} fill="#fff" stroke={INK} strokeWidth={2.5} />
            {[0, 1, 2].map((k) => <circle key={k} cx={0} cy={shoulderY + 26 + k * 18} r={3} fill="#fff" stroke={INK} strokeWidth={1.5} />)}
          </g>
        )}
        {S.top === 'coat' && (
          <g>
            <path d={`M ${-W / 2 - 6} ${shoulderY + 2} L -8 ${shoulderY + 2} L -16 ${lowerY} L ${-W / 2 - 10} ${lowerY} Z`} fill={S.c1} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M ${W / 2 + 6} ${shoulderY + 2} L 8 ${shoulderY + 2} L 16 ${lowerY} L ${W / 2 + 10} ${lowerY} Z`} fill={S.c1} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <rect x={W / 2 - 22} y={shoulderY + 40} width={16} height={22} rx={2} fill="#eef" stroke={INK} strokeWidth={2} />
            <path d={`M -4 ${shoulderY + 4} L 0 ${shoulderY + 44} L 4 ${shoulderY + 4} Z`} fill="#2b3a55" />
          </g>
        )}
        {S.stethoscope && (
          <g>
            <path d={`M -16 ${shoulderY + 2} C -28 ${shoulderY + 64}, 28 ${shoulderY + 64}, 16 ${shoulderY + 2}`} fill="none" stroke="#333" strokeWidth={4.5} />
            <circle cx={0} cy={shoulderY + 60} r={8} fill="#a9b2bb" stroke={INK} strokeWidth={2.5} />
          </g>
        )}
        {S.top === 'vest' && (
          <g>
            <path d={`M ${-W / 2} ${shoulderY + 10} L -10 ${shoulderY + 4} L -14 ${hipY + 4} L ${-W / 2 + 4} ${hipY + 4} Z`} fill={S.c1} stroke={INK} strokeWidth={SW} />
            <path d={`M ${W / 2} ${shoulderY + 10} L 10 ${shoulderY + 4} L 14 ${hipY + 4} L ${W / 2 - 4} ${hipY + 4} Z`} fill={S.c1} stroke={INK} strokeWidth={SW} />
          </g>
        )}
        {S.bottom === 'sari' && (
          // aanchal: sari end over the shoulder, with border and a tail hanging behind
          <g>
            <path d={`M ${-W / 2} ${shoulderY + 6} L ${W / 2 - 6} ${hipY - 6} L ${W / 2 + 2} ${hipY + 10} L ${-W / 2} ${shoulderY + 36} Z`} fill={S.c1} stroke={INK} strokeWidth={SW - 0.5} strokeLinejoin="round" />
            <path d={`M ${-W / 2} ${shoulderY + 21} L ${W / 2 - 2} ${hipY + 2}`} stroke={S.c2} strokeWidth={7} />
          </g>
        )}
        {S.gamchha && (
          <g>
            <path d={`M ${W / 2 - 22} ${shoulderY - 2} L ${W / 2 - 4} ${shoulderY - 2} L ${W / 2 - 2} ${shoulderY + 70} L ${W / 2 - 20} ${shoulderY + 70} Z`} fill={S.c3} stroke={INK} strokeWidth={2.5} />
            {[0, 1, 2, 3].map((k) => <line key={k} x1={W / 2 - 21} y1={shoulderY + 10 + k * 16} x2={W / 2 - 3} y2={shoulderY + 10 + k * 16} stroke="#fff" strokeWidth={3} />)}
          </g>
        )}
      </g>
      {drawArm(shR, armF)}
      {head}
    </g>
  );
};

/** Speech bubble with a tail pointing at the speaker's head. */
const wrapBubble = (text: string) => {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if ((cur + ' ' + w).trim().length > 26 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
};
export const bubbleHeight = (text: string) => wrapBubble(text).length * 50 + 40;

export const Bubble: React.FC<{text: string; x: number; y: number; tailX: number; tailY: number; appear: number}> = ({text, x, y, tailX, tailY, appear}) => {
  const lines = wrapBubble(text);
  const lh = 50;
  const w = Math.min(760, Math.max(...lines.map((l) => l.length)) * 24 + 70);
  const h = lines.length * lh + 40;
  const s = 0.7 + 0.3 * appear;
  return (
    <g opacity={appear} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <path d={`M ${x - 40} ${y + h / 2 - 4} L ${tailX} ${tailY} L ${x + 20} ${y + h / 2 - 4} Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={34} fill="#fff" stroke={INK} strokeWidth={4} />
      <rect x={x - 46} y={y + h / 2 - 8} width={70} height={10} fill="#fff" />
      {lines.map((l, i) => (
        <text key={i} x={x} y={y - h / 2 + 20 + lh * (i + 0.72)} textAnchor="middle" fontFamily="'Noto Sans Bengali', sans-serif" fontWeight={700} fontSize={36} fill={INK}>
          {l}
        </text>
      ))}
    </g>
  );
};
