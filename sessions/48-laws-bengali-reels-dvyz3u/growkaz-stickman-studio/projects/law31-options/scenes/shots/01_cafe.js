// shots/01_cafe.js — the café, the menu trick, Elif's question and Mehmet's answer (s01–s17).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { cafe, lane, menuBoard, cup, priceTag, counterFront, espresso, LAMPS } from '../sets/istanbul.js';
import { speech, checkMark, crossMark, sleeveHand, lw, toScreen, bn } from '../sets/common.js';
import { MEHMET, ELIF, GUEST } from '../cast.js';

export const sz = () => V(1.5, 2.3);
const ui = () => S().ui;
export const cafeCam = (cam) => ({ ...cam, z: (cam.z ?? 1) * V(1, 1.22), y: (cam.y ?? 0) + V(0, 70) });
// café with Mehmet behind the counter and optional customers in front. o: {pose, expr, talk, look, prop, menu, guests:[{x, of, pose, expr, talk, prop, facing, look}], mood, mx}
export function mehmetCafe(g, t, cam, o = {}) {
  cam = cafeCam(cam);
  const { GY, CX, M } = cafe(g, t, cam, { menu: o.menu, mood: o.mood });
  const s = sz(), mx = o.mx ?? CX - 140;
  layer(g, cam, 1, (g) => {
    if (o.mehmet !== false) drawFigure(g, { x: mx, y: GY, s, facing: o.facing ?? 1, outfit: MEHMET, pose: breathe(o.pose || POSES.relaxed, t, 1, 2), prop: o.prop, expr: o.expr || 'smile', talk: o.talk || 0, look: o.look, rim: { color: M.rim, dir: [0.8, -0.6] }, blink: (t % 3.3) > 3.2 });
    const top = counterFront(g, GY, M, CX - V(700, 600), CX + V(260, 200), s);
    espresso(g, CX - V(470, 420), top, s * 0.55, t);
    if (o.counterCups) o.counterCups.forEach(([x, size, extra]) => cup(g, x, top, size, { s: s / 2.3 * 0.8, t, steam: true, ...(extra || {}) }));
    for (const gu of o.guests || []) drawFigure(g, { x: gu.x, y: GY + 110, s: s * 1.05, facing: gu.facing ?? -1, outfit: gu.of || GUEST, pose: breathe(gu.pose || POSES.relaxed, t, 1, gu.seed || 7), prop: gu.prop, expr: gu.expr || 'neutral', talk: gu.talk || 0, look: gu.look, rim: { color: M.rim, dir: [-0.8, -0.6] }, alpha: gu.alpha, blink: (t + (gu.seed || 0)) % 3.1 > 3.0 });
    o.extra?.(g, GY, M, s, top);
  });
  FX.dust(g, t, { count: 35, color: M.practical, a: 0.3 });
  return { GY, CX, M, s, mx, cam };
}
// big menu insert in front of a blurred café
function menuInsert(g, t, opts, bgCam = { z: 1.6, x: -300, y: 60 }) {
  blurLayer(g, 14, (g) => cafe(g, t, bgCam, { menu: false, mood: opts.mood })); veil(g, '#100a06', 0.4);
  const z = 1 + 0.03 * t, w = V(900, 960) * z;
  return menuBoard(g, t, { x: E.W / 2 - w / 2, y: E.H * 0.27, w, ...opts });
}

// ---------- s01 — "যে কাপটা কেউ কেনে না, সেটাই ক্যাফের বিক্রি দ্বিগুণ করে দিল।"
registerShot('s01', { draw(g, t, info) {
  const dusty = t > lw(info, 2) - 0.2, dbl = ease.outBack(prog(t, lw(info, 8) - 0.15, lw(info, 8) + 0.25));
  const b = menuInsert(g, t, { small: 1, medium: 1, large: 1, dusty, largeGlow: 0.5 * clamp(dbl) });
  if (dusty) { const cx = b.x + b.w * 0.5, k = ease.out(prog(t, lw(info, 2) - 0.2, lw(info, 2) + 0.3)); FX.lightCone(g, cx, b.y - 300, { angle: Math.PI / 2, spread: 0.18, len: b.h + 400, color: '#fff3dc', a: 0.16 * k }); veil(g, '#000', 0.12 * k * (1 - clamp(dbl))); }
  if (dbl > 0) { g.save(); g.translate(b.x + b.w * 0.8, b.y - 40); g.scale(dbl, dbl); circle(g, 0, 0, 90, alpha(ui().gold, 0.95)); text(g, '×২', 0, 4, { size: 86, color: S().ink, font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// ---------- s02 — "ইস্তাম্বুলের এক পুরোনো গলিতে মেহমেতের ছোট্ট কফির দোকান।"
registerShot('s02', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: lerp(0.85, 1.05, k), y: 40 };
  lane(g, t, cam, { extra: null });
  layer(g, cam, 1, (g) => { const M = mood('golden'), GY = E.H * V(0.8, 0.68); drawFigure(g, { x: E.W / 2 - 60, y: GY + 20, s: V(1.2, 1.6), facing: 1, outfit: MEHMET, pose: breathe(POSES.wave, t, 1, 2), expr: 'happy', rim: { color: M.rim, dir: [0, -1] } }); });
  const a = ease.outBack(prog(t, lw(info, 11) - 0.2, lw(info, 11) + 0.2)) * (1 - prog(t, 2.0, 2.4));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.1); g.scale(a, a); text(g, 'ইস্তাম্বুল', 0, 0, { size: V(84, 96), color: ui().gold, glow: 22, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
  const n = ease.outBack(prog(t, lw(info, 15) - 0.2, lw(info, 15) + 0.2)) * (1 - prog(t, info.dur - 0.3, info.dur));
  if (n > 0) { g.save(); g.translate(E.W / 2, E.H * 0.1); g.scale(n, n); text(g, 'মেহমেতের ক্যাফে', 0, 0, { size: V(70, 80), color: mix(MEHMET.color, '#ffffff', 0.35), glow: 18, glowColor: alpha(MEHMET.color, 0.5) }); g.restore(); }
} });

// ---------- s03 — "মেনুতে দুটো কাপ। ছোট চল্লিশ লিরা, বড় সত্তর লিরা।"
registerShot('s03', { draw(g, t, info) {
  menuInsert(g, t, { small: ease.out(prog(t, lw(info, 22) - 0.2, lw(info, 22) + 0.2)), large: ease.out(prog(t, lw(info, 25) - 0.2, lw(info, 25) + 0.2)) });
} });

// ---------- s04 — "প্রায় সবাই ছোটটাই নিত।"  customers take small cups
registerShot('s04', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  const { s } = mehmetCafe(g, t, { z: 1.0 + 0.05 * k, x: 80, y: 80 }, { pose: POSES.holdFront, expr: 'smile', look: [1, 0.3], guests: [
    { x: CX + 200, prop: 'cup', pose: POSES.holdFront, expr: 'smile', seed: 3 }, { x: CX + 420, of: { top: 'none', head: 'bun', headColor: '#2a2630' }, prop: 'cup', pose: POSES.holdFront, expr: 'smile', seed: 5 }, { x: CX + 640, of: { top: 'none', head: 'none' }, pose: POSES.relaxed, seed: 8 }] });
  const a = ease.outBack(prog(t, 0.2, 0.5));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.12); g.scale(a, a); rr(g, -260, -70, 520, 140, 34); g.fillStyle = alpha('#0c0810', 0.7); g.fill(); cup(g, -150, 50, 0, { s: 0.55 }); for (let i = 0; i < 3; i++) checkMark(g, -10 + i * 90, 4, 44, ui().good, 1); g.restore(); }
} });

// ---------- s05 — "এক রাতে মেহমেত মেনুতে নতুন একটা কাপ যোগ করল।"  night, chalk in hand
registerShot('s05', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur);
  mehmetCafe(g, t, { z: 1.0 + 0.08 * k, x: -160, y: 40 }, { mood: 'night', mx: 380, facing: -1, pose: posesAt(t, [[0, 'reach'], [0.6, { ...POSES.reach, hF: [34, -236] }], [1.2, 'reach'], [1.8, { ...POSES.reach, hF: [34, -236] }]], 0.25), expr: 'smirk', look: [-1, -0.6], menu: { small: 1, large: 1, medium: ease.out(prog(t, lw(info, 36), info.dur)) } });
  const a = ease.out(prog(t, 0.2, 0.6)) * (1 - prog(t, info.dur - 0.3, info.dur));
  UI.readout(g, { value: 'রাত ১১টা', x: E.W / 2, y: E.H * 0.045, align: 'center', a, size: V(52, 62), color: '#bfe8ff' });
} });

// ---------- s06 — "মাঝারি, পঁয়ষট্টি লিরা।"  the medium cup chalks onto the menu
registerShot('s06', { draw(g, t, info) {
  const m = ease.out(prog(t, lw(info, 41) - 0.2, lw(info, 42) + 0.3));
  const b = menuInsert(g, t, { small: 1, large: 1, medium: m, mood: 'night' }, { z: 1.6, x: -300, y: 60 });
  if (m > 0 && m < 1) for (let i = 0; i < 6; i++) circle(g, b.x + b.w * 0.5 + Math.sin(t * 20 + i) * 40, b.y + b.h * (0.3 + m * 0.5) + i * 6, 3, alpha('#ffffff', 0.6));
  if (t > lw(info, 42)) sleeveHand(g, b.x + b.w * 0.62, b.y + b.h * 0.95, V(1.1, 1.0), MEHMET.color, 1, '#bfe8ff');
} });

// ---------- s07 — "পরের সপ্তাহে অদ্ভুত কাণ্ড।"  a week flies by
registerShot('s07', { draw(g, t, info) {
  backdrop(g, ['#1a120c', '#2a1a12']); glow(g, E.W / 2, E.H * 0.42, 600, ui().gold, 0.12);
  const days = ['সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি', 'রবি'], n = clamp(t / 1.5) * 7;
  for (let i = 0; i < 7; i++) { const u = n - i; if (u < 0) continue; const flying = u < 1; const x = E.W / 2 + (flying ? u * 600 : 600 + i * 30), y = E.H * 0.42 - (flying ? u * 200 : 200), rot = flying ? u * 1.5 : 1.5;
    if (u >= 1.2) continue; g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= clamp(1.4 - u); rr(g, -150, -170, 300, 340, 16); g.fillStyle = '#ece6da'; g.fill(); g.fillStyle = ui().accent; g.fillRect(-150, -170, 300, 70); text(g, days[i], 0, 30, { size: 70, color: '#2a2228', weight: 700 }); g.restore(); }
  const a = ease.outBack(prog(t, 1.2, 1.6)); if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(a, a); text(g, '৭ দিন পর', 0, 0, { size: V(96, 110), color: ui().gold, glow: 24, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
} });

// ---------- s08 — "মাঝারি কাপ প্রায় কেউই নিল না।"  the medium cup gathers dust
registerShot('s08', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.25 + 0.06 * k, x: -40, y: 140 }, { pose: POSES.crossArms, expr: 'smirk', look: [1, 0.4], counterCups: [[CX - 40, 1, { dusty: true, steam: false }]],
    guests: [{ x: CX + 330 + Math.sin(t) * 20, pose: POSES.relaxed, expr: 'neutral', look: [-1, 0], seed: 4 }] });
  const a = ease.outBack(prog(t, lw(info, 51) - 0.2, lw(info, 51) + 0.2)) * (1 - prog(t, info.dur - 0.3, info.dur));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.12); g.scale(a, a); rr(g, -200, -60, 400, 120, 30); g.fillStyle = alpha('#0c0810', 0.7); g.fill(); text(g, 'বিক্রি: ০', 0, 4, { size: 64, color: ui().accent, weight: 700 }); g.restore(); }
} });

// ---------- s09 — "কিন্তু বড় কাপের বিক্রি হঠাৎ দ্বিগুণ।"  sales chart
registerShot('s09', { draw(g, t, info) {
  const u = ui(); backdrop(g, ['#14100c', '#22180f']);
  const base = E.H * 0.62, bw = 190, gap = 120, x0 = E.W / 2 - bw - gap / 2, grow = ease.outBack(prog(t, lw(info, 59) - 0.4, lw(info, 59) + 0.2));
  const bars = [['আগে', 220, u.cream], ['এখন', 220 + 220 * clamp(grow), u.gold]];
  bars.forEach(([label, h, c], i) => { const x = x0 + i * (bw + gap); rr(g, x, base - h, bw, h, 14); g.fillStyle = c; g.fill(); cup(g, x + bw / 2, base - h - 20, 2, { s: 0.6 }); text(g, label, x + bw / 2, base + 60, { size: 56, color: u.cream, weight: 700 }); });
  if (grow > 0.5) { g.save(); g.translate(x0 + bw * 1.5 + gap + 130, base - 380); g.scale(clamp(grow), clamp(grow)); circle(g, 0, 0, 90, alpha(u.gold, 0.95)); text(g, '×২', 0, 4, { size: 84, color: S().ink, font: FONTS.ui, weight: 900 }); g.restore(); }
  seg(g, [[E.W * 0.1, base], [E.W * 0.9, base]], 4, alpha(u.cream, 0.5));
  text(g, 'বড় কাপের বিক্রি', E.W / 2, E.H * 0.14, { size: V(60, 68), color: u.cream, weight: 700 });
} });

// ---------- s10 — "দোকানের নিয়মিত খদ্দের এলিফ একদিন হেসে জিজ্ঞেস করল,"
registerShot('s10', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540, walk = clamp(t / 1.4), ex = lerp(CX + 900, CX + 260, ease.out(walk));
  const { GY, s, cam } = mehmetCafe(g, t, { z: 1.1 + 0.06 * k, x: 60, y: 110 }, { pose: POSES.wave, expr: 'happy', look: [1, 0.2],
    guests: [{ x: ex, of: ELIF, pose: walk < 1 ? walkPose(t * Math.PI * 2 * 0.9) : POSES.relaxed, expr: t > lw(info, 65) ? 'joy' : 'smile', seed: 2 }] });
  const hp = toScreen(cam, ex, GY + 110 - 205 * s * 1.05);
  UI.callout(g, t, { at: [hp[0], hp[1] - 40], to: [hp[0] - 60, hp[1] - 320], str: 'এলিফ', color: mix(ELIF.color, '#ffffff', 0.3), size: V(52, 62), start: lw(info, 63) - 0.2 });
} });

// ---------- s11 — ""এই মাঝারি কাপটা কি সত্যিই বিক্রির জন্য?""  Elif points at the medium cup
registerShot('s11', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.0 + 0.05 * k, x: -120, y: 40 }, { pose: POSES.relaxed, expr: 'smirk', look: [1, 0], menu: { small: 1, medium: 1, large: 1, decoy: 0.4 * ease.out(prog(t, lw(info, 69) - 0.2, lw(info, 69) + 0.4)) },
    guests: [{ x: CX + 160, of: ELIF, pose: posesAt(t, [[0, 'relaxed'], [0.4, 'pointUp']]), expr: 'smirk', look: [-1, -0.8], talk: talkAmount(info.globalT, 29.4, 32.1), seed: 2 }] });
  const a = ease.outBack(prog(t, lw(info, 72) - 0.2, lw(info, 72) + 0.2));
  if (a > 0) { g.save(); g.translate(E.W * 0.74, E.H * 0.16); g.scale(a, a); text(g, '?', 0, 0, { size: 150, color: ui().gold, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
} });

// ---------- s12 — "মেহমেত চোখ টিপে বলল, "না।""  big face, sly
registerShot('s12', { draw(g, t, info) {
  const M = mood('golden');
  blurLayer(g, 14, (g) => cafe(g, t, { z: 1.6, x: -200, y: -60 }, {})); veil(g, '#120a06', 0.35);
  const r = V(300, 330) * (1 + 0.04 * t), cx = E.W / 2, cy = E.H * 0.55, wink = t > lw(info, 76) - 0.1 && t < lw(info, 77) + 0.5;
  bigFace(g, cx, cy, r, { outfit: MEHMET, expr: 'smirk', look: [0.4, 0], rimColor: M.rim, rimSide: -1, blink: false, talk: talkAmount(info.globalT, 34.2, 34.6) });
  if (wink) { const ex = cx + r * 0.32, ey = cy - r * 0.1; circle(g, ex, ey, r * 0.2, S().ink); seg(g, [[ex - r * 0.14, ey], [ex + r * 0.14, ey + 4]], r * 0.06, '#ffffff'); FX.sparkle(g, ex + r * 0.3, ey - r * 0.3, 40, ui().gold, 0.9); }
} });

// ---------- s13 — "ওটা রেখেছি, যাতে বড়টা সস্তা মনে হয়।"  the trick revealed on the menu
registerShot('s13', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.0 + 0.05 * k, x: -150, y: 40 }, { facing: -1, pose: posesAt(t, [[0, 'explain'], [0.6, 'pointUp']]), expr: 'smirk', look: [-1, -0.7], talk: talkAmount(info.globalT, 34.6, 37.4),
    menu: { small: 1, medium: 1, large: 1, decoy: ease.out(prog(t, 0.2, 0.7)), largeGlow: 0.5 * ease.out(prog(t, lw(info, 83) - 0.2, lw(info, 84) + 0.2)) },
    guests: [{ x: CX + 200, of: ELIF, pose: POSES.relaxed, expr: t > lw(info, 84) ? 'surprised' : 'smile', look: [-1, -0.5], seed: 2 }] });
  const a = ease.outBack(prog(t, lw(info, 84) - 0.15, lw(info, 84) + 0.2));
  if (a > 0) { g.save(); g.translate(E.W * 0.72, E.H * 0.12); g.scale(a, a); rr(g, -150, -55, 300, 110, 55); g.fillStyle = alpha(ui().gold, 0.95); g.fill(); text(g, 'সস্তা!', 0, 3, { size: 60, color: S().ink, weight: 700 }); g.restore(); }
} });

// ---------- s14 — "ভাবুন তো, মানুষ কী ভাবছিল।"  big face of a customer, thinking
registerShot('s14', { draw(g, t, info) {
  const M = mood('golden');
  blurLayer(g, 14, (g) => cafe(g, t, { z: 1.6, x: -300, y: -40 }, {})); veil(g, '#120a06', 0.35);
  const r = V(290, 320) * (1 + 0.04 * t), cx = E.W / 2, cy = E.H * 0.58;
  bigFace(g, cx, cy, r, { outfit: { top: 'none', head: 'curly', headColor: '#2a2630' }, expr: 'thinking', look: [0.5, -0.6], rimColor: M.rim, rimSide: -1, blink: (t % 2.7) > 2.6 });
  for (let i = 0; i < 3; i++) { const a = ease.out(prog(t, 0.3 + i * 0.15, 0.5 + i * 0.15)); circle(g, cx + r * 0.7 + i * 50, cy - r * 1.05 - i * 60, (14 + i * 10) * a, alpha('#f4efe6', 0.9)); }
  const a = ease.outBack(prog(t, 0.8, 1.1)); if (a > 0) { g.save(); g.translate(E.W * 0.6, E.H * 0.16); g.scale(a, a); rr(g, -260, -110, 520, 220, 110); g.fillStyle = '#f4efe6'; g.fill(); cup(g, -110, 60, 1, { s: 0.55 }); cup(g, 110, 60, 2, { s: 0.55 }); text(g, '?', 0, -10, { size: 80, color: '#2a2228', font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// ---------- s15 — "মাঝারিটা পঁয়ষট্টি? আর মাত্র পাঁচ লিরা বেশি দিলেই বড়টা!"  price bars
registerShot('s15', { draw(g, t, info) {
  const u = ui(); UI.blueprint(g, { a: 0.08 });
  const base = E.H * 0.66, bw = 220, gap = 150, x0 = E.W / 2 - bw - gap / 2, unit = 7.2;
  const m = ease.out(prog(t, lw(info, 93) - 0.5, lw(info, 93))), l = ease.out(prog(t, lw(info, 100) - 0.6, lw(info, 100)));
  [[65, m, 1, u.blueprint], [70, l, 2, u.gold]].forEach(([p, k, size, c], i) => { if (k <= 0) return; const x = x0 + i * (bw + gap), h = p * unit * k; rr(g, x, base - h, bw, h, 14); g.strokeStyle = c; g.lineWidth = 6; g.stroke(); g.fillStyle = alpha(c, 0.18); g.fill(); cup(g, x + bw / 2, base + 200, size, { s: 0.75 }); priceTag(g, x + bw / 2, base - h - 90, p, { size: 76, color: c }); });
  const d = ease.outBack(prog(t, lw(info, 96) - 0.2, lw(info, 96) + 0.2));
  if (d > 0) { g.save(); g.translate(E.W / 2, base - 70 * unit - 230); g.scale(d, d); rr(g, -150, -60, 300, 120, 60); g.fillStyle = alpha(u.accent, 0.95); g.fill(); text(g, 'মাত্র +৫', 0, 3, { size: 58, color: '#fff', weight: 700 }); g.restore(); }
} });

// ---------- s16 — "তাহলে বড়টাই নিই।"  grabs the large cup
registerShot('s16', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  mehmetCafe(g, t, { z: 1.25 + 0.05 * k, x: 60, y: 140 }, { pose: POSES.holdFront, expr: 'smirk', look: [1, 0.2], counterCups: t < 0.4 ? [[CX - 20, 2, {}]] : [],
    guests: [{ x: CX + 220, pose: t < 0.4 ? POSES.reach : POSES.cheer, prop: t >= 0.4 ? 'cup' : undefined, expr: 'happy', look: [-1, 0.3], seed: 3 }] });
  if (t > 0.4) FX.rings(g, E.W * 0.7, E.H * 0.45, t - 0.4, { count: 2, r0: 40, r1: 220, color: ui().gold, a: 0.5 * (1 - prog(t, 0.4, 1.2)) });
} });

// ---------- s17 — "সিদ্ধান্তটা সবাই নিজেই নিয়েছে।"  walks out proud
registerShot('s17', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.12, x: 40 * k, y: 40 };
  lane(g, t, cam, {});
  layer(g, cam, 1, (g) => { const M = mood('golden'), GY = E.H * V(0.8, 0.68), x = lerp(E.W / 2 + 200, E.W / 2 - 160, k); drawFigure(g, { x, y: GY + 30, s: V(1.3, 1.9), facing: -1, outfit: GUEST, pose: walkPose(t * Math.PI * 2 * 0.9), prop: 'cup', expr: 'happy', rim: { color: M.rim, dir: [0, -1] } }); });
  const a = ease.outBack(prog(t, lw(info, 106) - 0.2, lw(info, 106) + 0.2)); if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.12); g.scale(a, a); speech(g, 0, 0, 420, 130, '#f4efe6', { str: 'আমার সিদ্ধান্ত!', size: 52, tail: [-40, 100] }); g.restore(); }
} });
