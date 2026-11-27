// engine/person2d.js — "normal" cartoon humans (Bangla cartoon kit look): skin, hair, faces, clothes.
// Same pose skeleton as rig2d (POSES), so posesAt / walkPose / breathe all work. Used by drawFigure when outfit.human.
// outfit (human) = { human: true, skin, hair: 'short'|'curly'|'side'|'bun'|'grey'|'bald'|'none', hairColor,
//   beard: 'mustache'|'grey'|'full'|null, top: 'shirt'|'tshirt'|'polo'|'genji'|'panjabi'|'saree'|'uniform'|'coat'|'hoodie',
//   topColor, pattern: 'check'|'stripe'|null, patColor, sleeves: 'short'|'long', lower: 'lungi'|'pants'|'shorts'|'pajama',
//   lowerColor, gamcha: colour, head: 'tupi'|'police'|'headband'|null, headColor, glasses, bindi, bangles, backpack: colour,
//   stethoscope, scarf, color2 (saree border), blouse, kid, feet: 'sandal'|'shoe'|'bare', shoeColor }
import { S, lerp, clamp, seg, circle, poly, rr, alpha, shade, mix } from './core.js';

const OL = '#2a1b14';                       // outline colour (thin, comic style like the sheets)
const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
const add = (a, n, k) => [a[0] + n[0] * k, a[1] + n[1] * k];
const lp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function limb(g, pts, w, col, sil) { if (sil) { seg(g, pts, w + 3, sil); return; } seg(g, pts, w + 4.5, OL); seg(g, pts, w, col); }
function shape(g, pts, col, sil, ol = 2.4) { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); g.fillStyle = sil || col; g.fill(); if (!sil && ol) { g.lineJoin = 'round'; g.strokeStyle = OL; g.lineWidth = ol; g.stroke(); } }
function pattern(g, pts, kind, col, step = 11) {
  if (!kind) return; g.save(); g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); g.clip();
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, y0 = Math.min(...ys) - 4, y1 = Math.max(...ys) + 4;
  g.fillStyle = col;
  if (kind === 'check') { for (let y = y0; y < y1; y += step) g.fillRect(x0, y, x1 - x0, step * 0.32); g.globalAlpha *= 0.75; for (let x = x0; x < x1; x += step) g.fillRect(x, y0, step * 0.32, y1 - y0); }
  else for (let y = y0; y < y1; y += step) g.fillRect(x0, y, x1 - x0, step * 0.38);
  g.restore();
}
export const SKIN = { light: '#dcaa80', mid: '#c68c60', tan: '#b07650', dark: '#94603e' };

// ---------- side / 3-4 view body on the pose skeleton (facing +x) ----------
export function personParts(g, o, p, of, pass, silCol) {
  const sil = pass === 'sil' ? silCol : null;
  const skin = of.skin || SKIN.mid, skinFar = shade(skin, -0.22);
  const top = of.top || 'shirt', tc = of.topColor || '#4a7ab8', tcFar = shade(tc, -0.25);
  const lower = of.lower || 'pants', lc = of.lowerColor || '#2a3450';
  const longSl = of.sleeves ? of.sleeves === 'long' : ['panjabi', 'uniform', 'coat', 'hoodie'].includes(top) || (top === 'shirt' && of.longSleeves);
  const noSl = top === 'genji';
  const legW = 17, armW = 13.5, H = p.head;
  const foot = (k, f, far) => { const c = of.feet === 'shoe' ? (of.shoeColor || '#f2efe8') : of.feet === 'bare' ? (far ? skinFar : skin) : (far ? skinFar : skin);
    limb(g, [f, [f[0] + 15, f[1] - 1]], 11, c, sil); if (!sil && of.feet !== 'bare') { seg(g, [[f[0] - 6, f[1] + 4], [f[0] + 20, f[1] + 4]], 4, of.feet === 'shoe' ? '#d8d0c4' : '#5a3a24'); } };
  // --- far arm + far leg
  const legCol = (far) => lower === 'pants' || lower === 'pajama' ? (far ? shade(lower === 'pajama' ? (of.lowerColor || '#ece6da') : lc, -0.25) : (lower === 'pajama' ? (of.lowerColor || '#ece6da') : lc)) : (far ? skinFar : skin);
  limb(g, [p.hip, p.kB, p.fB], legW - 1, legCol(true), sil); if (lower === 'shorts') limb(g, [p.hip, lp(p.hip, p.kB, 1.05)], legW + 3, shade(lc, -0.25), sil);
  foot(p.kB, p.fB, true);
  if (of.backpack) { const n = nrm(p.sh, p.hip); shape(g, [add(p.sh, n, -14), add(p.sh, n, -38), add(lp(p.sh, p.hip, 0.85), n, -40), add(lp(p.sh, p.hip, 0.85), n, -14)].map((q) => [q[0] - 4, q[1] + 4]), of.backpack, sil); }
  limb(g, [p.sh, p.eB, p.hB], armW - 1, skinFar, sil);
  if (!noSl) limb(g, longSl ? [p.sh, p.eB, lp(p.eB, p.hB, 0.82)] : [p.sh, lp(p.sh, p.eB, 0.85)], armW + 4, top === 'saree' ? shade(of.blouse || '#2f8a4a', -0.25) : top === 'coat' ? '#d8d6e0' : tcFar, sil);
  hand(g, p.eB, p.hB, 7.5, skinFar, sil);
  // --- near leg
  limb(g, [p.hip, p.kF, p.fF], legW, legCol(false), sil); if (lower === 'shorts') limb(g, [p.hip, lp(p.hip, p.kF, 1.05)], legW + 4, lc, sil);
  foot(p.kF, p.fF, false);
  // --- lungi / saree skirt over both legs
  if (lower === 'lungi' || top === 'saree') {
    const k = top === 'saree' ? 0.9 : 0.74, bF = lp(p.kF, p.fF, k), bB = lp(p.kB, p.fB, k), [hx, hy] = p.hip;
    const xl = Math.min(bF[0], bB[0], hx) - 14, xr = Math.max(bF[0], bB[0], hx) + 14, yb = Math.max(bF[1], bB[1]);
    const col = top === 'saree' ? (of.topColor || '#c8302a') : lc, pts = [[hx - 19, hy - 10], [hx + 19, hy - 10], [xr + 2, yb], [xl - 2, yb]];
    shape(g, pts, col, sil);
    if (!sil) { if (top === 'saree') { g.fillStyle = of.color2 || '#f2c21a'; g.fillRect(xl, yb - 10, xr - xl + 2, 7); seg(g, [[hx + 4, hy], [lerp(hx, xr, 0.6), yb - 4]], 2, alpha(shade(col, -0.35), 0.7)); }
      else { pattern(g, pts, of.lowerPattern === 'plain' ? null : 'check', alpha(shade(col, -0.38), 0.55), 12); seg(g, [[hx - 18, hy - 8], [hx + 18, hy - 8]], 5, shade(col, -0.25)); poly(g, [[hx + 6, hy - 9], [hx + 16, hy - 9], [hx + 12, hy + 14]], shade(col, -0.3)); seg(g, [[hx + 2, hy - 4], [lerp(hx, xr, 0.5), yb - 4]], 1.8, alpha(shade(col, -0.45), 0.6)); } }
  }
  // --- torso
  const n = nrm(p.sh, p.hip), sw = 24, hw = 22, ext = top === 'panjabi' ? 52 : top === 'coat' ? 48 : top === 'genji' ? 6 : 12;
  const bot = add(p.hip, [p.hip[0] - p.sh[0], p.hip[1] - p.sh[1]].map(v => v / Math.hypot(p.hip[0] - p.sh[0], p.hip[1] - p.sh[1])), ext);
  const tpts = [add(p.sh, n, sw), add(lp(p.sh, p.hip, 0.15), n, sw + 1), add(bot, n, hw + (ext > 30 ? 6 : 0)), add(bot, n, -hw - (ext > 30 ? 6 : 0)), add(lp(p.sh, p.hip, 0.15), n, -sw - 1), add(p.sh, n, -sw)];
  limb(g, [p.sh, [H[0] - 2, H[1] + 18]], 12, skin, sil);                                   // neck
  if (top === 'saree') { shape(g, tpts, of.blouse || '#2f8a4a', sil);
    if (!sil) { const pal = [add(p.sh, n, -sw + 2), add(p.sh, n, -sw + 18), add(lp(p.sh, p.hip, 1.02), n, sw), add(lp(p.sh, p.hip, 1.02), n, sw - 22)]; shape(g, pal, of.topColor || '#c8302a', null, 2); seg(g, [pal[1], pal[2]], 4, of.color2 || '#f2c21a'); } }
  else { const col = top === 'coat' ? '#f2f0f4' : tc; shape(g, tpts, col, sil);
    if (!sil) { g.save(); g.beginPath(); g.moveTo(...tpts[0]); for (const q of tpts.slice(1)) g.lineTo(...q); g.closePath(); g.clip(); g.fillStyle = alpha('#000', 0.13); g.beginPath(); g.moveTo(...add(p.sh, n, -sw)); g.lineTo(...add(p.sh, n, -sw + 12)); g.lineTo(...add(bot, n, -hw + 12)); g.lineTo(...add(bot, n, -hw - 8)); g.fill(); g.restore(); }
    if (!sil) { pattern(g, tpts, of.pattern, of.patColor || alpha(shade(col, -0.35), 0.5), of.pattern === 'stripe' ? 12 : 10);
      if (['shirt', 'polo', 'uniform', 'coat', 'panjabi'].includes(top)) { const c1 = add(p.sh, n, 8), c2 = add(p.sh, n, -6); shape(g, [c2, [p.sh[0] + 4, p.sh[1] + 12], c1, [p.sh[0] + 2, p.sh[1] - 3]], shade(col, 0.12), null, 1.6);
        const pl0 = lp(p.sh, p.hip, 0.12), pl1 = top === 'panjabi' ? lp(p.sh, p.hip, 0.55) : bot; seg(g, [add(pl0, n, 3), add(pl1, n, 3)], 1.6, alpha(OL, 0.5)); for (let i = 0; i < 3; i++) circle(g, ...add(lp(pl0, pl1, 0.15 + i * 0.3), n, 6), 1.8, alpha(OL, 0.6)); }
      if (top === 'coat') { shape(g, [add(lp(p.sh, p.hip, 0.1), n, -4), add(lp(p.sh, p.hip, 0.1), n, 10), add(lp(p.sh, p.hip, 1.0), n, 8), add(lp(p.sh, p.hip, 1.0), n, -6)], of.topColor || '#5ab8a0', null, 1.4); }
      if (top === 'uniform') { seg(g, [add(p.hip, n, -hw), add(p.hip, n, hw)], 6, '#1a1a22'); rr(g, p.hip[0] - 4, p.hip[1] - 4, 8, 8, 2); g.fillStyle = '#c8a040'; g.fill(); circle(g, ...add(lp(p.sh, p.hip, 0.3), n, 10), 4, '#c8a040'); }
      if (top === 'hoodie') { seg(g, [add(lp(p.sh, p.hip, 0.05), n, 4), add(lp(p.sh, p.hip, 0.45), n, 6)], 2, '#f2efe8'); }
      if (of.stethoscope) { g.strokeStyle = '#2a2a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(...add(p.sh, n, -10)); g.quadraticCurveTo(...add(lp(p.sh, p.hip, 0.5), n, 0), ...add(lp(p.sh, p.hip, 0.35), n, 14)); g.stroke(); circle(g, ...add(lp(p.sh, p.hip, 0.35), n, 14), 5, '#8a8a94'); } }
  }
  // gamcha round the neck, ends hanging in front
  if (of.gamcha) { const c = of.gamcha; limb(g, [add(p.sh, n, -14), [p.sh[0] + 2, p.sh[1] - 4], add(p.sh, n, 16)], 10, c, sil);
    const e0 = add(p.sh, n, 13), e1 = add(lp(p.sh, p.hip, 0.55), n, 16); const gp = [add(e0, [1, 0], -6), add(e0, [1, 0], 6), add(e1, [1, 0], 6), add(e1, [1, 0], -6)]; shape(g, gp, c, sil, 2);
    if (!sil) { pattern(g, gp, 'check', alpha('#ffffff', 0.45), 7); } }
  if (of.backpack && !sil) { seg(g, [add(p.sh, n, -6), add(lp(p.sh, p.hip, 0.8), n, -2)], 4, shade(of.backpack, -0.3)); }
  // --- near arm
  limb(g, [p.sh, p.eF, p.hF], armW, skin, sil);
  if (!noSl) limb(g, longSl ? [p.sh, p.eF, lp(p.eF, p.hF, 0.82)] : [p.sh, lp(p.sh, p.eF, 0.85)], armW + 4, top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : tc, sil);
  if (of.bangles && !sil) { const b = lp(p.eF, p.hF, 0.82); seg(g, [add(b, nrm(p.eF, p.hF), -7), add(b, nrm(p.eF, p.hF), 7)], 3, '#e8b040'); }
  hand(g, p.eF, p.hF, 8.5, skin, sil);
  // --- head
  headSide(g, H[0] + 2, H[1] - 6 - (of.kid ? 6 : 0), of.kid ? 36 : 31, of, o, sil);
}

function hand(g, e, h, r, col, sil, side = 1) { const d = [h[0] - e[0], h[1] - e[1]], L = Math.hypot(...d) || 1, u = [d[0] / L, d[1] / L], c = [h[0] + u[0] * r * 0.4, h[1] + u[1] * r * 0.4];
  if (sil) { circle(g, c[0], c[1], r * 1.15, sil); return; }
  g.fillStyle = col; g.strokeStyle = OL; g.lineWidth = 1.8; g.beginPath(); g.ellipse(c[0], c[1], r * 0.95, r * 1.15, Math.atan2(u[1], u[0]) + Math.PI / 2, 0, 7); g.fill(); g.stroke();
  const tx = c[0] + u[1] * r * 0.62 * side - u[0] * r * 0.3, ty = c[1] - u[0] * r * 0.62 * side - u[1] * r * 0.3; g.beginPath(); g.ellipse(tx, ty, r * 0.28, r * 0.45, Math.atan2(u[1], u[0]), 0, 7); g.fill(); g.stroke();
  g.strokeStyle = alpha(OL, 0.45); g.lineWidth = 1.2; g.beginPath(); g.moveTo(c[0] - u[1] * r * 0.3 + u[0] * r * 0.4, c[1] + u[0] * r * 0.3 + u[1] * r * 0.4); g.lineTo(c[0] + u[0] * r * 1.0, c[1] + u[1] * r * 1.0); g.stroke(); }
// ---------- heads ----------
function hairCol(of) { return of.hairColor || (of.hair === 'grey' ? '#d8d4cc' : '#1c1614'); }
export function headSide(g, x, y, r, of, o = {}, sil = null) {
  const skin = of.skin || SKIN.mid, hc = hairCol(of), expr = o.expr || 'neutral';
  if (of.hair === 'bun') circle(g, x - r * 0.85, y - r * 0.25, r * 0.42, sil || hc);
  if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.fillStyle = sil || hc; g.beginPath(); g.ellipse(x - r * 0.12, y - r * 0.08, r * 1.0, r * 1.02, 0, 0, 7); g.fill(); }
  // face
  g.fillStyle = sil || skin; g.beginPath(); g.ellipse(x + r * 0.06, y + r * 0.06, r * 0.92, r * 0.98, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(x + r * 0.35, y + r * 0.5, r * 0.55, r * 0.45, 0, 0, 7); g.fill();                  // jaw/chin forward
  if (sil) return;
  g.strokeStyle = OL; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x + r * 0.06, y + r * 0.06, r * 0.92, r * 0.98, 0, Math.PI * 0.05, Math.PI * 0.75); g.stroke();
  // nose
  g.fillStyle = skin; g.beginPath(); g.moveTo(x + r * 0.86, y - r * 0.05); g.quadraticCurveTo(x + r * 1.12, y + r * 0.28, x + r * 0.88, y + r * 0.3); g.fill(); g.stroke();
  // ear
  g.fillStyle = shade(skin, -0.08); g.beginPath(); g.ellipse(x - r * 0.28, y + r * 0.1, r * 0.13, r * 0.19, 0, 0, 7); g.fill(); g.lineWidth = 1.8; g.stroke();
  g.save(); g.beginPath(); g.ellipse(x + r * 0.06, y + r * 0.06, r * 0.92, r * 0.98, 0, 0, 7); g.clip(); g.fillStyle = alpha(shade(skin, -0.45), 0.22); g.beginPath(); g.ellipse(x - r * 0.7, y + r * 0.3, r * 0.55, r * 1.0, 0, 0, 7); g.fill(); g.restore();
  if (of.blush) { g.fillStyle = alpha('#e06a5a', 0.22); g.beginPath(); g.ellipse(x + r * 0.45, y + r * 0.3, r * 0.17, r * 0.1, 0, 0, 7); g.fill(); }
  if (of.age === 'old') { g.strokeStyle = alpha(shade(skin, -0.5), 0.6); g.lineWidth = 1.5; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + r * 0.45, y - r * 0.15 + i * r * 0.12, r * 0.4, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); } }
  // hair front
  if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.fillStyle = hc; g.beginPath(); g.moveTo(x - r * 0.95, y + r * 0.1); g.quadraticCurveTo(x - r * 0.9, y - r * 1.15, x + r * 0.2, y - r * 1.02);
    g.quadraticCurveTo(x + r * 0.95, y - r * 0.9, x + r * 0.9, y - r * 0.38); g.quadraticCurveTo(x + r * 0.4, y - r * 0.62, x + r * 0.05, y - r * 0.45); g.quadraticCurveTo(x - r * 0.15, y - r * 0.2, x - r * 0.15, y + r * 0.05); g.closePath(); g.fill();
    for (const [tx, ty] of [[0.55, -0.55], [0.3, -0.5], [0.72, -0.48]]) poly(g, [[x + r * (tx - 0.12), y + r * (ty - 0.12)], [x + r * (tx + 0.1), y + r * (ty - 0.1)], [x + r * (tx + 0.02), y + r * (ty + 0.14)]], hc);
    g.strokeStyle = alpha('#ffffff', of.hair === 'grey' ? 0.3 : 0.14); g.lineWidth = r * 0.08; g.beginPath(); g.arc(x - r * 0.1, y - r * 0.15, r * 0.75, Math.PI * 1.2, Math.PI * 1.55); g.stroke();
    if (of.hair === 'bun') for (let i = 0; i < 5; i++) circle(g, x - r * 0.85 + Math.cos(i * 1.2) * r * 0.42, y - r * 0.25 + Math.sin(i * 1.2) * r * 0.42, r * 0.07, '#fbf6e8');
    if (of.hair === 'curly') for (let i = 0; i < 6; i++) circle(g, x - r * 0.8 + i * r * 0.3, y - r * 0.92 + Math.abs(i - 2.5) * r * 0.06, r * 0.2, hc); }
  if (of.hair === 'bald') { g.fillStyle = hairCol({ hair: 'grey' }); g.beginPath(); g.ellipse(x - r * 0.5, y - r * 0.05, r * 0.2, r * 0.32, 0, 0, 7); g.fill(); g.fillStyle = alpha('#ffffff', 0.18); g.beginPath(); g.ellipse(x - r * 0.05, y - r * 0.7, r * 0.35, r * 0.14, -0.3, 0, 7); g.fill(); }
  // beard / mustache
  if (of.beard === 'grey' || of.beard === 'full') { const bc = of.beard === 'grey' ? '#e8e4dc' : hc; g.fillStyle = bc; g.beginPath(); g.moveTo(x - r * 0.25, y + r * 0.2); g.quadraticCurveTo(x - r * 0.1, y + r * 1.25, x + r * 0.55, y + r * 1.05); g.quadraticCurveTo(x + r * 0.9, y + r * 0.8, x + r * 0.85, y + r * 0.5); g.quadraticCurveTo(x + r * 0.5, y + r * 0.62, x + r * 0.2, y + r * 0.45); g.closePath(); g.fill(); }
  if (of.beard) { g.fillStyle = of.beard === 'grey' ? '#e8e4dc' : hc; g.beginPath(); g.ellipse(x + r * 0.66, y + r * 0.42, r * 0.28, r * 0.09, -0.1, 0, 7); g.fill(); }
  // eyes (3/4): near eye + far eye
  const blink = o.blink || expr === 'sleepy', look = o.look || [0.4, 0];
  for (const [ex, sc] of [[0.25, 0.8], [0.66, 0.9]]) eye(g, x + r * ex, y - r * 0.12, r * 0.17 * sc, expr, blink, look);
  brows(g, x + r * 0.45, y - r * 0.42, r, expr, hc);
  mouth(g, x + r * 0.6, y + r * 0.55, r * 0.75, expr, o.talk);
  if (of.glasses) { g.strokeStyle = '#2a2a30'; g.lineWidth = 2.4; for (const ex of [0.25, 0.66]) { rr(g, x + r * ex - r * 0.2, y - r * 0.3, r * 0.4, r * 0.32, 4); g.stroke(); } seg(g, [[x - r * 0.3, y - r * 0.15], [x + r * 0.05, y - r * 0.15]], 2, '#2a2a30'); }
  if (of.bindi) circle(g, x + r * 0.52, y - r * 0.42, r * 0.06, '#c8302a');
  headwear(g, x, y, r, of, 1);
}
function eye(g, x, y, r, expr, blink, look) {
  if (blink || expr === 'joy') { g.strokeStyle = OL; g.lineWidth = r * 0.45; g.lineCap = 'round'; g.beginPath(); if (expr === 'joy') g.arc(x, y + r * 0.4, r, Math.PI * 1.15, Math.PI * 1.85); else { g.moveTo(x - r, y); g.lineTo(x + r, y); } g.stroke(); return; }
  const big = ['surprised', 'shocked', 'scared', 'awe'].includes(expr) ? 1.22 : 1, half = ['sad', 'worried', 'determined', 'angry'].includes(expr);
  const rx = r * 0.82 * big, ry = r * (half ? 0.78 : 1.0) * big;
  g.save(); g.fillStyle = '#fbf8f2'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.clip();
  const ix = x + look[0] * r * 0.3, iy = y + look[1] * r * 0.25 + r * 0.08, ir = r * (big > 1 ? 0.5 : 0.62);
  circle(g, ix, iy, ir, '#5a3418'); circle(g, ix, iy, ir * 0.55, '#120a06'); circle(g, ix - ir * 0.35, iy - ir * 0.4, ir * 0.28, '#ffffff');
  g.restore();
  g.strokeStyle = OL; g.lineWidth = r * 0.3; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI * (half ? 1.0 : 1.08), Math.PI * (half ? 2.0 : 1.92)); g.stroke();
  if (half) { g.fillStyle = OL; g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); g.lineTo(x + rx, y - ry * 0.15); g.closePath(); g.globalAlpha *= 0; g.fill(); g.globalAlpha = 1; }
}
function brows(g, x, y, r, expr, hc) {
  const up = { surprised: -0.12, shocked: -0.16, scared: -0.1, worried: -0.05, awe: -0.1 }[expr] || 0;
  const tilt = { angry: 0.35, determined: 0.25, worried: -0.3, sad: -0.3, scared: -0.25, confused: 0.2 }[expr] || 0;
  g.strokeStyle = hc === '#d8d4cc' ? '#a8a49c' : '#1a1210'; g.lineWidth = r * 0.075; g.lineCap = 'round';
  for (const [dx, side] of [[-r * 0.2, -1], [r * 0.22, 1]]) { const y0 = y + up * r - tilt * side * r * 0.06, y1 = y + up * r + tilt * side * r * 0.06; g.beginPath(); g.moveTo(x + dx - r * 0.14, y0 + r * 0.02); g.quadraticCurveTo(x + dx, (y0 + y1) / 2 - r * 0.05, x + dx + r * 0.14, y1); g.stroke(); }
}
export function mouth(g, x, y, w, expr, talk = 0) {
  g.strokeStyle = OL; g.lineWidth = Math.max(2, w * 0.08); g.lineCap = 'round'; const h = w * 0.5;
  const open = (ww, hh) => { g.fillStyle = '#6a2a24'; g.beginPath(); g.ellipse(x, y, ww, hh, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(x, y + hh * 0.45, ww * 0.6, hh * 0.35, 0, 0, 7); g.fill(); };
  if (talk > 0.05) return open(w * 0.3, h * 0.25 + talk * h * 0.3);
  switch (expr) {
    case 'happy': case 'joy': { g.fillStyle = '#6a2a24'; g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.1); g.quadraticCurveTo(x, y + h * 0.95, x + w * 0.42, y - h * 0.1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fbf8f2'; g.fillRect(x - w * 0.32, y - h * 0.08, w * 0.64, h * 0.16); break; }
    case 'surprised': case 'awe': open(w * 0.16, h * 0.28); break;
    case 'shocked': case 'scared': open(w * 0.24, h * 0.42); break;
    case 'sad': case 'worried': case 'cry': g.beginPath(); g.arc(x, y + h * 0.45, w * 0.28, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); break;
    case 'angry': case 'determined': g.beginPath(); g.moveTo(x - w * 0.25, y + h * 0.05); g.lineTo(x + w * 0.25, y - h * 0.02); g.stroke(); break;
    case 'thinking': case 'confused': case 'smirk': g.beginPath(); g.moveTo(x - w * 0.2, y + h * 0.08); g.quadraticCurveTo(x + w * 0.05, y + h * 0.12, x + w * 0.28, y - h * 0.08); g.stroke(); break;
    case 'neutral': case 'sleepy': g.beginPath(); g.moveTo(x - w * 0.18, y); g.lineTo(x + w * 0.18, y); g.stroke(); break;
    default: g.beginPath(); g.arc(x, y - h * 0.35, w * 0.32, Math.PI * 0.2, Math.PI * 0.8); g.stroke();   // smile
  }
}
function headwear(g, x, y, r, of, facing) {
  const c = of.headColor;
  if (of.head === 'tupi') { g.fillStyle = c || '#f4f1ea'; g.beginPath(); g.ellipse(x, y - r * 0.62, r * 0.95, r * 0.55, 0, Math.PI, 0); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.strokeStyle = alpha('#b8b0a0', 0.8); for (let i = 1; i < 3; i++) { g.beginPath(); g.ellipse(x, y - r * 0.62, r * 0.95 * (1 - i * 0.3), r * 0.55 * (1 - i * 0.3), 0, Math.PI, 0); g.stroke(); } }
  if (of.head === 'headband') { g.fillStyle = c || '#c8302a'; g.beginPath(); g.ellipse(x - r * 0.05, y - r * 0.5, r * 1.02, r * 0.3, -0.08 * facing, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); pattern(g, [[x - r, y - r * 0.75], [x + r, y - r * 0.75], [x + r, y - r * 0.25], [x - r, y - r * 0.25]], 'check', alpha('#ffffff', 0.35), 7);
    g.fillStyle = c || '#c8302a'; g.beginPath(); g.moveTo(x - r * 0.95 * facing, y - r * 0.5); g.lineTo(x - r * 1.5 * facing, y - r * 0.2); g.lineTo(x - r * 1.3 * facing, y + r * 0.1); g.closePath(); g.fill(); g.stroke(); }
  if (of.head === 'police') { g.fillStyle = c || '#1e2a4a'; g.beginPath(); g.ellipse(x, y - r * 0.75, r * 1.08, r * 0.5, 0, Math.PI, 0); g.fill(); g.fillRect(x - r * 1.05, y - r * 0.78, r * 2.1, r * 0.26); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); seg(g, [[x, y - r * 0.55], [x + r * 1.25 * facing, y - r * 0.45]], r * 0.14, '#111'); circle(g, x + r * 0.2 * facing, y - r * 0.95, r * 0.13, '#c8a040'); }
}

// ---------- front & back views (character sheets, end cards) ----------
export function personFront(g, x, y, s, of, o = {}) {
  const back = o.view === 'back', skin = of.skin || SKIN.mid, tc = of.topColor || '#4a7ab8', lc = of.lowerColor || '#2a3450', top = of.top || 'shirt', lower = of.lower || 'pants';
  const k = (of.kid ? 0.74 : 1) * s; g.save(); g.translate(x, y); g.scale(k, k);
  const legC = lower === 'pants' ? lc : lower === 'pajama' ? (of.lowerColor || '#ece6da') : skin;
  // legs + feet
  for (const sx of [-1, 1]) { limb(g, [[sx * 12, -100], [sx * 13, -50], [sx * 13, -6]], 19, legC); if (lower === 'shorts') limb(g, [[sx * 11, -100], [sx * 12, -55]], 21, lc);
    seg(g, [[sx * 12, -4], [sx * 20, -2]], 12, of.feet === 'shoe' ? (of.shoeColor || '#f2efe8') : skin); if (of.feet !== 'bare') seg(g, [[sx * 4, 4], [sx * 26, 4]], 4, of.feet === 'shoe' ? '#d8d0c4' : '#5a3a24'); }
  if (lower === 'lungi' || top === 'saree') { const col = top === 'saree' ? tc : lc, pts = [[-27, -112], [27, -112], [top === 'saree' ? 36 : 32, top === 'saree' ? -8 : -24], [top === 'saree' ? -36 : -32, top === 'saree' ? -8 : -24]]; shape(g, pts, col);
    if (top === 'saree') { g.fillStyle = of.color2 || '#f2c21a'; g.fillRect(-36, -18, 72, 7); } else { pattern(g, pts, 'check', alpha(shade(col, -0.38), 0.55), 12); seg(g, [[-29, -108], [29, -108]], 5, shade(col, -0.25)); if (!back) { poly(g, [[-6, -110], [8, -110], [2, -84]], shade(col, -0.3)); seg(g, [[4, -100], [14, -26]], 1.8, alpha(shade(col, -0.45), 0.6)); } } }
  // arms
  const slC = top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : tc, longSl = of.sleeves ? of.sleeves === 'long' : ['panjabi', 'uniform', 'coat', 'hoodie'].includes(top);
  for (const sx of [-1, 1]) { limb(g, [[sx * 27, -170], [sx * 35, -132], [sx * 37, -98]], 14, skin); if (top !== 'genji') limb(g, longSl ? [[sx * 27, -170], [sx * 35, -132], [sx * 36.5, -106]] : [[sx * 27, -170], [sx * 33, -142]], 18, slC); hand(g, [sx * 35, -132], [sx * 37, -98], 9, skin, null, -sx); }
  // torso
  const ext = top === 'panjabi' ? 52 : top === 'coat' ? 48 : 12, tp = [[-18, -184], [18, -184], [31, -174], [27 + (ext > 30 ? 6 : 0), -100 + ext], [-27 - (ext > 30 ? 6 : 0), -100 + ext], [-31, -174]];
  limb(g, [[0, -176], [0, -190]], 13, skin);
  if (top === 'saree') { shape(g, tp, of.blouse || '#2f8a4a'); if (!back) { const pal = [[12, -183], [27, -174], [-10, -96], [-24, -100]]; shape(g, pal, tc, null, 2); seg(g, [[20, -176], [-17, -98]], 4, of.color2 || '#f2c21a'); } else shape(g, [[-18, -184], [18, -184], [31, -174], [27, -100], [-27, -100], [-31, -174]], tc, null, 2); }
  else { const col = top === 'coat' ? '#f2f0f4' : tc; shape(g, tp, col); pattern(g, tp, of.pattern, of.patColor || alpha(shade(col, -0.35), 0.5), of.pattern === 'stripe' ? 12 : 10);
    g.save(); g.beginPath(); g.moveTo(...tp[0]); for (const q of tp.slice(1)) g.lineTo(...q); g.closePath(); g.clip(); g.fillStyle = alpha('#000', 0.12); g.fillRect(12, -200, 40, 200); g.restore();
    if (!back && top === 'shirt') { rr(g, -22, -158, 14, 14, 2); g.strokeStyle = alpha(OL, 0.55); g.lineWidth = 1.5; g.stroke(); }
    if (!back && ['shirt', 'polo', 'uniform', 'coat', 'panjabi'].includes(top)) { shape(g, [[-12, -178], [0, -164], [12, -178], [0, -184]], shade(col, 0.12), null, 1.6); seg(g, [[0, -164], [0, top === 'panjabi' ? -130 : -92]], 1.6, alpha(OL, 0.5)); }
    if (!back && top === 'coat') { shape(g, [[-8, -164], [8, -164], [8, -100], [-8, -100]], of.topColor || '#5ab8a0', null, 1.4); }
    if (top === 'uniform') { seg(g, [[-22, -100], [22, -100]], 6, '#1a1a22'); if (!back) circle(g, -12, -150, 4, '#c8a040'); }
    if (!back && of.stethoscope) { g.strokeStyle = '#2a2a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, -176); g.quadraticCurveTo(-14, -130, 0, -124); g.quadraticCurveTo(14, -130, 12, -176); g.stroke(); circle(g, 0, -122, 5, '#8a8a94'); } }
  if (of.gamcha) { if (!back) { limb(g, [[-20, -178], [0, -172], [20, -178]], 10, of.gamcha); for (const sx of [-1, 1]) { const gp = [[sx * 12, -176], [sx * 24, -176], [sx * 24, -128], [sx * 12, -128]]; shape(g, gp, of.gamcha, null, 2); pattern(g, gp, 'check', alpha('#fff', 0.45), 7); } } else limb(g, [[-22, -178], [22, -178]], 12, of.gamcha); }
  if (of.backpack) { if (back) { shape(g, [[-22, -172], [22, -172], [24, -110], [-24, -110]], of.backpack); rr(g, -14, -142, 28, 22, 4); g.fillStyle = shade(of.backpack, -0.2); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke(); } else for (const sx of [-1, 1]) seg(g, [[sx * 14, -176], [sx * 16, -122]], 5, shade(of.backpack, -0.2)); }
  // head
  headFront(g, 0, of.kid ? -228 : -222, of.kid ? 36 : 31, of, { ...o, back });
  g.restore();
}
export function headFront(g, x, y, r, of, o = {}) {
  const skin = of.skin || SKIN.mid, hc = hairCol(of), expr = o.expr || 'neutral', back = o.back;
  if (of.hair === 'bun' && back) circle(g, x, y + r * 0.1, r * 0.45, hc);
  if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.fillStyle = hc; g.beginPath(); g.ellipse(x, y - r * 0.08, r * 1.04, r * 1.06, 0, 0, 7); g.fill(); }
  for (const sx of [-1, 1]) { g.fillStyle = shade(skin, -0.08); g.beginPath(); g.ellipse(x + sx * r * 0.9, y + r * 0.12, r * 0.12, r * 0.19, 0, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke(); }
  if (back) { if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.fillStyle = hc; g.beginPath(); g.ellipse(x, y + r * 0.05, r * 0.98, r * 1.0, 0, 0, 7); g.fill(); }
    else { g.fillStyle = skin; g.beginPath(); g.ellipse(x, y + r * 0.05, r * 0.92, r * 1.0, 0, 0, 7); g.fill(); g.strokeStyle = OL; g.stroke(); if (of.hair === 'bald') { g.save(); g.beginPath(); g.ellipse(x, y + r * 0.05, r * 0.92, r * 1.0, 0, 0, 7); g.clip(); g.fillStyle = '#d8d4cc'; g.beginPath(); g.ellipse(x, y + r * 0.75, r * 1.0, r * 0.62, 0, 0, 7); g.fill(); g.fillStyle = alpha('#ffffff', 0.15); g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.55, r * 0.4, r * 0.18, -0.3, 0, 7); g.fill(); g.restore(); } }
    if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.strokeStyle = alpha(of.hair === 'grey' ? '#a8a49c' : '#3a302a', 0.8); g.lineWidth = 1.6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * r * 0.15, y - r * 0.85); g.quadraticCurveTo(x + i * r * 0.32, y - r * 0.1, x + i * r * 0.2, y + r * 0.7); g.stroke(); } }
    if (of.hair === 'bun') { circle(g, x, y + r * 0.15, r * 0.42, shade(hc, 0.1)); for (let i = 0; i < 8; i++) circle(g, x + Math.cos(i * 0.8) * r * 0.42, y + r * 0.15 + Math.sin(i * 0.8) * r * 0.42, r * 0.07, '#fbf6e8'); }
    headwear(g, x, y, r, of, 0); return; }
  if (of.hair === 'bald') { g.fillStyle = '#d8d4cc'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(x + sx * r * 0.84, y - r * 0.02, r * 0.14, r * 0.3, sx * 0.2, 0, 7); g.fill(); } }
  g.fillStyle = skin; g.beginPath(); g.ellipse(x, y + r * 0.08, r * 0.9, r * 1.0, 0, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.2; g.stroke();
  g.save(); g.beginPath(); g.ellipse(x, y + r * 0.08, r * 0.9, r * 1.0, 0, 0, 7); g.clip(); g.fillStyle = alpha(shade(skin, -0.45), 0.2); g.beginPath(); g.ellipse(x + r * 1.05, y + r * 0.2, r * 0.6, r * 1.1, 0, 0, 7); g.fill(); g.restore();
  if (of.hair === 'bald') for (const sx of [-1, 1]) { g.fillStyle = shade(skin, -0.08); g.beginPath(); g.ellipse(x + sx * r * 0.9, y + r * 0.12, r * 0.12, r * 0.19, 0, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke(); }
  if (of.age === 'old') { g.strokeStyle = alpha(shade(skin, -0.5), 0.6); g.lineWidth = 1.5; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x, y - r * 0.05 + i * r * 0.13, r * 0.5, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); } for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * r * 0.38, y + r * 0.4, r * 0.22, sx > 0 ? -0.3 : Math.PI - 0.6, sx > 0 ? 0.6 : Math.PI + 0.3); g.stroke(); } }
  if (['short', 'curly', 'side', 'bun', 'grey'].includes(of.hair)) { g.fillStyle = hc; g.beginPath(); g.moveTo(x - r * 0.95, y + r * 0.05); g.quadraticCurveTo(x - r, y - r * 1.12, x, y - r * 1.08); g.quadraticCurveTo(x + r, y - r * 1.12, x + r * 0.95, y + r * 0.05);
    g.quadraticCurveTo(x + r * 0.8, y - r * 0.45, x + r * 0.3, y - r * 0.55); g.quadraticCurveTo(x - r * 0.1, y - r * 0.38, x - r * 0.4, y - r * 0.52); g.quadraticCurveTo(x - r * 0.82, y - r * 0.45, x - r * 0.95, y + r * 0.05); g.fill();
    if (of.hair === 'bun') { g.strokeStyle = alpha(skin, 0.9); g.lineWidth = 2.5; seg(g, [[x - r * 0.08, y - r * 1.02], [x - r * 0.1, y - r * 0.5]], 2.2, shade(skin, -0.05)); }
    else for (const tx of [-0.45, -0.15, 0.2, 0.5]) poly(g, [[x + r * (tx - 0.13), y - r * 0.5], [x + r * (tx + 0.13), y - r * 0.5], [x + r * (tx + 0.02), y - r * 0.3]], hc);
    g.strokeStyle = alpha('#ffffff', of.hair === 'grey' ? 0.3 : 0.15); g.lineWidth = r * 0.08; g.beginPath(); g.arc(x, y - r * 0.1, r * 0.82, Math.PI * 1.15, Math.PI * 1.45); g.stroke();
    if (of.hair === 'curly') for (let i = 0; i < 7; i++) circle(g, x - r * 0.9 + i * r * 0.3, y - r * 0.92 + Math.abs(i - 3) * r * 0.05, r * 0.2, hc); }

  if (of.beard === 'grey' || of.beard === 'full') { g.fillStyle = of.beard === 'grey' ? '#e8e4dc' : hc; g.beginPath(); g.moveTo(x - r * 0.85, y + r * 0.2); g.quadraticCurveTo(x - r * 0.7, y + r * 1.3, x, y + r * 1.32); g.quadraticCurveTo(x + r * 0.7, y + r * 1.3, x + r * 0.85, y + r * 0.2); g.quadraticCurveTo(x + r * 0.5, y + r * 0.75, x, y + r * 0.72); g.quadraticCurveTo(x - r * 0.5, y + r * 0.75, x - r * 0.85, y + r * 0.2); g.fill(); }
  if (of.beard) { g.fillStyle = of.beard === 'grey' ? '#e8e4dc' : hc; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(x + sx * r * 0.2, y + r * 0.42, r * 0.24, r * 0.09, sx * 0.15, 0, 7); g.fill(); } }
  const blink = o.blink || expr === 'sleepy', look = o.look ? [o.look[0] * 0.6, o.look[1]] : [0, 0];
  for (const sx of [-1, 1]) eye(g, x + sx * r * 0.36, y - r * 0.08, r * 0.17, expr, blink, look);
  brows(g, x, y - r * 0.42, r * 1.6, expr, hc);
  g.strokeStyle = shade(skin, -0.35); g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.06, y + r * 0.12); g.quadraticCurveTo(x - r * 0.12, y + r * 0.3, x + r * 0.08, y + r * 0.3); g.stroke();
  mouth(g, x, y + r * 0.58, r * 0.85, expr, o.talk);
  if (of.blush || ['happy', 'joy', 'smile'].includes(expr)) for (const sx of [-1, 1]) { g.fillStyle = alpha('#e06a5a', of.blush ? 0.28 : 0.18); g.beginPath(); g.ellipse(x + sx * r * 0.55, y + r * 0.35, r * 0.16, r * 0.1, 0, 0, 7); g.fill(); }
  if (of.glasses) { g.strokeStyle = '#2a2a30'; g.lineWidth = 2.6; for (const sx of [-1, 1]) { rr(g, x + sx * r * 0.36 - r * 0.24, y - r * 0.26, r * 0.48, r * 0.36, 5); g.stroke(); } seg(g, [[x - r * 0.12, y - r * 0.1], [x + r * 0.12, y - r * 0.1]], 2.2, '#2a2a30'); }
  if (of.bindi) circle(g, x, y - r * 0.38, r * 0.06, '#c8302a');
  headwear(g, x, y, r, of, 1);
}
// big close-up (bust): head + shoulders, front view
export function bigPerson(g, cx, cy, r, of, o = {}) {
  const k = r / 31; g.save(); g.translate(cx, cy); g.scale(k, k);
  const top = of.top || 'shirt', col = top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : of.topColor || '#4a7ab8';
  limb(g, [[0, 20], [0, 46]], 14, of.skin || SKIN.mid);
  g.save(); g.beginPath(); g.rect(-200, -200, 400, 312); g.clip();
  const bp = [[-58, 140], [-52, 66], [-24, 46], [24, 46], [52, 66], [58, 140]]; shape(g, bp, col); pattern(g, bp, of.pattern, of.patColor || alpha(shade(col, -0.35), 0.5), 10);
  if (top === 'saree') { const pal = [[18, 46], [34, 52], [-20, 140], [-44, 140]]; shape(g, pal, of.topColor || '#c8302a', null, 2); seg(g, [[28, 48], [-30, 140]], 4, of.color2 || '#f2c21a'); }
  if (['shirt', 'polo', 'uniform', 'coat', 'panjabi'].includes(top)) shape(g, [[-14, 44], [0, 62], [14, 44], [0, 38]], shade(col, 0.12), null, 1.6);
  if (of.gamcha) { limb(g, [[-30, 50], [0, 60], [30, 50]], 12, of.gamcha); for (const sx of [-1, 1]) { const gp = [[sx * 16, 52], [sx * 30, 52], [sx * 32, 140], [sx * 18, 140]]; shape(g, gp, of.gamcha, null, 2); pattern(g, gp, 'check', alpha('#fff', 0.45), 7); } }
  if (o.rimColor) { g.save(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = alpha(o.rimColor, 0.9); g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 2, 30, 33, 0, Math.PI * (o.rimSide > 0 ? 1.6 : 0.9), Math.PI * (o.rimSide > 0 ? 2.3 : 1.5)); g.stroke(); g.restore(); }
  headFront(g, 0, 0, 31, of, o);
  g.restore(); g.restore();
}
