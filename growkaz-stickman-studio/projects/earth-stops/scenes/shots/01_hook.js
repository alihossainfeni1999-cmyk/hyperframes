// shots/01_hook.js — s01–s06: hook, title, the 1670 km/h spin, tea stall, the freeze.
import { E, V, S, registerShot, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { village, space } from '../sets/sets.js';
import { RAHIM, KRISHOK, DOKANDAR } from '../cast.js';
import { globe, teaStall, bn, push, wt, label, fadeOut } from '../_lib.js';

const rim = (M, d = [0.7, -0.6]) => ({ color: M.rim, dir: d });

// s01 — "যদি পৃথিবী হঠাৎ এক সেকেন্ডের জন্য…" spinning Earth, Bangladesh marked
registerShot('s01', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1, 1.12) };
  space(g, t, cam);
  layer(g, cam, 0.6, (g) => { const { bd } = globe(g, t, E.W / 2, E.H * 0.46, 380, { rot: 20 + t * 30 });
    if (bd.z > 0.1) label(g, t, 'বাংলাদেশ', bd.x + 30, bd.y - 60, { start: 0.8, size: 46, align: 'left', color: S().ui.gold }); });
  FX.lensStreak(g, E.W * 0.2, E.H * 0.2, E.W, '#cfe0ff', 0.15, 2);
} });

// s02 — "ঘোরা বন্ধ করে দেয়, তাহলে কী হবে?" spin brakes to a stop + title
registerShot('s02', { draw(g, t, info) {
  const stopT = wt(info, 'বন্ধ', 0.55), k = clamp((t - 0) / Math.max(0.1, stopT)), rot = 20 + 2.4 * 30 + 30 * (t - 0.5 * t * k);
  const sh = t > stopT ? shake(t - stopT, 18 * Math.max(0, 1 - (t - stopT) * 2)) : [0, 0];
  const cam = { z: push(t, info.dur, 1.12, 1.18), x: sh[0], y: sh[1] };
  space(g, t, cam);
  layer(g, cam, 0.6, (g) => globe(g, t, E.W / 2, E.H * 0.46, 380, { rot: t < stopT ? rot : 20 + 2.4 * 30 + 30 * stopT * 0.5 }));
  if (t > stopT && t < stopT + 0.6) { const p = (t - stopT) / 0.6; ring(g, E.W / 2, E.H * 0.46, 380 + p * 400, 10 * (1 - p), alpha('#ffd59a', 1 - p)); }
  veil(g, '#05060f', 0.35 * ease.out(prog(t, stopT, stopT + 0.6)));
  UI.titleCard(g, Math.max(0, t - stopT - 0.2), { lines: ['যদি', 'পৃথিবী থেমে যায়?'], dur: info.dur - stopT, y: E.H * 0.8 });
} });

// s03 — "এই মুহূর্তে বিষুবরেখায়" establishing: paddy field, Rahim + farmer
registerShot('s03', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.07), x: lerp(-30, 30, ease.inOut(t / info.dur)) };
  const { GY, CX, M } = village(g, t, cam);
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: CX - 160, y: GY, s: 1.7, facing: 1, outfit: RAHIM, pose: breathe(POSES.relaxed, t, 1, 2), expr: 'smile', blink: (t % 3.1) > 3.0, rim: rim(M) });
    drawFigure(g, { x: CX + 180, y: GY, s: 1.7, facing: -1, outfit: KRISHOK, pose: breathe(posesAt(t, [[0, 'stand'], [0.8, 'explain']]), t, 1, 5), expr: 'happy', blink: (t % 3.6) > 3.48, rim: rim(M, [-0.3, -0.8]) });
  });
  FX.dust(g, t, { count: 40, a: 0.4 });
  FX.godRays(g, CX + 220, GY - 520, { count: 8, angle: Math.PI * 0.55, spread: 0.7, len: 1300, a: 0.05, t });
} });

// s04 — "আপনি ঘণ্টায় প্রায় ষোলোশো সত্তর কিলোমিটার বেগে ঘুরছেন" equator speed
registerShot('s04', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.05, 1.0) }, cx = E.W / 2, cy = E.H * 0.42, R = 360;
  space(g, t, cam);
  const eqA = ease.out(prog(t, 0.0, 0.6));
  layer(g, cam, 0.6, (g) => globe(g, t, cx, cy, R, { rot: 40 + t * 45, equator: eqA }));
  // orbiting arrow along the equator front
  const a = ease.out(prog(t, 0.4, 0.9)); if (a > 0) { g.save(); g.globalAlpha *= a; g.strokeStyle = S().ui.gold; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx, cy, R + 40, 70, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    const ax = cx - (R + 40) * Math.cos(Math.PI * 0.15) * -1, ay = cy + 70 * Math.sin(Math.PI * 0.15); poly(g, [[ax + 10, ay - 4], [ax - 26, ay - 22], [ax - 18, ay + 16]], S().ui.gold); g.restore(); }
  label(g, t, 'বিষুবরেখা', cx, cy - R - 70, { start: 0.0, size: 50 });
  const t0 = wt(info, 'ষোলোশো', 1.1), p = ease.inOut(prog(t, t0 - 0.5, t0 + 0.9)), n = Math.round(1670 * p);
  const ap = ease.outBack(prog(t, t0 - 0.6, t0 - 0.2));
  if (ap > 0) { g.save(); g.translate(cx, E.H * 0.63); g.scale(ap, ap);
    text(g, bn(n), 0, 0, { size: 170, color: S().ui.gold, font: FONTS.ui, weight: 900, glow: 30, glowColor: alpha(S().ui.gold, 0.6), stroke: 10, strokeColor: 'rgba(0,0,0,.5)' });
    text(g, 'কিমি / ঘণ্টা', 0, 120, { size: 60, color: S().ui.cream, font: FONTS.ui, weight: 900 }); g.restore(); }
  FX.speedLines(g, t, { cx, cy, count: 30, a: 0.08 * p, inner: R + 60 });
} });

// s05 — "কিন্তু একটুও টের পান না" Rahim calmly sipping cha at a tea stall
registerShot('s05', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.25, 1.3), x: lerp(20, -20, t / info.dur), y: -60 };
  const { GY, CX, M } = village(g, t, cam, { sunY: 320 });
  layer(g, cam, 0.95, (g) => { teaStall(g, CX + 200, GY, 0.9, M, t);
    drawFigure(g, { x: CX + 240, y: GY - 10, s: 1.25, facing: -1, outfit: DOKANDAR, pose: breathe(POSES.holdFront, t, 1, 7), expr: 'smile', blink: (t % 2.9) > 2.78, rim: rim(M, [0.6, -0.6]) }); });
  layer(g, cam, 1, (g) => {
    const sip = ease.inOut(prog(t, 0.3, 0.9)) * (1 - ease.inOut(prog(t, 1.4, 1.8)));
    const pose = { ...POSES.holdFront, hF: [lerp(34, 22, sip), lerp(-150, -205, sip)], eF: [lerp(36, 30, sip), lerp(-176, -170, sip)] };
    drawFigure(g, { x: CX - 170, y: GY + 20, s: 1.45, facing: 1, outfit: RAHIM, pose: breathe(pose, t, 1, 3), expr: sip > 0.5 ? 'sleepy' : 'smile', prop: 'cup', rim: rim(M) });
  });
  FX.dust(g, t, { count: 30, a: 0.35 });
} });

// s06 — "পৃথিবী থেমে গেলে, আপনি কিন্তু থামবেন না" freeze → shock close-up
registerShot('s06', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  blurLayer(g, 12, (g) => village(g, 0.5, cam, { sunY: 320 })); veil(g, '#0a1830', 0.55);
  const shockT = wt(info, 'থামবেন', 2.2);
  const r = 300, cx = E.W / 2, cy = E.H * 0.45 + Math.sin(t * 2) * 6;
  bigFace(g, cx, cy, r, { outfit: RAHIM, expr: t < shockT ? 'surprised' : 'shocked', look: [t < shockT ? 0.1 : 0.6, 0], rimColor: '#9fd8ff', rimSide: -1, tilt: t > shockT ? Math.sin(t * 30) * 0.01 : 0 });
  FX.drops(g, t, { count: 50, color: '#cfe0ff', rMax: 10 });
  UI.badge(g, { str: '০ সেকেন্ড', a: ease.out(prog(t, 0.2, 0.6)) });
  if (t > shockT) { const p = ease.out(prog(t, shockT, shockT + 0.3)); label(g, t, 'আপনি থামবেন না!', cx, E.H * 0.13, { start: shockT, size: 70, color: S().ui.accent }); FX.speedLines(g, t, { cx, cy, count: 50, a: 0.12 * p, inner: r * 1.2 }); }
} });
