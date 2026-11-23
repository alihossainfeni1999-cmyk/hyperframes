// shots/pot.js — 70 s vertical explainer: cooking in "silver" (aluminium) pots, in Bengali.
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, rng, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { kitchen } from '../sets/sets.js';
import { brainShape } from '../_lib.js';
import { YOU } from '../cast.js';

const W = () => E.W, H = () => E.H;
const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));
const ACC = () => '#ff5a4a', GOLD = () => S().ui.gold, GOOD = '#5fd39a';
const ALU = ['#eef1f6', '#b9c0cc', '#7d8594'];
function label(g, str, x, y, size = 64, color, a = 1) { if (a <= 0) return; text(g, str, x, y, { size, color: color || S().ui.cream, font: FONTS.ui, weight: 900, alpha: a, stroke: size * 0.12, strokeColor: 'rgba(0,0,0,.85)', glow: 16, glowColor: alpha(color || S().ui.cream, 0.45) }); }
const pop = (t, a, d = 0.3) => ease.outBack(prog(t, a, a + d));

// ---------- props ----------
// aluminium pot, front view; (x, y) = bottom centre
export function pot(g, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y);
  for (const s of [-1, 1]) { rr(g, s * w / 2 - (s > 0 ? 0 : 70), -h * 0.78, 70, 26, 13); g.fillStyle = ALU[2]; g.fill(); }
  g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, [ALU[2], ALU[0], ALU[1], ALU[2]]);
  g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w / 2 - 14, -20); g.quadraticCurveTo(w / 2 - 18, 0, w / 2 - 50, 0); g.lineTo(-w / 2 + 50, 0); g.quadraticCurveTo(-w / 2 + 18, 0, -w / 2 + 14, -20); g.closePath(); g.fill();
  rr(g, -w / 2 - 12, -h - 14, w + 24, 26, 13); g.fillStyle = ALU[0]; g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-w * 0.32, -h * 0.85, w * 0.06, h * 0.7);
  if (o.dents) { const R = rng(3); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(40,40,50,.35)'; g.beginPath(); g.ellipse((R() - 0.5) * w * 0.8, -h * (0.15 + R() * 0.7), 10 + R() * 16, 6 + R() * 10, R(), 0, 7); g.fill(); } g.fillStyle = 'rgba(120,90,40,.25)'; g.fillRect(-w / 2 + 20, -h * 0.4, w - 40, h * 0.3); }
  if (o.lid) { g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, [ALU[2], ALU[0], ALU[1]]); g.beginPath(); g.ellipse(0, -h - 10, w / 2 + 16, 40, 0, Math.PI, 0); g.fill(); circle(g, 0, -h - 56, 16, ALU[2]); }
  g.restore();
}
function stove(g, x, y, w, t) { rr(g, x - w / 2, y, w, 60, 12); g.fillStyle = '#20232c'; g.fill(); for (let i = 0; i < 9; i++) { const fx = x - w * 0.32 + i * w * 0.08, fh = 34 + Math.sin(t * 18 + i * 2) * 10; g.fillStyle = alpha('#6ab8ff', 0.85); g.beginPath(); g.moveTo(fx - 10, y + 4); g.quadraticCurveTo(fx, y - fh, fx + 10, y + 4); g.fill(); } glow(g, x, y, w * 0.45, '#6ab8ff', 0.25); }
function particles(g, t, x, y, w, h, n, color = '#dfe6f2', seed = 2, a = 1) { const R = rng(seed); for (let i = 0; i < n; i++) { const px = x + R() * w + Math.sin(t * 1.5 + i) * 12, py = y + ((R() * h + t * 30 * (0.5 + R())) % h); glow(g, px, py, 14, color, 0.5 * a); circle(g, px, py, 5, alpha(color, a)); } }
export function curry(g, x, y, w, t) { g.fillStyle = linGrad(g, 0, y - 30, 0, y + 40, ['#d98a2b', '#a0521a']); g.beginPath(); g.ellipse(x, y, w / 2, 40, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) circle(g, x - w * 0.3 + i * w * 0.15, y + Math.sin(t * 3 + i) * 6, 8, 'rgba(255,220,160,.5)'); }
function tomato(g, x, y, s = 1) { circle(g, x, y, 60 * s, '#e0392e'); circle(g, x - 18 * s, y - 18 * s, 16 * s, 'rgba(255,255,255,.3)'); for (let i = 0; i < 5; i++) { const an = i * 1.256; poly(g, [[x, y - 52 * s], [x + Math.cos(an) * 30 * s, y - 52 * s + Math.sin(an) * 14 * s], [x + Math.cos(an + 0.3) * 8 * s, y - 52 * s]], '#3f8a3a'); } }
function lemon(g, x, y, s = 1) { g.fillStyle = '#f2d43a'; g.beginPath(); g.ellipse(x, y, 62 * s, 44 * s, -0.2, 0, 7); g.fill(); circle(g, x + 60 * s, y - 12 * s, 9 * s, '#e2c42a'); circle(g, x - 16 * s, y - 14 * s, 12 * s, 'rgba(255,255,255,.35)'); }
function tamarind(g, x, y, s = 1) { g.strokeStyle = '#7a4a26'; g.lineWidth = 34 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 70 * s, y); g.quadraticCurveTo(x - 20 * s, y - 40 * s, x + 20 * s, y - 10 * s); g.quadraticCurveTo(x + 50 * s, y + 10 * s, x + 80 * s, y - 20 * s); g.stroke(); for (const d of [-40, 0, 45]) circle(g, x + d * s, y - 12 * s + (d > 0 ? 0 : -8 * s), 6 * s, 'rgba(255,220,180,.25)'); }
function pickle(g, x, y, s = 1) { rr(g, x - 55 * s, y - 70 * s, 110 * s, 140 * s, 24 * s); g.fillStyle = 'rgba(220,240,255,.25)'; g.fill(); rr(g, x - 48 * s, y - 20 * s, 96 * s, 84 * s, 18 * s); g.fillStyle = '#d0661c'; g.fill(); rr(g, x - 58 * s, y - 92 * s, 116 * s, 28 * s, 8 * s); g.fillStyle = '#b02a2a'; g.fill(); }
function salt(g, x, y, s = 1) { rr(g, x - 45 * s, y - 120 * s, 90 * s, 150 * s, 26 * s); g.fillStyle = 'rgba(235,240,250,.9)'; g.fill(); rr(g, x - 45 * s, y - 150 * s, 90 * s, 40 * s, 14 * s); g.fillStyle = ALU[1]; g.fill(); }
function kidney(g, x, y, s, fill, line, mx = 1) { g.save(); g.translate(x, y); g.scale(s * mx, s); g.beginPath(); g.moveTo(10, -90); g.bezierCurveTo(90, -110, 110, 60, 30, 95); g.bezierCurveTo(-20, 115, -60, 70, -30, 30); g.bezierCurveTo(-10, 10, -10, -10, -30, -30); g.bezierCurveTo(-60, -70, -40, -85, 10, -90); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 5 / s; g.stroke(); g.restore(); }
function bone(g, x, y, s, c) { g.save(); g.translate(x, y); g.rotate(-0.6); g.fillStyle = c; rr(g, -70 * s, -14 * s, 140 * s, 28 * s, 14 * s); g.fill(); for (const dx of [-70, 70]) for (const dy of [-16, 16]) circle(g, dx * s, dy * s, 22 * s, c); g.restore(); }
function drop(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 70 * s); g.quadraticCurveTo(x + 55 * s, y, x, y + 40 * s); g.quadraticCurveTo(x - 55 * s, y, x, y - 70 * s); g.fill(); }
function steelPot(g, x, y, s) { pot(g, x, y, 260 * s, 170 * s); g.fillStyle = 'rgba(140,190,255,.18)'; g.fillRect(x - 120 * s, y - 160 * s, 240 * s, 150 * s); }
function kadai(g, x, y, s) { g.fillStyle = '#25262c'; g.beginPath(); g.ellipse(x, y - 40 * s, 150 * s, 70 * s, 0, 0, Math.PI); g.fill(); rr(g, x - 160 * s, y - 52 * s, 320 * s, 16 * s, 8 * s); g.fill(); for (const d of [-1, 1]) { g.strokeStyle = '#25262c'; g.lineWidth = 12 * s; g.beginPath(); g.arc(x + d * 175 * s, y - 50 * s, 22 * s, 0, 7); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x - 40 * s, y - 20 * s, 60 * s, 20 * s, 0, 0.2, 1.6); g.stroke(); }
function clayPot(g, x, y, s) { g.fillStyle = linGrad(g, x - 130 * s, 0, x + 130 * s, 0, ['#8a3e1e', '#c8673a', '#8a3e1e']); g.beginPath(); g.ellipse(x, y - 90 * s, 130 * s, 100 * s, 0, 0, 7); g.fill(); rr(g, x - 70 * s, y - 210 * s, 140 * s, 40 * s, 16 * s); g.fillStyle = '#a24f28'; g.fill(); g.strokeStyle = 'rgba(255,220,180,.35)'; g.lineWidth = 4; for (const dy of [-110, -80]) { g.beginPath(); g.ellipse(x, y + dy * s, 118 * s, 14 * s, 0, 0, Math.PI); g.stroke(); } }
function card(g, t) { UI.blueprint(g); }
function check(g, x, y, r, p, c = GOOD) { if (p <= 0) return; ring(g, x, y, r, 6, c); seg(g, [[x - r * 0.45, y], [x - r * 0.1, y + r * 0.35], [lerp(x - r * 0.1, x + r * 0.5, clamp((p - 0.4) / 0.6)), lerp(y + r * 0.35, y - r * 0.35, clamp((p - 0.4) / 0.6))]], 9, c); }
function cross(g, x, y, r, p, c) { if (p <= 0) return; c = c || ACC(); ring(g, x, y, r, 8, c); seg(g, [[x - r * 0.6, y + r * 0.6], [lerp(x - r * 0.6, x + r * 0.6, p), lerp(y + r * 0.6, y - r * 0.6, p)]], 10, c); }

// ---------- shots ----------
// a01 — the "silver" pot cooking every day
registerShot('a01', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12), y: 40 * t }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'interiorWarm' });
  layer(g, cam, 1, (g) => { const sx = CX + 120, sy = GY - 260; rr(g, sx - 260, sy + 60, 520, 260, 10); g.fillStyle = shade(M.wall, -0.5); g.fill(); stove(g, sx, sy, 380, t); pot(g, sx, sy, 300, 200);
    for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; g.fillStyle = alpha('#ffffff', 0.18 * (1 - ph)); g.beginPath(); g.arc(sx - 60 + i * 40 + Math.sin(ph * 8) * 20, sy - 240 - ph * 260, 30 + ph * 40, 0, 7); g.fill(); }
    drawFigure(g, { x: CX - 230, y: GY, s: 1.5, facing: 1, outfit: YOU, pose: breathe(POSES.reach, t), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } }); });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });
// a02 — it isn't really silver
registerShot('a02', { draw(g, t, info) {
  card(g, t); const x = W() / 2, y = H() * 0.36, k = pop(t, 0.05);
  g.save(); g.translate(x, y); g.scale(k, k); poly(g, [[-200, 60], [200, 60], [150, -60], [-150, -60]], '#d8dde6'); poly(g, [[-150, -60], [150, -60], [120, -90], [-120, -90]], '#f4f6fa'); text(g, 'Ag', 0, 0, { size: 80, color: '#7d8594', font: FONTS.ui, weight: 900 }); g.restore();
  cross(g, x, y, 260, ease.out(prog(t, 0.4, 0.9))); label(g, 'রুপা নয়!', x, H() * 0.6, 110, ACC(), ease.out(prog(t, 0.5, 0.8)));
} });
// a03 — it's aluminium
registerShot('a03', { draw(g, t, info) {
  card(g, t); const x = W() / 2, y = H() * 0.34, k = pop(t, 0.05, 0.4);
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, -190, -220, 380, 440, 30); g.fillStyle = 'rgba(220,230,245,.12)'; g.fill(); g.strokeStyle = '#dfe6f2'; g.lineWidth = 6; g.stroke();
  text(g, '১৩', -130, -160, { size: 54, color: '#dfe6f2', font: FONTS.ui, weight: 900, align: 'left' }); text(g, 'Al', 0, -10, { size: 200, color: '#ffffff', font: FONTS.ui, weight: 900, glow: 30, glowColor: 'rgba(200,220,255,.7)' }); text(g, 'অ্যালুমিনিয়াম', 0, 150, { size: 50, color: '#dfe6f2', font: FONTS.ui, weight: 900 }); g.restore();
  pot(g, x, H() * 0.7, 300, 200);
} });
// a04 — some of it can get into your food (macro inside the pot)
registerShot('a04', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.15) };
  layer(g, cam, 1, (g) => { backdrop(g, ['#1a0f08', '#3a2010']); const wx = W() * 0.08;
    g.fillStyle = linGrad(g, 0, 0, wx + 140, 0, [ALU[2], ALU[0], ALU[1]]); g.fillRect(-100, -100, wx + 140, H() + 200);
    g.fillStyle = linGrad(g, 0, H() * 0.3, 0, H(), ['#d98a2b', '#8a4212']); g.fillRect(wx + 40, H() * 0.3, W(), H());
    for (let i = 0; i < 8; i++) circle(g, wx + 200 + i * 110, H() * 0.3 + Math.sin(t * 3 + i) * 10, 22, 'rgba(255,220,160,.35)');
    const R = rng(7); for (let i = 0; i < 30; i++) { const st = R() * 2.5, p = clamp((t - st) / 2.5); if (p <= 0) continue; const px = lerp(wx + 40, wx + 60 + R() * W() * 0.8, ease.out(p)), py = H() * (0.35 + R() * 0.55) + Math.sin(t * 2 + i) * 14; glow(g, px, py, 22, '#e8eef8', 0.6); circle(g, px, py, 7, '#f2f6ff'); } });
  label(g, 'খাবারে মিশে যায়', W() / 2, H() * 0.14, 76, S().ui.cream, ease.out(prog(t, 0.6, 1.0)));
} });
// a05 — sour foods: tomato, tamarind, lemon, pickle
registerShot('a05', { draw(g, t, info) {
  card(g, t); const d = info.dur, ts = [0.35, 0.5, 0.65, 0.8].map((f) => f * d);
  label(g, 'টক খাবার', W() / 2, H() * 0.1, 96, GOLD(), ease.out(prog(t, 0.1, 0.4)));
  const pos = [[W() * 0.28, H() * 0.28], [W() * 0.72, H() * 0.28], [W() * 0.28, H() * 0.47], [W() * 0.72, H() * 0.47]], fns = [tomato, tamarind, lemon, pickle], nm = ['টমেটো', 'তেঁতুল', 'লেবু', 'আচার'];
  pos.forEach(([x, y], i) => { const k = pop(t, ts[i]); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k * 1.3, k * 1.3); fns[i](g, 0, 0, 1); g.restore(); label(g, nm[i], x, y + 120, 48, S().ui.cream, k); });
  pot(g, W() / 2, H() * 0.74, 320, 180);
} });
// a06 — lots of salt, long cooking
registerShot('a06', { draw(g, t, info) {
  card(g, t); const x = W() / 2;
  const k1 = pop(t, 0.1); if (k1 > 0) { g.save(); g.translate(W() * 0.3, H() * 0.28); g.rotate(2.4 * ease.out(prog(t, 0.2, 0.6))); g.scale(k1 * 1.3, k1 * 1.3); salt(g, 0, 0); g.restore(); const R = rng(4); for (let i = 0; i < 24; i++) { const ph = (t * 1.4 + R()) % 1; circle(g, W() * 0.36 + (R() - 0.5) * 60, H() * 0.34 + ph * 460, 5, '#ffffff'); } }
  label(g, 'বেশি লবণ', W() * 0.3, H() * 0.12, 64, S().ui.cream, ease.out(prog(t, 0.2, 0.5)));
  const k2 = pop(t, info.dur * 0.45); if (k2 > 0) { g.save(); g.translate(W() * 0.72, H() * 0.26); g.scale(k2, k2); FX.clock(g, 0, 0, 120, t * 3000, { face: '#e9e2ea' }); g.restore(); label(g, 'অনেকক্ষণ জ্বাল', W() * 0.72, H() * 0.12, 60, S().ui.cream, k2); }
  stove(g, x, H() * 0.66, 420, t); pot(g, x, H() * 0.66, 320, 200);
} });
// a07 — leaving food in the pot (night, lid on)
registerShot('a07', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'night' });
  layer(g, cam, 1, (g) => { const x = CX, y = GY - 140; rr(g, x - 300, y, 600, 40, 10); g.fillStyle = shade(M.wall, -0.5); g.fill(); pot(g, x, y, 330, 210, { lid: true });
    const R = rng(6); for (let i = 0; i < 10; i++) { const ph = (t * 0.3 + R()) % 1; glow(g, x - 140 + R() * 280, y - 40 - ph * 140, 12, '#e8eef8', 0.5 * (1 - ph)); } });
  veil(g, '#050815', 0.25); label(g, 'সারা রাত পাতিলেই', W() / 2, H() * 0.12, 70, S().ui.cream, ease.out(prog(t, 0.3, 0.6)));
  FX.clock(g, W() * 0.84, H() * 0.22, 60, 22 * 3600 + t * 9000, { face: '#cfd6ea' });
} });
// a08 — aluminium leaches more (meter rising)
registerShot('a08', { draw(g, t, info) {
  card(g, t); const p = ease.inOut(prog(t, 0.2, info.dur - 0.2)), x = W() / 2, y0 = H() * 0.68, h = 700;
  rr(g, x - 70, y0 - h, 140, h, 70); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); rr(g, x - 70, y0 - h * (0.2 + 0.75 * p), 140, h * (0.2 + 0.75 * p), 70); g.fillStyle = mix(GOOD, ACC(), p); g.fill();
  label(g, 'Al', x, y0 + 80, 70, '#dfe6f2'); label(g, '↑ বেশি মেশে', x, H() * 0.1, 84, ACC(), ease.out(prog(t, 0.4, 0.8)));
  particles(g, t, x - 300, y0 - h, 600, h, Math.round(8 + 30 * p), '#e8eef8', 5, 0.7);
} });
// kidneys (a09 healthy, a10 diseased)
function kidneys(g, t, sick) {
  card(g, t); const bp = UI.bpStroke(), y = H() * 0.38, k = sick ? ACC() : GOOD;
  for (const d of [-1, 1]) kidney(g, W() / 2 + d * 220, y, 1.5, alpha(k, sick ? 0.2 : 0.12), k, d);
  const R = rng(9);
  for (let i = 0; i < 26; i++) { const ph = (t * 0.45 + R()) % 1, side = i % 2 ? 1 : -1, cx = W() / 2 + side * 220;
    if (!sick || ph < 0.5) { const px = cx + side * lerp(-220, 220, ph), py = y + Math.sin(ph * 6 + i) * 90; glow(g, px, py, 14, '#e8eef8', 0.5); circle(g, px, py, 6, '#f2f6ff'); }
    else { const px = cx + (R() - 0.5) * 120, py = y + (R() - 0.5) * 180; circle(g, px, py, 7, ACC()); } }
}
registerShot('a09', { draw(g, t, info) { kidneys(g, t, false); label(g, 'সুস্থ কিডনি', W() / 2, H() * 0.1, 84, GOOD, ease.out(prog(t, 0.2, 0.5))); check(g, W() / 2, H() * 0.64, 70, ease.out(prog(t, 0.6, 1.1))); label(g, 'বের করে দেয়', W() / 2, H() * 0.71, 56, S().ui.cream, ease.out(prog(t, 0.8, 1.1))); } });
registerShot('a10', { draw(g, t, info) { kidneys(g, t, true); label(g, 'কিডনির রোগ', W() / 2, H() * 0.1, 84, ACC(), ease.out(prog(t, 0.2, 0.5))); label(g, 'অ্যালুমিনিয়াম জমে', W() / 2, H() * 0.66, 64, S().ui.cream, ease.out(prog(t, 0.8, 1.2))); } });
// a11 — bones, anaemia, brain
registerShot('a11', { draw(g, t, info) {
  card(g, t); const d = info.dur, ts = [0.15, 0.4, 0.65].map((f) => f * d), ys = [H() * 0.17, H() * 0.37, H() * 0.57], nm = ['হাড় দুর্বল', 'রক্তশূন্যতা', 'মস্তিষ্কের সমস্যা'];
  ys.forEach((y, i) => { const k = pop(t, ts[i]); if (k <= 0) return; const x = W() * 0.3; g.save(); g.translate(x, y); g.scale(k, k);
    if (i === 0) bone(g, 0, 0, 1.2, '#e8e2d4'); else if (i === 1) drop(g, 0, 10, 1.4, '#d63a3a'); else brainShape(g, 0, 0, 2.2, '#f0a0b8', 'rgba(240,160,184,.2)'); g.restore();
    glow(g, x, y, 160, ACC(), 0.25 * k); label(g, nm[i], W() * 0.66, y, 58, S().ui.cream, k); });
} });
// a12 — a hidden danger (worried face)
registerShot('a12', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12) }; blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.2 }, { mood: 'night' }), cam, 0.4); veil(g, '#05040a', 0.55);
  layer(g, cam, 1, (g) => bigFace(g, W() / 2, H() * 0.5, 330, { outfit: YOU, expr: 'shocked', look: [0.3, 0], rimColor: '#ff8a6a', rimSide: 1 }));
} });
// a13 — cheap pots made by melting scrap
registerShot('a13', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  layer(g, cam, 0.5, (g) => { backdrop(g, ['#0d0806', '#2a1208']); glow(g, W() / 2, H() * 0.55, 700, '#ff7a20', 0.35); });
  layer(g, cam, 1, (g) => { const R = rng(11);
    for (let i = 0; i < 18; i++) { const x = W() * 0.15 + R() * W() * 0.7, y = H() * 0.22 + R() * 160, s = 0.5 + R() * 0.5; g.save(); g.translate(x, y); g.rotate(R() * 6); rr(g, -50 * s, -30 * s, 100 * s, 60 * s, 8 * s); g.fillStyle = mix('#7d8594', '#4a4f5a', R()); g.fill(); g.restore(); }
    const cx = W() / 2, cy = H() * 0.56; g.fillStyle = '#3a2a26'; g.beginPath(); g.moveTo(cx - 240, cy - 120); g.lineTo(cx + 240, cy - 120); g.lineTo(cx + 180, cy + 140); g.lineTo(cx - 180, cy + 140); g.closePath(); g.fill();
    g.fillStyle = linGrad(g, 0, cy - 120, 0, cy - 60, ['#fff2a0', '#ff8a20']); g.beginPath(); g.ellipse(cx, cy - 110, 230, 40, 0, 0, 7); g.fill(); glow(g, cx, cy - 120, 300, '#ffb040', 0.6);
    for (let i = 0; i < 20; i++) { const ph = (t * 0.8 + i / 20) % 1; FX.sparkle(g, cx + Math.sin(i * 7) * 200 * ph, cy - 140 - ph * 400, 10, '#ffd080', 1 - ph); }
    const p = ease.inOut(prog(t, info.dur * 0.55, info.dur)); if (p > 0) pot(g, cx, H() * 0.72 + (1 - p) * 200, 280, 170); });
  label(g, 'ভাঙারি গলিয়ে', W() / 2, H() * 0.1, 80, GOLD(), ease.out(prog(t, 0.3, 0.6)));
} });
// a14 — toxic metals like lead (Pb) can leach
registerShot('a14', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) }; card(g, t);
  layer(g, cam, 1, (g) => { const x = W() / 2, y = H() * 0.62; pot(g, x, y, 420, 300, { dents: true }); curry(g, x, y - 290, 380, t);
    const R = rng(13); for (let i = 0; i < 14; i++) { const ph = (t * 0.35 + R()) % 1, px = x + (R() - 0.5) * 360, py = y - 260 - ph * 520; const a = clamp(Math.sin(ph * Math.PI)) * ease.out(prog(t, 0.4, 1.2));
      glow(g, px, py, 40, ACC(), 0.5 * a); rr(g, px - 34, py - 24, 68, 48, 12); g.fillStyle = alpha(ACC(), 0.85 * a); g.fill(); text(g, 'Pb', px, py + 2, { size: 30, color: alpha('#ffffff', a), font: FONTS.ui, weight: 900 }); } });
  label(g, 'সিসা (Pb)', W() / 2, H() * 0.1, 100, ACC(), ease.out(prog(t, 0.8, 1.2))); label(g, 'বিষাক্ত ধাতু', W() / 2, H() * 0.17, 60, S().ui.cream, ease.out(prog(t, 1.2, 1.6)));
} });
// tips checklist (a15–a17): items appear one per shot, the current one is animated
const TIPS = ['টক খাবার কম রাঁধুন', 'খাবার অন্য পাত্রে রাখুন', 'ক্ষয়ে গেলে পাতিল বদলান'];
function tips(g, t, n, info) {
  card(g, t); label(g, 'কী করবেন?', W() / 2, H() * 0.08, 90, GOLD());
  for (let i = 0; i <= n; i++) { const y = H() * (0.18 + i * 0.075), on = i < n ? 1 : ease.out(prog(t, 0.1, 0.5));
    rr(g, 90, y - 50, W() - 180, 100, 30); g.fillStyle = alpha(GOOD, 0.1 * on); g.fill(); check(g, 160, y, 32, i < n ? 1 : ease.out(prog(t, 0.2, 0.7)));
    text(g, TIPS[i], 220, y + 2, { size: 52, color: alpha(S().ui.cream, on), font: FONTS.ui, weight: 900, align: 'left' }); }
}
registerShot('a15', { draw(g, t, info) { tips(g, t, 0, info); const x = W() / 2, y = H() * 0.62; tomato(g, x - 130, y - 160, 1.2); cross(g, x - 130, y - 160, 110, ease.out(prog(t, 0.6, 1.1))); pot(g, x + 80, y + 80, 300, 180); } });
registerShot('a16', { draw(g, t, info) {
  tips(g, t, 1, info); const y = H() * 0.66, p = ease.inOut(prog(t, 0.4, info.dur - 0.3));
  pot(g, W() * 0.28, y, 280, 170); g.fillStyle = '#f4f1ec'; g.beginPath(); g.moveTo(W() * 0.6, y - 120); g.quadraticCurveTo(W() * 0.75, y + 10, W() * 0.9, y - 120); g.closePath(); g.fill(); glow(g, W() * 0.75, y - 80, 140, GOOD, 0.2);
  const bx = lerp(W() * 0.28, W() * 0.75, p), by = y - 230 - Math.sin(p * Math.PI) * 160; g.fillStyle = '#d98a2b'; g.beginPath(); g.ellipse(bx, by, 70, 34, 0, 0, 7); g.fill();
  FX.rings(g, W() * 0.75, y - 100, t, { color: GOOD, a: 0.3 * p, r0: 60, r1: 160 });
} });
registerShot('a17', { draw(g, t, info) {
  tips(g, t, 2, info); const y = H() * 0.74, p = ease.inOut(prog(t, 0.6, info.dur - 0.4));
  g.save(); g.globalAlpha *= 1 - p; pot(g, W() / 2 - p * 300, y, 300, 190, { dents: true }); g.restore(); cross(g, W() / 2 - p * 300, y - 100, 140, ease.out(prog(t, 0.3, 0.6)) * (1 - p));
  if (p > 0) { g.save(); g.globalAlpha *= p; steelPot(g, W() / 2 + (1 - p) * 300, y, 1.1); g.restore(); check(g, W() / 2 + (1 - p) * 300, y - 280, 50, p); }
} });
// a18 — stainless steel, iron, clay
registerShot('a18', { draw(g, t, info) {
  card(g, t); label(g, 'ভালো বিকল্প', W() / 2, H() * 0.08, 90, GOOD); const d = info.dur, ys = [H() * 0.24, H() * 0.42, H() * 0.6];
  const fns = [(x, y) => steelPot(g, x, y + 90, 0.9), (x, y) => kadai(g, x, y + 60, 1.0), (x, y) => clayPot(g, x, y + 110, 0.9)], nm = ['স্টেইনলেস স্টিল', 'লোহার কড়াই', 'মাটির হাঁড়ি'];
  ys.forEach((y, i) => { const k = pop(t, [0.25, 0.5, 0.7][i] * d); if (k <= 0) return; const x = W() * 0.3; glow(g, x, y, 170, GOOD, 0.2 * k); g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fns[i](x, y); g.restore(); label(g, nm[i], W() * 0.68, y, 52, S().ui.cream, k); });
} });
// a19 — which pot do you use most?
registerShot('a19', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'golden' });
  layer(g, cam, 1, (g) => { drawFigure(g, { x: CX - 80, y: GY, s: 1.9, facing: 1, outfit: YOU, pose: breathe(POSES.think, t), expr: 'thinking', look: [0.4, -0.5], rim: { color: M.rim, dir: [0, -1] } });
    const k = pop(t, 0.3); if (k > 0) { g.save(); g.translate(CX + 230, GY - 640); g.scale(k, k); text(g, '?', 0, 0, { size: 220, color: GOLD(), font: FONTS.title, weight: 700, glow: 30, glowColor: alpha(GOLD(), 0.7) }); g.restore(); } });
} });
// a20 — comment and follow
registerShot('a20', { draw(g, t, info) {
  card(g, t); const x = W() / 2; pot(g, x, H() * 0.36, 300, 190); glow(g, x, H() * 0.3, 300, '#9fd8ff', 0.25);
  UI.bubble(g, x - 200, H() * 0.48, { w: 160, h: 90 }); label(g, 'কমেন্টে জানান', x + 80, H() * 0.48, 60, S().ui.cream, ease.out(prog(t, 0.2, 0.5)));
  const sp = ease.outBack(prog(t, 0.6, 1.1)); if (sp > 0) { g.save(); g.translate(x, H() * 0.6); g.scale(sp, sp); rr(g, -260, -70, 520, 140, 70); g.fillStyle = '#1877f2'; g.fill(); text(g, 'ফলো করুন', 0, 4, { size: 72, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
} });
