// shots/01_review.js — the review, the angry replies, the viral video, the pile-on (s01–s17).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, measure, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { alley, shopX, shopInside, counterFront, fryer, warmer, drumstick, star, starRow, hoodAvatar, phone, reviewCard, fire, speech, sleeveHand, lw, GYf, CXf, toScreen, bn } from '../sets/seoul.js';
import { MINJUN, GRANNY, TROLL } from '../cast.js';

export const sz = () => V(1.5, 2.3);
const ui = () => S().ui;

// the reviewer's tiny dark room
export function trollRoom(g, t, cam, o = {}) {
  const M = mood('night'), GY = GYf(), CX = CXf();
  layer(g, cam, 0.5, (g) => {
    backdrop(g, [shade(M.wall, -0.6), shade(M.wall, -0.75)]);
    const wx = CX + V(150, 120), wy = GY - V(620, 900), ww = V(300, 280), wh = V(260, 340);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 2, frame: shade(M.dark, -0.4), bar: 8 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h); FX.stars(g, t, { area: [x, y, w, h * 0.5], count: 20 }); FX.skyline(g, { x: x - 20, y: y + h * 0.55, w: w + 40, minH: h * 0.15, maxH: h * 0.4, color: mix(M.sky[1], M.dark, 0.5), windowColor: alpha(M.practical, 0.6), lit: 0.4, seed: 44 }); });
    g.fillStyle = shade(M.dark, -0.3); g.fillRect(CX - V(700, 560), GY - V(260, 300), V(500, 420), 30);   // shelf
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.4), shade(M.dark, -0.5)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2); });
  const s = o.s ?? sz(), x = o.x ?? CX - 60;
  layer(g, cam, 1, (g) => {
    FX.stool(g, x - 10, GY, s, shade(M.dark, -0.3));
    drawFigure(g, { x, y: GY, s, facing: 1, outfit: TROLL, pose: breathe(POSES.phone, t, 1, 7), prop: 'phone', expr: o.expr || 'smirk', look: [0.6, 0.6], rim: { color: '#9fd0ff', dir: [1, -0.2] } });
    const px = x + 46 * s, py = GY - 150 * s;
    glow(g, px, py, 260 * s / 2.3, '#9fd0ff', 0.4); FX.lightCone(g, px, py, { angle: Math.PI * 1.15, spread: 0.5, len: 260 * s / 2.3, color: '#9fd0ff', a: 0.15 });
  });
  return { GY, CX, M, s, x };
}
// Min-jun's shop interior with him behind the counter. o: {pose, expr, prop, talk, look, fryer}
export const shopCam = (cam) => ({ ...cam, z: (cam.z ?? 1) * V(1, 1.25), y: (cam.y ?? 0) + V(0, 70) });
export function minjunShop(g, t, cam, o = {}) {
  cam = shopCam(cam);
  const { GY, CX, M } = shopInside(g, t, cam, { accent: '#e8b83a' });
  const s = o.s ?? sz(), mx = o.x ?? CX - 120;
  layer(g, cam, 1, (g) => {
    if (o.fryer !== false) fryer(g, CX + V(260, 250), GY, s * 0.75, t, M);
    drawFigure(g, { x: mx, y: GY, s, facing: o.facing ?? 1, outfit: MINJUN, pose: breathe(o.pose || POSES.relaxed, t, 1, 2), prop: o.prop, expr: o.expr || 'neutral', talk: o.talk || 0, look: o.look, rim: { color: M.rim, dir: [0.8, -0.6] }, blink: (t % 3.2) > 3.1 });
    const top = counterFront(g, GY, M, CX - V(700, 560), CX + V(700, 560), s, { accent: '#e8b83a' });
    o.extra?.(g, GY, M, s, top);
  });
  FX.dust(g, t, { count: 35, color: M.practical, a: 0.3 });
  return { GY, CX, M, s, mx, cam };
}
// small fire badge in the top-right corner (the story's motif: every reply adds wood)
export function fireBadge(g, t, intensity, logs, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; const x = E.W - V(150, 150), y = V(240, 330);
  rr(g, x - 120, y - 200, 240, 250, 30); g.fillStyle = alpha('#0c0810', 0.6); g.fill();
  fire(g, x, y, 0.55, t, intensity, { logs }); g.restore();
}
const angryFace = (g, x, y, r) => {   // tiny cartoon of Min-jun's angry face for thumbnails
  circle(g, x, y + r * 1.4, r * 1.2, MINJUN.color); circle(g, x, y, r, S().ink); seg(g, [[x - r * 0.55, y - r * 0.35], [x - r * 0.15, y - r * 0.15]], r * 0.12, '#fff'); seg(g, [[x + r * 0.55, y - r * 0.35], [x + r * 0.15, y - r * 0.15]], r * 0.12, '#fff');
  circle(g, x - r * 0.32, y + r * 0.05, r * 0.1, '#fff'); circle(g, x + r * 0.32, y + r * 0.05, r * 0.1, '#fff'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y + r * 0.45, r * 0.3, r * 0.2, 0, 0, Math.PI * 2); g.fill();
};
const indian = (n) => { const s = String(Math.floor(n)); if (s.length <= 3) return bn(s); const last = s.slice(-3); let rest = s.slice(0, -3); const parts = []; while (rest.length > 2) { parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); } if (rest) parts.unshift(rest); return bn(parts.join(',') + ',' + last); };

// ---------- s01 — "একটা খারাপ রিভিউ লিখেছিল মাত্র একজন।"
registerShot('s01', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.25 + 0.1 * k, x: 20, y: 60 };
  const { GY, s, x } = trollRoom(g, t, cam, { expr: t > 1.6 ? 'smirk' : 'neutral' });
  const a = ease.outBack(prog(t, lw(info, 4) - 0.2, lw(info, 4) + 0.2));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.18); g.scale(a, a); rr(g, -170, -70, 340, 140, 30); g.fillStyle = alpha('#f4efe6', 0.95); g.fill(); g.save(); g.translate(0, 0); starRow(g, 0, 0, 22, 1, { empty: alpha('#221c24', 0.2), gold: '#e8a21a' }); g.restore(); g.restore(); }
  const one = ease.outBack(prog(t, lw(info, 5) - 0.1, lw(info, 5) + 0.25));
  if (one > 0) { g.save(); g.translate(E.W / 2, E.H * 0.3); g.scale(one, one); text(g, 'মাত্র ১ জন', 0, 0, { size: V(64, 76), color: ui().gold, glow: 18, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
} });

// ---------- s02 — "কিন্তু দোকানটার সর্বনাশ করল মালিক নিজেই।"  sign dies, shutter crashes
registerShot('s02', { draw(g, t, info) {
  const { A } = shopX(), CX = CXf(), hit = lw(info, 8) - 0.1, [sx, sy] = shake(t - hit, t > hit ? 10 * (1 - prog(t, hit, hit + 0.6)) : 0, 26);
  const cam = { z: 1.35 + 0.04 * t, x: A - CX + sx, y: -10 + sy };
  const sign = t < hit ? (Math.sin(t * 40) > 0.2 ? 1 : 0.15) : 0;
  alley(g, t, cam, { signA: sign, shutterA: ease.in(prog(t, hit - 0.15, hit + 0.25)), extra: (g, GY, M, s) => {
    drawFigure(g, { x: A + 40, y: GY + 60, s: sz(), facing: 1, outfit: MINJUN, pose: breathe(t > lw(info, 11) - 0.2 ? POSES.facepalm : POSES.phone, t, 1, 2), prop: t > lw(info, 11) - 0.2 ? undefined : 'phone', expr: t > lw(info, 10) ? 'sad' : 'angry', rim: { color: M.rim, dir: [0, -1] } });
  } });
  if (t > hit) { veil(g, '#000', 0.2 * prog(t, hit, hit + 1)); FX.rings(g, E.W / 2, E.H * 0.45, t - hit, { count: 2, r0: 80, r1: 600, color: ui().accent, a: 0.4 * (1 - prog(t, hit, hit + 1)) }); }
} });

// ---------- s03 — "সিউলের এক গলিতে ছোট্ট একটা ফ্রাইড চিকেনের দোকান।"  establishing
registerShot('s03', { draw(g, t, info) {
  const { A, B } = shopX(), CX = CXf(), k = ease.inOut(t / info.dur);
  const cam = { z: lerp(0.8, 0.95, k), x: lerp((A + B) / 2 - CX, A - CX + 80, k), y: 60 };
  alley(g, t, cam, { queueA: 4, queueB: 2, s: V(1.1, 1.45) });
  const a = ease.outBack(prog(t, 0.1, 0.5)) * (1 - prog(t, 2.6, 3.0));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.1); g.scale(a, a); text(g, 'সিউল', 0, 0, { size: V(84, 96), color: ui().gold, glow: 22, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
} });

// ---------- s04 — "মালিক মিন-জুন।"  at the fryer
registerShot('s04', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.15 + 0.06 * k, x: 40, y: 70 };
  const { GY, s, mx, cam: c2 } = minjunShop(g, t, cam, { pose: POSES.holdFront, expr: 'smile', look: [1, 0.3] });
  const hp = toScreen(c2, mx, GY - 210 * s);
  UI.callout(g, t, { at: [hp[0], hp[1] - 40], to: [hp[0] + 120, hp[1] - 300], str: 'মিন-জুন', color: MINJUN.color, size: V(52, 62), start: lw(info, 21) - 0.3 });
} });

// ---------- s05 — "বারো বছর ধরে একই রেসিপি।"  the recipe notebook
registerShot('s05', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: -200, y: 100 }, {})); veil(g, '#120a06', 0.4);
  const z = 1 + 0.05 * t, cx = E.W / 2, cy = E.H * 0.47, w = V(800, 900) * z, h = w * 0.62;
  g.save(); g.translate(cx, cy); g.rotate(-0.06);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 16, -h / 2 + 20, w, h);
  for (const side of [-1, 1]) { rr(g, side < 0 ? -w / 2 : 0, -h / 2, w / 2, h, 12); g.fillStyle = side < 0 ? '#e9dfc8' : '#efe6d2'; g.fill(); }
  seg(g, [[0, -h / 2], [0, h / 2]], 4, alpha('#8a7a60', 0.6));
  for (let i = 0; i < 7; i++) seg(g, [[-w * 0.44, -h * 0.32 + i * h * 0.1], [-w * (0.1 + (i % 3) * 0.04), -h * 0.32 + i * h * 0.1]], 5, alpha('#5a4a3a', 0.55));
  drumstick(g, w * 0.24, -h * 0.05, 1.3, '#c8781a'); for (let i = 0; i < 3; i++) seg(g, [[w * 0.08, h * (0.25 + i * 0.07)], [w * 0.42, h * (0.25 + i * 0.07)]], 4, alpha('#5a4a3a', 0.5));
  g.restore();
  const a = ease.outBack(prog(t, lw(info, 22) - 0.15, lw(info, 22) + 0.25));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.17); g.scale(a, a); circle(g, 0, 0, 130, alpha(ui().gold, 0.95)); text(g, '১২', 0, -18, { size: 110, color: S().ink, font: FONTS.ui, weight: 900 }); text(g, 'বছর', 0, 62, { size: 46, color: S().ink, weight: 700 }); g.restore(); }
  sleeveHand(g, E.W * 0.85, E.H * 0.66, V(1.2, 1.0), MINJUN.color, 1, M.rim);
} });

// ---------- s06 — "দোকানের সামনে রোজ লাইন।"  the queue
registerShot('s06', { draw(g, t, info) {
  const { A } = shopX(), CX = CXf(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.15, x: lerp(A - CX + 380, A - CX + 120, k), y: 40 };
  alley(g, t, cam, { queueA: 7, s: V(1.2, 1.7), extra: (g, GY, M) => drawFigure(g, { x: A + 120, y: GY + 30, s: V(1.2, 1.7), facing: 1, outfit: MINJUN, pose: breathe(POSES.holdFront, t, 1, 2), prop: 'paper', expr: 'happy', rim: { color: M.rim, dir: [0, -1] } }) });
} });

// ---------- s07 — "একদিন অনলাইনে একটা রিভিউ এল।"  phone buzzes, he picks it up
registerShot('s07', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.3 + 0.08 * k, x: 20, y: 120 };
  const pick = 0.9;
  const { s } = minjunShop(g, t, cam, { pose: posesAt(t, [[0, 'relaxed'], [pick, 'phone']]), prop: t > pick ? 'phone' : undefined, expr: t > pick + 0.3 ? 'surprised' : 'neutral', look: t > pick ? [0.5, 0.6] : [1, 0.6],
    extra: (g, GY, M, s, top) => { if (t <= pick) { const [jx, jy] = shake(t, 4, 40); const px = CXf() + 40 + jx, py = top - 8 + jy; rr(g, px - 50, py - 16, 100, 16, 6); g.fillStyle = '#0b0b10'; g.fill(); glow(g, px, py - 8, 90, '#cfe0ff', 0.5); FX.rings(g, px, py - 8, t, { count: 2, r0: 30, r1: 140, color: '#cfe0ff', a: 0.5 }); } } });
  const a = ease.outBack(prog(t, lw(info, 34) - 0.2, lw(info, 34) + 0.2));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.14); g.scale(a, a); rr(g, -260, -70, 520, 140, 34); g.fillStyle = alpha('#f4efe6', 0.95); g.fill(); text(g, 'নতুন রিভিউ', -40, 0, { size: 52, color: '#221c24', font: FONTS.ui, weight: 900 }); star(g, 170, 0, 34, '#e8a21a'); g.restore(); }
} });

// ---------- s08 — ""চিকেন ঠান্ডা, মালিক অভদ্র। এক তারা।""  the review card
registerShot('s08', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: 100, y: 120 }, {})); veil(g, '#100a08', 0.45);
  const z = 1 + 0.04 * t, w = V(560, 640) * z;
  phone(g, E.W / 2, E.H * 0.45, w, (g, x, y, W, H) => {
    rr(g, x, y, W, H * 0.09, 0); g.fillStyle = '#221e2a'; g.fill(); star(g, x + W * 0.1, y + H * 0.045, 18, '#e8a21a'); text(g, 'রিভিউ', x + W * 0.2, y + H * 0.045, { size: 34, color: '#fff', font: FONTS.ui, weight: 900, align: 'left' });
    const l1 = t > lw(info, 36) - 0.1, l2 = t > lw(info, 38) - 0.1;
    reviewCard(g, x + W * 0.05, y + H * 0.2, W * 0.9, { stars: ease.outBack(prog(t, lw(info, 40) - 0.1, lw(info, 40) + 0.3)), followers: 12, lines: [l1 ? 'চিকেন ঠান্ডা,' : '', l2 ? 'মালিক অভদ্র।' : ''] });
  }, { glowC: M.practical });
  sleeveHand(g, E.W * 0.78, E.H * 0.72, V(1.2, 1.1), MINJUN.color, 1, M.rim);
  if (t > lw(info, 40)) FX.rings(g, E.W / 2 + 40, E.H * 0.37, t - lw(info, 40), { count: 2, r0: 30, r1: 200, color: '#e8a21a', a: 0.5 * (1 - prog(t, lw(info, 40), lw(info, 40) + 0.8)) });
} });

// ---------- s09 — "যে লিখেছে, তার ফলোয়ার মাত্র বারো জন।"  a tiny account
registerShot('s09', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: lerp(0.95, 0.8, k), x: 0, y: 0 };
  trollRoom(g, t, cam, { expr: 'smirk', s: V(1.3, 1.7) });
  veil(g, '#000', 0.15);
  const a = ease.out(prog(t, lw(info, 45) - 0.2, lw(info, 45) + 0.2)), n = ease.outBack(prog(t, lw(info, 47) - 0.1, lw(info, 47) + 0.3));
  if (a > 0) { g.save(); g.globalAlpha *= a; rr(g, E.W / 2 - 300, E.H * 0.12, 600, 300, 36); g.fillStyle = alpha('#f4efe6', 0.95); g.fill(); hoodAvatar(g, E.W / 2 - 180, E.H * 0.12 + 150, 70, TROLL.color); text(g, 'ফলোয়ার', E.W / 2 + 60, E.H * 0.12 + 90, { size: 48, color: '#6a6070', font: FONTS.ui, weight: 900 }); g.restore(); }
  if (n > 0) { g.save(); g.translate(E.W / 2 + 60, E.H * 0.12 + 190); g.scale(n, n); text(g, '১২', 0, 0, { size: 130, color: ui().accent, font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// ---------- s10 — "মিন-জুনের মাথা গরম হয়ে গেল।"  big face, steam
registerShot('s10', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: -100, y: -60 }, {})); veil(g, '#1a0606', 0.35);
  const beat = 1 + 0.025 * Math.max(0, Math.sin(t * 10)), r = V(300, 330) * (1 + 0.05 * t) * beat, cx = E.W / 2, cy = E.H * 0.55;
  bigFace(g, cx, cy, r, { outfit: MINJUN, expr: 'angry', look: [0, 0.4], rimColor: M.rim, rimSide: -1, blink: false });
  const red = ease.inOut(prog(t, lw(info, 51) - 0.3, lw(info, 51) + 0.4));
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = radGrad(g, cx, cy + r * 0.3, 0, r * 1.1, [alpha(ui().accent, 0.85 * red), alpha(ui().accent, 0.35 * red), alpha(ui().accent, 0)]); g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
  for (let i = 0; i < 6; i++) { const u = ((t - lw(info, 51) + 0.2) * 0.9 + i / 6) % 1; if (t < lw(info, 51) - 0.2) break; const side = i % 2 ? 1 : -1; circle(g, cx + side * (r * 0.55 + u * 80), cy - r * 0.9 - u * 300, 30 + u * 70, alpha('#f4efe6', 0.4 * (1 - u))); }
} });

// ---------- s11 — "সে লম্বা উত্তর লিখল, "তুমি মিথ্যা বলছ!""  long reply + shouty bubble + the fire starts
registerShot('s11', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: 100, y: 120 }, {})); veil(g, '#140806', 0.45);
  const w = V(560, 640);
  phone(g, E.W / 2, E.H * 0.5, w, (g, x, y, W, H) => {
    const n = Math.floor(prog(t, 0.1, info.dur) * 22), scroll = Math.max(0, n - 12) * H * 0.05;
    for (let i = 0; i < n; i++) { const yy = y + H * 0.08 + i * H * 0.05 - scroll; seg(g, [[x + W * 0.08, yy], [x + W * (0.5 + 0.4 * ((i * 7) % 5) / 5), yy]], 9, alpha(i % 4 === 3 ? ui().accent : '#e8e2d8', 0.8)); }
  }, { glowC: ui().accent, glowA: 0.2 });
  const a = ease.outBack(prog(t, lw(info, 58) - 0.15, lw(info, 58) + 0.25));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.16); g.scale(a, a); g.rotate(-0.05); speech(g, 0, 0, 760, 230, ui().accent, { jag: true, str: 'তুমি মিথ্যা বলছ!', size: 62, ink: '#fff', tail: [120, 160] }); g.restore(); }
  fireBadge(g, t, 0.35, 1, ease.out(prog(t, 1.8, 2.2)));
} });

// ---------- s12 — "তারপর আরেকটা পোস্ট।"
registerShot('s12', { draw(g, t, info) {
  const M = mood('interiorWarm'), [sx, sy] = shake(t - 0.3, t > 0.3 ? 9 * (1 - prog(t, 0.3, 0.8)) : 0, 28);
  blurLayer(g, 14, (g) => shopInside(g, t, { z: 1.6, x: 100, y: 120 }, {})); veil(g, '#140806', 0.45);
  g.save(); g.translate(sx, sy);
  phone(g, E.W / 2, E.H * 0.5, V(560, 640), (g, x, y, W, H) => {
    for (let i = 0; i < 12; i++) seg(g, [[x + W * 0.08, y + H * 0.08 + i * H * 0.05], [x + W * 0.8, y + H * 0.08 + i * H * 0.05]], 9, alpha('#e8e2d8', 0.35));
    const k = ease.outBack(prog(t, 0.05, 0.35)), sc = lerp(1.6, 1, k);
    g.save(); g.translate(x + W / 2, y + H * 0.55); g.scale(sc, sc); g.globalAlpha *= clamp(k * 2);
    rr(g, -W * 0.42, -H * 0.18, W * 0.84, H * 0.36, 24); g.fillStyle = '#f4efe6'; g.fill(); angryFace(g, -W * 0.25, -H * 0.06, 40);
    for (let i = 0; i < 4; i++) seg(g, [[-W * 0.08, -H * 0.1 + i * H * 0.06], [W * 0.34, -H * 0.1 + i * H * 0.06]], 8, alpha(i === 0 ? ui().accent : '#3a3038', 0.8));
    g.restore();
  }, { glowC: ui().accent, glowA: 0.2 });
  g.restore();
  fireBadge(g, t, 0.7, 2);
} });

// ---------- s13 — "তারপর রাগ করে একটা ভিডিও।"  angry selfie video
registerShot('s13', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.45 + 0.08 * k, x: 0, y: 160 };
  const selfie = { ...POSES.reach, hF: [40, -230], hB: [34, -224] };
  minjunShop(g, t, cam, { x: CXf() - 40, pose: posesAt(t, [[0, 'point'], [0.4, selfie], [1.2, 'point'], [1.6, selfie]], 0.2), prop: 'phone', expr: 'angry', talk: 0.5 + 0.5 * Math.abs(Math.sin(t * 13)), look: [0.7, -0.2], fryer: false });
  const on = Math.sin(t * 6) > 0; if (on) circle(g, V(110, 110), V(150, 230), 22, '#ff2a2a'); text(g, 'REC', V(150, 150), V(150, 230), { size: 44, color: '#fff', font: FONTS.ui, weight: 900, align: 'left' });
  g.strokeStyle = alpha('#ffffff', 0.6); g.lineWidth = 6; const m = 70; for (const [x, y, dx, dy] of [[m, V(110, 180), 1, 1], [E.W - m, V(110, 180), -1, 1], [m, E.H - V(110, 380), 1, -1], [E.W - m, E.H - V(110, 380), -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 70); g.lineTo(x, y); g.lineTo(x + dx * 70, y); g.stroke(); }
  fireBadge(g, t, 1.05, 3);
} });

// ---------- s14 — "এক সপ্তাহে সেই ভিডিও দেখল বিশ লাখ মানুষ।"  views counter
registerShot('s14', { draw(g, t, info) {
  backdrop(g, ['#100c14', '#1c1420']); glow(g, E.W / 2, E.H * 0.42, 700, ui().accent, 0.18);
  const p = ease.in(prog(t, 0.2, lw(info, 75) + 0.1)), n = Math.round(2000000 * p);
  const z = 1 + 0.04 * t; g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  // eye icon
  g.strokeStyle = ui().cream; g.lineWidth = 10; g.beginPath(); g.ellipse(0, -230, 110, 60, 0, 0, Math.PI * 2); g.stroke(); circle(g, 0, -230, 34, ui().cream);
  text(g, indian(n), 0, 0, { size: V(130, 150), color: p >= 1 ? ui().gold : ui().cream, font: FONTS.ui, weight: 900, glow: 24, glowColor: alpha(ui().gold, 0.5) });
  text(g, 'ভিউ', 0, 140, { size: 64, color: alpha(ui().cream, 0.8), weight: 700 });
  g.restore();
  const b = ease.outBack(prog(t, lw(info, 70) - 0.1, lw(info, 70) + 0.3));
  if (b > 0) { g.save(); g.translate(E.W / 2, E.H * 0.13); g.scale(b, b); rr(g, -200, -50, 400, 100, 50); g.fillStyle = alpha(ui().accent, 0.9); g.fill(); text(g, '৭ দিনে', 0, 2, { size: 54, color: '#fff', weight: 700 }); g.restore(); }
  FX.speedLines(g, t, { count: 40, a: 0.12 * (1 - p), color: ui().cream });
} });

// ---------- s15 — "আসল রিভিউ নিয়ে কেউ কথা বলছে না।"  the feed is all angry videos; the real review fades
registerShot('s15', { draw(g, t, info) {
  backdrop(g, ['#141018', '#1c1622']); const z = 1.02 + 0.04 * t, tw = V(300, 440), th = tw * 0.62;
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) {
    const x = E.W / 2 - tw - 20 + c * (tw + 40), y = E.H * 0.06 + r * (th + 40) - t * 30, a = ease.out(prog(t, (r * 2 + c) * 0.06, (r * 2 + c) * 0.06 + 0.3));
    g.save(); g.globalAlpha *= a; rr(g, x, y, tw, th, 18); g.fillStyle = '#2a2230'; g.fill(); angryFace(g, x + tw * 0.32, y + th * 0.42, th * 0.22);
    poly(g, [[x + tw * 0.62, y + th * 0.32], [x + tw * 0.62, y + th * 0.62], [x + tw * 0.82, y + th * 0.47]], alpha('#fff', 0.8));
    text(g, indian([2000000, 980000, 450000, 210000, 120000, 64000][r] / (c + 1)), x + tw - 16, y + th - 24, { size: 30, color: '#fff', font: FONTS.ui, weight: 900, align: 'right' }); g.restore();
  }
  g.restore();
  // the original review, small and greying out
  const fade = ease.inOut(prog(t, lw(info, 80) - 0.3, info.dur - 0.2));
  g.save(); g.translate(E.W * 0.5, E.H * 0.7); g.scale(lerp(0.75, 0.45, fade), lerp(0.75, 0.45, fade)); reviewCard(g, -280, -170, 560, { followers: 12, a: 1 - fade * 0.8, card: mix('#f4efe6', '#6a6470', fade) }); g.restore();
} });

// ---------- s16 — "সবাই বলছে, "এই সেই রাগী মালিক।""  people laughing at phones
registerShot('s16', { draw(g, t, info) {
  const M = mood('night'), GY = E.H * 0.7, k = ease.inOut(t / info.dur);
  backdrop(g, [shade(M.dark, -0.3), shade(M.wall, -0.5)]); FX.skyline(g, { x: -100, y: GY - 600, w: E.W + 200, minH: 150, maxH: 500, color: shade(M.dark, -0.1), windowColor: alpha(M.practical, 0.5), lit: 0.3, seed: 51 });
  g.fillStyle = shade(M.dark, -0.5); g.fillRect(0, GY, E.W, E.H);
  const xs = [0.14, 0.36, 0.58, 0.8, 1.0], s = V(1.3, 1.6);
  xs.forEach((u, i) => { const x = E.W * u - 30 * k, talk = talkAmount(info.globalT, 38.05, 40.4) * (i % 2 ? 0.8 : 0.4); drawFigure(g, { x, y: GY + (i % 2) * 40, s, facing: i % 2 ? -1 : 1, outfit: { top: 'none', head: ['none', 'bun', 'curly', 'capBack', 'none'][i], headColor: '#2a2630' }, pose: breathe(POSES.phone, t, 1, i), prop: 'phone', expr: t > lw(info, 87) ? 'joy' : 'smirk', talk, rim: { color: '#9fd0ff', dir: [i % 2 ? -1 : 1, -0.3] } }); glow(g, x + (i % 2 ? -1 : 1) * 46 * s, GY - 150 * s + (i % 2) * 40, 90, '#9fd0ff', 0.3); });
  [[0.3, 0.3, -0.06], [0.7, 0.22, 0.05]].forEach(([u, v, rot], i) => { const a = ease.outBack(prog(t, lw(info, 88) - 0.3 + i * 0.25, lw(info, 88) + 0.1 + i * 0.25)); if (a <= 0) return; g.save(); g.translate(E.W * u, E.H * v); g.scale(a, a); g.rotate(rot); speech(g, 0, 0, 460, 140, '#f4efe6', { str: 'রাগী মালিক!', size: 56, tail: [i ? 80 : -80, 110] }); g.restore(); });
} });

// ---------- s17 — "যারা কোনোদিন ওই চিকেন খায়নি, তারাও এক তারা দিতে লাগল।"  one-star rain
registerShot('s17', { draw(g, t, info) {
  const { A } = shopX(), CX = CXf(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.1 + 0.05 * k, x: A - CX + 60, y: 40 };
  alley(g, t, cam, { shutterA: 0.55, signA: 0.4, queueA: 0 });
  const R = rng(17), n = Math.floor(prog(t, 0.3, info.dur) * 60);
  for (let i = 0; i < n; i++) { const x0 = R() * E.W, sp = 500 + R() * 400, st = 0.3 + i * (info.dur - 0.3) / 60, y = -80 + (t - st) * sp; if (y > E.H * 0.75) continue; g.save(); g.translate(x0, y); g.rotate((t - st) * 2 * (R() - 0.5)); star(g, 0, 0, 28, '#e8a21a', '#5a3a10', 3); text(g, '১', 0, 3, { size: 26, color: '#3a2410', font: FONTS.ui, weight: 900 }); g.restore(); }
  const rating = lerp(5, 1, ease.inOut(prog(t, 0.5, lw(info, 97) + 0.5)));
  g.save(); g.translate(E.W / 2, E.H * 0.1); rr(g, -330, -70, 660, 140, 40); g.fillStyle = alpha('#0c0810', 0.75); g.fill(); starRow(g, 0, 0, 40, rating); g.restore();
} });
