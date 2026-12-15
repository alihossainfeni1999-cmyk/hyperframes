// shots/01_shop.js — the 40-year-old shop, Rafi's one-week overhaul, the empty month, the father's advice (s01–s17).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { lane, shop, handi, bench, modernChair, machine, burger, pasta, biryaniPlate, firni, basin, keys, COPPER, NEON } from '../sets/dhaka.js';
import { speech, checkMark, crossMark, sleeveHand, lw, toScreen, bn } from '../sets/common.js';
import { RAFI, RAHMAT, COOK, GUEST } from '../cast.js';

export const sz = () => V(1.5, 2.2);
const ui = () => S().ui;
export const shopCam = (cam) => ({ ...cam, z: (cam.z ?? 1) * V(1, 1.2), y: (cam.y ?? 0) + V(0, 60) });
const T = (g, str, x, y, size, color, o = {}) => text(g, str, x, y, { size, color, weight: 700, stroke: size * 0.14, strokeColor: '#120a06', glow: o.glow ?? 0, glowColor: o.glowColor });
const pop = (g, t, t0, x, y, fn) => { const a = ease.outBack(prog(t, t0 - 0.15, t0 + 0.25)); if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); fn(g); g.restore(); };
const pill = (g, str, color, ink = '#fff', w = 320) => { rr(g, -w / 2, -52, w, 104, 52); g.fillStyle = color; g.fill(); text(g, str, 0, 3, { size: 56, color: ink, weight: 700 }); };

// the shop interior with people. o: {modern, menu, people:[{x, of, pose, expr, facing, talk, prop, seed, look, alpha, sit}], benches:[x], chairs:[x], handis:[x], machines:[x], extra}
export function inShop(g, t, cam, o = {}) {
  cam = shopCam(cam);
  const { GY, CX, M } = shop(g, t, cam, o);
  const s = sz();
  layer(g, cam, 1, (g) => {
    for (const hx of o.handis || []) { rr(g, hx - 110, GY - 160, 220, 160, 6); g.fillStyle = shade(M.dark, -0.2); g.fill(); handi(g, hx, GY - 160, 1.2, t, { glowA: 0.2 }); }
    for (const mx of o.machines || []) machine(g, mx, GY, 1.3, t);
    for (const p of o.people || []) {
      if (p.sit && !o.modern) bench(g, p.x + 20, GY + 2, 1.1);
      if (p.sit && o.modern) modernChair(g, p.x - 10, GY, 1.3, p.facing || 1);
      drawFigure(g, { x: p.x, y: GY, s: s * (p.s || 1), facing: p.facing ?? 1, outfit: p.of || GUEST, pose: breathe(p.pose || (p.sit ? POSES.sit : POSES.relaxed), t, 1, p.seed || 0), prop: p.prop, expr: p.expr || 'neutral', talk: p.talk || 0, look: p.look, rim: { color: o.modern ? NEON : M.rim, dir: [0.8, -0.6] }, alpha: p.alpha, shadow: !p.sit, blink: (t + (p.seed || 0)) % 3.2 > 3.1 });
    }
    for (const bx of o.benches || []) bench(g, bx, GY + 2, 1.3);
    for (const cx2 of o.chairs || []) modernChair(g, cx2, GY, 1.5, 1);
    o.extra?.(g, GY, M, s);
  });
  FX.dust(g, t, { count: 35, color: o.modern ? NEON : M.practical, a: 0.28 });
  return { GY, CX, M, s, cam };
}

// ---------- s01 — "বাবার চল্লিশ বছরের বিরিয়ানির দোকান। ছেলে মাত্র এক মাসে সেটা প্রায় শেষ করে দিল।"
registerShot('s01', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.15 + 0.06 * k, x: 0, y: 40 };
  lane(g, t, cam, { modern: true, shutter: ease.in(prog(t, lw(info, 11) - 0.3, lw(info, 11) + 0.3)) * 0.6, extra: (g, GY, M, s) => drawFigure(g, { x: E.W / 2 + 80, y: GY + 40, s: V(1.3, 1.8), facing: -1, outfit: RAFI, pose: breathe(t > lw(info, 10) ? POSES.facepalm : POSES.relaxed, t, 1, 2), expr: t > lw(info, 10) ? 'sad' : 'worried', rim: { color: M.rim, dir: [0, -1] } }) });
  pop(g, t, lw(info, 1), E.W * 0.28, E.H * 0.11, (g) => pill(g, '৪০ বছর', alpha(ui().gold, 0.95), S().ink));
  pop(g, t, lw(info, 7), E.W * 0.72, E.H * 0.11, (g) => pill(g, '১ মাস', alpha(ui().accent, 0.95)));
} });

// ---------- s02 — "পুরান ঢাকার এক গলিতে রহমত মিয়ার ছোট্ট বিরিয়ানির দোকান।"
registerShot('s02', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: lerp(0.85, 1.0, k), y: 40 };
  lane(g, t, cam, { queue: 2, extra: (g, GY, M) => drawFigure(g, { x: E.W / 2 + 60, y: GY + 30, s: V(1.2, 1.6), facing: -1, outfit: RAHMAT, pose: breathe(POSES.wave, t, 1, 1), expr: 'happy', rim: { color: M.rim, dir: [0, -1] } }) });
  pop(g, t, 0.1, E.W / 2, E.H * 0.1, (g) => T(g, 'পুরান ঢাকা', 0, 0, V(84, 96), ui().gold, { glow: 20, glowColor: alpha(ui().gold, 0.6) }));
} });

// ---------- s03 — "চল্লিশ বছর ধরে একই কাঠের বেঞ্চ, একই তামার হাঁড়ি, একই স্বাদ।"
registerShot('s03', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = 540;
  inShop(g, t, { z: 1.0 + 0.06 * k, x: lerp(-80, 40, k), y: 40 }, { handis: [CX - 260], people: [{ x: CX - 60, of: RAHMAT, pose: POSES.holdFront, prop: 'cup', expr: 'smile', look: [1, 0.3], seed: 1 }, { x: CX + 250, sit: true, facing: -1, expr: 'happy', seed: 4 }, { x: CX + 470, sit: true, facing: -1, of: { top: 'none', head: 'cap', headColor: '#2a2630' }, expr: 'smile', seed: 6 }] });
  const words = [[27, 'কাঠের বেঞ্চ'], [30, 'তামার হাঁড়ি'], [32, 'একই স্বাদ']];
  words.forEach(([i, s], n) => pop(g, t, lw(info, i), E.W / 2, E.H * (0.08 + n * 0.075), (g) => pill(g, s, alpha('#7a4a2a', 0.92), '#f4e8c8', 420)));
} });

// ---------- s04 — "দুপুর হলেই লাইন।"
registerShot('s04', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.05, x: lerp(-260, -120, k), y: 40 };
  lane(g, t, cam, { lunch: true, queue: 8, s: V(1.2, 1.6) });
  pop(g, t, lw(info, 34), E.W / 2, E.H * 0.1, (g) => pill(g, 'দুপুর ১টা', alpha(ui().gold, 0.95), S().ink, 380));
} });

// ---------- s05 — "বাবা অবসরে গেলেন। দোকানের দায়িত্ব নিল"  keys handed over
registerShot('s05', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shop(g, t, { z: 1.6, x: -200, y: 80 }, {})); veil(g, '#120a06', 0.4);
  const go = ease.inOut(prog(t, lw(info, 40) - 0.3, lw(info, 42) + 0.2)), kx = lerp(E.W * 0.34, E.W * 0.62, go), ky = E.H * 0.46 - Math.sin(go * Math.PI) * 80;
  sleeveHand(g, lerp(kx - 150, -200, ease.in(prog(t, lw(info, 42), lw(info, 42) + 0.6))), ky + 20, V(1.2, 1.0), RAHMAT.color, -1, M.rim);
  const land = ease.out(prog(t, lw(info, 41) - 0.2, lw(info, 42)));
  sleeveHand(g, lerp(E.W * 1.2, kx + 150, land), ky + 40, V(1.2, 1.0), RAFI.color, 1, M.rim);
  keys(g, kx, ky, 1.6, Math.sin(t * 2) * 0.1); glow(g, kx, ky, 200, ui().gold, 0.3);
  pop(g, t, lw(info, 38), E.W / 2, E.H * 0.12, (g) => pill(g, 'অবসর', alpha('#f4efe6', 0.92), S().ink));
} });

// ---------- s06 — "ছেলে রাফি, বিদেশে পড়াশোনা করা ছেলে।"
registerShot('s06', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shop(g, t, { z: 1.6, x: 150, y: -60 }, {})); veil(g, '#120a06', 0.35);
  const r = V(290, 320) * (1 + 0.04 * t), cx = E.W / 2, cy = E.H * 0.56;
  bigFace(g, cx, cy, r, { outfit: RAFI, expr: t > lw(info, 45) ? 'smirk' : 'smile', look: [0.3, -0.2], rimColor: M.rim, rimSide: -1, blink: (t % 2.9) > 2.8 });
  pop(g, t, lw(info, 44), E.W * 0.24, E.H * 0.17, (g) => T(g, 'রাফি', 0, 0, 84, mix(RAFI.color, '#ffffff', 0.4)));
  pop(g, t, lw(info, 45), E.W * 0.7, E.H * 0.17, (g) => { poly(g, [[-90, 0], [0, -40], [90, 0], [0, 40]], '#120a06'); rr(g, -50, 10, 100, 40, 6); g.fillStyle = '#120a06'; g.fill(); seg(g, [[60, 10], [70, 70]], 6, ui().gold); circle(g, 70, 76, 10, ui().gold); text(g, 'বিদেশে পড়া', 0, 120, { size: 46, color: '#f4efe6', weight: 700, stroke: 8, strokeColor: '#120a06' }); });
} });

// ---------- s07 — "প্রথম সপ্তাহেই সে সব বদলে ফেলল।"  the whirlwind
registerShot('s07', { draw(g, t, info) {
  const md = ease.inOut(prog(t, 0.4, info.dur - 0.2)), CX = 540, [sx, sy] = shake(t, 5 * Math.sin(md * Math.PI), 22);
  inShop(g, t, { z: 1.0, x: sx, y: 40 + sy }, { modern: md > 0.5 ? 1 : 0, handis: md < 0.5 ? [CX - 260] : [], machines: md >= 0.5 ? [CX - 260] : [], people: [{ x: CX + 120, of: RAFI, pose: posesAt(t, [[0, 'point'], [0.4, 'explain'], [0.8, 'point'], [1.2, 'cheer']], 0.15), expr: 'happy', seed: 2 }] });
  FX.speedLines(g, t, { count: 50, a: 0.25 * Math.sin(md * Math.PI), color: '#ffffff' });
  veil(g, '#ffffff', 0.5 * Math.max(0, 1 - Math.abs(md - 0.5) * 8));
  pop(g, t, lw(info, 50), E.W / 2, E.H * 0.1, (g) => pill(g, '১ সপ্তাহে সব', alpha(ui().accent, 0.95), '#fff', 440));
} });

// insert swap helper: old object slides out, new slides in
function swapInsert(g, t, info, oldFn, newFn, at, label) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => shop(g, t, { z: 1.5, x: 0, y: 80 }, { modern: t > at ? 1 : 0 })); veil(g, '#0c0806', 0.4);
  const k = ease.inOut(prog(t, at - 0.25, at + 0.35)), cy = E.H * 0.55;
  g.save(); g.globalAlpha *= 1 - k; g.translate(-k * 500, 0); oldFn(g, E.W / 2, cy); g.restore();
  g.save(); g.globalAlpha *= k; g.translate((1 - k) * 500, 0); newFn(g, E.W / 2, cy); g.restore();
  if (k > 0.5) { glow(g, E.W / 2, cy - 150, 360, NEON, 0.2 * k); FX.sparkle(g, E.W / 2 + 200, cy - 300, 40, '#ffffff', k); }
  if (label) pop(g, t, at, E.W / 2, E.H * 0.13, (g) => pill(g, label, alpha('#10202a', 0.95), NEON, 420));
}
// ---------- s08 — "কাঠের বেঞ্চ সরিয়ে চকচকে চেয়ার।"
registerShot('s08', { draw(g, t, info) { swapInsert(g, t, info, (g, x, y) => bench(g, x, y, 2.6), (g, x, y) => { modernChair(g, x - 110, y, 2.4, 1); modernChair(g, x + 110, y, 2.4, -1); }, lw(info, 57), 'চকচকে চেয়ার'); } });
// ---------- s09 — "হাঁড়ির জায়গায় নতুন মেশিন।"
registerShot('s09', { draw(g, t, info) { swapInsert(g, t, info, (g, x, y) => handi(g, x, y, 3.0, t), (g, x, y) => machine(g, x, y, 2.4, t), lw(info, 62), 'নতুন মেশিন'); } });
// ---------- s10 — "মেনুতে পাস্তা আর বার্গার।"
registerShot('s10', { draw(g, t, info) { swapInsert(g, t, info, (g, x, y) => biryaniPlate(g, x, y - 60, 3.0), (g, x, y) => { pasta(g, x - 170, y - 60, 2.2); burger(g, x + 170, y - 40, 2.0); }, lw(info, 65), 'পাস্তা আর বার্গার'); } });

// ---------- s11 — "দামও বাড়ল দ্বিগুণ।"
registerShot('s11', { draw(g, t, info) {
  backdrop(g, ['#0c141a', '#10202a']); glow(g, E.W / 2, E.H * 0.42, 600, NEON, 0.15);
  const k = ease.outBack(prog(t, lw(info, 70) - 0.3, lw(info, 70) + 0.15)), z = 1 + 0.04 * t;
  g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(z, z);
  text(g, '৳১৫০', -170, -40, { size: 110, color: alpha('#f4efe6', 0.6), font: FONTS.ui, weight: 900 }); seg(g, [[-290, -40], [-50, -40]], 10, ui().accent);
  if (k > 0) { g.save(); g.translate(170, 40); g.scale(k, k); text(g, '৳৩০০', 0, 0, { size: 150, color: ui().gold, font: FONTS.ui, weight: 900, glow: 24, glowColor: alpha(ui().gold, 0.6) }); g.restore(); }
  g.restore();
  pop(g, t, lw(info, 70), E.W / 2, E.H * 0.65, (g) => pill(g, 'দ্বিগুণ', alpha(ui().accent, 0.95)));
} });

// ---------- s12 — "এক মাসের মধ্যে পুরোনো খদ্দেররা হারিয়ে গেল।"
registerShot('s12', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.05, x: -60 * k, y: 40 };
  lane(g, t, cam, { modern: true, leaving: 3 });
  pop(g, t, lw(info, 72), E.W / 2, E.H * 0.1, (g) => pill(g, '১ মাস পর', alpha('#f4efe6', 0.92), S().ink));
} });

// ---------- s13 — "পুরোনো বাবুর্চি চাকরি ছেড়ে দিল।"
registerShot('s13', { draw(g, t, info) {
  const CX = 540, wk = ease.inOut(prog(t, lw(info, 80) - 0.2, info.dur)), x = lerp(CX - 80, CX + 700, wk);
  inShop(g, t, { z: 1.0, x: 60, y: 40 }, { modern: 1, machines: [CX - 280], people: [{ x, of: COOK, facing: 1, pose: wk > 0.02 ? walkPose(t * Math.PI * 2 * 0.8) : POSES.sad, expr: 'sad', seed: 3 }] });
} });

// ---------- s14 — "দোকান প্রায় খালি।"
registerShot('s14', { draw(g, t, info) {
  const CX = 540, k = ease.inOut(t / info.dur);
  inShop(g, t, { z: lerp(0.95, 1.05, k), x: 0, y: 40 }, { modern: 1, machines: [CX - 280], chairs: [CX + 160, CX + 360], people: [{ x: CX - 20, of: RAFI, sit: false, pose: POSES.sad, expr: 'sad', seed: 2 }] });
  veil(g, '#000', 0.2);
} });

// a simple home at evening for the father
function home(g, t, cam) {
  const M = mood('interiorWarm'), N = mood('dusk'), GY = E.H * V(0.8, 0.68), CX = E.W / 2;
  layer(g, cam, 0.5, (g) => { backdrop(g, [shade(M.wall, -0.1), shade(M.wall, -0.35)]); FX.windowFrame(g, { x: CX + 120, y: GY - 900, w: 360, h: 420, cols: 2, rows: 2, frame: shade(M.wall, -0.6), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, N.sky); g.fillRect(x, y, w, h); }); FX.lightCone(g, CX - 200, GY - 820, { angle: Math.PI / 2, spread: 0.5, len: 900, color: M.practical, a: 0.12 }); seg(g, [[CX - 200, GY - 1200], [CX - 200, GY - 820]], 3, '#120c08'); circle(g, CX - 200, GY - 810, 18, '#ffe0a0'); glow(g, CX - 200, GY - 810, 220, M.practical, 0.4); });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.05), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2); });
  return { GY, CX, M };
}
// ---------- s15 — "রাফি গেল বাবার কাছে।"
registerShot('s15', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.2 + 0.05 * k, x: 0, y: 120 }, s = sz(), walk = clamp(t / 1.2);
  const { GY, CX, M } = home(g, t, cam);
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(CX - 200, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: CX - 200, y: GY, s, facing: 1, outfit: RAHMAT, pose: breathe(POSES.sit, t, 1, 1), expr: 'smile', look: [1, 0], rim: { color: M.rim, dir: [-0.6, -0.8] }, shadow: false });
    drawFigure(g, { x: lerp(CX + 500, CX + 150, ease.out(walk)), y: GY, s, facing: -1, outfit: RAFI, pose: walk < 1 ? walkPose(t * Math.PI * 2 * 0.8) : POSES.sad, expr: 'sad', rim: { color: M.rim, dir: [-0.6, -0.8] } });
  });
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.3 });
} });

// ---------- s16 — father's line
registerShot('s16', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 14, (g) => home(g, t, { z: 1.5, x: -150, y: 0 })); veil(g, '#120a06', 0.3);
  const r = V(290, 320) * (1 + 0.03 * t), cx = E.W / 2, cy = E.H * 0.57;
  bigFace(g, cx, cy, r, { outfit: RAHMAT, expr: 'smile', talk: talkAmount(info.globalT, E.words[93]?.start ?? 0, E.words[102]?.end ?? 999), look: [0.3, 0], rimColor: M.rim, rimSide: -1, blink: (t % 3.4) > 3.3 });
  pop(g, t, lw(info, 97), E.W / 2, E.H * 0.14, (g) => speech(g, 0, 0, 640, 170, '#f4efe6', { str: 'একসাথে সব নয়', size: 64, tail: [-60, 130] }));
} });

// ---------- s17 — "রাফি পুরোনো বেঞ্চ ফিরিয়ে আনল, পুরোনো বাবুর্চিকেও।"
registerShot('s17', { draw(g, t, info) {
  const CX = 540, bk = ease.out(prog(t, lw(info, 105) - 0.3, lw(info, 106) + 0.2)), ck = ease.out(prog(t, lw(info, 108) - 0.3, lw(info, 109) + 0.4));
  inShop(g, t, { z: 1.0, x: 40, y: 40 }, { handis: [CX - 280], people: [{ x: CX - 40, of: RAFI, pose: POSES.cheer, expr: 'happy', seed: 2 }, { x: lerp(CX + 800, CX + 300, ck), of: COOK, facing: -1, pose: ck < 1 ? walkPose(t * Math.PI * 2 * 0.8) : POSES.wave, expr: 'happy', seed: 3 }], extra: (g, GY) => bench(g, lerp(-300, CX - 300, bk), GY + 2, 1.3) });
} });
