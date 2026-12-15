// shots/03_lesson.js — the psychology, the Law, the practical lesson and the end screen (s30–s44).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, measure, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { meeting, deskArea, workDesk, cabin, bossDesk, planDiagram, folder, sleeveHand, tablet, heart, padlock, crown, book, speech, checkMark, crossMark, lw, GYf, CXf } from '../sets/office.js';
import { POS, room } from './01_meeting.js';
import { ARJUN, MEERA, BOSS } from '../cast.js';

const sz = () => V(1.5, 2.4);

// ---------- s30 — "তর্কে জিতলে মানুষ মাথা নাড়ে, কিন্তু মন দেয় না।"  he nods, but his heart locks
registerShot('s30', { draw(g, t, info) {
  const ui = S().ui; UI.blueprint(g, { a: 0.08 });
  const z = 1 + 0.04 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  const GY = E.H * 0.66, x = E.W * 0.32, s = V(1.6, 2.2);
  const nodOn = prog(t, lw(info, 139) - 0.1, lw(info, 141) + 0.3) > 0 && t < lw(info, 141) + 0.3, nod = nodOn ? Math.sin(t * 11) * 8 : 0;
  const pose = { ...POSES.relaxed, head: [POSES.relaxed.head[0] + 3, POSES.relaxed.head[1] + nod] };
  seg(g, [[E.W * 0.08, GY], [E.W * 0.92, GY]], 3, alpha(ui.blueprint, 0.5));
  drawFigure(g, { x, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(pose, t, 1, 1), expr: t > lw(info, 142) ? 'determined' : 'smile', rim: { color: ui.blueprint, dir: [1, -0.5] } });
  const ya = ease.outBack(prog(t, lw(info, 139) - 0.1, lw(info, 139) + 0.25)) * (1 - prog(t, lw(info, 141) + 0.2, lw(info, 141) + 0.5));
  if (ya > 0) { g.save(); g.translate(x + 60, GY - 300 * s); g.scale(ya, ya); speech(g, 0, 0, 230, 110, ui.cream, { str: 'হ্যাঁ', size: 56, tail: [-60, 70] }); g.restore(); }
  // the heart, on the right, locks on "মন দেয় না"
  const hx = E.W * 0.72, hy = GY - 230, lockK = ease.out(prog(t, lw(info, 142) - 0.1, lw(info, 144) + 0.1));
  const hcol = mix(ui.accent, '#8090a8', lockK);
  heart(g, hx, hy, 150, hcol, 0.25 + 0.2 * (1 - lockK));
  if (lockK < 0.5) glow(g, hx, hy, 260, ui.accent, 0.2 * (1 - lockK * 2));
  if (lockK > 0) { g.save(); g.globalAlpha *= clamp(lockK * 2); padlock(g, hx, hy + 20 + (1 - lockK) * -80, 70, ui.gold, lockK); g.restore(); }
  seg(g, [[x + 40, GY - 150 * s], [hx - 150, hy]], 3, alpha(ui.blueprint, 0.35));
  g.restore();
} });

// ---------- s31 — "সবার সামনে কাউকে ভুল প্রমাণ করলে সে আর আপনার যুক্তি শোনে না।"  spotlight, arguments bounce off his shield
registerShot('s31', { draw(g, t, info) {
  const M = mood('night'), ui = S().ui, k = ease.inOut(t / info.dur);
  const cam = { z: 1.05 + 0.08 * k, y: 30 };
  const GY = E.H * 0.64, cx = E.W / 2;
  layer(g, cam, 0.6, (g) => { backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2), shade(M.dark, -0.5)]); });
  layer(g, cam, 0.9, (g) => {
    g.fillStyle = shade(M.floor, -0.5); g.fillRect(-E.W, GY, E.W * 3, E.H);
    FX.lightCone(g, cx, -200, { angle: Math.PI / 2, spread: 0.22, len: GY + 260, color: M.key, a: 0.22 });
    FX.pool(g, cx, GY + 10, 300, 50, M.key, 0.4);
    // watchers in a ring (silhouettes)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3, rx = Math.cos(a) * 470, ry = Math.sin(a) * 90; if (ry < -10) drawFigure(g, { x: cx + rx, y: GY + ry - 30, s: 1.3, facing: rx > 0 ? -1 : 1, outfit: { top: 'none' }, pose: POSES.crossArms, expr: 'neutral', rim: { color: M.rim, dir: [rx > 0 ? -1 : 1, -0.3], w: 3 }, alpha: 0.85 }); }
  });
  const s = V(1.5, 2.1), shieldK = ease.out(prog(t, lw(info, 148) - 0.2, lw(info, 149) + 0.2));
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: cx, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(shieldK > 0.5 ? POSES.crossArms : POSES.stand, t, 1, 1), expr: shieldK > 0.5 ? 'angry' : 'worried', rim: { color: M.key, dir: [0, -1] } });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3, rx = Math.cos(a) * 470, ry = Math.sin(a) * 90; if (ry >= -10) drawFigure(g, { x: cx + rx, y: GY + ry + 40, s: 1.6, facing: rx > 0 ? -1 : 1, outfit: { top: 'none' }, pose: POSES.crossArms, expr: 'neutral', rim: { color: M.rim, dir: [rx > 0 ? -1 : 1, -0.3], w: 3 } }); }
    if (shieldK > 0) {
      const sr = 330, sy = GY - 210 * s * 0.55;
      g.save(); g.globalAlpha *= shieldK; g.strokeStyle = alpha(ui.blueprint, 0.9); g.lineWidth = 10; g.beginPath(); g.arc(cx, sy, sr, Math.PI * 0.75, Math.PI * 1.25 + Math.PI * 0.5 * 0); g.stroke();
      g.fillStyle = alpha(ui.blueprint, 0.1); g.beginPath(); g.arc(cx, sy, sr, 0, Math.PI * 2); g.fill(); g.strokeStyle = alpha(ui.blueprint, 0.6); g.lineWidth = 6; g.beginPath(); g.arc(cx, sy, sr, 0, Math.PI * 2); g.stroke(); g.restore();
    }
  });
  // argument bubbles fly in from the left and bounce off
  [[1.25, 0.2], [2.05, -0.25], [2.85, 0.05]].forEach(([t0, dy], i) => {
    const u = t - t0 + 0.6; if (u < 0 || u > 1.6) return;
    const sxL = -200, hitX = cx - 340, by = E.H * 0.38 + dy * 300;
    let bx, byy, rot = 0;
    if (u < 0.6) { bx = lerp(sxL, hitX, ease.in(u / 0.6)); byy = by; } else { const v = (u - 0.6) / 1.0; bx = hitX - v * 420; byy = by - Math.sin(v * Math.PI) * 120 + v * 300; rot = -v * 2; }
    g.save(); g.translate(bx, byy); g.rotate(rot); speech(g, 0, 0, 200, 120, ui.accent, { jag: true, str: '!', ink: '#fff', size: 70, tail: [-40, 70] }); g.restore();
    if (u > 0.55 && u < 0.85) FX.rings(g, hitX, by, u - 0.55, { count: 2, r0: 30, r1: 200, color: ui.blueprint, a: 0.6 });
  });
} });

// ---------- s32 — "সে তখন নিজের সম্মান বাঁচাতে ব্যস্ত।"  he clutches a glowing crown
registerShot('s32', { draw(g, t, info) {
  const M = mood('night'), ui = S().ui, k = ease.inOut(t / info.dur);
  const cam = { z: 1.45 + 0.08 * k, y: -80 };
  const GY = E.H * 0.7, cx = E.W / 2;
  layer(g, cam, 0.6, (g) => { backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2), shade(M.dark, -0.5)]); FX.lightCone(g, cx, -400, { angle: Math.PI / 2, spread: 0.25, len: GY + 500, color: M.key, a: 0.2 }); });
  layer(g, cam, 1, (g) => {
    g.fillStyle = shade(M.floor, -0.5); g.fillRect(-E.W, GY, E.W * 3, E.H);
    const s = V(1.5, 2.0), pose = { ...POSES.holdFront, head: [12, -196], sh: [6, -166] };
    drawFigure(g, { x: cx - 30, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(pose, t, 1, 1), expr: 'worried', look: [-0.6, 0], rim: { color: M.key, dir: [0, -1] } });
    const crx = cx + 60 * s, cry = GY - 120 * s;
    glow(g, crx, cry - 30, 220, ui.gold, 0.35 + 0.1 * Math.sin(t * 4)); crown(g, crx, cry, 120, ui.gold);
    seg(g, [[cx - 30 + 20 * s, GY - 150 * s], [crx - 40, cry - 20]], 11 * s * 0.5, S().ink); seg(g, [[cx - 30 + 26 * s, GY - 148 * s], [crx + 50, cry - 10]], 11 * s * 0.5, S().inkFar);
  });
  const a = ease.outBack(prog(t, lw(info, 160) - 0.1, lw(info, 160) + 0.3)) * (1 - prog(t, info.dur - 0.3, info.dur));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.14); g.scale(a, a); text(g, 'সম্মান', 0, 0, { size: V(72, 86), color: ui.gold, glow: 20, glowColor: alpha(ui.gold, 0.6) }); g.restore(); }
  FX.dust(g, t, { count: 25, color: ui.gold, a: 0.3 });
} });

// ---------- s33 — "আর সেই অপমান সে সহজে ভোলে না।"  big face boss in the dark, a slow ember
registerShot('s33', { draw(g, t, info) {
  const M = mood('night'), ui = S().ui;
  backdrop(g, [shade(M.dark, -0.5), shade(M.dark, -0.3)]); glow(g, E.W / 2, E.H * 0.95, E.W * 0.7, ui.accent, 0.18 + 0.05 * Math.sin(t * 3));
  const r = V(300, 340) * (1 + 0.06 * t), cx = E.W / 2 + 10 * Math.sin(t * 0.5), cy = E.H * V(0.6, 0.53);
  bigFace(g, cx, cy, r, { outfit: BOSS, expr: 'determined', look: [-0.6, 0.1], rimColor: ui.accent, rimSide: 1, blink: false });
  FX.dust(g, t, { count: 40, color: ui.accent, a: 0.35, speed: -20 });
  veil(g, '#000000', 0.15 * prog(t, 1.4, 2.2));
} });

// ---------- s34 — "Robert Greene তাঁর The 48 Laws of Power বইয়ে এটাকেই বলেছেন,"  the book under a lamp
registerShot('s34', { draw(g, t, info) {
  const M = mood('interiorWarm'), ui = S().ui, k = ease.inOut(t / info.dur);
  const cam = { z: 1.0 + 0.12 * k, y: 20 * k };
  layer(g, cam, 0.5, (g) => { backdrop(g, [shade(M.dark, -0.4), shade(M.dark, -0.2)]); });
  layer(g, cam, 1, (g) => {
    const top = E.H * 0.6; g.fillStyle = linGrad(g, 0, top, 0, E.H, [shade(M.wall, -0.2), shade(M.dark, -0.4)]); g.fillRect(-E.W, top, E.W * 3, E.H);
    // desk lamp
    seg(g, [[E.W * 0.82, top], [E.W * 0.86, top - 360], [E.W * 0.62, top - 520]], 14, S().ink); poly(g, [[E.W * 0.62 - 90, top - 470], [E.W * 0.62 + 40, top - 560], [E.W * 0.62 + 60, top - 470]], S().ink);
    FX.lightCone(g, E.W * 0.6, top - 480, { angle: Math.PI * 0.6, spread: 0.45, len: 700, color: M.practical, a: 0.25 });
    FX.pool(g, E.W * 0.45, top + 120, 420, 90, M.practical, 0.35);
    book(g, E.W * 0.45, top - 30, V(380, 420), M, { rot: -0.08 });
    glow(g, E.W * 0.45, top - 30, 420, ui.gold, 0.12 + 0.06 * Math.sin(t * 2));
  });
  const a = ease.out(prog(t, lw(info, 170) - 0.2, lw(info, 171) + 0.2)) * (1 - prog(t, info.dur - 0.4, info.dur));
  text(g, 'ROBERT GREENE', E.W / 2, E.H * 0.14, { size: V(54, 64), color: ui.cream, font: FONTS.ui, weight: 900, spacing: 6, alpha: a, glow: 14, glowColor: alpha(ui.gold, 0.4) });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.35 });
} });

// ---------- s35 — "Law 9: Win Through Your Actions, Never Through Argument."  title card
registerShot('s35', { draw(g, t, info) {
  const ui = S().ui;
  blurLayer(g, 16, (g) => meeting(g, t, { z: 1.3, x: 0, y: -60 }, { chars: [] })); veil(g, '#08060c', 0.6);
  const z = 1 + 0.02 * t, cx = E.W / 2; g.save(); g.translate(cx, E.H * 0.42); g.scale(z, z);
  const a1 = ease.outBack(prog(t, lw(info, 181) - 0.15, lw(info, 182) + 0.1));
  if (a1 > 0) { g.save(); g.scale(a1, a1); text(g, 'LAW 9', 0, -230, { size: V(150, 170), color: ui.gold, glow: 34, glowColor: 'rgba(255,140,50,.8)', spacing: 8 }); g.restore(); }
  const a2 = ease.out(prog(t, lw(info, 183) - 0.15, lw(info, 186) + 0.2));
  const l2 = ['WIN THROUGH', 'YOUR ACTIONS'];
  l2.forEach((s, i) => text(g, s, 0, -40 + i * 100, { size: V(80, 88), color: ui.cream, alpha: clamp(a2 * 2 - i * 0.5), glow: 22, glowColor: 'rgba(255,140,60,.6)', spacing: 4 }));
  const a3 = ease.out(prog(t, lw(info, 187) - 0.15, lw(info, 189) + 0.2));
  if (a3 > 0) { g.fillStyle = alpha(ui.cream, 0.5 * a3); g.fillRect(-300, 190, 600 * a3, 3); text(g, 'NEVER THROUGH ARGUMENT', 0, 260, { size: V(52, 56), color: ui.accent, alpha: a3, glow: 20, glowColor: alpha(ui.accent, 0.6), spacing: 3 }); }
  g.restore();
  FX.dust(g, t, { count: 40, color: ui.gold, a: 0.3 });
} });

// ---------- s36 — "তর্ক দিয়ে নয়, কাজ দিয়ে জিতুন।"  the Bengali line, the first half struck out
registerShot('s36', { draw(g, t, info) {
  const ui = S().ui;
  blurLayer(g, 16, (g) => cabin(g, t, { z: 1.3, x: 0, y: -60 }, {})); veil(g, '#0a0806', 0.6);
  const cx = E.W / 2, y1 = E.H * 0.36, y2 = E.H * 0.5, z = 1 + 0.02 * t;
  g.save(); g.translate(cx, 0); g.scale(z, 1);
  const a1 = ease.out(prog(t, 0, 0.35)); text(g, 'তর্ক দিয়ে নয়', 0, y1, { size: V(88, 100), color: ui.cream, alpha: a1 });
  const st = ease.out(prog(t, lw(info, 192) - 0.2, lw(info, 192) + 0.3)), w1 = measure(g, 'তর্ক দিয়ে নয়', V(88, 100));
  if (st > 0) seg(g, [[-w1 / 2 - 20, y1 + 6], [-w1 / 2 - 20 + (w1 + 40) * st, y1 + 6]], 12, ui.accent);
  const a2 = ease.outBack(prog(t, lw(info, 193) - 0.15, lw(info, 193) + 0.3));
  if (a2 > 0) { g.save(); g.translate(0, y2); g.scale(a2, a2); text(g, 'কাজ দিয়ে জিতুন', 0, 0, { size: V(100, 112), color: ui.gold, glow: 28, glowColor: 'rgba(255,140,50,.75)' }); g.restore(); }
  g.restore();
  FX.dust(g, t, { count: 30, color: ui.gold, a: 0.3 });
} });

// ---------- s37 — "এর মানে সত্যি কথা চেপে যাওয়া নয়।"  the tape over Meera's mouth peels off
registerShot('s37', { draw(g, t, info) {
  const M = mood('golden'), ui = S().ui;
  blurLayer(g, 14, (g) => cabin(g, t, { z: 1.6, x: 200, y: -100 }, {})); veil(g, '#120c08', 0.35);
  const r = V(290, 320) * (1 + 0.03 * t), cx = E.W / 2, cy = E.H * V(0.6, 0.55), off = lw(info, 201) - 0.2;
  bigFace(g, cx, cy, r, { outfit: MEERA, expr: t > off + 0.3 ? 'determined' : 'neutral', talk: t > off + 0.3 ? 0.4 + 0.3 * Math.abs(Math.sin(t * 12)) : 0, look: [0, 0], rimColor: M.rim, rimSide: -1 });
  const p = ease.in(prog(t, off, off + 0.5));
  if (p < 1) { g.save(); g.translate(cx + r * 0.05 + p * 500, cy + r * 0.38 - p * 300); g.rotate(-0.18 + p * 2.4); g.globalAlpha *= 1 - p; rr(g, -r * 0.42, -r * 0.13, r * 0.84, r * 0.26, 8); g.fillStyle = '#d9cfb8'; g.fill(); g.strokeStyle = alpha('#8a7a60', 0.6); g.lineWidth = 3; g.stroke(); g.restore(); }
  const a = ease.outBack(prog(t, off + 0.35, off + 0.65));
  if (a > 0) { g.save(); g.translate(E.W * 0.5, E.H * 0.13); g.scale(a, a); speech(g, 0, 0, 340, 140, ui.cream, { str: 'সত্যি', size: 66, tail: [-30, 110] }); g.restore(); }
} });

// ---------- s38 — "এর মানে, দ্বিমত থাকলে সবার সামনে লড়াই না করে"  the public fight gets a red cross
registerShot('s38', { draw(g, t, info) {
  const P = POS(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.0 + 0.06 * k, x: -120, y: -10 };
  meeting(g, t, cam, { planP: 1, chars: room({
    boss: { x: P.bossStand, standing: true, facing: 1, pose: POSES.crossArms, expr: 'angry' },
    arjun: { x: P.c1 + 60, standing: true, facing: -1, pose: posesAt(t, [[0, 'point'], [0.7, 'explain'], [1.4, 'point']]), expr: 'angry', talk: 0.5 + 0.5 * Math.abs(Math.sin(t * 12)) },
    c1: { hide: true }, c2: { look: [-1, -0.2], expr: 'worried' }, meera: { expr: 'worried' } }) });
  const ct = lw(info, 209) - 0.1, p = ease.out(prog(t, ct, ct + 0.4));
  if (p > 0) { veil(g, '#200404', 0.25 * p); crossMark(g, E.W / 2, E.H * 0.42, 300, S().ui.accent, p); }
} });

// ---------- s39 — "আলাদা করে বলুন।"  one-on-one, calm, a check mark
registerShot('s39', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = CXf(), cam = { z: 1.3 + 0.04 * k, x: 10, y: 120 };
  const { GY, M } = cabin(g, t, cam, {}); const s = sz(), bx = CX - 250, ax = CX + 200;
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(bx, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: bx, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(POSES.sit, t, 1, 1), expr: 'smile', look: [1, 0], rim: { color: M.rim, dir: [0.3, -1] }, shadow: false });
    bossDesk(g, bx + 80, GY, s * 0.75, M);
    drawFigure(g, { x: ax, y: GY, s, facing: -1, outfit: ARJUN, pose: breathe(POSES.explain, t, 1, 3), expr: 'smile', talk: 0.3 + 0.2 * Math.abs(Math.sin(t * 9)), rim: { color: M.rim, dir: [-0.6, -0.8] } });
  });
  const p = ease.out(prog(t, 0.2, 0.6)); if (p > 0) { glow(g, E.W / 2, E.H * 0.16, 200, S().ui.good, 0.3 * p); checkMark(g, E.W / 2, E.H * 0.16, 130, S().ui.good, p); }
} });

// ---------- s40 — "আর সম্ভব হলে মুখে না বলে করে দেখান।"  the tablet demo, a chart climbs
registerShot('s40', { draw(g, t, info) {
  const M = mood('golden'), ui = S().ui;
  blurLayer(g, 14, (g) => cabin(g, t, { z: 1.6, x: -100, y: 140 }, {})); veil(g, '#100a06', 0.4);
  const k = ease.out(prog(t, 0, 0.5)), w = V(700, 860), cy = E.H * 0.42 + (1 - k) * 150;
  g.save(); g.translate(E.W / 2, cy); g.rotate(-0.04 + 0.02 * t); tablet(g, 0, 0, w, M, (g, x, y, W, H) => {
    const p = ease.out(prog(t, 0.3, info.dur - 0.2)), pts = [[0.05, 0.85], [0.25, 0.75], [0.45, 0.6], [0.65, 0.42], [0.85, 0.22], [0.95, 0.12]];
    seg(g, [[x + W * 0.05, y + H * 0.9], [x + W * 0.95, y + H * 0.9]], 3, alpha(ui.cream, 0.4));
    const n = (pts.length - 1) * p, path = []; for (let i = 0; i <= Math.floor(n); i++) path.push(pts[i]); if (n < pts.length - 1) { const i = Math.floor(n), f = n - i; path.push([lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]); }
    const P = path.map(([u, v]) => [x + W * u, y + H * v]); if (P.length > 1) { seg(g, P, 9, ui.gold); const l = P[P.length - 1]; circle(g, l[0], l[1], 14, ui.gold); glow(g, l[0], l[1], 80, ui.gold, 0.5); }
  }); g.restore();
  sleeveHand(g, E.W * 0.78, cy + w * 0.3, V(1.2, 1.0), MEERA.color, 1, M.rim);
  const a = ease.outBack(prog(t, lw(info, 222) - 0.15, lw(info, 222) + 0.2));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.12); g.scale(a, a); text(g, 'করে দেখান', 0, 0, { size: V(80, 90), color: ui.gold, glow: 22, glowColor: alpha(ui.gold, 0.6) }); g.restore(); }
} });

// ---------- s41 — "মানুষ নিজের চোখে যা দেখে, সেটাই বিশ্বাস করে।"  big face boss, eyes wide, screen glow
registerShot('s41', { draw(g, t, info) {
  const M = mood('golden');
  blurLayer(g, 14, (g) => cabin(g, t, { z: 1.6, x: -300, y: -60 }, {})); veil(g, '#0c0806', 0.4);
  const r = V(300, 330) * (1 + 0.05 * t), cx = E.W / 2, cy = E.H * V(0.6, 0.54);
  bigFace(g, cx, cy, r, { outfit: BOSS, expr: t > lw(info, 225) ? 'awe' : 'neutral', look: [0, 0.4], rimColor: M.rim, rimSide: -1 });
  glow(g, cx, cy + r * 1.3, r * 1.6, '#9fe0ff', 0.25 + 0.05 * Math.sin(t * 5));
  const k = ease.out(prog(t, lw(info, 229) - 0.1, lw(info, 229) + 0.4));
  if (k > 0) checkMark(g, E.W / 2, E.H * 0.14, 110, S().ui.good, k);
} });

// ---------- s42 — "তর্কে জেতা যায় এক মিনিটে।"  a stopwatch sweeps one minute
registerShot('s42', { draw(g, t, info) {
  const ui = S().ui, M = mood('night');
  backdrop(g, [shade(M.dark, -0.3), shade(M.dark, -0.1)]); glow(g, E.W / 2, E.H * 0.42, 600, ui.gold, 0.15);
  const z = 1 + 0.05 * t, cx = E.W / 2, cy = E.H * 0.42, r = V(260, 300) * z;
  rr(g, cx - 40, cy - r - 70, 80, 50, 12); g.fillStyle = S().ink; g.fill();
  FX.clock(g, cx, cy, r, 0, { speed: 0 });
  const sweep = ease.inOut(prog(t, 0.2, 1.9)) * Math.PI * 2;
  g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = alpha(ui.accent, 0.25); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.92, -Math.PI / 2, -Math.PI / 2 + sweep); g.closePath(); g.fill(); g.restore();
  seg(g, [[cx, cy], [cx + Math.cos(-Math.PI / 2 + sweep) * r * 0.85, cy + Math.sin(-Math.PI / 2 + sweep) * r * 0.85]], 8, ui.accent); circle(g, cx, cy, 14, S().ink);
  const a = ease.outBack(prog(t, lw(info, 234) - 0.15, lw(info, 234) + 0.25));
  if (a > 0) { g.save(); g.translate(cx, cy + r + 120); g.scale(a, a); text(g, '১ মিনিট', 0, 0, { size: V(80, 96), color: ui.gold, glow: 22, glowColor: alpha(ui.gold, 0.6), font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// ---------- s43 — "কিন্তু সেই জেতার দাম দিতে হয় অনেক দিন।"  Arjun alone at dusk, calendar pages fly
registerShot('s43', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.15 - 0.08 * k, x: -20, y: 80 };
  const { GY, CX, M } = deskArea(g, t, cam, { mood: 'dusk' });
  const s = sz(), ax = CX - 150;
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(ax, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: ax, y: GY, s, facing: 1, outfit: ARJUN, pose: breathe({ ...POSES.sit, head: [14, -170], sh: [8, -140] }, t, 1, 3), expr: 'sad', look: [0.6, 0.5], rim: { color: M.rim, dir: [1, -0.4] }, shadow: false });
    workDesk(g, CX + 150, GY, s * 0.9, M, { t, glowA: 0.15 });
  });
  const ui = S().ui, n = 9, st = lw(info, 241) - 0.4;
  for (let i = 0; i < n; i++) {
    const u = t - st - i * 0.12; if (u < 0) continue;
    const x = E.W * 0.15 + u * 700 + i * 40, y = E.H * 0.25 + Math.sin(u * 3 + i) * 80 + u * 120 - i * 25, rot = u * 2 + i;
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= clamp(1.5 - u * 0.6); rr(g, -60, -70, 120, 140, 8); g.fillStyle = '#ece6da'; g.fill(); g.fillStyle = ui.accent; g.fillRect(-60, -70, 120, 30);
    text(g, String(['১২', '১৩', '১৪', '১৫', '১৬', '১৭', '১৮', '১৯', '২০'][i]), 0, 14, { size: 56, color: '#2a2228', font: FONTS.ui, weight: 900 }); g.restore();
  }
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.3 });
} });

// ---------- s44 — "আপনিও কি কখনো তর্কে জিতে আসলে হেরে গেছেন? কমেন্টে লিখুন। আর এমন আরও গল্প পেতে পেজটা ফলো করে রাখুন।"  end screen
registerShot('s44', { draw(g, t, info) {
  const ui = S().ui, M = mood('dusk');
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1b1426', '#2a1a2e', '#4a2a2a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.6, '#ff9a5a', 0.25);
  const q = ['আপনিও কি কখনো', 'তর্কে জিতে আসলে', 'হেরে গেছেন?'];
  q.forEach((ln, i) => { const a = ease.out(prog(t, 0.2 + i * 0.35, 0.6 + i * 0.35)); text(g, ln, E.W / 2, E.H * 0.17 + i * 110, { size: V(72, 80), color: i === 2 ? ui.gold : ui.cream, alpha: a, glow: 18, glowColor: 'rgba(255,170,90,.5)' }); });
  // comment bubble
  const cb = ease.outBack(prog(t, lw(info, 252) - 0.15, lw(info, 252) + 0.25));
  if (cb > 0) { g.save(); g.translate(E.W / 2, E.H * 0.47); g.scale(cb, cb); speech(g, 0, 0, 560, 140, '#f4efe6', { str: 'কমেন্টে লিখুন', size: 58, tail: [-160, 100] }); g.restore(); }
  // follow pill
  const fp = ease.outBack(prog(t, lw(info, 260) - 0.15, lw(info, 260) + 0.25));
  if (fp > 0) { g.save(); g.translate(E.W / 2, E.H * 0.6); g.scale(fp, fp); rr(g, -230, -55, 460, 110, 55); g.fillStyle = '#1877f2'; g.fill(); text(g, '+ ফলো করুন', 0, 4, { size: 58, color: '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
  // the cast
  const cast = [ARJUN, BOSS, MEERA], y0 = E.H * 0.86, gap = V(150, 250);
  cast.forEach((of, i) => { const k = ease.out(prog(t, 0.4 + i * 0.12, 0.9 + i * 0.12)); drawFigure(g, { x: E.W / 2 + (i - 1) * gap, y: y0 + (1 - k) * 40, s: V(0.9, 1.3), facing: i === 2 ? -1 : 1, outfit: of, pose: breathe(i === 0 ? POSES.shrug : POSES.relaxed, t, 1, i), expr: i === 0 ? 'sad' : 'smile', alpha: k, rim: { color: '#ffb070', dir: [0, 1] } }); });
  FX.dust(g, t, { count: 30, color: '#ffd0a0', a: 0.3 });
} });
