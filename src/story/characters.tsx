// Original flat-2D Bangladeshi village characters (SVG), built for lip-sync, blinks, gestures and walking.
// Local coordinates: feet at (0, 0), up is negative y. Adults ≈ 340 px tall at scale 1.
import React from 'react';

export type Who = 'rahima' | 'sohel' | 'salma' | 'dadi' | 'doctor';
export type Pose = {
  mouth?: number;      // 0..1 lip opening (from the speech envelope)
  blink?: number;      // 0..1 eyelid closure
  walk?: number | null; // walk phase in radians, null = standing
  armL?: number;       // extra rotation of the (screen) far/near arms in radians; 0 = hanging
  armR?: number;
  headTilt?: number;
  smile?: number;      // 0..1
  sick?: boolean;      // droopy brows, flushed cheeks
};

const INK = '#2b1d16';
const SW = 4;

type Look = {
  skin: string; height: number; headR: number;
  dress: 'sari' | 'shirt-shorts' | 'coat';
  main: string; accent: string; second?: string;
  hair: string; cover?: string; grey?: boolean; mustache?: boolean;
};
const LOOKS: Record<Who, Look> = {
  rahima: {skin: '#c98b62', height: 340, headR: 54, dress: 'sari', main: '#1f8a87', accent: '#e6c34a', hair: '#1b1410', cover: '#1f8a87'},
  sohel: {skin: '#c48458', height: 230, headR: 50, dress: 'shirt-shorts', main: '#3b6fd1', accent: '#1f2e55', hair: '#151010'},
  salma: {skin: '#b9774f', height: 335, headR: 54, dress: 'sari', main: '#7b3fa0', accent: '#f29a3a', hair: '#151010'},
  dadi: {skin: '#c08a68', height: 315, headR: 52, dress: 'sari', main: '#f4f1ea', accent: '#3a9a5a', hair: '#d8d8d8', cover: '#f4f1ea', grey: true},
  doctor: {skin: '#b57650', height: 350, headR: 54, dress: 'coat', main: '#fbfbfb', accent: '#3d7bd9', second: '#2b3a55', hair: '#141010', mustache: true},
};

const Arm: React.FC<{x: number; y: number; len: number; angle: number; sleeve: string; skin: string; side: 1 | -1}> = ({x, y, len, angle, sleeve, skin, side}) => (
  <g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI * side})`}>
    <path d={`M -11 0 L 11 0 L 9 ${len * 0.55} L -9 ${len * 0.55} Z`} fill={sleeve} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M -8 ${len * 0.5} L 8 ${len * 0.5} L 7 ${len * 0.92} L -7 ${len * 0.92} Z`} fill={skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx={0} cy={len} r={12} fill={skin} stroke={INK} strokeWidth={SW} />
  </g>
);

export const Character: React.FC<{who: Who; x: number; y: number; scale?: number; facing?: 1 | -1; pose?: Pose}> = ({
  who, x, y, scale = 1, facing = 1, pose = {},
}) => {
  const L = LOOKS[who];
  const {mouth = 0, blink = 0, walk = null, armL = 0, armR = 0, headTilt = 0, smile = 0.4, sick = false} = pose;
  const H = L.height;
  const r = L.headR;
  const child = who === 'sohel';
  const hip = -H * (child ? 0.36 : 0.42);
  const shoulder = -H + 2 * r + (child ? 4 : 8);
  const headY = -H + r;
  const bob = walk === null ? 0 : -Math.abs(Math.sin(walk)) * 6;
  const legSwing = walk === null ? 0 : Math.sin(walk) * 0.38;
  const armSwing = walk === null ? 0 : Math.sin(walk) * 0.32;
  const torsoW = child ? 64 : 78;
  const skin = L.skin;

  // ---- legs / lower body ----
  const legs = (
    <g>
      {[-1, 1].map((s) => {
        const sw = s * legSwing;
        return (
          <g key={s} transform={`translate(${s * (child ? 14 : 16)} ${hip}) rotate(${(sw * 180) / Math.PI})`}>
            {L.dress === 'shirt-shorts' ? (
              <>
                <rect x={-12} y={0} width={24} height={-hip * 0.38} fill={L.accent} stroke={INK} strokeWidth={SW} />
                <rect x={-8} y={-hip * 0.36} width={16} height={-hip * 0.62} fill={skin} stroke={INK} strokeWidth={SW} />
              </>
            ) : (
              <rect x={-9} y={0} width={18} height={-hip} fill={L.dress === 'coat' ? L.second : skin} stroke={INK} strokeWidth={SW} />
            )}
            <ellipse cx={s * 6 * facing} cy={-hip} rx={17} ry={8} fill={L.dress === 'coat' ? '#1a1a1a' : '#5a3a22'} stroke={INK} strokeWidth={SW} />
          </g>
        );
      })}
      {L.dress === 'sari' && (
        // sari skirt covers the legs; sways a little while walking
        <path
          d={`M ${-torsoW / 2 - 4} ${hip - 6} L ${torsoW / 2 + 4} ${hip - 6} L ${torsoW / 2 + 22 + legSwing * 14} -8 L ${-torsoW / 2 - 22 + legSwing * 14} -8 Z`}
          fill={L.main} stroke={INK} strokeWidth={SW} strokeLinejoin="round"
        />
      )}
      {L.dress === 'sari' && <path d={`M ${-torsoW / 2 - 21 + legSwing * 14} -22 L ${torsoW / 2 + 21 + legSwing * 14} -22`} stroke={L.accent} strokeWidth={10} />}
    </g>
  );

  // ---- torso ----
  const torso = (
    <g>
      <rect x={-torsoW / 2} y={shoulder} width={torsoW} height={hip - shoulder + 4} rx={18} fill={L.dress === 'coat' ? L.accent : L.main} stroke={INK} strokeWidth={SW} />
      {L.dress === 'sari' && (
        // aanchal (sari end) across the chest with a border
        <path d={`M ${-torsoW / 2} ${shoulder + 8} L ${torsoW / 2} ${hip - 10} L ${torsoW / 2} ${hip + 6} L ${-torsoW / 2} ${shoulder + 34} Z`} fill={L.main} stroke={INK} strokeWidth={SW - 1} />
      )}
      {L.dress === 'sari' && <path d={`M ${-torsoW / 2} ${shoulder + 21} L ${torsoW / 2} ${hip - 2}`} stroke={L.accent} strokeWidth={8} />}
      {L.dress === 'coat' && (
        <>
          <path d={`M ${-torsoW / 2 - 6} ${shoulder} L ${-6} ${shoulder} L ${-14} ${hip + 40} L ${-torsoW / 2 - 8} ${hip + 40} Z`} fill={L.main} stroke={INK} strokeWidth={SW} />
          <path d={`M ${torsoW / 2 + 6} ${shoulder} L ${6} ${shoulder} L ${14} ${hip + 40} L ${torsoW / 2 + 8} ${hip + 40} Z`} fill={L.main} stroke={INK} strokeWidth={SW} />
          {/* stethoscope */}
          <path d={`M -16 ${shoulder + 4} C -26 ${shoulder + 60}, 26 ${shoulder + 60}, 16 ${shoulder + 4}`} fill="none" stroke="#3b3b3b" strokeWidth={5} />
          <circle cx={0} cy={shoulder + 62} r={9} fill="#9aa4ad" stroke={INK} strokeWidth={3} />
          <rect x={18} y={shoulder + 40} width={18} height={6} fill="#d33" />
        </>
      )}
      {L.dress === 'shirt-shorts' && <path d={`M -10 ${shoulder} L 0 ${shoulder + 14} L 10 ${shoulder}`} fill="none" stroke={INK} strokeWidth={3} />}
    </g>
  );

  const sleeve = L.dress === 'coat' ? L.main : L.dress === 'sari' ? skin : L.main;
  const armLen = child ? 82 : 108;
  const arms = [
    <Arm key="b" x={-torsoW / 2 + 4} y={shoulder + 12} len={armLen} angle={armL - armSwing} sleeve={sleeve} skin={skin} side={1} />,
    <Arm key="f" x={torsoW / 2 - 4} y={shoulder + 12} len={armLen} angle={armR + armSwing} sleeve={sleeve} skin={skin} side={-1} />,
  ];

  // ---- head ----
  const eyeY = headY + 4;
  const eyeOpen = Math.max(0.08, 1 - blink);
  const head = (
    <g transform={`rotate(${headTilt * 57.3} 0 ${headY + r})`}>
      {L.cover && <path d={`M ${-r - 10} ${headY + r + 8} C ${-r - 18} ${headY - r - 20}, ${r + 18} ${headY - r - 20}, ${r + 10} ${headY + r + 8} Z`} fill={L.cover} stroke={INK} strokeWidth={SW} />}
      <circle cx={0} cy={headY} r={r} fill={skin} stroke={INK} strokeWidth={SW} />
      {/* hair */}
      {!L.cover && who !== 'salma' && <path d={`M ${-r} ${headY - 4} C ${-r} ${headY - r - 14}, ${r} ${headY - r - 14}, ${r} ${headY - 4} C ${r * 0.4} ${headY - r * 0.55}, ${-r * 0.4} ${headY - r * 0.55}, ${-r} ${headY - 4} Z`} fill={L.hair} stroke={INK} strokeWidth={SW - 1} />}
      {who === 'salma' && (
        <>
          <path d={`M ${-r} ${headY} C ${-r} ${headY - r - 10}, ${r} ${headY - r - 10}, ${r} ${headY} C ${r * 0.5} ${headY - r * 0.6}, ${-r * 0.5} ${headY - r * 0.6}, ${-r} ${headY} Z`} fill={L.hair} stroke={INK} strokeWidth={SW - 1} />
          <circle cx={-r * 0.75 * facing} cy={headY - r * 0.55} r={20} fill={L.hair} stroke={INK} strokeWidth={SW - 1} />
        </>
      )}
      {L.cover && <path d={`M ${-r * 0.92} ${headY - r * 0.35} C ${-r * 0.5} ${headY - r * 0.75}, ${r * 0.5} ${headY - r * 0.75}, ${r * 0.92} ${headY - r * 0.35}`} fill="none" stroke={L.grey ? L.hair : L.hair} strokeWidth={9} />}
      {L.cover && <path d={`M ${-r - 4} ${headY + 6} C ${-r - 6} ${headY - r - 12}, ${r + 6} ${headY - r - 12}, ${r + 4} ${headY + 6}`} fill="none" stroke={L.cover} strokeWidth={16} />}
      {L.cover && <path d={`M ${-r - 4} ${headY + 6} C ${-r - 6} ${headY - r - 12}, ${r + 6} ${headY - r - 12}, ${r + 4} ${headY + 6}`} fill="none" stroke={INK} strokeWidth={3} transform={`translate(0 -8)`} opacity={0.5} />}
      {/* face (shifted toward facing direction) */}
      <g transform={`translate(${facing * 6} 0)`}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={s * 18} cy={eyeY} rx={7} ry={9 * eyeOpen} fill={INK} />
            {eyeOpen > 0.5 && <circle cx={s * 18 + 2} cy={eyeY - 3} r={2.2} fill="#fff" />}
            <path d={`M ${s * 10} ${eyeY - 17 + (sick ? 2 : 0)} L ${s * 27} ${eyeY - 19 - (sick ? -4 : 0)}`} stroke={L.grey ? '#888' : INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        {L.grey && <path d={`M -32 ${eyeY + 16} q 6 4 12 0 M 20 ${eyeY + 16} q 6 4 12 0`} stroke="#8a5a40" strokeWidth={2} fill="none" />}
        <path d={`M 0 ${eyeY + 6} q ${facing * 6} 10 0 14`} stroke="#8a5238" strokeWidth={3} fill="none" />
        {sick && [-1, 1].map((s) => <ellipse key={s} cx={s * 28} cy={eyeY + 22} rx={10} ry={6} fill="#e0605a" opacity={0.45} />)}
        {sick && [0, 1].map((k) => (
          // sweat drops on the forehead
          <path key={k} d={`M ${-30 + k * 52} ${headY - r * 0.45 + k * 10} q 7 12 0 16 q -7 -4 0 -16 Z`} fill="#7cc9ff" stroke={INK} strokeWidth={2} />
        ))}
        {L.mustache && <path d={`M -16 ${eyeY + 27} q 16 -9 32 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {mouth > 0.08 ? (
          <ellipse cx={0} cy={eyeY + 35} rx={10 + mouth * 3} ry={2.5 + mouth * 9} fill="#5a1f1a" stroke={INK} strokeWidth={2.5} />
        ) : (
          <path d={`M -12 ${eyeY + 33} q 12 ${sick ? -4 : 6 + smile * 6} 24 0`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale * facing} ${scale})`}>
      <ellipse cx={0} cy={2} rx={child ? 42 : 56} ry={10} fill="#000" opacity={0.18} />
      {arms[0]}
      {legs}
      {torso}
      {arms[1]}
      {head}
    </g>
  );
};

/** Speech bubble with a tail pointing at the speaker's head. */
export const Bubble: React.FC<{text: string; x: number; y: number; tailX: number; tailY: number; appear: number}> = ({text, x, y, tailX, tailY, appear}) => {
  // wrap Bangla text into lines of ~26 characters on word boundaries
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 26 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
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
