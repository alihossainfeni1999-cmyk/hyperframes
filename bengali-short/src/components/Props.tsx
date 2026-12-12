import React from 'react';

/** Stainless-steel plate with plain rice, salt and a green chili. Origin = plate centre. */
export const RicePlate: React.FC<{scale?: number; tear?: number}> = ({scale = 1, tear = 0}) => (
  <g transform={`scale(${scale})`}>
    <ellipse cx={4} cy={22} rx={250} ry={72} fill="#000" opacity={0.28} />
    <ellipse cx={0} cy={0} rx={250} ry={72} fill="#9ea3a8" />
    <ellipse cx={0} cy={-3} rx={242} ry={66} fill="#d6dade" />
    <ellipse cx={0} cy={0} rx={190} ry={48} fill="#b9bec3" />
    <ellipse cx={0} cy={2} rx={186} ry={44} fill="#c9ced2" />
    <path d="M -200 -20 Q -120 -62 0 -62" stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
    {/* rice mound */}
    <path d="M -110 12 C -100 -50 -30 -62 20 -56 C 80 -52 112 -26 118 12 C 70 30 -50 30 -110 12 Z" fill="#f3efe4" />
    <path d="M -90 8 C -70 -30 -20 -44 20 -42" stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
    {Array.from({length: 46}).map((_, i) => {
      const a = (i * 137.5) % 360, rr = 20 + ((i * 53) % 70);
      const x = Math.cos((a * Math.PI) / 180) * rr * 1.1, y = -8 + Math.sin((a * Math.PI) / 180) * rr * 0.36;
      return <ellipse key={i} cx={x} cy={y} rx={6} ry={2.2} fill="#fffdf5" stroke="#d8d1bf" strokeWidth={0.7} transform={`rotate(${(i * 37) % 180} ${x} ${y})`} />;
    })}
    {/* salt */}
    <path d="M 128 16 C 134 -2 160 -4 172 12 C 160 22 140 24 128 16 Z" fill="#fbfbfb" stroke="#d9d9d9" />
    {Array.from({length: 10}).map((_, i) => <circle key={i} cx={134 + (i * 7) % 36} cy={10 + (i * 5) % 9} r={1.4} fill="#e6e6e6" />)}
    {/* green chili */}
    <path d="M -168 6 C -150 -4 -128 18 -100 24 C -92 26 -88 30 -84 36" stroke="#3a8a2c" strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M -168 6 C -150 -4 -128 18 -100 24" stroke="#79c45f" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    <path d="M -172 4 l -10 -8" stroke="#2c5a1f" strokeWidth={6} strokeLinecap="round" />
    {tear > 0 && tear < 1 && (
      <g>
        <g transform={`translate(0 ${-430 + tear * tear * 440}) scale(1.7)`}>
          <path d="M 0 -16 C 10 0 11 14 0 16 C -11 14 -10 0 0 -16 Z" fill="#cfeaff" opacity={0.95} stroke="#8cc3ee" strokeWidth={1.5} />
          <path d="M 0 -60 L 0 -18" stroke="#cfeaff" strokeWidth={3} opacity={0.35} />
        </g>
      </g>
    )}
    {tear >= 1 && (
      <g>
        <ellipse cx={0} cy={18} rx={12 + (tear - 1) * 40} ry={4 + (tear - 1) * 10} fill="#cfeaff" opacity={Math.max(0, 0.8 - (tear - 1) * 0.6)} />
        <ellipse cx={0} cy={18} rx={6} ry={2} fill="#e8f5ff" opacity={0.8} />
      </g>
    )}
  </g>
);

/** Dry bread piece (also drawn inside the hand rig). Origin = centre. */
export const Bread: React.FC<{scale?: number; rot?: number}> = ({scale = 1, rot = 0}) => (
  <g transform={`scale(${scale}) rotate(${rot})`}>
    <ellipse cx={4} cy={26} rx={64} ry={10} fill="#000" opacity={0.25} />
    <path d="M -56 2 C -50 -26 44 -30 58 -4 C 64 18 50 30 24 28 L -36 30 C -58 24 -64 12 -56 2 Z" fill="#c9a06a" stroke="#8d6a3a" strokeWidth={3} />
    <path d="M -34 -6 q 12 -8 24 0 M 8 -10 q 12 -8 24 0" stroke="#e5c791" strokeWidth={4} fill="none" strokeLinecap="round" />
    {[[-18, 12], [16, 14], [-2, 6], [34, 8], [-40, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="#8d6a3a" opacity={0.8} />)}
  </g>
);

export const WaterBottle: React.FC = () => (
  <g>
    <ellipse cx={0} cy={4} rx={26} ry={7} fill="#000" opacity={0.3} />
    <path d="M -22 0 L -22 -120 Q -22 -140 -10 -148 L -10 -170 L 10 -170 L 10 -148 Q 22 -140 22 -120 L 22 0 Z" fill="#a9d4ee" opacity={0.55} stroke="#d8eefa" strokeWidth={2} />
    <rect x={-22} y={-90} width={44} height={46} fill="#2f6f9e" opacity={0.7} />
    <rect x={-9} y={-186} width={18} height={18} rx={3} fill="#3d7fae" />
    <path d="M -22 -50 L 22 -50" stroke="#fff" strokeWidth={2} opacity={0.6} />
    <path d="M -14 -30 L -14 -120" stroke="#fff" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
  </g>
);
