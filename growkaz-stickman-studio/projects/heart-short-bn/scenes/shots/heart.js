// shots/heart.js — 30 s vertical short: "your heart beats ~100,000 times a day" (Bengali).
import { E, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, rng, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { YOU } from '../cast.js';

const RED = '#e0344a', W = () => E.W, H = () => E.H;
const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));
// lub-dub at ~70 bpm (driven by global time so the beat never jumps between shots)
export const beat = (gt) => { const ph = (gt * 70 / 60) % 1; return Math.exp(-((ph / 0.05) ** 2)) + 0.6 * Math.exp(-(((ph - 0.17) / 0.05) ** 2)); };
// Bengali digits with Indian grouping: 100000 -> ১,০০,০০০
const BN = '০১২৩৪৫৬৭৮৯';
export function bn(n) { let s = String(Math.round(n)), out = ''; const last3 = s.slice(-3), rest = s.slice(0, -3); out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + (rest ? ',' : '') + last3; return out.replace(/\d/g, (d) => BN[d]); }

// cartoon heart with vessels; k = pulse 0..1
export function heart(g, x, y, r, k = 0, o = {}) {
  const s = r * (1 + 0.09 * k), c = o.color || RED;
  glow(g, x, y, s * 2.6, c, 0.25 + 0.35 * k);
  g.save(); g.translate(x, y); g.globalAlpha *= o.a ?? 1;
  // vessels
  for (const [dx, w] of [[-0.25, 0.22], [0.12, 0.2], [0.38, 0.16]]) { rr(g, s * dx - s * w / 2, -s * 1.25, s * w, s * 0.7, s * w / 2); g.fillStyle = shade(c, dx > 0.3 ? -0.45 : -0.25); g.fill(); }
  g.fillStyle = linGrad(g, -s, -s, s, s, [shade(c, 0.2), c, shade(c, -0.35)]);
  g.beginPath(); g.moveTo(0, s * 0.95); g.bezierCurveTo(-s * 1.35, s * 0.05, -s * 0.95, -s * 1.05, 0, -s * 0.45); g.bezierCurveTo(s * 0.95, -s * 1.05, s * 1.35, s * 0.05, 0, s * 0.95); g.fill();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-s * 0.45, -s * 0.35, s * 0.18, s * 0.3, -0.5, 0, 7); g.fill();
  g.strokeStyle = alpha(shade(c, -0.5), 0.6); g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(s * 0.05, -s * 0.4); g.quadraticCurveTo(-s * 0.15, s * 0.2, s * 0.1, s * 0.7); g.stroke();
  g.restore();
}
function label(g, str, x, y, size, color, a = 1) { text(g, str, x, y, { size, color: color || S().ui.cream, font: FONTS.ui, weight: 900, alpha: a, glow: 16, glowColor: alpha(color || S().ui.cream, 0.5) }); }
function space(g, t, cam, tint = '#140a18') {
  layer(g, cam, 0.2, (g) => { backdrop(g, ['#05060d', tint, '#0b1020']); FX.stars(g, t, { area: [-W(), -H(), W() * 3, H() * 2], count: 140, color: '#c8d6ff' }); });
}

// h01 — Do you know how many times your heart beats every day?
registerShot('h01', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12) }; space(g, t, cam);
  const k = beat(info.globalT), x = W() / 2, GY = H() * 0.66, s = 2.4;
  layer(g, cam, 1, (g) => { glow(g, x, GY + 10, 500, '#5a2030', 0.3);
    drawFigure(g, { x, y: GY, s, facing: 1, outfit: YOU, pose: breathe(POSES.think, t), expr: 'thinking', look: [0.3, -0.4], rim: { color: '#ff8a8a', dir: [0, -1] } });
    heart(g, x + 2, GY - 150 * s, 34, k); });
  const q = ease.outBack(prog(t, 0.6, 1.0)); if (q > 0) { g.save(); g.translate(W() * 0.74, H() * 0.2); g.scale(q, q); text(g, '?', 0, 0, { size: 260, color: S().ui.gold, font: FONTS.title, weight: 700, glow: 40, glowColor: alpha(S().ui.gold, 0.7) }); g.restore(); }
} });

// h02 — About 1 lakh times! (counter + giant heart)
registerShot('h02', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.08, 1.0) }; space(g, t, cam, '#2a0a14');
  const k = beat(info.globalT); layer(g, cam, 1, (g) => heart(g, W() / 2, H() * 0.36, 230, k));
  const p = ease.out(prog(t, 0.1, 1.0)); label(g, bn(100000 * p), W() / 2, H() * 0.6, 150, S().ui.gold);
  label(g, 'বার, প্রতিদিন', W() / 2, H() * 0.67, 64, S().ui.cream, ease.out(prog(t, 0.6, 1.0)));
  for (let i = 0; i < 3; i++) FX.rings(g, W() / 2, H() * 0.36, t + i * 0.3, { color: '#ff8a8a', a: 0.35 * k, r0: 240, r1: 520 });
} });

// h03 — 70 a minute (ECG monitor)
registerShot('h03', { draw(g, t, info) {
  UI.blueprint(g); const c = '#5fd39a', y0 = H() * 0.42, x0 = 60, x1 = W() - 60;
  rr(g, 40, y0 - 300, W() - 80, 600, 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.strokeStyle = alpha(c, 0.4); g.lineWidth = 3; g.stroke();
  g.strokeStyle = c; g.lineWidth = 7; g.lineJoin = 'round'; g.shadowColor = c; g.shadowBlur = 20; g.beginPath();
  for (let i = 0; i <= 240; i++) { const u = i / 240, x = lerp(x0, x1, u), gt = info.globalT - (1 - u) * 2.2, ph = (gt * 70 / 60) % 1;
    const v = ph < 0.04 ? -ph * 900 : ph < 0.08 ? (ph - 0.06) * 6000 * (ph < 0.06 ? 1 : -1) * 0.05 * 20 : ph > 0.25 && ph < 0.35 ? -Math.sin((ph - 0.25) * 31.4) * 40 : 0;
    const yy = y0 + clamp(v, -230, 120); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); g.shadowBlur = 0;
  glow(g, x1, y0, 60, c, 0.8 * beat(info.globalT));
  label(g, '৭০', W() / 2 - 60, H() * 0.66, 170, S().ui.gold, ease.out(prog(t, 0.3, 0.7))); label(g, '/ মিনিট', W() / 2 + 170, H() * 0.67, 64, S().ui.cream, ease.out(prog(t, 0.5, 0.9)));
  heart(g, W() * 0.16, H() * 0.12, 60, beat(info.globalT));
} });

// h04 — day and night, never stopping (sky cycles, heart keeps beating)
registerShot('h04', { draw(g, t, info) {
  const p = ease.inOut(clamp(t / info.dur)), D = mood('day'), N = mood('night');
  const sky = [0, 1, 2].map((i) => mix(D.sky[i] || D.sky[1], N.sky[i] || N.sky[1], p));
  backdrop(g, sky); const an = Math.PI * (1.05 + p * 0.9);
  FX.sun(g, W() / 2 + Math.cos(an) * 520, H() * 0.55 + Math.sin(an) * 520, 70, '#fff7e6', '#ffd59a', 4 * (1 - p));
  FX.moon(g, W() / 2 + Math.cos(an - Math.PI) * 520, H() * 0.55 + Math.sin(an - Math.PI) * 520, 48);
  if (p > 0.5) FX.stars(g, t, { area: [0, 0, W(), H() * 0.5], count: Math.round(120 * (p - 0.5) * 2) });
  FX.skyline(g, { x: -100, y: H() * 0.7, w: W() + 200, maxH: 420, color: mix('#3a3550', '#121630', p), windowColor: alpha('#ffcf8a', p), lit: 0.5, seed: 4 });
  g.fillStyle = mix('#2a2638', '#0c0e1c', p); g.fillRect(-100, H() * 0.7, W() + 200, H());
  heart(g, W() / 2, H() * 0.32, 130, beat(info.globalT));
  FX.clock(g, W() * 0.82, H() * 0.12, 70, 6 * 3600 + p * 16 * 3600, { face: '#e9e2ea' });
} });

// h05 — this fist-sized little pump (fist next to heart)
function fist(g, x, y, s) {
  const ink = S().ink; rr(g, x - 120 * s, y - 90 * s, 240 * s, 190 * s, 70 * s); g.fillStyle = ink; g.fill();
  for (let i = 0; i < 4; i++) { rr(g, x - 110 * s + i * 56 * s, y - 130 * s, 54 * s, 90 * s, 27 * s); g.fill(); }
  rr(g, x - 150 * s, y - 40 * s, 80 * s, 120 * s, 40 * s); g.fill();
  rr(g, x - 70 * s, y + 80 * s, 140 * s, 260 * s, 50 * s); g.fillStyle = YOU.color; g.fill();
  g.strokeStyle = alpha('#ffc68a', 0.95); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 150 * s, y + 20 * s); g.lineTo(x - 150 * s, y - 40 * s); g.quadraticCurveTo(x - 110 * s, y - 135 * s, x - 10 * s, y - 132 * s); g.lineTo(x + 110 * s, y - 132 * s); g.quadraticCurveTo(x + 128 * s, y - 90 * s, x + 120 * s, y + 60 * s); g.stroke();
}
registerShot('h05', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) }; space(g, t, cam, '#1a0e22');
  layer(g, cam, 1, (g) => { glow(g, W() * 0.3, H() * 0.4, 380, '#ffb08a', 0.35); fist(g, W() * 0.3, H() * 0.42, 0.95); heart(g, W() * 0.72, H() * 0.4, 150, beat(info.globalT)); });
  label(g, '=', W() / 2, H() * 0.4, 120, S().ui.gold, ease.out(prog(t, 0.3, 0.6)));
  label(g, 'মুঠোর সমান', W() / 2, H() * 0.62, 80, S().ui.cream, ease.out(prog(t, 0.4, 0.8)));
} });

// h06 — pumps about 7,000 litres of blood a day (tank fills)
registerShot('h06', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.04, 1.0) }; space(g, t, cam, '#1a0a12');
  const p = ease.inOut(prog(t, 0.2, info.dur - 0.3)), tx = W() / 2 + 120, tw = 460, th = 900, ty = H() * 0.68;
  layer(g, cam, 1, (g) => {
    rr(g, tx - tw / 2, ty - th, tw, th, 40); g.fillStyle = 'rgba(200,220,255,.06)'; g.fill();
    g.save(); rr(g, tx - tw / 2, ty - th, tw, th, 40); g.clip(); const ly = ty - th * p;
    g.fillStyle = linGrad(g, 0, ly, 0, ty, ['#ff4a5a', '#a01020']); g.beginPath(); g.moveTo(tx - tw / 2, ly);
    for (let i = 0; i <= 20; i++) g.lineTo(tx - tw / 2 + tw * i / 20, ly + Math.sin(i * 0.9 + t * 5) * 10); g.lineTo(tx + tw / 2, ty); g.lineTo(tx - tw / 2, ty); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(220,235,255,.6)'; g.lineWidth = 6; rr(g, tx - tw / 2, ty - th, tw, th, 40); g.stroke();
    for (let i = 1; i < 7; i++) seg(g, [[tx + tw / 2 - 60, ty - th * i / 7], [tx + tw / 2, ty - th * i / 7]], 4, 'rgba(220,235,255,.5)');
    heart(g, W() * 0.18, H() * 0.3, 90, beat(info.globalT));
    const fl = ((t * 1.6) % 1); circle(g, lerp(W() * 0.25, tx - tw / 2 + 20, fl), lerp(H() * 0.3, ty - th * p - 40, fl), 16, '#ff4a5a');
  });
  label(g, bn(7000 * p) + ' লিটার', W() / 2, H() * 0.12, 110, S().ui.gold);
} });

// h07 — about 300 crore beats in a lifetime
registerShot('h07', { draw(g, t, info) {
  UI.blueprint(g); const gold = S().ui.gold, bp = UI.bpStroke(), p = ease.inOut(prog(t, 0.2, info.dur - 0.2));
  heart(g, W() / 2, H() * 0.24, 150, beat(info.globalT));
  label(g, bn(Math.round(300 * p)) + ' কোটি', W() / 2, H() * 0.48, 150, gold);
  label(g, 'স্পন্দন, সারা জীবনে', W() / 2, H() * 0.55, 56, S().ui.cream, ease.out(prog(t, 0.4, 0.8)));
  const x0 = 120, x1 = W() - 120, y = H() * 0.66; rr(g, x0, y - 14, x1 - x0, 28, 14); g.fillStyle = alpha(bp, 0.2); g.fill(); rr(g, x0, y - 14, Math.max(28, (x1 - x0) * p), 28, 14); g.fillStyle = gold; g.fill();
  label(g, '০ বছর', x0 + 40, y + 60, 36, bp); label(g, bn(Math.round(80 * p)) + ' বছর', x1 - 60, y + 60, 36, bp);
} });

// h08 — whether you sleep... (bedroom at night, glowing heart on the chest)
registerShot('h08', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }, M = mood('night'), GY = H() * 0.62;
  layer(g, cam, 0.4, (g) => { backdrop(g, [M.dark, M.wall]); FX.windowFrame(g, { x: W() / 2 - 260, y: GY - 900, w: 520, h: 420, cols: 2, frame: shade(M.wall, -0.5), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h); FX.moon(g, x + w * 0.7, y + h * 0.3, 30); FX.stars(g, t, { area: [x, y, w, h], count: 30 }); });
    g.fillStyle = M.floor; g.fillRect(-200, GY, W() + 400, H()); FX.godRays(g, W() / 2 + 100, GY - 700, { count: 6, angle: Math.PI * 0.6, spread: 0.4, len: 900, a: 0.05, t }); });
  layer(g, cam, 1, (g) => { FX.bed(g, { x: W() / 2 - 320, y: GY, w: 640, color: '#3a3a70' });
    drawFigure(g, { x: W() / 2 - 100, y: GY - 70 + 100 * 1.5 - 10, s: 1.5, rot: -Math.PI / 2, facing: 1, outfit: YOU, pose: POSES.lie, expr: 'sleepy', blink: true, rim: { color: M.rim, dir: [0, -1] }, shadow: false });
    g.fillStyle = '#5a5aa0'; rr(g, W() / 2 - 20, GY - 112, 330, 50, 20); g.fill();
    const hx = W() / 2 - 100 - 120, hy = GY - 92; heart(g, hx, hy, 26, beat(info.globalT)); });
  label(g, 'Z z z', W() / 2 - 260, GY - 330 - (t * 30) % 60, 60, alpha('#cfe0ff', 0.7));
} });

// h09 — ...or run, it never takes a day off (running with speed lines)
registerShot('h09', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.06, 1.0), x: 0 }, M = mood('golden'), GY = H() * 0.64;
  layer(g, cam, 0.3, (g) => { backdrop(g, M.sky); FX.sun(g, W() * 0.75, H() * 0.3, 80, '#fff3dc', M.key, 4); FX.hills(g, { y: GY - 120, amp: 60, color: shade(M.grass, -0.3) }); });
  layer(g, cam, 0.7, (g) => { g.fillStyle = M.road; g.fillRect(-200, GY, W() + 400, H()); for (let i = -2; i < 8; i++) { const x = ((i * 260 - t * 900) % (W() + 520)) + 260; rr(g, x, GY + 60, 140, 14, 7); g.fillStyle = alpha('#ffffff', 0.4); g.fill(); } });
  FX.speedLines(g, t, { cx: W() / 2, cy: GY - 250, count: 40, color: '#ffffff', a: 0.15, inner: 360 });
  layer(g, cam, 1, (g) => { const ph = t * Math.PI * 2 * 1.6, s = 2.2, x = W() / 2;
    drawFigure(g, { x, y: GY, s, facing: 1, outfit: YOU, pose: walkPose(ph, { run: true }), expr: 'determined', rim: { color: M.rim, dir: [1, -0.4] }, trail: { count: 3, dx: -50 } });
    heart(g, x + 6, GY - 150 * s, 30, beat(info.globalT * 1.6)); });
} });

// h10 — follow for more amazing facts
registerShot('h10', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) }; space(g, t, cam, '#2a0a14');
  const k = beat(info.globalT); layer(g, cam, 1, (g) => heart(g, W() / 2, H() * 0.3, 200, k));
  label(g, 'এমন আরও অবাক করা তথ্য', W() / 2, H() * 0.52, 66, S().ui.cream, ease.out(prog(t, 0.2, 0.6)));
  const sp = ease.outBack(prog(t, 0.5, 1.0)); if (sp > 0) { g.save(); g.translate(W() / 2, H() * 0.62); g.scale(sp, sp); rr(g, -260, -70, 520, 140, 70); g.fillStyle = '#1877f2'; g.fill(); text(g, 'ফলো করুন', 0, 4, { size: 72, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
} });
