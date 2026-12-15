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

// tapered sleeve along a polyline with a shoulder cap and a cuff line
function sleeveShape(g, pts, w0, w1, col, sil, o = {}) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = nrm(a, b), w = lerp(w0, w1, i / (n - 1)) / 2; L.push(add(pts[i], nn, w)); R.push(add(pts[i], nn, -w)); }
  const d0 = nrm(pts[1], pts[0]), cap = add(pts[0], [d0[1], -d0[0]], -w0 * 0.15);
  const poly2 = [...L, ...R.reverse(), cap];
  shape(g, poly2, sil || col, sil, 2);
  if (sil) return;
  if (o.pattern) pattern(g, poly2, o.pattern, o.patColor, o.pattern === 'stripe' ? 12 : 10);
  if (o.shadeA) { g.save(); g.beginPath(); g.moveTo(...poly2[0]); for (const q of poly2.slice(1)) g.lineTo(...q); g.closePath(); g.clip(); g.fillStyle = alpha('#000', o.shadeA); g.beginPath(); g.moveTo(...R[R.length - 1]); for (const q of R) g.lineTo(...q); for (const q of [...R].reverse()) g.lineTo(q[0] + (L[0][0] - R[R.length - 1][0]) * 0.35, q[1] + (L[0][1] - R[R.length - 1][1]) * 0.35); g.fill(); g.restore(); }
  seg(g, [L[n - 1], R[0]], o.cuff || 1.6, o.cuffCol || alpha(OL, 0.5));
}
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
  if (!noSl) sleeveShape(g, longSl ? [p.sh, p.eB, lp(p.eB, p.hB, 0.8)] : [p.sh, lp(p.sh, p.eB, top === 'saree' ? 0.5 : 0.78)], 25, longSl ? 17 : 21, top === 'saree' ? shade(of.blouse || '#2f8a4a', -0.25) : top === 'coat' ? '#d8d6e0' : tcFar, sil, { pattern: top === 'saree' ? null : of.pattern, patColor: of.patColor || alpha(shade(tcFar, -0.35), 0.5) });
  hand(g, p.eB, p.hB, 7.5, skinFar, sil);
  // --- near leg
  limb(g, [p.hip, p.kF, p.fF], legW, legCol(false), sil); if (lower === 'shorts') limb(g, [p.hip, lp(p.hip, p.kF, 1.05)], legW + 4, lc, sil);
  foot(p.kF, p.fF, false);
  if (lower === 'pants' && !sil) { const bn = nrm(p.sh, p.hip); seg(g, [add(p.hip, bn, 20), add(p.hip, bn, -20)], 7, '#3a2a20'); }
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
  const up = [p.sh[0] - p.hip[0], p.sh[1] - p.hip[1]].map(v => v / (Math.hypot(p.hip[0] - p.sh[0], p.hip[1] - p.sh[1]) || 1));
  const tpts = [add(add(p.sh, n, sw - 8), up, 6), add(lp(p.sh, p.hip, 0.12), n, sw + 1), add(lp(p.sh, p.hip, 0.55), n, sw - 1), add(bot, n, hw + (ext > 30 ? 6 : 0)), add(add(bot, n, 0), up, -2), add(bot, n, -hw - (ext > 30 ? 6 : 0)), add(lp(p.sh, p.hip, 0.6), n, -sw + 1), add(lp(p.sh, p.hip, 0.3), n, -sw - 4), add(lp(p.sh, p.hip, 0.1), n, -sw - 1), add(add(p.sh, n, -sw + 8), up, 6)];
  limb(g, [p.sh, [H[0] - 2, H[1] + 18]], 12, skin, sil);                                   // neck
  if (top === 'saree') { shape(g, tpts, of.blouse || '#2f8a4a', sil);
    if (!sil) { const pal = [add(p.sh, n, -sw + 2), add(p.sh, n, -sw + 18), add(lp(p.sh, p.hip, 1.02), n, sw), add(lp(p.sh, p.hip, 1.02), n, sw - 22)]; shape(g, pal, of.topColor || '#c8302a', null, 2); seg(g, [pal[1], pal[2]], 4, of.color2 || '#f2c21a'); } }
  else { const col = top === 'coat' ? '#f2f0f4' : tc; shape(g, tpts, col, sil);
    if (!sil) { g.save(); g.beginPath(); g.moveTo(...tpts[0]); for (const q of tpts.slice(1)) g.lineTo(...q); g.closePath(); g.clip(); g.fillStyle = alpha('#000', 0.13); g.beginPath(); g.moveTo(...add(p.sh, n, -sw)); g.lineTo(...add(p.sh, n, -sw + 12)); g.lineTo(...add(bot, n, -hw + 12)); g.lineTo(...add(bot, n, -hw - 8)); g.fill(); g.restore(); }
    if (!sil) { pattern(g, tpts, of.pattern, of.patColor || alpha(shade(col, -0.35), 0.5), of.pattern === 'stripe' ? 12 : 10);
      if (['shirt', 'polo', 'uniform', 'coat', 'panjabi'].includes(top)) { const nk = add(p.sh, up, 8); shape(g, top === 'panjabi' ? [add(nk, n, 8), add(nk, n, -9), add(add(nk, n, -9), up, -7), add(add(nk, n, 8), up, -7)] : [add(nk, n, 9), add(nk, n, -10), add(add(nk, n, -14), up, -14), add(add(nk, n, -2), up, -8)], shade(col, 0.12), null, 1.6);
        if (top === 'shirt' || top === 'uniform') { const pk = add(lp(p.sh, p.hip, 0.3), n, -10); rr(g, pk[0] - 6, pk[1] - 6, 12, 13, 2); g.strokeStyle = alpha(OL, 0.5); g.lineWidth = 1.3; g.stroke(); }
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
  if (!noSl) { const sc = top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : tc; sleeveShape(g, longSl ? [p.sh, p.eF, lp(p.eF, p.hF, 0.8)] : [p.sh, lp(p.sh, p.eF, top === 'saree' ? 0.5 : 0.78)], 26, longSl ? 18 : 22, sc, sil, { pattern: top === 'saree' ? null : of.pattern, patColor: of.patColor || alpha(shade(sc, -0.35), 0.5), shadeA: 0.12, cuff: top === 'polo' ? 3.5 : 1.6, cuffCol: top === 'polo' ? shade(sc, 0.15) : null }); }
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
  if (of.head === 'headband') { g.fillStyle = c || '#c8302a'; g.beginPath(); g.ellipse(x - r * 0.05, y - r * 0.5, r * 1.02, r * 0.3, -0.08 * facing, 0, 7); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); g.save(); g.beginPath(); g.ellipse(x - r * 0.05, y - r * 0.5, r * 1.0, r * 0.28, -0.08 * facing, 0, 7); g.clip(); pattern(g, [[x - r, y - r * 0.8], [x + r, y - r * 0.8], [x + r, y - r * 0.2], [x - r, y - r * 0.2]], 'check', alpha('#ffffff', 0.35), Math.max(7, r * 0.12)); g.restore();
    g.fillStyle = c || '#c8302a'; g.beginPath(); g.moveTo(x - r * 0.95 * facing, y - r * 0.5); g.lineTo(x - r * 1.5 * facing, y - r * 0.2); g.lineTo(x - r * 1.3 * facing, y + r * 0.1); g.closePath(); g.fill(); g.stroke(); }
  if (of.head === 'police') { g.fillStyle = c || '#1e2a4a'; g.beginPath(); g.ellipse(x, y - r * 0.75, r * 1.08, r * 0.5, 0, Math.PI, 0); g.fill(); g.fillRect(x - r * 1.05, y - r * 0.78, r * 2.1, r * 0.26); g.strokeStyle = OL; g.lineWidth = 2; g.stroke(); seg(g, [[x, y - r * 0.55], [x + r * 1.25 * facing, y - r * 0.45]], r * 0.14, '#111'); circle(g, x + r * 0.2 * facing, y - r * 0.95, r * 0.13, '#c8a040'); }
}

// ---------- front & back views (character sheets, end cards) ----------
export function personFront(g, x, y, s, of, o = {}) {
  const back = o.view === 'back', skin = of.skin || SKIN.mid, tc = of.topColor || '#4a7ab8', lc = of.lowerColor || '#2a3450', top = of.top || 'shirt', lower = of.lower || 'pants';
  const k = (of.kid ? 0.74 : 1) * s; g.save(); g.translate(x, y); g.scale(k, k);
  const dark = (c, a = 0.14) => { g.fillStyle = alpha('#000', a); return c; };
  const clipFill = (pts, fn) => { g.save(); g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); g.clip(); fn(); g.restore(); };
  // ---------- legs + feet ----------
  for (const sx of [-1, 1]) { limb(g, [[sx * 12, -100], [sx * 13, -50], [sx * 13, -6]], 17, skin);
    seg(g, [[sx * 12, -4], [sx * 20, -2]], 12, of.feet === 'shoe' ? (of.shoeColor || '#f2efe8') : skin);
    if (of.feet === 'shoe') { seg(g, [[sx * 4, 4], [sx * 26, 4]], 5, '#cfc6b8'); seg(g, [[sx * 9, -6], [sx * 17, -6]], 1.6, alpha(OL, 0.5)); }
    else if (of.feet !== 'bare') { seg(g, [[sx * 4, 4], [sx * 26, 4]], 4, '#5a3a24'); seg(g, [[sx * 9, -9], [sx * 18, -4]], 3, '#5a3a24'); } }
  if (lower === 'pants' || lower === 'pajama') { const col = lower === 'pajama' ? (of.lowerColor || '#ece6da') : lc;
    for (const sx of [-1, 1]) { const lp2 = [[sx * 1, -112], [sx * 27, -112], [sx * 24, -50], [sx * 23, -8], [sx * 3, -8], [sx * 3, -60]]; shape(g, lp2, col); seg(g, [[sx * 14, -96], [sx * 13, -12]], 1.4, alpha(shade(col, -0.45), 0.55)); seg(g, [[sx * 4, -13], [sx * 22, -13]], 1.4, alpha(shade(col, -0.45), 0.5)); }
    clipFill([[3, -112], [27, -112], [23, -8], [3, -8]], () => { g.fillStyle = alpha('#000', 0.12); g.fillRect(16, -120, 20, 120); });
    if (lower === 'pants') { rr(g, -27, -116, 54, 9, 2); g.fillStyle = '#3a2a20'; g.fill(); rr(g, -5, -117, 10, 11, 2); g.fillStyle = '#c8a040'; g.fill(); } }
  if (lower === 'shorts') { for (const sx of [-1, 1]) { const sp = [[0, -114], [sx * 27, -114], [sx * 29, -58], [sx * 4, -58], [sx * 2, -86]]; shape(g, sp, lc); seg(g, [[sx * 5, -63], [sx * 28, -63]], 1.5, alpha(shade(lc, -0.4), 0.6)); }
    rr(g, -27, -118, 54, 8, 2); g.fillStyle = shade(lc, -0.35); g.fill(); }
  if (lower === 'lungi' && top !== 'saree') { const col = lc, pts = [[-28, -114], [28, -114], [33, -60], [35, -22], [-35, -22], [-33, -60]];
    shape(g, pts, col); pattern(g, pts, 'check', alpha(shade(col, -0.38), 0.55), 12);
    clipFill(pts, () => { g.fillStyle = alpha('#000', 0.13); g.fillRect(18, -120, 30, 110); });
    if (!back) { seg(g, [[10, -110], [22, -22]], 2, alpha(shade(col, -0.5), 0.7)); poly(g, [[10, -110], [16, -110], [24, -22], [20, -22]], alpha(shade(col, 0.15), 0.6)); }
    rr(g, -30, -119, 60, 10, 4); g.fillStyle = shade(col, -0.22); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke();
    if (!back) { poly(g, [[-4, -118], [10, -118], [5, -98]], shade(col, -0.3)); g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke(); }
    seg(g, [[-35, -23], [35, -23]], 2.4, alpha(shade(col, -0.5), 0.8)); }
  if (top === 'saree') { const col = tc, pts = [[-27, -116], [27, -116], [33, -60], [37, -8], [-37, -8], [-33, -60]];
    shape(g, pts, col); clipFill(pts, () => { g.fillStyle = alpha('#000', 0.12); g.fillRect(20, -120, 30, 120); });
    if (!back) for (let i = -2; i <= 2; i++) { seg(g, [[i * 3 - 4, -100], [i * 7 - 4, -10]], 1.6, alpha(shade(col, -0.45), 0.7)); seg(g, [[i * 3 - 2, -100], [i * 7 - 1, -10]], 1.4, alpha(shade(col, 0.25), 0.5)); }
    g.fillStyle = of.color2 || '#f2c21a'; g.fillRect(-37, -19, 74, 8); g.fillStyle = shade(of.color2 || '#f2c21a', -0.25); g.fillRect(-37, -22, 74, 2); }
  // ---------- arm skin ----------
  const slC = top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : tc, longSl = of.sleeves ? of.sleeves === 'long' : ['panjabi', 'uniform', 'coat', 'hoodie'].includes(top);
  for (const sx of [-1, 1]) limb(g, [[sx * 27, -170], [sx * 35, -132], [sx * 37, -98]], 14, skin);
  // ---------- torso garment ----------
  const ext = top === 'panjabi' ? 54 : top === 'coat' ? 48 : top === 'genji' ? 8 : 16;
  const tp = [[-17, -185], [17, -185], [31, -175], [29, -140], [27 + (ext > 30 ? 7 : 0), -100 + ext], [0, -98 + ext + (ext > 30 ? 0 : 3)], [-27 - (ext > 30 ? 7 : 0), -100 + ext], [-29, -140], [-31, -175]];
  limb(g, [[0, -176], [0, -190]], 13, skin);
  const col = top === 'saree' ? (of.blouse || '#2f8a4a') : top === 'coat' ? '#f2f0f4' : tc;
  shape(g, tp, col);
  if (top !== 'saree') pattern(g, tp, of.pattern, of.patColor || alpha(shade(col, -0.35), 0.5), of.pattern === 'stripe' ? 12 : 10);
  clipFill(tp, () => { g.fillStyle = alpha('#000', 0.12); g.fillRect(14, -200, 40, 210); g.fillStyle = alpha('#fff', 0.08); g.fillRect(-31, -200, 10, 210); });
  if (!back) {
    if (top === 'genji') { g.fillStyle = skin; g.beginPath(); g.moveTo(-11, -185); g.quadraticCurveTo(0, -150, 11, -185); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.8; g.stroke();
      for (const sx of [-1, 1]) { g.fillStyle = skin; g.beginPath(); g.moveTo(sx * 31, -176); g.quadraticCurveTo(sx * 18, -158, sx * 29, -140); g.lineTo(sx * 33, -150); g.closePath(); g.fill(); g.stroke(); } }
    if (['shirt', 'uniform', 'coat'].includes(top)) { seg(g, [[1, -170], [1, -96 + ext]], 1.6, alpha(OL, 0.5)); for (let i = 0; i < 4; i++) circle(g, 4, -162 + i * 18, 1.9, alpha(OL, 0.65));
      for (const sx of [-1, 1]) { shape(g, [[sx * 2, -170], [sx * 13, -186], [sx * 20, -183], [sx * 15, -168]], shade(col, 0.1), null, 1.6); }
      if (top === 'shirt' || top === 'uniform') { rr(g, -24, -160, 15, 16, 2); g.strokeStyle = alpha(OL, 0.55); g.lineWidth = 1.4; g.stroke(); seg(g, [[-24, -155], [-9, -155]], 1.2, alpha(OL, 0.5)); if (of.kid) { circle(g, -16.5, -149, 4, '#2f6a3a'); circle(g, -16.5, -149, 2, '#f2c21a'); } } }
    if (top === 'polo') { for (const sx of [-1, 1]) shape(g, [[sx * 2, -174], [sx * 14, -186], [sx * 22, -182], [sx * 12, -170]], shade(col, 0.15), null, 1.6); rr(g, -4, -176, 8, 24, 2); g.strokeStyle = alpha(OL, 0.6); g.lineWidth = 1.3; g.stroke(); circle(g, 0, -168, 1.6, OL); circle(g, 0, -159, 1.6, OL); }
    if (top === 'panjabi') { rr(g, -11, -188, 22, 8, 3); g.fillStyle = shade(col, -0.06); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); seg(g, [[0, -180], [0, -136]], 6, shade(col, -0.05)); for (let i = 0; i < 3; i++) circle(g, 0, -172 + i * 13, 2, '#c8a040');
      for (const sx of [-1, 1]) seg(g, [[sx * 32, -66], [sx * 30, -46]], 2, alpha(OL, 0.6)); }
    if (top === 'coat') { shape(g, [[-9, -168], [9, -168], [8, -100], [-8, -100]], of.topColor || '#5ab8a0', null, 1.4); for (const sx of [-1, 1]) seg(g, [[sx * 8, -184], [sx * 13, -140]], 2, alpha(OL, 0.5)); rr(g, 12, -120, 14, 12, 2); g.strokeStyle = alpha(OL, 0.5); g.stroke(); }
    if (top === 'saree') { const pal = [[10, -186], [30, -176], [-6, -94], [-27, -100]]; shape(g, pal, tc, null, 2); clipFill(pal, () => { g.fillStyle = alpha('#000', 0.1); g.fillRect(-30, -150, 60, 60); });
      seg(g, [[12, -184], [-25, -99]], 4, of.color2 || '#f2c21a'); seg(g, [[29, -176], [-5, -95]], 4, of.color2 || '#f2c21a'); for (let i = 1; i < 4; i++) seg(g, [[10 + i * 5, -182 + i * 2.5], [-23 + i * 5, -98 + i * 1]], 1, alpha(shade(tc, -0.4), 0.5)); }
    if (top === 'uniform') { seg(g, [[-27, -98], [27, -98]], 7, '#1a1a22'); rr(g, -5, -102, 10, 9, 2); g.fillStyle = '#c8a040'; g.fill(); circle(g, 16, -150, 4.5, '#c8a040'); }
    if (of.stethoscope) { g.strokeStyle = '#2a2a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, -180); g.quadraticCurveTo(-14, -130, 0, -124); g.quadraticCurveTo(14, -130, 12, -180); g.stroke(); circle(g, 0, -122, 5, '#8a8a94'); }
  } else {
    if (['shirt', 'polo', 'uniform', 'coat'].includes(top)) { rr(g, -16, -190, 32, 8, 3); g.fillStyle = shade(col, 0.1); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); seg(g, [[-20, -170], [20, -170]], 1.3, alpha(OL, 0.4)); }
    if (top === 'saree') { const pb = [[2, -186], [30, -178], [28, -96], [4, -100]]; shape(g, pb, tc, null, 2); seg(g, [[4, -184], [6, -100]], 4, of.color2 || '#f2c21a'); seg(g, [[29, -177], [27, -97]], 4, of.color2 || '#f2c21a'); }
  }
  // ---------- sleeves (over the shoulder seam) ----------
  for (const sx of [-1, 1]) {
    if (top === 'genji') continue;
    if (longSl) { const sp = [[sx * 20, -183], [sx * 33, -176], [sx * 41, -132], [sx * 43, -108], [sx * 30, -106], [sx * 28, -132], [sx * 24, -160]]; shape(g, sp, slC); clipFill(sp, () => { g.fillStyle = alpha('#000', sx > 0 ? 0.14 : 0.04); g.fillRect(-60, -200, 120, 120); }); seg(g, [[sx * 30, -112], [sx * 43, -114]], 4, shade(slC, -0.2)); }
    else { const L = top === 'saree' ? -158 : -140; const sp = [[sx * 20, -183], [sx * 33, -177], [sx * 41, L + 2], [sx * 26, L + 4], [sx * 24, -165]]; shape(g, sp, slC); if (top !== 'saree') pattern(g, sp, of.pattern, of.patColor || alpha(shade(slC, -0.35), 0.5), of.pattern === 'stripe' ? 12 : 10);
      clipFill(sp, () => { g.fillStyle = alpha('#000', sx > 0 ? 0.14 : 0.04); g.fillRect(-60, -200, 120, 120); }); seg(g, [[sx * 26.5, L + 1], [sx * 40.5, L - 1]], top === 'polo' ? 4 : 2, top === 'polo' ? shade(slC, 0.15) : alpha(OL, 0.45)); }
  }
  for (const sx of [-1, 1]) { hand(g, [sx * 35, -132], [sx * 37, -98], 9, skin, null, -sx); if (of.bangles) seg(g, [[sx * 31, -110], [sx * 42, -110]], 3, '#e8b040'); }
  // ---------- gamcha + backpack ----------
  if (of.gamcha) { const gc = of.gamcha;
    if (!back) { limb(g, [[-21, -180], [0, -173], [21, -180]], 11, gc);
      for (const [sx, end] of [[-1, -130], [1, -140]]) { const gp = [[sx * 11, -178], [sx * 24, -180], [sx * 25, end], [sx * 12, end + 2]]; shape(g, gp, gc, null, 2); pattern(g, gp, 'check', alpha('#fff', 0.45), 7); clipFill(gp, () => { g.fillStyle = alpha('#000', 0.15); g.fillRect(sx > 0 ? 18 : -14, -190, 8, 80); });
        for (let i = 0; i < 5; i++) seg(g, [[sx * (13 + i * 2.6), end + 1], [sx * (13 + i * 2.6), end + 7]], 1.4, shade(gc, -0.2)); } }
    else { limb(g, [[-23, -180], [0, -184], [23, -180]], 12, gc); pattern(g, [[-23, -186], [23, -186], [23, -175], [-23, -175]], 'check', alpha('#fff', 0.4), 7); } }
  if (of.backpack) { const bc = of.backpack;
    if (back) { const bp = [[-23, -174], [23, -174], [25, -112], [-25, -112]]; shape(g, bp, bc); clipFill(bp, () => { g.fillStyle = alpha('#000', 0.15); g.fillRect(10, -180, 20, 80); }); rr(g, -15, -144, 30, 24, 4); g.fillStyle = shade(bc, -0.2); g.fill(); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke(); seg(g, [[-12, -140], [12, -140]], 1.4, '#d8d0c4'); seg(g, [[-8, -180], [8, -180]], 4, shade(bc, -0.3)); }
    else for (const sx of [-1, 1]) { seg(g, [[sx * 15, -182], [sx * 18, -120]], 5.5, shade(bc, -0.15)); seg(g, [[sx * 18, -124], [sx * 18, -116]], 3, '#c8c0b0'); } }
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
