// shots/rice.js — vertical explainer: reheated leftover rice (Bacillus cereus), Bengali.
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, rng, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, face } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { kitchen } from '../sets/sets.js';
import { YOU } from '../cast.js';

const W = () => E.W, H = () => E.H;
const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));
const RED = '#ff4a3a', GOOD = '#5fd39a', GOLD = () => S().ui.gold, BUG = '#b06cff';
const pop = (t, a, d = 0.3) => ease.outBack(prog(t, a, a + d));
function label(g, str, x, y, size = 64, color, a = 1) { if (a <= 0) return; text(g, str, x, y, { size, color: color || S().ui.cream, font: FONTS.ui, weight: 900, alpha: a, stroke: size * 0.12, strokeColor: 'rgba(0,0,0,.85)', glow: 16, glowColor: alpha(color || S().ui.cream, 0.45) }); }
function check(g, x, y, r, p, c = GOOD) { if (p <= 0) return; ring(g, x, y, r, 6, c); seg(g, [[x - r * 0.45, y], [x - r * 0.1, y + r * 0.35], [lerp(x - r * 0.1, x + r * 0.5, clamp((p - 0.4) / 0.6)), lerp(y + r * 0.35, y - r * 0.35, clamp((p - 0.4) / 0.6))]], 9, c); }
function cross(g, x, y, r, p, c = RED) { if (p <= 0) return; ring(g, x, y, r, 8, c); seg(g, [[x - r * 0.6, y + r * 0.6], [lerp(x - r * 0.6, x + r * 0.6, p), lerp(y + r * 0.6, y - r * 0.6, p)]], 10, c); }
const card = (g) => UI.blueprint(g);

// ---------- props ----------
export function stove(g, x, y, w, t) { rr(g, x - w / 2, y, w, 60, 12); g.fillStyle = '#20232c'; g.fill(); for (let i = 0; i < 9; i++) { const fx = x - w * 0.32 + i * w * 0.08, fh = 40 + Math.sin(t * 18 + i * 2) * 12; g.fillStyle = alpha('#ff9a3a', 0.9); g.beginPath(); g.moveTo(fx - 11, y + 4); g.quadraticCurveTo(fx, y - fh, fx + 11, y + 4); g.fill(); } glow(g, x, y, w * 0.5, '#ff7a20', 0.3); }
function riceMound(g, x, y, w, h, o = {}) { g.fillStyle = o.color || '#f6f2e8'; g.beginPath(); g.ellipse(x, y, w / 2, h, 0, Math.PI, 0); g.fill(); const R = rng(o.seed || 3); g.strokeStyle = 'rgba(180,170,150,.5)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const an = Math.PI + R() * Math.PI, rr2 = Math.sqrt(R()); const px = x + Math.cos(an) * w / 2 * rr2, py = y + Math.sin(an) * h * rr2; g.beginPath(); g.ellipse(px, py, 9, 4, R() * 3, 0, 7); g.stroke(); } }
export function bowl(g, x, y, s = 1, rice = true) { if (rice) riceMound(g, x, y - 70 * s, 300 * s, 90 * s); g.fillStyle = linGrad(g, x - 160 * s, 0, x + 160 * s, 0, ['#c9c4bc', '#f2eee8', '#bdb7ae']); g.beginPath(); g.moveTo(x - 165 * s, y - 75 * s); g.quadraticCurveTo(x, y + 90 * s, x + 165 * s, y - 75 * s); g.closePath(); g.fill(); rr(g, x - 60 * s, y + 4 * s, 120 * s, 18 * s, 8 * s); g.fill(); }
export function kadai(g, x, y, s, t, rice = true) { if (rice) riceMound(g, x, y - 52 * s, 280 * s, 50 * s, { seed: 5 }); g.fillStyle = '#26272d'; g.beginPath(); g.ellipse(x, y - 52 * s, 165 * s, 80 * s, 0, 0, Math.PI); g.fill(); rr(g, x - 175 * s, y - 62 * s, 350 * s, 18 * s, 9 * s); g.fill(); for (const d of [-1, 1]) { g.strokeStyle = '#26272d'; g.lineWidth = 12 * s; g.beginPath(); g.arc(x + d * 190 * s, y - 58 * s, 24 * s, 0, 7); g.stroke(); } for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; g.fillStyle = alpha('#ffffff', 0.16 * (1 - ph)); g.beginPath(); g.arc(x - 80 * s + i * 55 * s, y - 120 * s - ph * 260 * s, (30 + ph * 40) * s, 0, 7); g.fill(); } }
// Bacillus cereus: purple rod with a face; o.mood: 'sleepy' | 'smirk'
export function bacillus(g, x, y, r, t, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); glow(g, 0, 0, r * 2.4, BUG, 0.3); rr(g, -r * 1.4, -r * 0.6, r * 2.8, r * 1.2, r * 0.6); g.fillStyle = shade(BUG, -0.15); g.fill(); rr(g, -r * 1.2, -r * 0.45, r * 2.0, r * 0.3, r * 0.15); g.fillStyle = alpha('#ffffff', 0.25); g.fill(); g.rotate(-(o.rot || 0)); face(g, 0, 0, r * 0.8, { expr: o.expr || 'smirk', front: true, color: '#140a1e' }); g.restore(); }
// spore: thick-shelled oval; awake = 0..1 (eyes open, shell cracks)
function spore(g, x, y, r, t, awake = 0, o = {}) { g.save(); g.translate(x, y); if (o.shield) { ring(g, 0, 0, r * 1.5, 6, alpha('#9fd8ff', 0.6)); glow(g, 0, 0, r * 2, '#9fd8ff', 0.3); }
  g.fillStyle = mix('#6a5a3a', BUG, awake); g.beginPath(); g.ellipse(0, 0, r * 1.1, r * 0.8, 0, 0, 7); g.fill(); g.strokeStyle = mix('#3a2e1a', shade(BUG, -0.3), awake); g.lineWidth = r * 0.2; g.stroke();
  if (awake > 0.4) { g.strokeStyle = alpha('#ffffff', awake); g.lineWidth = 3; g.beginPath(); g.moveTo(-r * 0.2, -r * 0.8); g.lineTo(0, -r * 0.3); g.lineTo(r * 0.25, -r * 0.6); g.stroke(); }
  face(g, 0, 0, r * 0.65, { expr: awake > 0.5 ? 'smirk' : 'sleepy', front: true, color: '#140a1e', blink: awake < 0.5 }); g.restore(); }
export function toxin(g, x, y, s, a = 1) { g.save(); g.globalAlpha *= a; glow(g, x, y, 34 * s, RED, 0.6); poly(g, [[x, y - 18 * s], [x + 16 * s, y + 12 * s], [x - 16 * s, y + 12 * s]], RED); text(g, '!', x, y + 3 * s, { size: 20 * s, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
function fridge(g, x, y, s, open = 0) { rr(g, x - 140 * s, y - 520 * s, 280 * s, 520 * s, 24 * s); g.fillStyle = '#dfe6ee'; g.fill(); g.fillStyle = '#c3ccd8'; g.fillRect(x - 140 * s, y - 360 * s, 280 * s, 8 * s); rr(g, x + 100 * s, y - 470 * s, 14 * s, 80 * s, 7 * s); g.fillStyle = '#8a94a4'; g.fill(); rr(g, x + 100 * s, y - 320 * s, 14 * s, 120 * s, 7 * s); g.fill();
  if (open > 0) { g.fillStyle = alpha('#eaf6ff', 0.9); rr(g, x - 130 * s, y - 350 * s, 260 * s * open, 340 * s, 10 * s); g.fill(); glow(g, x, y - 180 * s, 260 * s, '#cfeaff', 0.4 * open); } }

// ---------- shots ----------
registerShot('r01', { draw(g, t, info) {  // leftover rice reheated in the morning
  const cam = { z: push(t, info.dur, 1.0, 1.1) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'golden' });
  layer(g, cam, 1, (g) => { const sx = CX + 140, sy = GY - 250; rr(g, sx - 250, sy + 60, 500, 250, 10); g.fillStyle = shade(M.wall, -0.5); g.fill(); stove(g, sx, sy, 360, t); kadai(g, sx, sy, 1.0, t);
    drawFigure(g, { x: CX - 230, y: GY, s: 1.5, facing: 1, outfit: YOU, pose: breathe(POSES.reach, t), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } }); });
  FX.clock(g, W() * 0.82, H() * 0.1, 60, 7 * 3600 + 30 * 60 + t * 60, { face: '#e9e2ea' }); FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });
registerShot('r02', { draw(g, t, info) {  // Careful!
  card(g); const k = pop(t, 0.05, 0.35); glow(g, W() / 2, H() * 0.38, 500, RED, 0.35 * k);
  g.save(); g.translate(W() / 2, H() * 0.32); g.scale(k, k); poly(g, [[0, -200], [220, 170], [-220, 170]], RED); text(g, '!', 0, 40, { size: 260, color: '#ffffff', font: FONTS.title, weight: 700 }); g.restore();
  label(g, 'সাবধান!', W() / 2, H() * 0.58, 160, GOLD(), k);
} });
registerShot('r03', { draw(g, t, info) {  // reheating alone doesn't make it safe
  card(g); stove(g, W() / 2, H() * 0.55, 420, t); kadai(g, W() / 2, H() * 0.55, 1.1, t);
  label(g, 'গরম করলেই নিরাপদ?', W() / 2, H() * 0.12, 74, S().ui.cream, ease.out(prog(t, 0.1, 0.4))); cross(g, W() / 2, H() * 0.3, 110, ease.out(prog(t, 0.6, 1.1)));
} });
registerShot('r04', { draw(g, t, info) {  // spores of Bacillus cereus in rice
  const cam = { z: push(t, info.dur, 1.0, 1.15) }; card(g);
  layer(g, cam, 1, (g) => { const x = W() / 2, y = H() * 0.38; g.save(); g.translate(x, y); g.rotate(-0.3); g.fillStyle = linGrad(g, -380, 0, 380, 0, ['#e8e0cc', '#fbf8f0', '#ddd4bc']); g.beginPath(); g.ellipse(0, 0, 400, 150, 0, 0, 7); g.fill(); g.restore();
    const R = rng(4); for (let i = 0; i < 6; i++) { const k = pop(t, 0.5 + i * 0.15); if (k <= 0) continue; const px = x + (R() - 0.5) * 520, py = y + (R() - 0.5) * 140; g.save(); g.translate(px, py); g.scale(k, k); spore(g, 0, 0, 34, t, 0); g.restore(); } });
  label(g, 'Bacillus cereus', W() / 2, H() * 0.12, 70, BUG, ease.out(prog(t, 1.0, 1.4))); label(g, 'ব্যাকটেরিয়ার স্পোর', W() / 2, H() * 0.6, 66, S().ui.cream, ease.out(prog(t, 1.4, 1.8)));
} });
registerShot('r05', { draw(g, t, info) {  // spores survive boiling
  card(g); const x = W() / 2, y = H() * 0.38;
  g.fillStyle = linGrad(g, 0, y - 300, 0, y + 300, ['rgba(120,180,255,.35)', 'rgba(60,110,200,.5)']); rr(g, 80, y - 320, W() - 160, 640, 40); g.fill();
  for (let i = 0; i < 30; i++) { const ph = (t * 0.9 + i / 30) % 1; circle(g, 120 + (i * 97) % (W() - 240), y + 300 - ph * 620, 6 + (i % 4) * 4, alpha('#dff0ff', 0.6 * (1 - ph))); }
  spore(g, x, y, 90, t, 0, { shield: true }); stove(g, x, y + 330, 600, t);
  label(g, '১০০°C', W() * 0.2, H() * 0.1, 70, RED, ease.out(prog(t, 0.2, 0.5))); label(g, 'তবুও বেঁচে থাকে', W() / 2, H() * 0.66, 70, S().ui.cream, ease.out(prog(t, 0.8, 1.2)));
} });
registerShot('r06', { draw(g, t, info) {  // left at room temperature for hours → spores wake up
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'interiorWarm' });
  const p = ease.inOut(prog(t, info.dur * 0.45, info.dur * 0.85));
  layer(g, cam, 1, (g) => { const x = CX, y = GY - 150; rr(g, x - 320, y, 640, 40, 10); g.fillStyle = shade(M.wall, -0.5); g.fill(); bowl(g, x, y, 1.2);
    for (let i = 0; i < 4; i++) spore(g, x - 150 + i * 100, y - 150 - (i % 2) * 40, 26, t, p); });
  FX.clock(g, W() * 0.2, H() * 0.12, 80, t * 6000, { face: '#e9e2ea' }); label(g, 'ঘণ্টার পর ঘণ্টা', W() * 0.62, H() * 0.12, 60, S().ui.cream, ease.out(prog(t, 0.3, 0.6)));
  label(g, 'স্পোর জেগে ওঠে', W() / 2, H() * 0.66, 70, BUG, ease.out(prog(t, info.dur * 0.6, info.dur * 0.75)));
} });
registerShot('r07', { draw(g, t, info) {  // bacteria multiply fast
  card(g); const n = Math.min(64, Math.pow(2, Math.floor(t / (info.dur / 6.5)))), R = rng(8);
  for (let i = 0; i < n; i++) { const a = i * 2.39996, d = 40 * Math.sqrt(i), k = pop(t, 0, 0.01); bacillus(g, W() / 2 + Math.cos(a) * d, H() * 0.38 + Math.sin(a) * d, 24, t, { rot: R() * 3, expr: 'smirk' }); }
  label(g, String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[x]) + 'x', W() / 2, H() * 0.12, 110, BUG); label(g, 'দ্রুত বাড়ে', W() / 2, H() * 0.66, 70, S().ui.cream, ease.out(prog(t, 0.3, 0.6)));
} });
registerShot('r08', { draw(g, t, info) {  // ...and make a toxin
  card(g); const x = W() / 2, y = H() * 0.36; bacillus(g, x, y, 80, t, { expr: 'smirk' });
  for (let i = 0; i < 14; i++) { const ph = (t * 0.5 + i / 14) % 1, an = i * 2.4; if (t < 0.3) continue; toxin(g, x + Math.cos(an) * (120 + ph * 380), y + Math.sin(an) * (120 + ph * 380), 1.6, clamp(1 - ph) * ease.out(prog(t, 0.3, 0.8))); }
  label(g, 'বিষ', W() / 2, H() * 0.66, 130, RED, ease.out(prog(t, 0.3, 0.6)));
} });
registerShot('r09', { draw(g, t, info) {  // the toxin isn't destroyed by heat
  card(g); stove(g, W() / 2, H() * 0.58, 700, t); for (let i = 0; i < 12; i++) { const fx = 160 + i * 70, fh = 200 + Math.sin(t * 9 + i) * 60; g.fillStyle = alpha('#ff8a2a', 0.5); g.beginPath(); g.moveTo(fx - 40, H() * 0.58); g.quadraticCurveTo(fx, H() * 0.58 - fh, fx + 40, H() * 0.58); g.fill(); }
  for (let i = 0; i < 6; i++) toxin(g, 220 + i * 130, H() * 0.42 + Math.sin(t * 3 + i) * 20, 2.2);
  label(g, 'তাপে নষ্ট হয় না', W() / 2, H() * 0.14, 84, RED, ease.out(prog(t, 0.5, 0.9)));
} });
registerShot('r10', { draw(g, t, info) {  // however much you reheat, the toxin stays
  const cam = { z: push(t, info.dur, 1.0, 1.1) }; card(g);
  layer(g, cam, 1, (g) => { stove(g, W() / 2, H() * 0.5, 440, t); kadai(g, W() / 2, H() * 0.5, 1.2, t); for (let i = 0; i < 7; i++) toxin(g, W() / 2 - 170 + i * 55, H() * 0.5 - 110 - (i % 2) * 30 + Math.sin(t * 4 + i) * 8, 1.4); });
  label(g, 'বিষ থেকেই যায়', W() / 2, H() * 0.14, 84, RED, ease.out(prog(t, 0.4, 0.8)));
} });
registerShot('r11', { draw(g, t, info) {  // vomiting, stomach ache, diarrhoea within hours
  const cam = { z: push(t, info.dur, 1.0, 1.06) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'interiorCool' });
  layer(g, cam, 1, (g) => drawFigure(g, { x: CX - 160, y: GY, s: 1.8, facing: 1, outfit: YOU, pose: breathe({ ...POSES.sad, hF: [16, -120], eF: [22, -128], hB: [8, -118] }, t), expr: 'sad', rim: { color: M.rim, dir: [0, -1] } }));
  const items = ['বমি', 'পেট ব্যথা', 'ডায়রিয়া'], d = info.dur;
  items.forEach((s, i) => { const k = pop(t, (0.2 + i * 0.25) * d); if (k <= 0) return; const y = H() * (0.18 + i * 0.12); rr(g, W() * 0.5, y - 50, W() * 0.42, 100, 50); g.fillStyle = alpha(RED, 0.25 * k); g.fill(); label(g, s, W() * 0.71, y, 56, S().ui.cream, k); });
  label(g, 'কয়েক ঘণ্টার মধ্যে', W() / 2, H() * 0.07, 56, GOLD(), ease.out(prog(t, 0.1, 0.4)));
} });
// tips checklist r12–r15
const TIPS = ['বেশিক্ষণ বাইরে রাখবেন না', 'তাড়াতাড়ি ফ্রিজে রাখুন', 'একদিনের মধ্যে খান', 'একবারের বেশি গরম নয়'];
function tips(g, t, n) { card(g); label(g, 'কী করবেন?', W() / 2, H() * 0.07, 90, GOLD());
  for (let i = 0; i <= n; i++) { const y = H() * (0.16 + i * 0.07), on = i < n ? 1 : ease.out(prog(t, 0.1, 0.5)); rr(g, 80, y - 46, W() - 160, 92, 28); g.fillStyle = alpha(GOOD, 0.1 * on); g.fill(); check(g, 145, y, 30, i < n ? 1 : ease.out(prog(t, 0.2, 0.7))); text(g, TIPS[i], 200, y + 2, { size: 50, color: alpha(S().ui.cream, on), font: FONTS.ui, weight: 900, align: 'left' }); } }
registerShot('r12', { draw(g, t, info) { tips(g, t, 0); bowl(g, W() / 2, H() * 0.66, 1.1); FX.clock(g, W() * 0.8, H() * 0.48, 60, t * 3000, { face: '#e9e2ea' }); cross(g, W() * 0.8, H() * 0.48, 80, ease.out(prog(t, 0.6, 1.0))); } });
registerShot('r13', { draw(g, t, info) { tips(g, t, 1); const p = ease.inOut(prog(t, 0.4, info.dur - 0.3)); fridge(g, W() * 0.65, H() * 0.74, 0.9, 1); bowl(g, lerp(W() * 0.25, W() * 0.65, p), lerp(H() * 0.7, H() * 0.62, p), 0.55); label(g, '❄', W() * 0.65, H() * 0.36, 70, '#cfeaff', p); } });
registerShot('r14', { draw(g, t, info) { tips(g, t, 2); const x = W() / 2, y = H() * 0.6; rr(g, x - 170, y - 150, 340, 300, 24); g.fillStyle = '#f2efe8'; g.fill(); rr(g, x - 170, y - 150, 340, 80, 24); g.fillStyle = RED; g.fill(); text(g, '২৪', x, y + 40, { size: 140, color: '#1a1422', font: FONTS.ui, weight: 900 }); text(g, 'ঘণ্টা', x, y - 110, { size: 44, color: '#ffffff', font: FONTS.ui, weight: 900 }); } });
registerShot('r15', { draw(g, t, info) { tips(g, t, 3); stove(g, W() / 2, H() * 0.7, 380, t); kadai(g, W() / 2, H() * 0.7, 0.9, t); label(g, '১ বার', W() / 2, H() * 0.47, 110, GOLD(), pop(t, 0.3)); } });
registerShot('r16', { draw(g, t, info) {  // how is leftover rice kept at your home?
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const { GY, CX, M } = kitchen(g, t, cam, { mood: 'golden' });
  layer(g, cam, 1, (g) => { fridge(g, CX + 230, GY, 1.0); drawFigure(g, { x: CX - 150, y: GY, s: 1.8, facing: 1, outfit: YOU, pose: breathe(POSES.holdFront, t), expr: 'thinking', look: [0.4, -0.3], rim: { color: M.rim, dir: [0, -1] } }); bowl(g, CX - 150 + 70, GY - 270, 0.4);
    const k = pop(t, 0.3); if (k > 0) { g.save(); g.translate(CX - 120, GY - 600); g.scale(k, k); text(g, '?', 0, 0, { size: 200, color: GOLD(), font: FONTS.title, weight: 700, glow: 30, glowColor: alpha(GOLD(), 0.7) }); g.restore(); } });
} });
registerShot('r17', { draw(g, t, info) {  // comment and follow
  card(g); const x = W() / 2; bowl(g, x, H() * 0.36, 1.1); glow(g, x, H() * 0.3, 300, '#ffe2b0', 0.2);
  UI.bubble(g, x - 200, H() * 0.48, { w: 160, h: 90 }); label(g, 'কমেন্টে জানান', x + 80, H() * 0.48, 60, S().ui.cream, ease.out(prog(t, 0.2, 0.5)));
  const sp = ease.outBack(prog(t, 0.6, 1.1)); if (sp > 0) { g.save(); g.translate(x, H() * 0.6); g.scale(sp, sp); rr(g, -260, -70, 520, 140, 70); g.fillStyle = '#1877f2'; g.fill(); text(g, 'ফলো করুন', 0, 4, { size: 72, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
} });
