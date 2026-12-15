// shots/02_lesson.js — one change a month, the year-later queue, the psychology, the Law, the roots, end screen (s18–s33).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, text, FONTS, backdrop } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { lane, shop, handi, bench, biryaniPlate, firni, basin, tree, NEON } from '../sets/dhaka.js';
import { speech, checkMark, crossMark, sleeveHand, book, phone, lw, bn } from '../sets/common.js';
import { inShop, sz } from './01_shop.js';
import { RAFI, RAHMAT, COOK, GUEST } from '../cast.js';

const ui = () => S().ui;
const T = (g, str, x, y, size, color, o = {}) => text(g, str, x, y, { size, color, weight: 700, stroke: size * 0.14, strokeColor: '#120a06', glow: o.glow ?? 0, glowColor: o.glowColor });
const pop = (g, t, t0, x, y, fn) => { const a = ease.outBack(prog(t, t0 - 0.15, t0 + 0.25)); if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); fn(g); g.restore(); };
const pill = (g, str, color, ink = '#fff', w = 320) => { rr(g, -w / 2, -52, w, 104, 52); g.fillStyle = color; g.fill(); text(g, str, 0, 3, { size: 56, color: ink, weight: 700 }); };
function insertBg(g, t, o = {}) { blurLayer(g, 14, (g) => shop(g, t, { z: 1.5, x: o.x ?? 0, y: 80 }, { menu: o.menu })); veil(g, '#120a06', 0.4); }

// ---------- s18 — "তারপর প্রতি মাসে বদলাল মাত্র একটা জিনিস।"  calendar: 1 month = 1 change
registerShot('s18', { draw(g, t, info) {
  backdrop(g, ['#1a120c', '#2a1a12']); glow(g, E.W / 2, E.H * 0.42, 600, ui().gold, 0.12);
  const months = ['জানু', 'ফেব্রু', 'মার্চ'], z = 1 + 0.03 * t;
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  months.forEach((m, i) => { const a = ease.outBack(prog(t, 0.2 + i * 0.5, 0.5 + i * 0.5)); if (a <= 0) return; const x = (i - 1) * 300; g.save(); g.translate(x, 0); g.scale(a, a); rr(g, -120, -140, 240, 280, 16); g.fillStyle = '#ece6da'; g.fill(); g.fillStyle = ui().accent; g.fillRect(-120, -140, 240, 64); text(g, m, 0, -108, { size: 44, color: '#fff', weight: 700 }); text(g, '+১', 0, 30, { size: 110, color: '#2a2228', font: FONTS.ui, weight: 900 }); g.restore(); });
  g.restore();
  pop(g, t, lw(info, 114), E.W / 2, E.H * 0.13, (g) => pill(g, 'মাসে মাত্র ১টা', alpha(ui().gold, 0.95), S().ink, 460));
} });

// ---------- s19 — "প্রথমে হাত ধোয়ার পরিষ্কার জায়গা।"
registerShot('s19', { draw(g, t, info) {
  insertBg(g, t); const k = ease.out(prog(t, 0.1, 0.6));
  basin(g, E.W / 2, E.H * 0.62 + (1 - k) * 200, 2.6, { shine: ease.out(prog(t, lw(info, 120) - 0.2, lw(info, 120) + 0.4)) });
  pop(g, t, lw(info, 117), E.W / 2, E.H * 0.13, (g) => pill(g, '১ নম্বর', alpha(ui().gold, 0.95), S().ink));
} });

// ---------- s20 — "তারপর অনলাইন অর্ডার।"
registerShot('s20', { draw(g, t, info) {
  insertBg(g, t, { x: 120 });
  phone(g, E.W / 2, E.H * 0.47, V(500, 560), (g, x, y, W, H) => {
    rr(g, x, y, W, H * 0.09, 0); g.fillStyle = '#7a2a1a'; g.fill(); text(g, 'রহমত মিয়ার বিরিয়ানি', x + W / 2, y + H * 0.045, { size: 34, color: '#f4e8c8', weight: 700 });
    biryaniPlate(g, x + W / 2, y + H * 0.32, 2.0);
    const k = ease.outBack(prog(t, lw(info, 124) - 0.2, lw(info, 124) + 0.2)); g.save(); g.translate(x + W / 2, y + H * 0.62); g.scale(k, k); rr(g, -W * 0.36, -50, W * 0.72, 100, 50); g.fillStyle = '#3aa86a'; g.fill(); text(g, 'অর্ডার করুন', 0, 3, { size: 46, color: '#fff', weight: 700 }); g.restore();
  }, { glowC: '#ffd08a' });
  sleeveHand(g, E.W * 0.78, E.H * 0.72, V(1.2, 1.1), GUEST.color || '#2a2630', 1, '#ffc68a');
  pop(g, t, lw(info, 122), E.W / 2, E.H * 0.08, (g) => pill(g, '২ নম্বর', alpha(ui().gold, 0.95), S().ink));
} });

// ---------- s21 — "তারপর ছোট্ট একটা নতুন আইটেম।"
registerShot('s21', { draw(g, t, info) {
  insertBg(g, t, { menu: 'mixed' }); const k = ease.outBack(prog(t, lw(info, 128) - 0.2, lw(info, 128) + 0.3));
  biryaniPlate(g, E.W * 0.36, E.H * 0.58, 2.4);
  if (k > 0) { g.save(); g.translate(E.W * 0.7, E.H * 0.6); g.scale(k, k); firni(g, 0, 0, 2.4); g.restore(); FX.sparkle(g, E.W * 0.78, E.H * 0.48, 34, ui().gold, 0.9 * clamp(k)); }
  pop(g, t, lw(info, 125), E.W / 2, E.H * 0.13, (g) => pill(g, '৩ নম্বর', alpha(ui().gold, 0.95), S().ink));
} });

// ---------- s22 — "এক বছর পর দোকানে আগের চেয়েও লম্বা লাইন।"
registerShot('s22', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: lerp(1.0, 0.85, k), x: lerp(-200, -350, k), y: 40 };
  lane(g, t, cam, { lunch: true, queue: 12, s: V(1.2, 1.5), extra: (g, GY, M) => drawFigure(g, { x: E.W / 2 + 60, y: GY + 30, s: V(1.2, 1.6), facing: -1, outfit: RAFI, pose: breathe(POSES.cheer, t, 1, 2), expr: 'joy', rim: { color: M.rim, dir: [0, -1] } }) });
  pop(g, t, lw(info, 130), E.W / 2, E.H * 0.1, (g) => pill(g, '১ বছর পর', alpha(ui().gold, 0.95), S().ink));
} });

// ---------- s23 — "অথচ কেউ টেরই পেল না, দোকানটা আসলে কতখানি বদলে গেছে।"  before / after, look almost the same
registerShot('s23', { draw(g, t, info) {
  const half = E.H / 2, CX = E.W / 2;
  for (const [i, y0] of [[0, 0], [1, half]]) {
    g.save(); g.beginPath(); g.rect(0, y0, E.W, half); g.clip(); g.translate(0, y0 - E.H * 0.18); g.scale(1, 1);
    shop(g, t, { z: 0.9, x: 0, y: 0 }, { menu: i ? 'mixed' : 'old' });
    const GY = E.H * 0.68; bench(g, CX + 200, GY, 1.2); handi(g, CX - 240, GY - 20, 1.1, t, { steam: true });
    if (i) { basin(g, CX + 420, GY, 0.9, { shine: 0.6 + 0.4 * Math.sin(t * 4) }); }
    g.restore();
    T(g, i ? 'এখন' : 'আগে', 120, y0 + 80, 64, i ? ui().gold : '#f4efe6');
  }
  g.fillStyle = S().ink; g.fillRect(0, half - 6, E.W, 12);
  const a = ease.out(prog(t, lw(info, 140) - 0.2, lw(info, 140) + 0.3)); if (a > 0) for (const [x, y] of [[E.W * 0.2, half + 260], [E.W * 0.9, half + 380], [E.W * 0.6, half + 120]]) { g.save(); g.globalAlpha *= a; ring(g, x, y, 70 + 6 * Math.sin(t * 5), 8, ui().gold); g.restore(); }
} });

// ---------- s24 — "মানুষ পরিবর্তন চায়, কিন্তু ধাক্কা চায় না।"  cliff vs staircase
registerShot('s24', { draw(g, t, info) {
  const u = ui(); UI.blueprint(g, { a: 0.08 }); const x0 = E.W * 0.1, x1 = E.W * 0.9;
  const graph = (yb, h, stepFn, color, p) => { seg(g, [[x0, yb - h - 20], [x0, yb], [x1, yb]], 4, alpha(u.blueprint, 0.6)); const pts = []; for (let i = 0; i <= 60 * p; i++) { const q = i / 60; pts.push([lerp(x0, x1, q), yb - stepFn(q) * h]); } if (pts.length > 1) seg(g, pts, 8, color); };
  const p1 = ease.out(prog(t, 0.2, 1.4)), p2 = ease.out(prog(t, lw(info, 151) - 0.3, info.dur - 0.2));
  graph(E.H * 0.4, 300, (q) => (q < 0.5 ? 0.1 : 0.95), u.accent, p1);
  T(g, 'হঠাৎ', E.W / 2, E.H * 0.12, 70, u.accent);
  graph(E.H * 0.78, 300, (q) => Math.min(0.95, 0.1 + Math.floor(q * 6) * 0.15), u.gold, p2);
  if (p2 > 0) T(g, 'ধীরে ধীরে', E.W / 2, E.H * 0.47, 70, u.gold);
  if (p1 > 0.5) { FX.rings(g, E.W / 2, E.H * 0.4 - 160, t, { count: 2, r0: 40, r1: 180, color: u.accent, a: 0.5 }); text(g, '!', E.W / 2 + 70, E.H * 0.4 - 230, { size: 90, color: u.accent, font: FONTS.ui, weight: 900 }); }
} });

// ---------- s25 — "একসাথে সব বদলালে মনে হয়, যা চিনত তা কেড়ে নেওয়া হচ্ছে।"
registerShot('s25', { draw(g, t, info) {
  const M = mood('dusk'), GY = E.H * 0.68; backdrop(g, [shade(M.dark, -0.3), shade(M.wall, -0.4)]); g.fillStyle = shade(M.floor, -0.4); g.fillRect(0, GY, E.W, E.H);
  const pull = ease.inOut(prog(t, lw(info, 163) - 0.6, info.dur)), bx = E.W * 0.58 + pull * 380;
  bench(g, bx, GY, 2.3); seg(g, [[bx + 200, GY - 100], [E.W + 50, GY - 160]], 6, '#c8b88a');
  drawFigure(g, { x: bx - 250 + pull * 40, y: GY, s: V(1.5, 2.7), facing: 1, outfit: GUEST, pose: breathe({ ...POSES.reach, hF: [50, -110], hB: [44, -104] }, t, 1, 4), expr: 'scared', rim: { color: M.rim, dir: [1, -0.5] } });
  pop(g, t, lw(info, 160), E.W / 2, E.H * 0.13, (g) => speech(g, 0, 0, 560, 170, '#f4efe6', { str: 'আমার বেঞ্চ!', size: 72, tail: [-80, 140] }));
} });

// ---------- s26 — "ধীরে বদলালে নতুনটাও পরিচিত লাগে।"  gentle staircase
registerShot('s26', { draw(g, t, info) {
  const M = mood('golden'); backdrop(g, M.sky); const base = E.H * 0.78, n = 6, sw = 150, sh = 70, x0 = E.W * 0.08;
  for (let i = 0; i < n; i++) { rr(g, x0 + i * sw, base - (i + 1) * sh, sw + 4, (i + 1) * sh + 200, 6); g.fillStyle = shade(M.wall, -0.1 - i * 0.03); g.fill(); g.fillStyle = alpha(M.key, 0.5); g.fillRect(x0 + i * sw, base - (i + 1) * sh, sw, 6); }
  const p = clamp(t / info.dur), step = Math.min(n - 1, Math.floor(p * n * 1.1)), fx = x0 + step * sw + sw / 2, fy = base - (step + 1) * sh;
  drawFigure(g, { x: fx, y: fy, s: V(1.2, 1.4), facing: 1, outfit: RAFI, pose: walkPose(t * Math.PI * 2 * 0.8), expr: 'happy', rim: { color: M.rim, dir: [0, -1] } });
  FX.sun(g, E.W * 0.85, E.H * 0.18, 60, '#fff3dc', M.key, 4);
} });

// ---------- s27 — "Robert Greene তাঁর The 48 Laws of Power বইয়ে এটাকেই বলেছেন,"
registerShot('s27', { draw(g, t, info) {
  const M = mood('interiorWarm'), k = ease.inOut(t / info.dur), z = 1 + 0.12 * k;
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2)]);
  const top = E.H * 0.6; g.fillStyle = linGrad(g, 0, top, 0, E.H, [shade(M.wall, -0.2), shade(M.dark, -0.4)]); g.fillRect(-E.W, top, E.W * 3, E.H);
  seg(g, [[E.W * 0.82, top], [E.W * 0.86, top - 360], [E.W * 0.62, top - 520]], 14, S().ink); poly(g, [[E.W * 0.62 - 90, top - 470], [E.W * 0.62 + 40, top - 560], [E.W * 0.62 + 60, top - 470]], S().ink);
  FX.lightCone(g, E.W * 0.6, top - 480, { angle: Math.PI * 0.6, spread: 0.45, len: 700, color: M.practical, a: 0.25 }); FX.pool(g, E.W * 0.45, top + 120, 420, 90, M.practical, 0.35);
  book(g, E.W * 0.45, top - 30, V(380, 420), { rot: -0.08 }); glow(g, E.W * 0.45, top - 30, 420, ui().gold, 0.12 + 0.06 * Math.sin(t * 2));
  handi(g, E.W * 0.18, top + 60, 0.8, t);
  g.restore();
  const a = ease.out(prog(t, lw(info, 171) - 0.2, lw(info, 172) + 0.2)) * (1 - prog(t, info.dur - 0.4, info.dur));
  text(g, 'ROBERT GREENE', E.W / 2, E.H * 0.14, { size: V(54, 64), color: ui().cream, font: FONTS.ui, weight: 900, spacing: 6, alpha: a, glow: 14, glowColor: alpha(ui().gold, 0.4) });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.35 });
} });

// ---------- s28 — "Law 45: Preach the Need for Change, but Never Reform Too Much at Once."
registerShot('s28', { draw(g, t, info) {
  blurLayer(g, 16, (g) => lane(g, t, { z: 1.2, x: 0, y: -60 }, {})); veil(g, '#08060c', 0.62);
  const z = 1 + 0.02 * t; g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  const a1 = ease.outBack(prog(t, lw(info, 182) - 0.15, lw(info, 183) + 0.1));
  if (a1 > 0) { g.save(); g.scale(a1, a1); text(g, 'LAW 45', 0, -300, { size: V(150, 170), color: ui().gold, glow: 34, glowColor: 'rgba(255,140,50,.8)', spacing: 8 }); g.restore(); }
  const a2 = ease.out(prog(t, lw(info, 184) - 0.15, lw(info, 188) + 0.2));
  ['PREACH THE NEED', 'FOR CHANGE'].forEach((s, i) => text(g, s, 0, -120 + i * 84, { size: V(66, 72), color: ui().cream, alpha: clamp(a2 * 2 - i * 0.5), glow: 20, glowColor: 'rgba(255,140,60,.6)', spacing: 3 }));
  const a3 = ease.out(prog(t, lw(info, 189) - 0.15, lw(info, 195) + 0.2));
  if (a3 > 0) { g.fillStyle = alpha(ui().cream, 0.5 * a3); g.fillRect(-300, 70, 600 * a3, 3); ['BUT NEVER REFORM', 'TOO MUCH AT ONCE'].forEach((s, i) => text(g, s, 0, 150 + i * 84, { size: V(62, 68), color: ui().accent, alpha: clamp(a3 * 2 - i * 0.5), glow: 20, glowColor: alpha(ui().accent, 0.6), spacing: 3 })); }
  g.restore(); FX.dust(g, t, { count: 40, color: ui().gold, a: 0.3 });
} });

// ---------- s29 — "পরিবর্তন আনুন, কিন্তু একসাথে সব নয়।"
registerShot('s29', { draw(g, t, info) {
  blurLayer(g, 16, (g) => shop(g, t, { z: 1.2, x: 0, y: -40 }, { menu: 'mixed' })); veil(g, '#08060c', 0.6);
  pop(g, t, 0.15, E.W / 2, E.H * 0.36, (g) => text(g, 'পরিবর্তন আনুন,', 0, 0, { size: V(96, 106), color: ui().cream, glow: 18, glowColor: 'rgba(255,140,60,.5)' }));
  pop(g, t, lw(info, 198), E.W / 2, E.H * 0.5, (g) => text(g, 'কিন্তু একসাথে সব নয়', 0, 0, { size: V(88, 96), color: ui().gold, glow: 28, glowColor: 'rgba(255,140,50,.75)' }));
  FX.dust(g, t, { count: 30, color: ui().gold, a: 0.3 });
} });

// ---------- s30 — "নতুন চাকরি, নতুন সংসার, নতুন দায়িত্ব, যেখানেই হোক,"
function briefcase(g, s) { rr(g, -70 * s, -50 * s, 140 * s, 100 * s, 12 * s); g.fillStyle = '#7a4a2a'; g.fill(); rr(g, -28 * s, -72 * s, 56 * s, 26 * s, 8 * s); g.strokeStyle = '#7a4a2a'; g.lineWidth = 8 * s; g.stroke(); g.fillStyle = '#e8c86a'; g.fillRect(-10 * s, -8 * s, 20 * s, 16 * s); }
function house(g, s) { poly(g, [[-80 * s, -10 * s], [0, -80 * s], [80 * s, -10 * s]], '#d64a33'); rr(g, -60 * s, -10 * s, 120 * s, 80 * s, 6 * s); g.fillStyle = '#f4efe6'; g.fill(); g.fillStyle = '#7a4a2a'; g.fillRect(-14 * s, 20 * s, 28 * s, 50 * s); }
function badge(g, s) { circle(g, 0, -10 * s, 60 * s, '#e8b83a'); star5(g, 0, -10 * s, 34 * s, '#fff'); poly(g, [[-30 * s, 40 * s], [-50 * s, 90 * s], [-10 * s, 70 * s]], '#d64a33'); poly(g, [[30 * s, 40 * s], [50 * s, 90 * s], [10 * s, 70 * s]], '#d64a33'); }
function star5(g, x, y, r, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fillStyle = c; g.fill(); }
registerShot('s30', { draw(g, t, info) {
  backdrop(g, ['#1a120c', '#2a1a12']);
  [[203, 'নতুন চাকরি', briefcase], [205, 'নতুন সংসার', house], [207, 'নতুন দায়িত্ব', badge]].forEach(([wi, lab, fn], i) => pop(g, t, lw(info, wi), E.W / 2, E.H * (0.2 + i * 0.22), (g) => { g.save(); g.translate(-200, 0); fn(g, 1.3); g.restore(); T(g, lab, 120, 0, 66, '#f4efe6'); }));
} });

// ---------- s31 — "আগে মানুষকে বুঝুন। তারপর এক এক করে বদলান।"
registerShot('s31', { draw(g, t, info) {
  const CX = 540, listen = t < lw(info, 213);
  inShop(g, t, { z: 1.05, x: 40, y: 40 }, { handis: [CX - 300], menu: 'mixed', people: [{ x: CX - 40, of: RAFI, pose: listen ? POSES.think : POSES.explain, expr: listen ? 'thinking' : 'happy', look: [1, 0], seed: 2 }, { x: CX + 280, of: COOK, facing: -1, pose: listen ? POSES.explain : POSES.relaxed, expr: 'smile', talk: listen ? talkAmount(info.globalT, E.words[210]?.start ?? 0, E.words[212]?.end ?? 0) : 0, seed: 3 }] });
  ['১', '২', '৩'].forEach((n, i) => pop(g, t, lw(info, 214) + i * 0.35, E.W / 2 + (i - 1) * 180, E.H * 0.13, (g) => { circle(g, 0, 0, 62, alpha(ui().gold, 0.95)); text(g, n, 0, 4, { size: 72, color: S().ink, font: FONTS.ui, weight: 900 }); }));
} });

// ---------- s32 — "একসাথে সব শিকড় উপড়ে ফেললে, গাছ আর বাঁচে না।"
registerShot('s32', { draw(g, t, info) {
  const M = mood('dusk'), GY = E.H * 0.66; backdrop(g, M.sky); g.fillStyle = shade(M.floor, -0.3); g.fillRect(0, GY, E.W, E.H);
  const up = ease.inOut(prog(t, lw(info, 221) - 0.3, lw(info, 222) + 0.4)), wilt = ease.inOut(prog(t, lw(info, 223), lw(info, 226) + 0.3));
  tree(g, E.W * 0.3, GY, 1.1, t, { uproot: up, wilt, showRoots: 1 });
  tree(g, E.W * 0.75, GY, 1.1, t, { uproot: 0, wilt: 0, showRoots: 0.35 });
  if (wilt > 0.3) crossMark(g, E.W * 0.3, E.H * 0.18, 70, ui().accent, clamp((wilt - 0.3) * 2));
  if (wilt > 0.3) checkMark(g, E.W * 0.75, E.H * 0.18, 80, ui().good, clamp((wilt - 0.3) * 2));
} });

// ---------- s33 — end screen
registerShot('s33', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1b1426', '#2a1a2e', '#4a2a2a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.6, '#ff9a5a', 0.25);
  ['আপনার জীবনে কি কখনো', 'হঠাৎ বড় পরিবর্তন', 'উল্টো ফল দিয়েছে?'].forEach((ln, i) => { const a = ease.out(prog(t, 0.2 + i * 0.4, 0.6 + i * 0.4)); text(g, ln, E.W / 2, E.H * 0.14 + i * 105, { size: V(70, 76), color: i === 2 ? ui().gold : ui().cream, alpha: a, glow: 18, glowColor: 'rgba(255,170,90,.5)' }); });
  pop(g, t, lw(info, 237), E.W / 2, E.H * 0.42, (g) => speech(g, 0, 0, 560, 140, '#f4efe6', { str: 'কমেন্টে লিখুন', size: 58, tail: [-160, 100] }));
  const ch = ease.out(prog(t, lw(info, 244) - 0.2, lw(info, 244) + 0.3)); if (ch > 0) text(g, 'কৌশলের গল্প', E.W / 2, E.H * 0.53, { size: V(64, 72), color: ui().cream, alpha: ch, glow: 16, glowColor: 'rgba(255,170,90,.5)' });
  const fp = ease.outBack(prog(t, lw(info, 247) - 0.15, lw(info, 247) + 0.25));
  if (fp > 0) { g.save(); g.translate(E.W / 2, E.H * 0.62); g.scale(fp, fp); rr(g, -280, -60, 560, 120, 60); g.fillStyle = '#e0302a'; g.fill(); rr(g, -232, -30, 84, 60, 16); g.fillStyle = '#ffffff'; g.fill(); poly(g, [[-200, -16], [-200, 16], [-174, 0]], '#e0302a'); text(g, 'সাবস্ক্রাইব', 50, 4, { size: 60, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore();
    if (t > lw(info, 247) + 0.6) { const c = ease.out(prog(t, lw(info, 247) + 0.6, lw(info, 247) + 1.0)); g.save(); g.translate(E.W / 2 + 170, E.H * 0.62 + 70); g.rotate(-0.3); g.globalAlpha *= c; poly(g, [[0, 0], [0, 70], [18, 54], [34, 86], [46, 80], [30, 48], [54, 46]], '#ffffff'); g.restore(); } }
  const cast = [RAFI, RAHMAT, COOK], y0 = E.H * 0.88, gap = V(150, 250);
  cast.forEach((of, i) => { const kk = ease.out(prog(t, 0.4 + i * 0.12, 0.9 + i * 0.12)); drawFigure(g, { x: E.W / 2 + (i - 1) * gap, y: y0 + (1 - kk) * 40, s: V(0.9, 1.2), facing: i === 2 ? -1 : 1, outfit: of, pose: breathe(i === 0 ? POSES.cheer : POSES.relaxed, t, 1, i), expr: 'happy', alpha: kk, rim: { color: '#ffb070', dir: [0, 1] } }); });
  FX.dust(g, t, { count: 30, color: '#ffd0a0', a: 0.3 });
} });
