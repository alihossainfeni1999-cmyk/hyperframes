import { E, registerShot, mood, glow, alpha, shade, text, FONTS, linGrad, rr, seg, circle } from '/engine/core.js';
import { drawFigure, POSES, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { RAFI, FUTURE, TOTON, NILA, STRANGER, MAA, HARI } from './cast.js';

// faceless: paint the head dark after drawing (the stranger's face stays hidden)
export function hideFace(g, o) { const [hx, hy, r] = headPos(o); circle(g, hx, hy, r * 0.96, '#05070d'); }
// torn hoodie: jagged rips + dirt on the torso
export function tears(g, o) { const s = o.s ?? 1, f = o.facing ?? 1, p = o.pose || POSES.stand; const x = o.x, y = o.y;
  g.save(); g.strokeStyle = '#1a0806'; g.lineWidth = 3 * s; g.lineCap = 'round';
  for (const [a, b, c] of [[[-4, -160], [6, -150], [-2, -140]], [[4, -128], [12, -120], [6, -112]]]) { g.beginPath(); g.moveTo(x + a[0] * f * s, y + a[1] * s); g.lineTo(x + b[0] * f * s, y + b[1] * s); g.lineTo(x + c[0] * f * s, y + c[1] * s); g.stroke(); }
  g.restore(); }

function bg(g, t) {
  const M = mood('night');
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [M.dark, M.wall, M.dark]); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#7fb2ff', 0.05); g.lineWidth = 1; for (let x = 0; x < E.W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); } for (let y = 0; y < E.H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); }
  return M;
}
const CH = [
  { o: RAFI, name: 'রাফি', role: 'হিরো · ১৬ বছর', sig: 'লাল হুডি', col: '#d64a33', expr: 'determined', pose: 'relaxed' },
  { o: FUTURE, name: 'আরেক রাফি', role: 'ভবিষ্যৎ থেকে?', sig: 'ছেঁড়া হুডি', col: '#8e2f24', expr: 'scared', pose: 'reach' },
  { o: TOTON, name: 'টোটন', role: 'সবচেয়ে কাছের বন্ধু', sig: 'সবুজ টুপি', col: '#3fb950', expr: 'happy', pose: 'phone' },
  { o: NILA, name: 'নীলা', role: 'রহস্যময় নতুন মেয়ে', sig: 'নীল জামা', col: '#3a6ea5', expr: 'smirk', pose: 'crossArms' },
  { o: STRANGER, name: 'কালো কোটের লোক', role: 'অজানা', sig: 'ট্রেঞ্চ কোট + হ্যাট', col: '#9aa4c0', expr: 'neutral', pose: 'stand' },
  { o: MAA, name: 'টোটনের মা', role: 'পার্শ্ব চরিত্র', sig: 'বেগুনি জামা', col: '#7a5a8a', expr: 'confused', pose: 'relaxed' },
  { o: HARI, name: 'হরিপদ মিস্ত্রি', role: '৩০ বছর আগে হারানো', sig: 'চশমা', col: '#c8a46a', expr: 'thinking', pose: 'think' },
];
registerShot('sheet1', { draw(g) {
  const M = bg(g);
  text(g, '৩:৩৩ — চরিত্র পরিচিতি', E.W / 2, 70, { size: 58, color: '#ffc15a', glow: 20, glowColor: 'rgba(255,170,60,.6)' });
  const n = CH.length, gap = E.W / n;
  CH.forEach((c, i) => { const x = gap * (i + 0.5), GY = 720;
    glow(g, x, GY - 140, 220, c.col, 0.22); FX.pool(g, x, GY + 6, 110, 18, '#ffffff', 0.12);
    const o = { x, y: GY, s: 1.75, facing: 1, outfit: c.o, pose: POSES[c.pose], expr: c.expr, rim: { color: M.rim, dir: [-0.7, -0.6] } };
    drawFigure(g, o); if (c.o.faceless) hideFace(g, o); if (c.o.torn) tears(g, o);
    if (i === 2) { /* phone glow */ }
    text(g, c.name, x, GY + 80, { size: 40, color: '#eef2ff' });
    text(g, c.role, x, GY + 130, { size: 26, color: '#9aa8d0', font: FONTS.ui, weight: 800 });
    rr(g, x - 95, GY + 160, 190, 44, 22); g.fillStyle = alpha(c.col, 0.9); g.fill();
    text(g, c.sig, x, GY + 183, { size: 24, color: '#ffffff', font: FONTS.ui, weight: 900 });
  });
} });
// expressions + close-ups
registerShot('sheet2', { draw(g) {
  const M = bg(g);
  text(g, 'মুখের অভিব্যক্তি ও ক্লোজ-আপ', E.W / 2, 70, { size: 54, color: '#ffc15a', glow: 20, glowColor: 'rgba(255,170,60,.6)' });
  const rows = [
    [RAFI, 'রাফি', ['neutral', 'surprised', 'scared', 'shocked', 'determined', 'sad']],
    [NILA, 'নীলা', ['smile', 'smirk', 'worried', 'neutral', 'thinking', 'angry']],
    [TOTON, 'টোটন', ['happy', 'joy', 'scared', 'shocked', 'smirk', 'nervous']],
  ];
  const names = { neutral: 'স্বাভাবিক', surprised: 'অবাক', scared: 'ভয়', shocked: 'হতভম্ব', determined: 'দৃঢ়', sad: 'দুঃখ', smile: 'হাসি', smirk: 'রহস্যময় হাসি', worried: 'চিন্তিত', thinking: 'ভাবনা', angry: 'রাগ', happy: 'খুশি', joy: 'আনন্দ', nervous: 'নার্ভাস' };
  rows.forEach(([o, nm, ex], r) => { const y = 230 + r * 265;
    text(g, nm, 120, y, { size: 40, color: '#eef2ff' });
    ex.forEach((e, k) => { const x = 330 + k * 175; bigFace(g, x, y - 10, 62, { outfit: o, expr: e, rimColor: M.rim, rimSide: -1 });
      text(g, names[e], x, y + 128, { size: 22, color: '#9aa8d0', font: FONTS.ui, weight: 800 }); });
  });
  // hero close-ups on the right
  bigFace(g, 1560, 420, 170, { outfit: FUTURE, expr: 'scared', rimColor: '#ff6a4a', rimSide: 1 });
  text(g, 'আরেক রাফি — ক্লোজ-আপ', 1560, 135, { size: 30, color: '#eef2ff' });
  g.save(); bigFace(g, 1560, 860, 120, { outfit: STRANGER, expr: 'neutral', rimColor: '#9fc4ff', rimSide: -1 }); circle(g, 1560, 860, 114, '#05070d'); g.restore();
  text(g, 'কালো কোটের লোক — মুখ সবসময় অন্ধকারে', 1560, 1030, { size: 26, color: '#9aa8d0', font: FONTS.ui, weight: 800 });
} });
