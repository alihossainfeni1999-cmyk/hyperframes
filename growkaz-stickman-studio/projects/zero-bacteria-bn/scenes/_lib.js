// _lib.js — shared drawing helpers for "Zero Bacteria" (skipped by the loader because of the leading _).
import { E, V, S, clamp, lerp, prog, ease, rng, noise, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad } from '/engine/core.js';
import { face } from '/engine/rig2d.js';
import { MICROBES, GERM } from './cast.js';

export const KINDS = ['rod', 'coccus', 'spiral', 'blob'];

// ---------- microbes (friendly gut bacteria) ----------
// kind: rod | coccus | spiral | blob ; o: {rot, expr, a, glowA, hat, face}
export function microbe(g, x, y, r, kind, t = 0, o = {}) {
  const col = MICROBES[kind] || MICROBES.rod, a = o.a ?? 1; if (a <= 0.01) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(o.rot || 0);
  if (o.glowA !== 0) glow(g, 0, 0, r * 2.6, col, o.glowA ?? 0.35);
  const body = shade(col, -0.15), hi = shade(col, 0.45);
  if (kind === 'rod') {
    rr(g, -r * 1.3, -r * 0.55, r * 2.6, r * 1.1, r * 0.55); g.fillStyle = body; g.fill();
    rr(g, -r * 1.1, -r * 0.42, r * 2.0, r * 0.3, r * 0.15); g.fillStyle = alpha(hi, 0.5); g.fill();
    for (let i = 0; i < 4; i++) { const ph = t * 8 + i; seg(g, [[-r * 1.3, -r * 0.2 + i * r * 0.13], [-r * 1.8, -r * 0.3 + i * r * 0.2 + Math.sin(ph) * r * 0.12]], Math.max(1.5, r * 0.06), alpha(body, 0.8)); }
  } else if (kind === 'coccus') {
    circle(g, -r * 0.45, 0, r * 0.62, body); circle(g, r * 0.45, 0, r * 0.62, body);
    circle(g, -r * 0.6, -r * 0.2, r * 0.2, alpha(hi, 0.5));
  } else if (kind === 'spiral') {
    g.strokeStyle = body; g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 30; i++) { const u = i / 30, xx = lerp(-r * 1.4, r * 1.4, u), yy = Math.sin(u * Math.PI * 3 + t * 4) * r * 0.35; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
  } else {
    g.fillStyle = body; g.beginPath();
    for (let i = 0; i <= 24; i++) { const an = (i / 24) * Math.PI * 2, rr2 = r * (0.95 + 0.12 * Math.sin(an * 3 + t * 3)); i ? g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2) : g.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
    g.closePath(); g.fill(); circle(g, -r * 0.35, -r * 0.35, r * 0.22, alpha(hi, 0.5));
  }
  if (o.face) { g.rotate(-(o.rot || 0)); face(g, 0, 0, r * 0.8, { expr: o.expr || 'happy', front: true, color: '#1a1422', blink: (t + x * 0.01) % 3.3 > 3.18 }); }
  if (o.hat) { g.rotate(o.face ? 0 : -(o.rot || 0)); const hy = -r * 0.62; g.fillStyle = '#f2c21a'; g.beginPath(); g.arc(0, hy, r * 0.5, Math.PI, 0); g.fill(); g.fillRect(-r * 0.68, hy - 2, r * 1.36, r * 0.14); }
  g.restore();
}

// a deterministic swarm of microbes; returns nothing. o: {seed, count, area:[x,y,w,h], r:[min,max], a, face, hat, speed, alive(i)->0..1}
export function swarm(g, t, o = {}) {
  const { seed = 7, count = 40, area = [0, 0, E.W, E.H], r: rr0 = [14, 30], speed = 20, face: fc = false, hat = false } = o;
  const R = rng(seed);
  for (let i = 0; i < count; i++) {
    const kind = KINDS[Math.floor(R() * 4)], rad = lerp(rr0[0], rr0[1], R()), ph = R() * 6.28, sx = R(), sy = R(), dir = R() < 0.5 ? -1 : 1;
    const x = area[0] + ((sx * area[2] + t * speed * dir * (0.5 + R())) % area[2] + area[2]) % area[2];
    const y = area[1] + sy * area[3] + Math.sin(t * 0.9 + ph) * 14;
    const al = (o.alive ? o.alive(i, x, y) : 1) * (o.a ?? 1);
    microbe(g, x, y, rad, kind, t + ph, { rot: Math.sin(t * 0.6 + ph) * 0.6, a: al, face: fc, hat, expr: o.expr });
  }
}

// ---------- harmful germ ----------
export function germ(g, x, y, r, t = 0, o = {}) {
  const col = o.color || GERM; g.save(); g.globalAlpha *= o.a ?? 1; g.translate(x, y);
  glow(g, 0, 0, r * 2.4, col, 0.3);
  const n = 12; g.fillStyle = shade(col, -0.2); g.beginPath();
  for (let i = 0; i <= n * 2; i++) { const an = (i / (n * 2)) * Math.PI * 2 + t * 0.4, rr2 = i % 2 ? r * 1.32 : r * 0.92; i ? g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2) : g.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
  g.closePath(); g.fill(); circle(g, 0, 0, r * 0.95, shade(col, -0.05));
  if (o.face !== false) face(g, 0, 0, r * 0.85, { expr: o.expr || 'smirk', front: true, color: '#1a0e12' });
  g.restore();
}
export function crossOut(g, x, y, r, p, color) { const c = color || S().ui.accent; ring(g, x, y, r, 7, alpha(c, p)); if (p > 0.3) seg(g, [[x - r * 0.7, y + r * 0.7], [lerp(x - r * 0.7, x + r * 0.7, clamp((p - 0.3) / 0.7)), lerp(y + r * 0.7, y - r * 0.7, clamp((p - 0.3) / 0.7))]], 8, c); }

// ---------- lab mouse / rat (side view, faces +x when facing=1) ----------
export function mouse(g, x, y, s = 1, o = {}) {
  const ink = S().ink, f = o.facing ?? 1, t = o.t ?? 0, rimC = o.rim || '#cfe0ff', sz = 60 * s;
  const jit = o.jitter ? [Math.sin(t * 40) * 2 * s, Math.cos(t * 33) * 1.5 * s] : [0, 0];
  g.save(); g.translate(x + jit[0], y + jit[1]); g.scale(f, 1); g.globalAlpha *= o.a ?? 1;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 2, sz * 0.9, sz * 0.12, 0, 0, 7); g.fill();
  // tail
  g.strokeStyle = ink; g.lineWidth = 4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(-sz * 0.8, -sz * 0.25);
  g.quadraticCurveTo(-sz * 1.4, -sz * 0.1 + Math.sin(t * 3) * 8 * s, -sz * 1.7, -sz * 0.45 + Math.sin(t * 3 + 1) * 10 * s); g.stroke();
  const bob = o.sniff ? Math.sin(t * 14) * 2 * s : 0;
  // body + rim
  g.fillStyle = ink; g.beginPath(); g.ellipse(0, -sz * 0.4, sz * 0.9, sz * 0.42, 0, 0, 7); g.fill();
  g.strokeStyle = alpha(rimC, 0.9); g.lineWidth = 3.5 * s; g.beginPath(); g.ellipse(0, -sz * 0.4, sz * 0.9, sz * 0.42, 0, Math.PI * 1.1, Math.PI * 1.85); g.stroke();
  // head
  g.save(); g.translate(sz * 0.78, -sz * 0.45 + bob);
  g.fillStyle = ink; g.beginPath(); g.ellipse(0, 0, sz * 0.42, sz * 0.32, -0.15, 0, 7); g.fill();
  poly(g, [[sz * 0.25, -sz * 0.15], [sz * 0.62, sz * 0.02], [sz * 0.22, sz * 0.16]], ink);
  circle(g, sz * 0.62, sz * 0.02, 5 * s, '#e89aae');
  circle(g, -sz * 0.12, -sz * 0.32, sz * 0.2, ink); circle(g, -sz * 0.12, -sz * 0.32, sz * 0.12, alpha('#e89aae', 0.75));
  const eo = o.expr === 'scared' || o.expr === 'nervous'; circle(g, sz * 0.12, -sz * 0.06, (eo ? 7 : 5.5) * s, '#ffffff');
  if (eo) circle(g, sz * 0.14, -sz * 0.06, 2.2 * s, ink);
  for (const d of [-1, 0, 1]) seg(g, [[sz * 0.55, sz * 0.02], [sz * 0.85, sz * 0.02 + d * 8 * s]], 1.4 * s, alpha('#ffffff', 0.5));
  g.restore();
  // feet
  for (const fx of [-sz * 0.45, sz * 0.35]) seg(g, [[fx, -sz * 0.1], [fx + 6 * s, 0]], 6 * s, ink);
  g.restore();
}

// ---------- immune cell (white round defender) ----------
export function immuneCell(g, x, y, r, t = 0, o = {}) {
  g.save(); g.globalAlpha *= o.a ?? 1; glow(g, x, y, r * 2, '#dfe8ff', 0.18);
  g.fillStyle = '#e8ecf6'; g.beginPath();
  for (let i = 0; i <= 28; i++) { const an = (i / 28) * Math.PI * 2, k = r * (1 + 0.07 * Math.sin(an * 5 + t * 2)); i ? g.lineTo(x + Math.cos(an) * k, y + Math.sin(an) * k) : g.moveTo(x + Math.cos(an) * k, y + Math.sin(an) * k); }
  g.closePath(); g.fill(); circle(g, x + r * 0.35, y + r * 0.3, r * 0.22, alpha('#b9c2dc', 0.7));
  face(g, x, y - r * 0.08, r * 0.8, { expr: o.expr || 'determined', front: true, color: '#1a1830', blink: (t + x * 0.003) % 3.7 > 3.56 });
  g.restore();
}
export function antibody(g, x, y, s = 1, rot = 0, color) {
  const c = color || S().ui.gold; g.save(); g.translate(x, y); g.rotate(rot); glow(g, 0, 0, 40 * s, c, 0.3);
  seg(g, [[0, 26 * s], [0, 0], [-18 * s, -22 * s]], 7 * s, c); seg(g, [[0, 0], [18 * s, -22 * s]], 7 * s, c); g.restore();
}

// ---------- food ----------
export function bean(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#8a3a2e'; g.beginPath(); g.ellipse(0, 0, 22 * s, 14 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,200,.35)'; g.beginPath(); g.ellipse(-6 * s, -5 * s, 7 * s, 3 * s, -0.3, 0, 7); g.fill(); g.restore(); }
export function broccoli(g, x, y, s = 1) { seg(g, [[x, y + 30 * s], [x, y]], 14 * s, '#6fa35a'); for (const [dx, dy, r] of [[0, -14, 22], [-20, -4, 17], [20, -4, 17], [-10, -26, 15], [12, -26, 15]]) circle(g, x + dx * s, y + dy * s, r * s, '#3f7a3c'); circle(g, x - 6 * s, y - 24 * s, 6 * s, 'rgba(200,255,180,.25)'); }
export function bread(g, x, y, s = 1) { g.save(); g.translate(x, y); rr(g, -50 * s, -36 * s, 100 * s, 76 * s, 30 * s); g.fillStyle = '#b77a3c'; g.fill(); rr(g, -40 * s, -26 * s, 80 * s, 58 * s, 22 * s); g.fillStyle = '#f1d6a2'; g.fill(); g.restore(); }
export function fiber(g, x, y, len, t = 0, o = {}) {
  const c = o.color || '#7fd06a', p = o.p ?? 1; g.save(); g.globalAlpha *= o.a ?? 1; g.strokeStyle = c; g.lineWidth = o.w || 6; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i <= 40 * p; i++) { const u = i / 40, xx = x + u * len, yy = y + Math.sin(u * 9 + t * 2 + (o.ph || 0)) * (o.amp || 10); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore();
}
export function hexMol(g, x, y, r, color, a = 1) { const c = color || S().ui.gold; g.save(); g.globalAlpha *= a; glow(g, x, y, r * 2.2, c, 0.35); g.strokeStyle = c; g.lineWidth = Math.max(2, r * 0.22); g.beginPath(); for (let i = 0; i <= 6; i++) { const an = i / 6 * Math.PI * 2 + Math.PI / 6; i ? g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.stroke(); g.restore(); }
export function capsule(g, x, y, s = 1, rot = 0, c1 = '#f4f1ec', c2 = '#e8e3dc') { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -40 * s, -16 * s, 80 * s, 32 * s, 16 * s); g.fillStyle = c2; g.fill(); g.save(); g.beginPath(); g.rect(-40 * s, -16 * s, 40 * s, 32 * s); g.clip(); rr(g, -40 * s, -16 * s, 80 * s, 32 * s, 16 * s); g.fillStyle = c1; g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-30 * s, -10 * s, 56 * s, 4 * s); g.restore(); }

// ---------- sterile isolator (clear box with glove ports), drawn at floor y=by ----------
export function isolator(g, cx, by, w, h, t, M, inside) {
  const x = cx - w / 2, y = by - h;
  rr(g, x - 20, by - 10, w + 40, 30, 6); g.fillStyle = shade(M.wall, -0.6); g.fill();
  g.save(); rr(g, x, y, w, h, 30); g.clip();
  g.fillStyle = linGrad(g, 0, y, 0, by, [alpha(M.practical, 0.18), alpha(M.practical, 0.06)]); g.fillRect(x, y, w, h);
  inside?.(g, x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.28, y); g.lineTo(x + w * 0.12, by); g.lineTo(x - w * 0.06, by); g.closePath(); g.fill();
  g.restore();
  g.strokeStyle = alpha(M.practical, 0.75); g.lineWidth = 5; rr(g, x, y, w, h, 30); g.stroke();
  glow(g, cx, by - h * 0.4, w * 0.7, M.practical, 0.12);
  for (const px of [x + w * 0.28, x + w * 0.72]) { ring(g, px, by - h * 0.42, h * 0.13, 10, shade(M.wall, -0.5)); ring(g, px, by - h * 0.42, h * 0.13, 3, alpha(M.practical, 0.5)); }
}

// ---------- blueprint body (front view line art) with organs ----------
export function bodyOutline(g, cx, top, s, c, o = {}) {
  g.save(); g.translate(cx, top); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 4 / s * Math.min(1, s * 1.2); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.arc(0, 60, 52, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-26, 110); g.lineTo(-26, 128); g.quadraticCurveTo(-110, 132, -118, 170); g.lineTo(-140, 380); g.moveTo(26, 110); g.lineTo(26, 128); g.quadraticCurveTo(110, 132, 118, 170); g.lineTo(140, 380);
  g.moveTo(-96, 180); g.quadraticCurveTo(-92, 300, -84, 420); g.lineTo(-74, 680); g.moveTo(96, 180); g.quadraticCurveTo(92, 300, 84, 420); g.lineTo(74, 680);
  g.moveTo(-10, 440); g.lineTo(-16, 680); g.moveTo(10, 440); g.lineTo(16, 680); g.stroke();
  g.restore();
}
// organ anchors in body space (multiply by s, add cx/top)
export const ORG = { brain: [0, 48], heart: [18, 200], lungL: [-42, 205], lungR: [42, 205], stomach: [-18, 290], gut: [0, 370] };
export function organAt(cx, top, s, k) { const [x, y] = ORG[k]; return [cx + x * s, top + y * s]; }
export function stomachShape(g, x, y, s, c, fill) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(10, -36); g.bezierCurveTo(50, -40, 52, 20, 20, 34); g.bezierCurveTo(-10, 46, -46, 30, -40, 4); g.bezierCurveTo(-36, -10, -6, -4, 0, -18); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = c; g.lineWidth = 4 / s; g.stroke(); g.restore(); }
export function gutShape(g, x, y, s, c, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = (o.w || 10) / s; g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 24; }
  g.beginPath(); g.moveTo(-60, -40); g.lineTo(-60, 50); g.lineTo(60, 50); g.lineTo(60, -40); g.lineTo(-60, -40); g.stroke();
  g.lineWidth = (o.w || 10) * 0.55 / s; g.beginPath(); g.moveTo(-40, -20); for (let i = 0; i < 4; i++) { g.lineTo(40, -20 + i * 18); g.lineTo(-40, -11 + i * 18); } g.stroke(); g.restore();
}
export function brainShape(g, x, y, s, c, fill) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); for (let i = 0; i <= 20; i++) { const an = Math.PI + (i / 20) * Math.PI, rr2 = 34 + 4 * Math.sin(i * 1.7); g.lineTo(Math.cos(an) * rr2 * 1.2, Math.sin(an) * rr2 * 0.9 + 6); } g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = c; g.lineWidth = 3 / s; g.stroke(); seg(g, [[0, -24], [0, 4]], 2 / s, c); g.restore(); }
export function heartShape(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -16, -30, 0, -14); g.bezierCurveTo(16, -30, 30, -6, 0, 14); g.strokeStyle = c; g.lineWidth = 3 / s; g.stroke(); g.restore(); }
export function lungShape(g, x, y, s, c, side) { g.save(); g.translate(x, y); g.scale(s * side, s); g.beginPath(); g.moveTo(-6, -40); g.bezierCurveTo(-30, -36, -34, 30, -28, 40); g.bezierCurveTo(-10, 44, 4, 30, 4, -30); g.closePath(); g.strokeStyle = c; g.lineWidth = 3 / s; g.stroke(); g.restore(); }

// label in blueprint/UI style, fades in at `start`
export function label(g, t, str, x, y, o = {}) { const a = ease.out(prog(t, o.start ?? 0, (o.start ?? 0) + 0.35)) * (o.a ?? 1); if (a <= 0) return; text(g, str, x, y, { size: o.size || V(38, 44), color: o.color || S().ui.cream, font: FONTS.ui, weight: 900, spacing: 2, align: o.align || 'center', alpha: a, glow: o.glow ?? 10, glowColor: alpha(o.color || S().ui.cream, 0.4) }); }
// time of a word inside a shot (relative seconds): found in the English take, scaled to this shot's length
import { EN_SHOTS, EN_WORDS } from './_en.js';
export function wt(info, word, fb = 0.4, after = 0) {
  const es = EN_SHOTS[info.shot.id]; if (!es) return fb; const m = word.toLowerCase();
  const w = EN_WORDS.find(([x, st]) => st >= es[0] + after - 0.05 && st < es[0] + es[1] && x.toLowerCase().replace(/[^\w'-]/g, '').startsWith(m));
  const rel = w ? w[1] - es[0] : fb; return rel * (info.dur / es[1]);
}
export const fadeOut = (t, dur, d = 0.3) => clamp((dur - t) / d);
