// Exports the reusable character rigs as standalone SVG sheets (expressions, visemes, poses).
//   npx tsx scripts/export-sheets.tsx
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import {Person, RAFIQ, MOTHER, Look, Pose} from '../src/characters/rig';
import {RAFIQ_EXPR, MOTHER_EXPR, E0} from '../src/characters/expressions';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const base = (expr: any, extra: Partial<Pose> = {}): Pose => ({
  armR: {a1: -20, a2: 80}, armL: {a1: -20, a2: 80}, expr, blink: 0, yaw: 0, ...extra,
});

function sheet(look: Look, exprs: Record<string, any>, dir: string, file: string, title: string) {
  const names = Object.keys(exprs);
  const cellW = 520, cellH = 640, cols = 4;
  const visemes = ['rest', 'closed', 'open vowel', 'wide', 'rounded', 'teeth', 'labial'];
  const items: React.ReactNode[] = [];
  let i = 0;
  const cell = (label: string, node: React.ReactNode) => {
    const x = (i % cols) * cellW, y = 90 + Math.floor(i / cols) * cellH; i++;
    items.push(<g key={label + i} transform={`translate(${x} ${y})`}>
      <rect x={8} y={8} width={cellW - 16} height={cellH - 16} rx={18} fill="#232a33" stroke="#3a4552" />
      {node}
      <text x={cellW / 2} y={cellH - 28} textAnchor="middle" fontFamily="sans-serif" fontSize={26} fill="#e8edf2">{label}</text>
    </g>);
  };
  // head close-ups per expression (crop of the rig)
  for (const n of names) {
    cell(`expression: ${n}`, <svg x={8} y={8} width={cellW - 16} height={cellH - 70} viewBox="-190 -640 380 420" overflow="hidden"><Person look={look} pose={base(exprs[n])} time={1} x={0} y={0} /></svg>);
  }
  // visemes (talking mouth shapes)
  visemes.forEach((v, k) => cell(`viseme ${k}: ${v}`, <svg x={8} y={8} width={cellW - 16} height={cellH - 70} viewBox="-190 -640 380 420" overflow="hidden"><Person look={look} pose={base(exprs[names[1]], {viseme: k, mouth: 80})} time={1} x={0} y={0} /></svg>));
  // full-body seated + three-quarter
  cell('seated, front view', <svg x={8} y={8} width={cellW - 16} height={cellH - 70} viewBox="-330 -640 660 760" overflow="hidden"><Person look={look} pose={base(exprs[names[1]])} time={1} x={0} y={0} /></svg>);
  cell('three-quarter turn (yaw 0.6)', <svg x={8} y={8} width={cellW - 16} height={cellH - 70} viewBox="-330 -640 660 760" overflow="hidden"><Person look={look} pose={base(exprs[names[1]], {yaw: 0.6, headTilt: 5})} time={1} x={0} y={0} /></svg>);
  const rows = Math.ceil(i / cols);
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={cellW * cols} height={90 + rows * cellH} viewBox={`0 0 ${cellW * cols} ${90 + rows * cellH}`}>
      <rect width="100%" height="100%" fill="#10151b" />
      <text x={30} y={58} fontFamily="sans-serif" fontSize={40} fontWeight={700} fill="#fff">{title}</text>
      {items}
    </svg>);
  fs.mkdirSync(path.join(root, dir), {recursive: true});
  fs.writeFileSync(path.join(root, dir, file), svg);
  console.log('wrote', path.join(dir, file), Math.round(svg.length / 1024) + ' KB');
}

sheet(RAFIQ, RAFIQ_EXPR, 'assets/characters/rafiq', 'rafiq_sheet.svg', 'Rafiq — reusable SVG rig (expressions · visemes · poses)');
sheet(MOTHER, MOTHER_EXPR, 'assets/characters/mother', 'mother_sheet.svg', 'Mother — reusable SVG rig (expressions · visemes · poses)');

// single-expression full-body SVGs
for (const [look, ex, dir, nm] of [[RAFIQ, RAFIQ_EXPR, 'assets/characters/rafiq', 'rafiq'], [MOTHER, MOTHER_EXPR, 'assets/characters/mother', 'mother']] as const) {
  const svg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={660} height={760} viewBox="-330 -640 660 760"><Person look={look} pose={base((ex as any)[Object.keys(ex)[1]])} time={1} x={0} y={0} /></svg>);
  fs.writeFileSync(path.join(root, dir, `${nm}_seated_front.svg`), svg);
}
