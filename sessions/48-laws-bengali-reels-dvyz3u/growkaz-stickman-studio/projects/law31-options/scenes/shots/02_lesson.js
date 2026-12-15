// shots/02_lesson.js — the dealer's cards, the Law, everyday decoys, the viewer's defence, end screen (s18–s31).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { cafe, lane, menuBoard, cup, priceTag } from '../sets/istanbul.js';
import { speech, checkMark, crossMark, sleeveHand, book, phone, lw, bn } from '../sets/common.js';
import { mehmetCafe } from './01_cafe.js';
import { MEHMET, ELIF, GUEST } from '../cast.js';

const ui = () => S().ui;
// an option card. o: {title, price, icon(g, cx, cy, s), decoy, glowA, a, back}
function optionCard(g, x, y, w, o = {}) {
  const h = w * 1.4, a = o.a ?? 1; if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(o.rot || 0);
  if (o.glowA) glow(g, 0, 0, w * 1.1, ui().gold, o.glowA);
  rr(g, -w / 2, -h / 2, w, h, w * 0.08); g.fillStyle = o.back ? '#2a3a5a' : '#f4efe6'; g.fill();
  if (o.back) { g.strokeStyle = alpha(ui().gold, 0.7); g.lineWidth = 5; rr(g, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, w * 0.05); g.stroke(); if (o.backStr) text(g, o.backStr, 0, 0, { size: w * 0.32, color: ui().gold, font: FONTS.ui, weight: 900 }); g.restore(); return; }
  if (o.title) text(g, o.title, 0, -h * 0.34, { size: w * 0.15, color: '#2a2228', weight: 700 });
  o.icon?.(g, 0, -h * 0.02, w);
  if (o.price != null) text(g, o.price, 0, h * 0.32, { size: w * 0.17, color: '#2a2228', font: FONTS.ui, weight: 900 });
  if (o.decoy) { g.save(); g.setLineDash([12, 9]); g.strokeStyle = alpha(ui().accent, o.decoy); g.lineWidth = 7; rr(g, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, w * 0.1); g.stroke(); g.restore(); }
  g.restore();
}
const cupIcon = (size) => (g, x, y, w) => cup(g, x, y + w * 0.25, size, { s: w / 300 });

// ---------- s18 — "কিন্তু সামনে কোন কোন অপশন থাকবে, সেটা ঠিক করেছিল মেহমেত।"  the dealer
registerShot('s18', { draw(g, t, info) {
  const M = mood('night'); backdrop(g, [shade(M.dark, -0.5), shade(M.dark, -0.3)]);
  FX.lightCone(g, E.W / 2, -200, { angle: Math.PI / 2, spread: 0.3, len: E.H * 0.9, color: M.practical, a: 0.18 });
  // Mehmet's silhouette behind the table
  drawFigure(g, { x: E.W / 2, y: E.H * 0.5, s: V(1.8, 2.4), facing: 1, outfit: MEHMET, pose: breathe(POSES.holdFront, t, 1, 2), expr: 'smirk', look: [0, 0.8], rim: { color: M.practical, dir: [0, -1] }, alpha: 0.9 });
  g.fillStyle = linGrad(g, 0, E.H * 0.48, 0, E.H, ['#2a4a32', '#14281a']); g.fillRect(0, E.H * 0.48, E.W, E.H); FX.pool(g, E.W / 2, E.H * 0.6, 520, 120, M.practical, 0.35);
  const w = V(220, 250); [[0, 'ছোট', 40], [1, 'মাঝারি', 65], [2, 'বড়', 70]].forEach(([i, title, p]) => { const st = 0.3 + i * 0.6, k = ease.out(prog(t, st, st + 0.45)); if (k <= 0) return; const x = lerp(E.W / 2, E.W / 2 + (i - 1) * (w + 40), k), y = lerp(E.H * 0.5, E.H * 0.62, k); optionCard(g, x, y, w, { title, price: bn(p), icon: cupIcon(i), rot: (1 - k) * 0.6, decoy: i === 1 ? 0.6 * prog(t, 2.6, 3.2) : 0 }); });
  const hk = ease.inOut(prog(t, 0.2, info.dur)); sleeveHand(g, lerp(E.W * 0.4, E.W * 0.75, hk), E.H * 0.52, V(1.0, 0.9), MEHMET.color, 1, M.practical);
} });

// ---------- s19 — "Robert Greene তাঁর The 48 Laws of Power বইয়ে এটাকেই বলেছেন,"
registerShot('s19', { draw(g, t, info) {
  const M = mood('interiorWarm'), k = ease.inOut(t / info.dur), z = 1 + 0.12 * k;
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2)]);
  const top = E.H * 0.6; g.fillStyle = linGrad(g, 0, top, 0, E.H, [shade(M.wall, -0.2), shade(M.dark, -0.4)]); g.fillRect(-E.W, top, E.W * 3, E.H);
  seg(g, [[E.W * 0.82, top], [E.W * 0.86, top - 360], [E.W * 0.62, top - 520]], 14, S().ink); poly(g, [[E.W * 0.62 - 90, top - 470], [E.W * 0.62 + 40, top - 560], [E.W * 0.62 + 60, top - 470]], S().ink);
  FX.lightCone(g, E.W * 0.6, top - 480, { angle: Math.PI * 0.6, spread: 0.45, len: 700, color: M.practical, a: 0.25 }); FX.pool(g, E.W * 0.45, top + 120, 420, 90, M.practical, 0.35);
  book(g, E.W * 0.45, top - 30, V(380, 420), { rot: -0.08 }); glow(g, E.W * 0.45, top - 30, 420, ui().gold, 0.12 + 0.06 * Math.sin(t * 2));
  cup(g, E.W * 0.2, top + 40, 0, { s: 0.6, steam: true, t });
  g.restore();
  const a = ease.out(prog(t, lw(info, 118) - 0.2, lw(info, 119) + 0.2)) * (1 - prog(t, info.dur - 0.4, info.dur));
  text(g, 'ROBERT GREENE', E.W / 2, E.H * 0.14, { size: V(54, 64), color: ui().cream, font: FONTS.ui, weight: 900, spacing: 6, alpha: a, glow: 14, glowColor: alpha(ui().gold, 0.4) });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.35 });
} });

// ---------- s20 — "Law 31: Control the Options: Get Others to Play with the Cards You Deal."
registerShot('s20', { draw(g, t, info) {
  blurLayer(g, 16, (g) => cafe(g, t, { z: 1.2, x: 0, y: -60 }, {})); veil(g, '#08060c', 0.62);
  const z = 1 + 0.02 * t; g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  const a1 = ease.outBack(prog(t, lw(info, 129) - 0.15, lw(info, 130) + 0.1));
  if (a1 > 0) { g.save(); g.scale(a1, a1); text(g, 'LAW 31', 0, -300, { size: V(150, 170), color: ui().gold, glow: 34, glowColor: 'rgba(255,140,50,.8)', spacing: 8 }); g.restore(); }
  const a2 = ease.out(prog(t, lw(info, 131) - 0.15, lw(info, 133) + 0.2));
  text(g, 'CONTROL THE OPTIONS', 0, -120, { size: V(70, 76), color: ui().cream, alpha: a2, glow: 20, glowColor: 'rgba(255,140,60,.6)', spacing: 3 });
  const a3 = ease.out(prog(t, lw(info, 134) - 0.15, lw(info, 142) + 0.2));
  if (a3 > 0) { g.fillStyle = alpha(ui().cream, 0.5 * a3); g.fillRect(-300, -40, 600 * a3, 3); ['GET OTHERS TO PLAY', 'WITH THE CARDS YOU DEAL'].forEach((s, i) => text(g, s, 0, 40 + i * 80, { size: V(56, 60), color: ui().accent, alpha: clamp(a3 * 2 - i * 0.5), glow: 20, glowColor: alpha(ui().accent, 0.6), spacing: 2 })); }
  g.restore(); FX.dust(g, t, { count: 40, color: ui().gold, a: 0.3 });
} });

// ---------- s21 — "যে অপশন সাজায়, খেলা তারই হাতে।"
registerShot('s21', { draw(g, t, info) {
  const M = mood('night'); backdrop(g, [shade(M.dark, -0.5), shade(M.dark, -0.3)]);
  const a1 = ease.outBack(prog(t, 0.05, 0.4)), a2 = ease.outBack(prog(t, lw(info, 146) - 0.15, lw(info, 146) + 0.25));
  if (a1 > 0) { g.save(); g.translate(E.W / 2, E.H * 0.24); g.scale(a1, a1); text(g, 'যে অপশন সাজায়,', 0, 0, { size: V(84, 92), color: ui().cream, glow: 18, glowColor: 'rgba(255,140,60,.5)' }); g.restore(); }
  if (a2 > 0) { g.save(); g.translate(E.W / 2, E.H * 0.34); g.scale(a2, a2); text(g, 'খেলা তারই হাতে', 0, 0, { size: V(100, 110), color: ui().gold, glow: 28, glowColor: 'rgba(255,140,50,.75)' }); g.restore(); }
  const w = V(200, 220), fan = ease.out(prog(t, 0.3, 1.2));
  for (let i = 0; i < 3; i++) { const an = (i - 1) * 0.35 * fan; g.save(); g.translate(E.W / 2, E.H * 0.78); g.rotate(an); optionCard(g, 0, -w * 0.8, w, { title: ['ছোট', 'মাঝারি', 'বড়'][i], icon: cupIcon(i), decoy: i === 1 ? 0.7 : 0 }); g.restore(); }
  sleeveHand(g, E.W / 2 + 40, E.H * 0.82, V(1.1, 1.0), MEHMET.color, 1, M.practical);
} });

// ---------- s22 — "এটা শুধু কফির দোকানে নয়।"  zoom out to everyday choices
registerShot('s22', { draw(g, t, info) {
  backdrop(g, ['#14100c', '#22180f']); const k = ease.inOut(prog(t, 0, 1.2)), s = lerp(2.4, 0.7, k);
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(s, s); cup(g, 0, 90, 1, { s: 1 }); g.restore();
  const icons = [['📱', -1, -1], ['🍔', 1, -1], ['💳', -1, 1], ['📺', 1, 1]];
  const labels = ['মোবাইল', 'রেস্টুরেন্ট', 'সাবস্ক্রিপশন', 'অফার'];
  labels.forEach((lab, i) => { const a = ease.outBack(prog(t, 0.6 + i * 0.12, 0.9 + i * 0.12)); if (a <= 0) return; const x = E.W / 2 + (i % 2 ? 1 : -1) * 260, y = E.H * 0.42 + (i < 2 ? -330 : 330); g.save(); g.translate(x, y); g.scale(a, a); rr(g, -190, -70, 380, 140, 30); g.fillStyle = alpha('#f4efe6', 0.92); g.fill(); text(g, lab, 0, 4, { size: 50, color: '#2a2228', weight: 700 }); g.restore(); });
} });

// three-option screens for s23–s25
function threeOptions(g, t, titles, prices, header, o = {}) {
  backdrop(g, ['#14100c', '#22180f']);
  const pw = V(640, 700);
  phone(g, E.W / 2, E.H * 0.45, pw, (g, x, y, W, H) => {
    rr(g, x, y, W, H * 0.1, 0); g.fillStyle = '#221e2a'; g.fill(); text(g, header, x + W / 2, y + H * 0.05, { size: 40, color: '#fff', weight: 700 });
    titles.forEach((tt, i) => { const a = ease.out(prog(t, 0.05 + i * 0.12, 0.3 + i * 0.12)); if (a <= 0) return; const cy = y + H * (0.24 + i * 0.25); g.save(); g.globalAlpha *= a;
      rr(g, x + W * 0.07, cy - H * 0.1, W * 0.86, H * 0.2, 22); g.fillStyle = i === 2 ? '#3a3020' : '#2a2630'; g.fill(); if (i === 2) { g.strokeStyle = ui().gold; g.lineWidth = 4; g.stroke(); }
      if (i === 1 && o.decoy) { g.save(); g.setLineDash([10, 8]); g.strokeStyle = alpha(ui().accent, o.decoy); g.lineWidth = 5; rr(g, x + W * 0.06, cy - H * 0.11, W * 0.88, H * 0.22, 24); g.stroke(); g.restore(); }
      text(g, tt, x + W * 0.14, cy, { size: 46, color: '#f4efe6', weight: 700, align: 'left' }); text(g, prices[i], x + W * 0.86, cy, { size: 50, color: i === 2 ? ui().gold : '#f4efe6', font: FONTS.ui, weight: 900, align: 'right' }); g.restore(); });
  }, { glowC: ui().gold, glowA: 0.15 });
}
// ---------- s23 — "মোবাইলের প্যাকেজ,"
registerShot('s23', { draw(g, t) { threeOptions(g, t, ['১ জিবি', '৫ জিবি', '১০ জিবি'], ['৳৫০', '৳১৯০', '৳১৯৯'], 'মোবাইল প্যাকেজ'); } });
// ---------- s24 — "রেস্টুরেন্টের মেনু,"
registerShot('s24', { draw(g, t) { threeOptions(g, t, ['ছোট মিল', 'মাঝারি মিল', 'বড় মিল'], ['৳২৫০', '৳৪২০', '৳৪৪০'], 'মেনু'); } });
// ---------- s25 — "অনলাইন সাবস্ক্রিপশন,"
registerShot('s25', { draw(g, t) { threeOptions(g, t, ['১ মাস', '৬ মাস', '১২ মাস'], ['৳১৫০', '৳৮৫০', '৳৮৯৯'], 'সাবস্ক্রিপশন'); } });

// ---------- s26 — "সবখানেই এমন একটা অপশন থাকে, যেটা রাখা হয় শুধু অন্যটাকে ভালো দেখানোর জন্য।"
registerShot('s26', { draw(g, t, info) {
  backdrop(g, ['#14100c', '#22180f']); const w = V(260, 290), z = 1 + 0.03 * t;
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.42);
  const dk = ease.out(prog(t, lw(info, 163) - 0.2, lw(info, 163) + 0.4)), gk = ease.out(prog(t, lw(info, 169) - 0.2, lw(info, 170) + 0.3));
  ['A', 'B', 'C'].forEach((l, i) => optionCard(g, E.W / 2 + (i - 1) * (w + 40), E.H * 0.42 + (i === 1 ? 30 * dk : 0), w, { title: ['ছোট', 'মাঝারি', 'বড়'][i], icon: cupIcon(i), decoy: i === 1 ? dk : 0, glowA: i === 2 ? 0.55 * gk : 0, a: i === 1 ? 1 - 0.25 * gk : 1 }));
  g.restore();
  if (dk > 0) { const a = ease.outBack(prog(t, lw(info, 163) - 0.1, lw(info, 163) + 0.3)); g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(a, a); rr(g, -130, -55, 260, 110, 55); g.fillStyle = alpha(ui().accent, 0.95); g.fill(); text(g, 'ফাঁদ', 0, 3, { size: 62, color: '#fff', weight: 700 }); g.restore(); seg(g, [[E.W / 2, E.H * 0.2 + 60], [E.W / 2, E.H * 0.42 - w * 0.75]], 4, alpha(ui().accent, 0.8 * dk)); }
} });

// ---------- s27 — "তাই এরপর কিছু কেনার আগে নিজেকে একবার জিজ্ঞেস করুন,"
registerShot('s27', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.0 + 0.05 * k, x: -130, y: 40 }, { pose: POSES.relaxed, expr: 'neutral', look: [1, 0], menu: { small: 1, medium: 1, large: 1 },
    guests: [{ x: CX + 180, of: ELIF, pose: POSES.think, expr: 'thinking', look: [-1, -0.8], seed: 2 }] });
  const mx = lerp(E.W * 0.25, E.W * 0.42, 0.5 + 0.5 * Math.sin(t * 1.5)), my = E.H * 0.26;
  ring(g, mx, my, 90, 14, '#2a2228'); circle(g, mx, my, 84, alpha('#cfe8ff', 0.18)); seg(g, [[mx + 64, my + 64], [mx + 150, my + 150]], 22, '#2a2228');
} });

// ---------- s28 — ""এই অপশনগুলো কে সাজিয়েছে?""  the dealer's shadow
registerShot('s28', { draw(g, t, info) {
  const M = mood('night'); backdrop(g, [shade(M.dark, -0.55), shade(M.dark, -0.35)]); const w = V(230, 250);
  const sh = ease.out(prog(t, 0.2, 1.0));
  g.save(); g.globalAlpha *= 0.6 * sh; drawFigure(g, { x: E.W / 2, y: E.H * 0.62, s: V(2.6, 3.4), facing: 1, outfit: { top: 'none', head: 'none' }, pose: POSES.holdFront, expr: 'neutral', rim: { color: M.rim, dir: [0, -1] } }); g.restore();
  for (let i = 0; i < 3; i++) optionCard(g, E.W / 2 + (i - 1) * (w + 30), E.H * 0.66, w, { title: ['ছোট', 'মাঝারি', 'বড়'][i], icon: cupIcon(i) });
  const a = ease.outBack(prog(t, lw(info, 184) - 0.15, lw(info, 184) + 0.25)); if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.16); g.scale(a, a); text(g, 'কে সাজাল?', 0, 0, { size: V(90, 100), color: ui().gold, glow: 22, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
} });

// ---------- s29 — "আর আমার আসলে কোনটা দরকার?"  Elif takes the small one
registerShot('s29', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.2 + 0.05 * k, x: 40, y: 130 }, { pose: POSES.holdFront, expr: 'surprised', look: [1, 0.2],
    guests: [{ x: CX + 200, of: ELIF, pose: t < 0.7 ? POSES.think : POSES.holdFront, prop: t >= 0.7 ? 'cup' : undefined, expr: t >= 0.7 ? 'happy' : 'thinking', look: [-1, 0.2], seed: 2 }] });
  const p = ease.out(prog(t, 0.8, 1.2)); if (p > 0) { glow(g, E.W / 2, E.H * 0.15, 200, ui().good, 0.3 * p); checkMark(g, E.W / 2, E.H * 0.15, 120, ui().good, p); }
  const a = ease.outBack(prog(t, 0.7, 1.0)); if (a > 0) { g.save(); g.translate(E.W * 0.8, E.H * 0.3); g.scale(a, a); cup(g, 0, 80, 0, { s: 0.9 }); g.restore(); }
} });

// ---------- s30 — "যে প্রশ্ন সাজায়, অনেক সময় উত্তরটাও সে-ই ঠিক করে দেয়।"  the question card flips
registerShot('s30', { draw(g, t, info) {
  const M = mood('night'); backdrop(g, [shade(M.dark, -0.55), shade(M.dark, -0.35)]); FX.lightCone(g, E.W / 2, -200, { angle: Math.PI / 2, spread: 0.25, len: E.H, color: M.practical, a: 0.16 });
  const flip = prog(t, lw(info, 196) - 0.3, lw(info, 196) + 0.3), sx = Math.cos(flip * Math.PI), w = V(380, 420);
  g.save(); g.translate(E.W / 2, E.H * 0.44); g.scale(Math.abs(sx) + 0.001, 1);
  if (sx > 0) optionCard(g, 0, 0, w, { back: true, backStr: '?' }); else optionCard(g, 0, 0, w, { title: 'উত্তর', icon: cupIcon(2), price: '৭০ লিরা', glowA: 0.4 });
  g.restore();
  if (flip >= 1) FX.rings(g, E.W / 2, E.H * 0.44, t - lw(info, 196) - 0.3, { count: 2, r0: 80, r1: 500, color: ui().gold, a: 0.4 });
} });

// ---------- s31 — end screen
registerShot('s31', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1b1426', '#2a1a2e', '#4a2a2a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.6, '#ff9a5a', 0.25);
  ['আপনিও কি কখনো', 'দরকারের চেয়ে', 'বড়টা কিনে ফেলেছেন?'].forEach((ln, i) => { const a = ease.out(prog(t, 0.2 + i * 0.4, 0.6 + i * 0.4)); text(g, ln, E.W / 2, E.H * 0.14 + i * 105, { size: V(70, 76), color: i === 2 ? ui().gold : ui().cream, alpha: a, glow: 18, glowColor: 'rgba(255,170,90,.5)' }); });
  const cb = ease.outBack(prog(t, lw(info, 210) - 0.15, lw(info, 210) + 0.25));
  if (cb > 0) { g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(cb, cb); speech(g, 0, 0, 560, 140, '#f4efe6', { str: 'কমেন্টে লিখুন', size: 58, tail: [-160, 100] }); g.restore(); }
  const ch = ease.out(prog(t, lw(info, 217) - 0.2, lw(info, 217) + 0.3));
  if (ch > 0) text(g, 'কৌশলের গল্প', E.W / 2, E.H * 0.53, { size: V(64, 72), color: ui().cream, alpha: ch, glow: 16, glowColor: 'rgba(255,170,90,.5)' });
  const fp = ease.outBack(prog(t, lw(info, 220) - 0.15, lw(info, 220) + 0.25));
  if (fp > 0) { g.save(); g.translate(E.W / 2, E.H * 0.62); g.scale(fp, fp); rr(g, -280, -60, 560, 120, 60); g.fillStyle = '#e0302a'; g.fill(); rr(g, -232, -30, 84, 60, 16); g.fillStyle = '#ffffff'; g.fill(); poly(g, [[-200, -16], [-200, 16], [-174, 0]], '#e0302a'); text(g, 'সাবস্ক্রাইব', 50, 4, { size: 60, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore();
    if (t > lw(info, 220) + 0.6) { const c = ease.out(prog(t, lw(info, 220) + 0.6, lw(info, 220) + 1.0)); g.save(); g.translate(E.W / 2 + 170, E.H * 0.62 + 70); g.rotate(-0.3); g.globalAlpha *= c; poly(g, [[0, 0], [0, 70], [18, 54], [34, 86], [46, 80], [30, 48], [54, 46]], '#ffffff'); g.restore(); } }
  const cast = [MEHMET, ELIF, GUEST], y0 = E.H * 0.88, gap = V(150, 250);
  cast.forEach((of, i) => { const kk = ease.out(prog(t, 0.4 + i * 0.12, 0.9 + i * 0.12)); drawFigure(g, { x: E.W / 2 + (i - 1) * gap, y: y0 + (1 - kk) * 40, s: V(0.9, 1.2), facing: i === 2 ? -1 : 1, outfit: of, pose: breathe(i === 0 ? POSES.crossArms : POSES.holdFront, t, 1, i), prop: i ? 'cup' : undefined, expr: i === 0 ? 'smirk' : 'happy', alpha: kk, rim: { color: '#ffb070', dir: [0, 1] } }); });
  FX.dust(g, t, { count: 30, color: '#ffd0a0', a: 0.3 });
} });
