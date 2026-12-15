// shots/02_lesson.js — the calm shop next door, the fire metaphor, the Law and the end screen (s18–s33).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, measure, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { alley, shopX, shopInside, counterFront, warmer, drumstick, star, starRow, phone, reviewCard, fire, speech, sleeveHand, book, checkMark, crossMark, lw, GYf, CXf, toScreen, bn } from '../sets/seoul.js';
import { sz, minjunShop, shopCam } from './01_review.js';
import { MINJUN, GRANNY, TROLL } from '../cast.js';

const ui = () => S().ui;
// the grandmother's shop (green accent). o: {gx, gpose, gexpr, gfacing, customer, extra, warmerX, fresh}
function grannyShop(g, t, cam, o = {}) {
  cam = shopCam(cam);
  const { GY, CX, M } = shopInside(g, t, cam, { accent: '#4a9a5a' });
  const s = sz(), gx = o.gx ?? CX - 120;
  layer(g, cam, 1, (g) => {
    if (o.warmerX != null) warmer(g, o.warmerX, GY - 120 * s - 16, s * 0.7, { fresh: o.fresh });
    if (o.oldX != null) warmer(g, o.oldX, GY - 120 * s - 16, s * 0.7, { fresh: false });
    drawFigure(g, { x: gx, y: GY, s, facing: o.gfacing ?? 1, outfit: GRANNY, pose: breathe(o.gpose || POSES.relaxed, t, 1, 4), prop: o.gprop, expr: o.gexpr || 'smile', look: o.glook, rim: { color: M.rim, dir: [0.8, -0.6] }, blink: (t % 3.6) > 3.5 });
    const top = counterFront(g, GY, M, CX - V(700, 560), CX + V(700, 560), s, { accent: '#4a9a5a' });
    if (o.customer) drawFigure(g, { x: CX + V(360, 330), y: GY + 120, s: s * 1.08, facing: -1, outfit: { top: 'none', head: 'capBack', headColor: '#2a2630' }, pose: breathe(o.customer.pose || POSES.explain, t, 1, 8), expr: o.customer.expr || 'neutral', talk: o.customer.talk || 0, rim: { color: M.rim, dir: [-0.8, -0.6] } });
    o.extra?.(g, GY, M, s, top);
  });
  FX.dust(g, t, { count: 35, color: M.practical, a: 0.3 });
  return { GY, CX, M, s, gx };
}

// ---------- s18 — "একই গলিতে আরেকটা দোকান।"  pan to the green shop
registerShot('s18', { draw(g, t, info) {
  const { A, B } = shopX(), CX = CXf(), k = ease.inOut(prog(t, 0, 1.6));
  const cam = { z: 1.1, x: lerp(A - CX, B - CX, k), y: 40 };
  alley(g, t, cam, { shutterA: 0.55, signA: 0.4, queueB: 2, s: V(1.2, 1.6), extra: (g, GY, M) => drawFigure(g, { x: B - 40, y: GY + 40, s: V(1.2, 1.7), facing: -1, outfit: GRANNY, pose: breathe(POSES.relaxed, t, 1, 4), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } }) });
} });

// ---------- s19 — "একই মাসে সেখানেও একটা খারাপ রিভিউ এসেছিল।"
registerShot('s19', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: 100, y: 120 }, { accent: '#4a9a5a' })); veil(g, '#08100a', 0.4);
  const z = 1 + 0.04 * t;
  phone(g, E.W / 2, E.H * 0.45, V(560, 640) * z, (g, x, y, W, H) => {
    rr(g, x, y, W, H * 0.09, 0); g.fillStyle = '#221e2a'; g.fill(); star(g, x + W * 0.1, y + H * 0.045, 18, '#e8a21a'); text(g, 'রিভিউ', x + W * 0.2, y + H * 0.045, { size: 34, color: '#fff', font: FONTS.ui, weight: 900, align: 'left' });
    reviewCard(g, x + W * 0.05, y + H * 0.2, W * 0.9, { stars: ease.outBack(prog(t, lw(info, 108) - 0.2, lw(info, 108) + 0.3)), avatarColor: '#8a5ad6', followers: 30, lines: ['খাবার ঠান্ডা ছিল।', ''] });
  }, { glowC: M.practical });
  sleeveHand(g, E.W * 0.78, E.H * 0.72, V(1.2, 1.1), GRANNY.color, 1, M.rim);
} });

// ---------- s20 — "মালিক কোনো উত্তর দেননি।"  phone face down; the reply box stays empty
registerShot('s20', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.3 + 0.06 * k, x: 20, y: 120 };
  const down = 0.5;
  grannyShop(g, t, cam, { gpose: posesAt(t, [[0, 'phone'], [down, 'holdFront'], [1.1, 'relaxed']]), gprop: t < down ? 'phone' : undefined, gexpr: 'neutral', glook: [1, 0.6],
    extra: (g, GY, M, s, top) => { if (t >= down) { const px = CXf() + 30; rr(g, px - 50, top - 14, 100, 14, 6); g.fillStyle = '#0b0b10'; g.fill(); } } });
  const a = ease.out(prog(t, 0.2, 0.5)) * (1 - prog(t, info.dur - 0.3, info.dur));
  g.save(); g.globalAlpha *= a; rr(g, E.W / 2 - 360, E.H * 0.1, 720, 140, 30); g.fillStyle = alpha('#f4efe6', 0.95); g.fill();
  text(g, 'উত্তর লিখুন…', E.W / 2 - 320, E.H * 0.1 + 70, { size: 46, color: alpha('#6a6070', 0.6), font: FONTS.ui, weight: 800, align: 'left' });
  if (Math.sin(t * 8) > 0) seg(g, [[E.W / 2 - 330, E.H * 0.1 + 40], [E.W / 2 - 330, E.H * 0.1 + 100]], 5, '#221c24');
  g.restore();
} });

// ---------- s21 — "শুধু চুপচাপ খাবার গরম রাখার মেশিনটা বদলে ফেলেছিলেন।"  the new warmer
registerShot('s21', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = CXf(), cam = { z: 1.15 + 0.05 * k, x: 60, y: 90 };
  const out = ease.inOut(prog(t, 0.3, 1.4)), inn = ease.out(prog(t, 1.2, lw(info, 121) + 0.1)), placed = t > lw(info, 121);
  grannyShop(g, t, cam, { gx: CX - 220, gpose: posesAt(t, [[0, 'holdFront'], [0.3, 'reach'], [1.3, 'holdFront'], [1.6, 'reach'], [lw(info, 121) + 0.2, 'relaxed']]), gexpr: placed ? 'happy' : 'determined', glook: [1, 0.3],
    oldX: out < 1 ? lerp(CX + V(200, 180), E.W + 500, out) : null, warmerX: inn > 0 ? lerp(-500, CX + V(200, 180), inn) : null, fresh: true });
  if (placed) { const p = prog(t, lw(info, 121), lw(info, 121) + 1); FX.rings(g, E.W * 0.7, E.H * 0.5, t - lw(info, 121), { count: 2, r0: 60, r1: 360, color: ui().gold, a: 0.5 * (1 - p) }); for (let i = 0; i < 4; i++) FX.sparkle(g, E.W * 0.7 + Math.cos(i * 1.6) * 200, E.H * 0.45 + Math.sin(i * 2.2) * 140, 22, ui().gold, 0.8 * (1 - p)); }
} });

// ---------- s22 — "দুই দিনে সবাই রিভিউটা ভুলে গেল।"  the review dissolves; queue at her shop
registerShot('s22', { draw(g, t, info) {
  const { B } = shopX(), CX = CXf(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.1 + 0.05 * k, x: B - CX - 120, y: 40 };
  alley(g, t, cam, { shutterA: 0.55, signA: 0.4, queueB: 5, s: V(1.2, 1.6), extra: (g, GY, M) => drawFigure(g, { x: B - 40, y: GY + 40, s: V(1.2, 1.7), facing: -1, outfit: GRANNY, pose: breathe(POSES.holdFront, t, 1, 4), prop: 'paper', expr: 'happy', rim: { color: M.rim, dir: [0, -1] } }) });
  const d = ease.inOut(prog(t, lw(info, 127) - 0.4, info.dur - 0.1));
  g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(0.62, 0.62); reviewCard(g, -280, -170, 560, { followers: 30, avatarColor: '#8a5ad6', lines: ['খাবার ঠান্ডা ছিল।', ''], a: 1 - d }); g.restore();
  if (d > 0) { const R = rng(22); for (let i = 0; i < 40; i++) { const x = E.W / 2 + (R() - 0.5) * 360 + d * (R() - 0.3) * 400, y = E.H * 0.2 + (R() - 0.5) * 220 - d * R() * 300; circle(g, x, y, 4 + R() * 6, alpha('#f4efe6', 0.8 * (1 - d))); } }
  const b = ease.outBack(prog(t, lw(info, 123) - 0.15, lw(info, 123) + 0.25)) * (1 - prog(t, info.dur - 0.3, info.dur));
  if (b > 0) { g.save(); g.translate(E.W / 2, E.H * 0.07); g.scale(b, b); rr(g, -150, -50, 300, 100, 50); g.fillStyle = alpha(ui().gold, 0.95); g.fill(); text(g, '২ দিন', 0, 2, { size: 56, color: S().ink, weight: 700 }); g.restore(); }
} });

// ---------- s23 — "ছোট একটা খোঁচাকে যত গুরুত্ব দেবেন, সেটা তত বড় হবে।"  every reply is wood on the fire
registerShot('s23', { draw(g, t, info) {
  UI.blueprint(g, { a: 0.08 });
  const cues = [lw(info, 131), lw(info, 133), lw(info, 136), lw(info, 137)], logs = cues.filter(c => t > c).length;
  const inten = lerp(0.12, 1.5, ease.inOut(prog(t, cues[0], cues[3] + 0.4)));
  const z = 1 + 0.05 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  fire(g, E.W / 2, E.H * 0.62, 1.6, t, inten, { logs: 1 + logs });
  const labels = ['উত্তর', 'পোস্ট', 'ভিডিও', 'আরও রাগ'];
  cues.forEach((c, i) => { const p = prog(t, c - 0.35, c); if (p <= 0) return; const sx = i % 2 ? E.W * 0.95 : E.W * 0.05, x = lerp(sx, E.W / 2, ease.in(p)), y = lerp(E.H * 0.3, E.H * 0.6 - i * 20, ease.in(p)); if (p < 1) { g.save(); g.translate(x, y); g.rotate(p * 2); rr(g, -90, -14, 180, 28, 14); g.fillStyle = '#5a3a26'; g.fill(); g.restore(); }
    const la = ease.outBack(prog(t, c - 0.1, c + 0.25)) * (1 - prog(t, info.dur - 0.3, info.dur)); if (la > 0) { g.save(); g.translate(i % 2 ? E.W * 0.76 : E.W * 0.24, E.H * (0.2 + (i >> 1) * 0.09)); g.scale(la, la); rr(g, -130, -40, 260, 80, 40); g.fillStyle = alpha(ui().accent, 0.85); g.fill(); text(g, '+ ' + labels[i], 0, 2, { size: 44, color: '#fff', weight: 700 }); g.restore(); } });
  g.restore();
} });

// ---------- s24 — "রাগ করে উত্তর দিলে আসলে সবাইকে জানিয়ে দেন, "এটা আমার গায়ে লেগেছে।""  bullseye
registerShot('s24', { draw(g, t, info) {
  const M = mood('night'), GY = E.H * 0.68, cx = E.W / 2, k = ease.inOut(t / info.dur);
  const z = 1.1 + 0.08 * k; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2 - 40);
  backdrop(g, [shade(M.dark, -0.5), shade(M.dark, -0.3)]); FX.lightCone(g, cx, -200, { angle: Math.PI / 2, spread: 0.22, len: GY + 260, color: M.key, a: 0.22 });
  g.fillStyle = shade(M.floor, -0.5); g.fillRect(-E.W, GY, E.W * 3, E.H); FX.pool(g, cx, GY + 10, 300, 50, M.key, 0.4);
  const s = sz(), talk = talkAmount(info.globalT, 65.0, 66.4);
  drawFigure(g, { x: cx, y: GY, s, facing: 1, outfit: MINJUN, pose: breathe(t > lw(info, 147) ? POSES.shrug : POSES.explain, t, 1, 2), expr: t > lw(info, 147) ? 'angry' : 'worried', talk, rim: { color: M.key, dir: [0, -1] } });
  const bk = ease.outBack(prog(t, lw(info, 144) - 0.2, lw(info, 144) + 0.3));
  if (bk > 0) { const bx = cx + 4 * s, by = GY - 120 * s; g.save(); g.translate(bx, by); g.scale(bk, bk); for (let i = 4; i >= 1; i--) circle(g, 0, 0, i * 18, i % 2 ? ui().accent : '#f4efe6'); g.restore(); FX.rings(g, bx, by, t, { count: 3, r0: 60, r1: 260, color: ui().accent, a: 0.4 * bk }); }
  g.restore();
  const a = ease.outBack(prog(t, lw(info, 147) - 0.15, lw(info, 147) + 0.25));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.14); g.scale(a, a); speech(g, 0, 0, 840, 170, '#f4efe6', { str: 'এটা আমার গায়ে লেগেছে!', size: 58, tail: [60, 130] }); g.restore(); }
} });

// ---------- s25 — "আর মানুষ ঠিক সেটাই দেখতে ভিড় করে।"  the crowd rushes in, phones up
registerShot('s25', { draw(g, t, info) {
  const M = mood('night'), GY = E.H * 0.7, cx = E.W / 2, R = rng(25);
  backdrop(g, [shade(M.dark, -0.5), shade(M.dark, -0.3)]); FX.lightCone(g, cx, -200, { angle: Math.PI / 2, spread: 0.2, len: GY + 200, color: M.key, a: 0.18 });
  g.fillStyle = shade(M.floor, -0.5); g.fillRect(-E.W, GY, E.W * 3, E.H);
  drawFigure(g, { x: cx, y: GY - 40, s: V(1.1, 1.3), facing: 1, outfit: MINJUN, pose: breathe(POSES.shrug, t, 1, 2), expr: 'worried', rim: { color: M.key, dir: [0, -1] } });
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, row = i >> 1, stop = cx + side * (160 + row * 95), start = cx + side * (E.W * 0.8 + row * 120), st = row * 0.12;
    const p = ease.out(prog(t, st, st + 1.1)), x = lerp(start, stop, p), running = p < 0.98, y = GY + 40 + (row % 3) * 50;
    drawFigure(g, { x, y, s: V(1.3, 1.7) * (1 + (row % 3) * 0.06), facing: -side, outfit: { top: 'none', head: ['none', 'bun', 'curly', 'capBack'][i % 4], headColor: '#2a2630' }, pose: running ? walkPose(t * Math.PI * 2 * 1.6 + i, { run: true }) : breathe({ ...POSES.phone, hF: [30, -250], hB: [26, -244] }, t, 1, i), prop: 'phone', expr: 'happy', rim: { color: '#9fd0ff', dir: [side, -0.4], w: 3.5 } });
    if (!running && Math.sin(t * 5 + i * 1.7) > 0.93) glow(g, x - side * 30, y - 260 * V(1.3, 1.7), 120, '#ffffff', 0.9);
  }
} });

// ---------- s26 — "Robert Greene তাঁর The 48 Laws of Power বইয়ে এটাকেই বলেছেন,"
registerShot('s26', { draw(g, t, info) {
  const M = mood('interiorWarm'), k = ease.inOut(t / info.dur), z = 1 + 0.12 * k;
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2)]);
  const top = E.H * 0.6; g.fillStyle = linGrad(g, 0, top, 0, E.H, [shade(M.wall, -0.2), shade(M.dark, -0.4)]); g.fillRect(-E.W, top, E.W * 3, E.H);
  seg(g, [[E.W * 0.82, top], [E.W * 0.86, top - 360], [E.W * 0.62, top - 520]], 14, S().ink); poly(g, [[E.W * 0.62 - 90, top - 470], [E.W * 0.62 + 40, top - 560], [E.W * 0.62 + 60, top - 470]], S().ink);
  FX.lightCone(g, E.W * 0.6, top - 480, { angle: Math.PI * 0.6, spread: 0.45, len: 700, color: M.practical, a: 0.25 }); FX.pool(g, E.W * 0.45, top + 120, 420, 90, M.practical, 0.35);
  book(g, E.W * 0.45, top - 30, V(380, 420), { rot: -0.08 }); glow(g, E.W * 0.45, top - 30, 420, ui().gold, 0.12 + 0.06 * Math.sin(t * 2));
  g.restore();
  const a = ease.out(prog(t, lw(info, 158) - 0.2, lw(info, 159) + 0.2)) * (1 - prog(t, info.dur - 0.4, info.dur));
  text(g, 'ROBERT GREENE', E.W / 2, E.H * 0.14, { size: V(54, 64), color: ui().cream, font: FONTS.ui, weight: 900, spacing: 6, alpha: a, glow: 14, glowColor: alpha(ui().gold, 0.4) });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.35 });
} });

// ---------- s27 — "Law 36: Disdain Things You Cannot Have: Ignoring Them Is the Best Revenge."
registerShot('s27', { draw(g, t, info) {
  blurLayer(g, 16, (g) => alley(g, t, { z: 1.2, x: 0, y: -60 }, {})); veil(g, '#08060c', 0.62);
  const z = 1 + 0.02 * t; g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  const a1 = ease.outBack(prog(t, lw(info, 169) - 0.15, lw(info, 170) + 0.1));
  if (a1 > 0) { g.save(); g.scale(a1, a1); text(g, 'LAW 36', 0, -300, { size: V(150, 170), color: ui().gold, glow: 34, glowColor: 'rgba(255,140,50,.8)', spacing: 8 }); g.restore(); }
  const a2 = ease.out(prog(t, lw(info, 171) - 0.15, lw(info, 175) + 0.2));
  ['DISDAIN THINGS', 'YOU CANNOT HAVE'].forEach((s, i) => text(g, s, 0, -120 + i * 84, { size: V(66, 72), color: ui().cream, alpha: clamp(a2 * 2 - i * 0.5), glow: 20, glowColor: 'rgba(255,140,60,.6)', spacing: 3 }));
  const a3 = ease.out(prog(t, lw(info, 176) - 0.15, lw(info, 181) + 0.2));
  if (a3 > 0) { g.fillStyle = alpha(ui().cream, 0.5 * a3); g.fillRect(-300, 70, 600 * a3, 3); ['IGNORING THEM IS', 'THE BEST REVENGE'].forEach((s, i) => text(g, s, 0, 150 + i * 84, { size: V(62, 68), color: ui().accent, alpha: clamp(a3 * 2 - i * 0.5), glow: 20, glowColor: alpha(ui().accent, 0.6), spacing: 3 })); }
  g.restore(); FX.dust(g, t, { count: 40, color: ui().gold, a: 0.3 });
} });

// ---------- s28 — "উপেক্ষাই সবচেয়ে বড় প্রতিশোধ।"
registerShot('s28', { draw(g, t, info) {
  blurLayer(g, 16, (g) => alley(g, t, { z: 1.2, x: 300, y: -60 }, { queueB: 3 })); veil(g, '#08060c', 0.6);
  const a1 = ease.outBack(prog(t, 0.05, 0.4)), a2 = ease.outBack(prog(t, lw(info, 183) - 0.15, lw(info, 183) + 0.25));
  if (a1 > 0) { g.save(); g.translate(E.W / 2, E.H * 0.36); g.scale(a1, a1); text(g, 'উপেক্ষাই', 0, 0, { size: V(110, 130), color: ui().gold, glow: 28, glowColor: 'rgba(255,140,50,.75)' }); g.restore(); }
  if (a2 > 0) { g.save(); g.translate(E.W / 2, E.H * 0.5); g.scale(a2, a2); text(g, 'সবচেয়ে বড় প্রতিশোধ', 0, 0, { size: V(80, 86), color: ui().cream, glow: 18, glowColor: 'rgba(255,140,60,.5)' }); g.restore(); }
  FX.dust(g, t, { count: 30, color: ui().gold, a: 0.3 });
} });

// ---------- s29 — "এর মানে সব সমালোচনা কানে না তোলা নয়।"  she listens to a real complaint
registerShot('s29', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.15 + 0.06 * k, x: 120, y: 90 }, nod = Math.sin(t * 6) * 5 * (t > 1.0 ? 1 : 0);
  grannyShop(g, t, cam, { gx: CXf() - 40, gpose: { ...POSES.think, head: [POSES.think.head[0], POSES.think.head[1] + nod] }, gexpr: 'thinking', glook: [1, 0], customer: { pose: posesAt(t, [[0, 'explain'], [0.9, 'shrug'], [1.6, 'explain']]), expr: 'worried', talk: 0.3 + 0.4 * Math.abs(Math.sin(t * 11)) } });
  const a = ease.outBack(prog(t, 0.3, 0.6)) * (1 - prog(t, info.dur - 0.3, info.dur));
  if (a > 0) { g.save(); g.translate(E.W * 0.68, E.H * 0.17); g.scale(a, a); speech(g, 0, 0, 440, 140, '#f4efe6', { str: 'খাবার ঠান্ডা…', size: 52, tail: [60, 110] }); g.restore(); }
} });

// ---------- s30 — "ভুল থাকলে চুপচাপ ঠিক করুন।"  she fixes it; check
registerShot('s30', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = CXf(), cam = { z: 1.2 + 0.05 * k, x: 60, y: 90 };
  grannyShop(g, t, cam, { gx: CX - 220, gpose: posesAt(t, [[0, 'reach'], [0.6, 'holdFront'], [1.2, 'reach']]), gexpr: 'happy', glook: [1, 0.3], warmerX: CX + V(200, 180), fresh: true, customer: { pose: POSES.relaxed, expr: 'happy' } });
  const p = ease.out(prog(t, lw(info, 197) - 0.2, lw(info, 197) + 0.3)); if (p > 0) { glow(g, E.W / 2, E.H * 0.15, 200, ui().good, 0.3 * p); checkMark(g, E.W / 2, E.H * 0.15, 130, ui().good, p); }
} });

// ---------- s31 — "কিন্তু ছোট অপমান আর উসকানির পেছনে নিজের সময় আর সম্মান খরচ করবেন না।"  chasing a buzzing one-star
registerShot('s31', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = CXf(), cam = { z: 1.1, x: 0, y: 60 };
  const fx = E.W / 2 + Math.sin(t * 2.3) * 260 + Math.sin(t * 5.1) * 60, fy = E.H * 0.32 + Math.sin(t * 3.7) * 120;
  const chase = CX - 120 + Math.sin(t * 2.3 - 0.6) * 170;
  minjunShop(g, t, cam, { x: chase, pose: posesAt(t, [[0, 'pointUp'], [0.5, 'reach'], [1.0, 'pointUp'], [1.5, 'reach'], [2.0, 'pointUp'], [2.5, 'reach'], [3.0, 'pointUp'], [3.5, 'reach'], [4.0, 'pointUp']], 0.2), expr: 'angry', look: [1, -0.8], fryer: false,
    extra: (g, GY, M, s) => { FX.clock(g, CX + V(380, 300), GY - V(700, 980), 90, t * 30, {}); } });
  g.save(); g.translate(fx, fy); g.rotate(Math.sin(t * 20) * 0.3); g.scale(1.8, 1.8); glow(g, 0, 0, 70, '#e8a21a', 0.4); star(g, 0, 0, 34, '#e8a21a', '#5a3a10', 3); text(g, '১', 0, 3, { size: 30, color: '#3a2410', font: FONTS.ui, weight: 900 }); g.restore();
  for (let i = 1; i <= 5; i++) circle(g, fx - Math.cos(t * 2.3) * i * 16, fy - Math.cos(t * 3.7) * i * 10, 4, alpha('#e8a21a', 0.4 - i * 0.07));
  const tc = lw(info, 205) - 0.2, ta = ease.outBack(prog(t, tc, tc + 0.3)) * (1 - prog(t, lw(info, 211) - 0.2, lw(info, 211)));
  if (ta > 0) { g.save(); g.translate(E.W * 0.26, E.H * 0.12); g.scale(ta, ta); rr(g, -180, -45, 360, 90, 45); g.fillStyle = alpha('#0c0810', 0.7); g.fill(); text(g, 'সময় −', 0, 2, { size: 50, color: ui().accent, weight: 700 }); g.restore(); }
  const sa = ease.outBack(prog(t, lw(info, 208) - 0.2, lw(info, 208) + 0.2)) * (1 - prog(t, lw(info, 211) - 0.2, lw(info, 211)));
  if (sa > 0) { g.save(); g.translate(E.W * 0.74, E.H * 0.12); g.scale(sa, sa); rr(g, -190, -45, 380, 90, 45); g.fillStyle = alpha('#0c0810', 0.7); g.fill(); text(g, 'সম্মান −', 0, 2, { size: 50, color: ui().accent, weight: 700 }); g.restore(); }
  const p = ease.out(prog(t, lw(info, 211) - 0.15, lw(info, 211) + 0.3));
  if (p > 0) { veil(g, '#200404', 0.25 * p); crossMark(g, E.W / 2, E.H * 0.42, 300, ui().accent, p); }
} });

// ---------- s32 — "আগুনে কাঠ না দিলে, আগুন নিজেই নিভে যায়।"  the fire with no wood dies
registerShot('s32', { draw(g, t, info) {
  const M = mood('night'), k = ease.inOut(t / info.dur);
  backdrop(g, [shade(M.dark, -0.55), shade(M.dark, -0.35)]);
  const inten = lerp(0.9, 0, ease.inOut(prog(t, lw(info, 213) - 0.2, lw(info, 218) + 0.3)));
  const z = 1 + 0.08 * k; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.fillStyle = shade(M.floor, -0.6); g.fillRect(-E.W, E.H * 0.62, E.W * 3, E.H);
  fire(g, E.W / 2, E.H * 0.6, 1.7, t, inten, { logs: 1 });
  // a hand that holds back the next log
  const hk = ease.out(prog(t, lw(info, 213) - 0.4, lw(info, 213)));
  g.save(); g.globalAlpha *= hk * (1 - prog(t, lw(info, 216), lw(info, 217))); g.translate(E.W * 0.82, E.H * 0.36); g.rotate(0.3); rr(g, -90, -14, 180, 28, 14); g.fillStyle = '#5a3a26'; g.fill(); g.restore();
  if (hk > 0) crossMark(g, E.W * 0.82, E.H * 0.36, 90, alpha(ui().accent, 0.9 * (1 - prog(t, lw(info, 216), lw(info, 217)))), clamp(hk * 1.4));
  g.restore();
} });

// ---------- s33 — end screen: question, comment, follow, cast
registerShot('s33', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1b1426', '#2a1a2e', '#4a2a2a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.6, '#ff9a5a', 0.25);
  const q = ['আপনি হলে কী করতেন?', 'উত্তর দিতেন,', 'নাকি চুপ থাকতেন?'];
  q.forEach((ln, i) => { const a = ease.out(prog(t, 0.2 + i * 0.4, 0.6 + i * 0.4)); text(g, ln, E.W / 2, E.H * 0.16 + i * 110, { size: V(72, 78), color: i === 2 ? ui().gold : ui().cream, alpha: a, glow: 18, glowColor: 'rgba(255,170,90,.5)' }); });
  const cb = ease.outBack(prog(t, lw(info, 229) - 0.15, lw(info, 229) + 0.25));
  if (cb > 0) { g.save(); g.translate(E.W / 2, E.H * 0.46); g.scale(cb, cb); speech(g, 0, 0, 560, 140, '#f4efe6', { str: 'কমেন্টে লিখুন', size: 58, tail: [-160, 100] }); g.restore(); }
  const fp = ease.outBack(prog(t, lw(info, 237) - 0.15, lw(info, 237) + 0.25));
  if (fp > 0) { g.save(); g.translate(E.W / 2, E.H * 0.59); g.scale(fp, fp); rr(g, -280, -60, 560, 120, 60); g.fillStyle = '#e0302a'; g.fill();
    rr(g, -232, -30, 84, 60, 16); g.fillStyle = '#ffffff'; g.fill(); poly(g, [[-200, -16], [-200, 16], [-174, 0]], '#e0302a');   // play logo
    text(g, 'সাবস্ক্রাইব', 50, 4, { size: 60, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore();
    if (t > lw(info, 237) + 0.6) { const c = ease.out(prog(t, lw(info, 237) + 0.6, lw(info, 237) + 1.0)); g.save(); g.translate(E.W / 2 + 170, E.H * 0.59 + 70); g.rotate(-0.3); g.globalAlpha *= c; poly(g, [[0, 0], [0, 70], [18, 54], [34, 86], [46, 80], [30, 48], [54, 46]], '#ffffff'); g.restore(); } }
  const cast = [MINJUN, GRANNY, TROLL], y0 = E.H * 0.86, gap = V(150, 250);
  cast.forEach((of, i) => { const kk = ease.out(prog(t, 0.4 + i * 0.12, 0.9 + i * 0.12)); drawFigure(g, { x: E.W / 2 + (i - 1) * gap, y: y0 + (1 - kk) * 40, s: V(0.9, 1.3), facing: i === 2 ? -1 : 1, outfit: of, pose: breathe(i === 0 ? POSES.facepalm : i === 1 ? POSES.relaxed : POSES.phone, t, 1, i), prop: i === 2 ? 'phone' : undefined, expr: i === 0 ? 'sad' : i === 1 ? 'happy' : 'smirk', alpha: kk, rim: { color: '#ffb070', dir: [0, 1] } }); });
  FX.dust(g, t, { count: 30, color: '#ffd0a0', a: 0.3 });
} });
