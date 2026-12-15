// shots/03_storm.js — s23–s36: the wind, the waves, and you somehow survive.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, wordTime, seg, circle, ring, rr, poly, glow, alpha, text, FONTS, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { stormland, coast } from '../sets/outdoor.js';
import { space } from '../sets/space.js';
import { globe, bn } from '../sets/common.js';
import { YOU } from '../cast.js';

const wt = (w, info, d = 0.3) => (wordTime(w, info.shot.start) ?? info.shot.start + d) - info.shot.start;

// s23 — establishing: storm over the city
registerShot('s23', { draw(g, t, info) {
  const sh = shake(t, 3, 5); stormland(g, t, { z: 1.0 + 0.06 * t / info.dur, x: sh[0], y: sh[1] }, { wind: 0.9 });
  FX.fog(g, E.H * 0.62, 160, '#3a4270', 0.3);
} });

// s24 — blueprint: Earth stopped, atmosphere still racing round
registerShot('s24', { draw(g, t, info) {
  UI.blueprint(g); const c = UI.bpStroke(), ui = S().ui, cx = E.W / 2, cy = E.H * 0.52, R = V(250, 280);
  g.save(); g.translate(cx, cy); g.scale(1 + 0.04 * t / info.dur, 1 + 0.04 * t / info.dur); g.translate(-cx, -cy);
  ring(g, cx, cy, R, 5, c); text(g, 'থেমে আছে', cx, cy, { size: V(46, 50), color: c, font: FONTS.ui, weight: 800 });
  const ar = R + V(70, 80); ring(g, cx, cy, ar, 2, alpha(ui.gold, 0.25));
  for (let i = 0; i < 10; i++) { const a = t * 1.6 + i * Math.PI / 5; g.strokeStyle = ui.gold; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, ar, a, a + 0.32); g.stroke();
    const ex = cx + Math.cos(a + 0.32) * ar, ey = cy + Math.sin(a + 0.32) * ar, ang = a + 0.32 + Math.PI / 2; poly(g, [[ex + Math.cos(ang) * 16, ey + Math.sin(ang) * 16], [ex + Math.cos(ang + 2.5) * 14, ey + Math.sin(ang + 2.5) * 14], [ex + Math.cos(ang - 2.5) * 14, ey + Math.sin(ang - 2.5) * 14]], ui.gold); }
  UI.callout(g, t, { at: [cx + ar * 0.7, cy - ar * 0.7], to: [cx + V(ar + 160, 20), cy - ar - V(40, 140)], str: 'বায়ুমণ্ডল এখনো ঘুরছে', color: ui.gold, start: wt('বায়ুমণ্ডল', info, 0.3), size: V(42, 40) });
  g.restore();
} });

// s25 — debris storm with lightning
registerShot('s25', { draw(g, t, info) { const sh = shake(t, 6, 6); stormland(g, t, { z: 1.12, x: 60 * t + sh[0], y: sh[1] }, { wind: 1.3 }); FX.speedLines(g, t, { a: 0.1, inner: 500 }); } });

// s26 — compare: strongest cyclone vs this storm
registerShot('s26', { draw(g, t, info) {
  UI.blueprint(g); const ui = S().ui, c = UI.bpStroke(), x0 = V(560, 140), x1 = E.W - V(160, 90);
  const rows = [['ইতিহাসের সবচেয়ে শক্তিশালী ঘূর্ণিঝড়', 0.22, c, 0.4], ['এই ঝড়', 1.0, ui.accent, wt('কিছুই', info, 1.8)]];
  rows.forEach(([lab, v, col, ts], i) => { const y = E.H * (0.4 + i * 0.25), k = ease.out(prog(t, ts - 0.1, ts + 0.9));
    text(g, lab, x0, y - 62, { size: V(44, 44), color: col, font: FONTS.ui, weight: 800, align: 'left' });
    rr(g, x0, y - 26, x1 - x0, 52, 26); g.fillStyle = alpha(col, 0.1); g.fill(); const w = Math.max(52, (x1 - x0) * v * k); rr(g, x0, y - 26, w, 52, 26); g.fillStyle = col; g.fill(); glow(g, x0 + w, y, 70, col, 0.5);
    // swirl icon
    g.save(); g.translate(V(320, 80), y); g.rotate(t * (i ? 6 : 2)); g.strokeStyle = col; g.lineWidth = 5; for (let k2 = 0; k2 < 3; k2++) { g.beginPath(); g.arc(0, 0, 20 + k2 * 14, k2 * 2.1, k2 * 2.1 + 2.4); g.stroke(); } g.restore();
  });
} });

// s27 — buildings tilt and crumble east
registerShot('s27', { draw(g, t, info) {
  const sh = shake(t, 7, 7), cam = { z: 1.08, x: sh[0], y: sh[1] };
  const { GY, M } = stormland(g, t, cam, { wind: 1.4 });
  layer(g, cam, 0.9, (g) => { [[0.25, 520, 0], [0.5, 640, 0.25], [0.75, 460, 0.5]].forEach(([fx, h, d], i) => { const k = ease.in(prog(t, 0.2 + d, info.dur)), x = E.W * fx; g.save(); g.translate(x + 90, GY - 30); g.rotate(k * 0.9); FX.facade(g, { x: -180, y: 0, w: 180, h: V(h, h * 1.3), color: shade2(M.wall), win: alpha(M.practical, 0.2), dark: M.dark, cols: 3, rows: 5, lit: 0.1, seed: 70 + i }); g.restore(); }); });
} });
const shade2 = (c) => c;

// s28 — forest ripped away
registerShot('s28', { draw(g, t, info) {
  const cam = { z: 1.05, x: 80 * t }; const { GY, M } = stormland(g, t, cam, { wind: 1.6 });
  layer(g, cam, 0.95, (g) => { for (let i = 0; i < 7; i++) { const lift = ease.in(prog(t, 0.2 + i * 0.15, 0.2 + i * 0.15 + 1.2)), x = E.W * 0.05 + i * 260 + lift * 900, y = GY - 30 - lift * 500; g.save(); g.translate(x, y); g.rotate(lift * 2.5); FX.pine(g, 0, 0, 1.1, '#141826'); g.restore(); } });
} });

// s29 — flattened wasteland, dust settling
registerShot('s29', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.06 * t / info.dur, x: -30 * t }; const { GY, M } = stormland(g, t, cam, { wind: 0.35 });
  layer(g, cam, 0.95, (g) => { for (let i = 0; i < 14; i++) { const x = -100 + i * 170, h = 20 + (i * 37) % 60; poly(g, [[x, GY - 30], [x + 40, GY - 30 - h], [x + 110, GY - 30 - h * 0.6], [x + 150, GY - 30]], '#141826'); } });
  FX.fog(g, E.H * 0.6, 220, '#5a6390', 0.35); FX.dust(g, t, { count: 60, color: '#c8ccdd', a: 0.35, speed: -10 });
} });

// s30 — coastal city at night, sea starts to rise
registerShot('s30', { draw(g, t, info) { coast(g, t, { z: 1.0 + 0.05 * t / info.dur, x: 20 * t }, { wave: 0.08 + 0.12 * t / info.dur }); FX.rain(g, t, { count: 100, a: 0.15, angle: -0.6 }); } });

// s31 — sky-high wave rears up
registerShot('s31', { draw(g, t, info) {
  const cam = { z: 1.0 - 0.06 * ease.inOut(t / info.dur), y: -40 * t }; coast(g, t, cam, { wave: 0.2 + 0.25 * ease.inOut(t / info.dur) });
  FX.rain(g, t, { count: 140, a: 0.2, angle: -0.6 });
} });

// s32 — the wave sweeps over the city
registerShot('s32', { draw(g, t, info) {
  const sh = shake(t, 8, 6); coast(g, t, { z: 1.05, x: sh[0], y: sh[1] }, { wave: 0.45 + 0.55 * ease.in(t / info.dur) });
  FX.rain(g, t, { count: 160, a: 0.22, angle: -0.6 });
} });

// s33 — dark Earth, city lights going out
registerShot('s33', { draw(g, t, info) {
  const cam = { z: 1.2 + 0.05 * t / info.dur };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.32, sun: false, night: 0.9 });
  layer(g, cam, 1, (g) => { for (let i = 0; i < 70; i++) { const a = i * 2.39996, d = Math.sqrt(i / 70) * r * 0.85, x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d * 0.9, off = 0.3 + (i * 0.037) % 1 * (info.dur - 0.6); if (t < off) { glow(g, x, y, 14, '#ffcf8a', 0.7); circle(g, x, y, 2.5, '#fff2d0'); } } });
} });

// s34 — "সব শেষ" on black
registerShot('s34', { draw(g, t, info) {
  backdrop(g, ['#020205', '#07070d']); FX.dust(g, t, { count: 25, a: 0.2, color: '#9aa4c8' });
  UI.bigLine(g, t, { str: 'সব শেষ', dur: info.dur, y: E.H * 0.5, size: V(120, 110), color: S().ui.accent });
} });

// s35 — calm after: YOU rises from the rubble
registerShot('s35', { draw(g, t, info) {
  const cam = { z: 1.15 - 0.08 * ease.inOut(t / info.dur), y: 10 };
  const { GY, M } = stormland(g, t, cam, { wind: 0.1 });
  layer(g, cam, 1, (g) => { for (let i = 0; i < 6; i++) poly(g, [[E.W * 0.25 + i * 150, GY], [E.W * 0.28 + i * 150, GY - 40 - (i % 3) * 20], [E.W * 0.33 + i * 150, GY]], '#141826');
    drawFigure(g, { x: E.W * 0.48, y: GY, s: 1.4, facing: 1, outfit: YOU, pose: breathe(posesAt(t, [[0, POSES.kneel], [info.dur * 0.45, POSES.stand]], 0.8), t), expr: 'worried', rim: { color: M.rim, dir: [-0.6, -1] } }); });
  FX.dust(g, t, { count: 50, color: '#c8ccdd', a: 0.3 }); FX.fog(g, E.H * 0.66, 160, '#5a6390', 0.3);
} });

// s36 — big face, confused, looking up
registerShot('s36', { draw(g, t, info) {
  blurLayer(g, 14, (g) => stormland(g, t, { z: 1.3 }, { wind: 0.1 }), null, 1); veil(g, '#05060f', 0.35);
  layer(g, { z: 1 + 0.05 * t / info.dur }, 1, (g) => bigFace(g, E.W * 0.55, E.H * 0.62, V(290, 310), { outfit: YOU, expr: 'confused', look: [0.3, -0.7], rimColor: mood('storm').rim, rimSide: -1 }));
} });
