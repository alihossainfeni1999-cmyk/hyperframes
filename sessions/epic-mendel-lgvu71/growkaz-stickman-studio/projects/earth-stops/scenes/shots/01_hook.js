// shots/01_hook.js — s01–s13: you sit still, but you are racing; what if the spin stopped in one second?
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, wordTime, seg, circle, ring, rr, poly, glow, alpha, text, FONTS, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { room } from '../sets/room.js';
import { space } from '../sets/space.js';
import { globe, spinArrow, bn } from '../sets/common.js';
import { YOU } from '../cast.js';

const wt = (w, info, d = 0.3) => (wordTime(w, info.shot.start) ?? info.shot.start + d) - info.shot.start;
const SIT = { ...POSES.sit };

// s01 — wide: YOU sits still by the window
registerShot('s01', { draw(g, t, info) {
  const cam = { z: 1.02 + 0.07 * ease.inOut(t / info.dur), x: 20 - 30 * t / info.dur };
  const { GY, M } = room(g, t, cam);
  layer(g, cam, 0.75, (g) => FX.chair(g, E.W / 2 - V(80, 40) + 10, GY, 1.3, '#1a1622'));
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W / 2 - V(80, 40), y: GY, s: 1.3, facing: 1, outfit: YOU, pose: breathe(SIT, t, 0.6), expr: 'neutral', blink: (t % 3.1) > 3.0, rim: { color: M.rim, dir: [0, -1] } }));
  blurLayer(g, 12, (g) => { g.fillStyle = 'rgba(30,26,50,.9)'; rr(g, -60, E.H - 260, 360, 320, 40); g.fill(); }, cam, 1.7);
  FX.dust(g, t, { count: 35, color: '#cfd8ff', a: 0.35 });
} });

// s02 — big face: calm, then eyes widen at "ছুটছেন"
registerShot('s02', { draw(g, t, info) {
  const cam = { z: 1 + 0.05 * t / info.dur };
  blurLayer(g, 14, (g) => room(g, t, { z: 1.25, x: 120 }), null, 1); veil(g, '#05060f', 0.35);
  const tw = wt('ছুটছেন', info, 1);
  FX.speedLines(g, t, { a: 0.18 * ease.out(prog(t, tw, tw + 0.4)), inner: 420, color: '#bcd0ff' });
  const sh = shake(t, 4 * prog(t, tw, tw + 0.2) * (1 - prog(t, tw + 0.4, tw + 1)));
  layer(g, cam, 1, (g) => bigFace(g, E.W / 2 + sh[0], E.H * 0.6 + sh[1], V(300, 320), { outfit: YOU, expr: t < tw ? 'neutral' : 'surprised', blink: t < tw && (t % 2.7) > 2.6, rimColor: mood('night').rim, rimSide: 1 }));
} });

// s03 — whip out to space: spinning Earth with speed lines
registerShot('s03', { draw(g, t, info) {
  const cam = { z: 1.25 - 0.2 * ease.out(prog(t, 0, info.dur)) };
  space(g, t, cam, { rot: t * 0.35 });
  FX.speedLines(g, t, { a: 0.14, inner: V(380, 400), color: '#9fc0ff' });
} });

// s04 — axis + spin arrow drawing on
registerShot('s04', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.06 * ease.inOut(t / info.dur), x: -20 * t };
  const { gx, gy, r } = space(g, t, cam, { rot: t * 0.12, gx: E.W * 0.55 });
  layer(g, cam, 1, (g) => { g.setLineDash([12, 10]); seg(g, [[gx + r * 0.25, gy - r * 1.35], [gx - r * 0.25, gy + r * 1.35]], 3, alpha(S().ui.cream, 0.6)); g.setLineDash([]);
    spinArrow(g, gx, gy, r, ease.inOut(prog(t, 0.3, 1.6)), S().ui.gold, 7); });
} });

// s05 — equator glows, tiny runner on the equator
registerShot('s05', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.08 * ease.inOut(t / info.dur), y: 30 };
  const { gx, gy, r } = space(g, t, cam, { rot: t * 0.12 });
  layer(g, cam, 1, (g) => {
    const k = ease.out(prog(t, 0.2, 0.9)); g.save(); g.globalAlpha *= k; g.strokeStyle = S().ui.gold; g.lineWidth = 5; g.beginPath(); g.ellipse(gx, gy, r, r * 0.08, 0, 0, Math.PI); g.stroke(); glow(g, gx, gy + r * 0.08, r, S().ui.gold, 0.15); g.restore();
    drawFigure(g, { x: gx - r * 0.1, y: gy + r * 0.06, s: 0.28, facing: 1, outfit: YOU, pose: POSES.stand, expr: 'neutral', rim: { color: '#ffd59a', dir: [-1, 0] }, trail: { count: 4, dx: -30 }, shadow: false });
    UI.callout(g, t, { at: [gx - r * 0.1, gy - r * 0.02], to: [gx + r * 0.75, gy - r * 0.75], str: 'বিষুবরেখা', start: 0.6, size: V(40, 44) });
  });
} });

// s06 — readout counting to 1670 km/h
registerShot('s06', { draw(g, t, info) {
  UI.blueprint(g); const ui = S().ui;
  const t0 = wt('এক', info, 0.2), t1 = wt('কিলোমিটার', info, 2.5);
  const v = Math.round(1670 * ease.out(prog(t, t0, t1)));
  const sc = 1 + 0.04 * t / info.dur; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(sc, sc); g.translate(-E.W / 2, -E.H / 2);
  globe(g, E.W / 2, E.H * 0.5, V(330, 360), { rot: t * 0.12, night: 0.85, glowC: ui.blueprint });
  veil(g, ui.bpBg, 0.45);
  text(g, bn(v), E.W / 2, E.H * 0.46, { size: V(190, 200), color: ui.gold, font: FONTS.ui, weight: 900, glow: 30, glowColor: alpha(ui.gold, 0.6) });
  text(g, 'কিমি / ঘণ্টা', E.W / 2, E.H * 0.62, { size: V(60, 64), color: ui.cream, font: FONTS.ui, weight: 800 });
  g.restore();
} });

// s07 — pin on Bangladesh, 1500 km/h
registerShot('s07', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.25 * ease.inOut(prog(t, 0, info.dur * 0.7)), x: lerp(0, 120, ease.inOut(prog(t, 0, info.dur * 0.7))), y: lerp(0, -80, ease.inOut(prog(t, 0, info.dur * 0.7))) };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.42 + t * 0.02 });
  layer(g, cam, 1, (g) => { const px = gx + r * 0.36, py = gy - r * 0.27, k = ease.outBack(prog(t, 0.3, 0.8));
    FX.rings(g, px, py, t, { color: '#ff6f61', r0: 8, r1: 70, a: 0.7 }); g.save(); g.translate(px, py); g.scale(k, k); poly(g, [[0, 0], [-16, -34], [16, -34]], '#e0302a'); circle(g, 0, -42, 18, '#e0302a'); circle(g, 0, -42, 7, '#fff'); g.restore();
    text(g, 'বাংলাদেশ', px + 40, py - 70, { size: V(44, 48), color: S().ui.cream, font: FONTS.ui, weight: 800, align: 'left', alpha: clamp(k) }); });
  const tn = wt('দেড়', info, 1.2);
  UI.readout(g, { label: 'আপনার গতি', value: bn(Math.round(1500 * ease.out(prog(t, tn, tn + 1.2)))) + ' কিমি/ঘণ্টা', x: E.W / 2, y: E.H * V(0.86, 0.8), align: 'center', size: V(64, 70), a: ease.out(prog(t, tn - 0.3, tn)) });
} });

// s08 — compare: airliner 900 vs you 1500
registerShot('s08', { draw(g, t, info) {
  UI.blueprint(g); const ui = S().ui, c = UI.bpStroke();
  const x0 = V(520, 200), x1 = E.W - V(180, 100), max = 1600, rows = [['যাত্রীবাহী বিমান', 900, c, wt('বিমানের', info, 0.4)], ['আপনি', 1500, ui.gold, wt('জোরে', info, 1.4)]];
  rows.forEach(([lab, v, col, ts], i) => { const y = E.H * (0.4 + i * 0.24), k = ease.out(prog(t, ts - 0.2, ts + 0.8));
    text(g, lab, x0, y - 62, { size: V(50, 54), color: col, font: FONTS.ui, weight: 800, align: 'left' });
    rr(g, x0, y - 26, x1 - x0, 52, 26); g.fillStyle = alpha(col, 0.1); g.fill(); const w = Math.max(52, (x1 - x0) * (v / max) * k); rr(g, x0, y - 26, w, 52, 26); g.fillStyle = col; g.fill(); glow(g, x0 + w, y, 60, col, 0.5);
    text(g, bn(Math.round(v * k)), x0 + w - 20, y + 64, { size: V(48, 52), color: col, font: FONTS.ui, weight: 900, align: 'right', alpha: clamp(k * 3) });
    if (i === 0) { // little plane icon
      g.save(); g.translate(V(300, 100), y); g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round'; seg(g, [[-70, 0], [70, 0]], 10, c); poly(g, [[-10, 0], [-40, -60], [-20, -60], [20, 0]], c); poly(g, [[-10, 0], [-40, 60], [-20, 60], [20, 0]], c); poly(g, [[-70, 0], [-82, -30], [-66, -30], [-54, 0]], c); g.restore(); }
    else UI.lineFigure(g, { x: V(300, 100), y: y + 60, s: 0.55, pose: POSES.stand, color: col });
  });
} });

// s09 — thinking face, the question
registerShot('s09', { draw(g, t, info) {
  blurLayer(g, 14, (g) => room(g, t, { z: 1.25, x: -140 }), null, 1); veil(g, '#05060f', 0.4);
  layer(g, { z: 1 + 0.06 * t / info.dur }, 1, (g) => bigFace(g, E.W * 0.42, E.H * 0.6, V(290, 310), { outfit: YOU, expr: 'thinking', look: [0.5, -0.4], blink: (t % 3.3) > 3.2, rimColor: mood('night').rim, rimSide: 1, tilt: -0.05 }));
  FX.dust(g, t, { count: 25, color: '#cfd8ff', a: 0.3 });
} });

// s10 — globe spinning, camera circles slowly (tension)
registerShot('s10', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.1 * ease.inOut(t / info.dur), r: -0.02 + 0.02 * t / info.dur };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.2 + t * 0.12 });
  layer(g, cam, 1, (g) => spinArrow(g, gx, gy, r, 1, S().ui.gold, 6));
} });

// s11 — one second: a stopwatch hand sweeps one tick
registerShot('s11', { draw(g, t, info) {
  backdrop(g, ['#05060c', '#0b0f1e']); const ui = S().ui, cx = E.W / 2, cy = E.H * 0.47, R = V(230, 260);
  glow(g, cx, cy, R * 1.8, ui.gold, 0.12); ring(g, cx, cy, R, 10, alpha(ui.cream, 0.8));
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 14 : 30; seg(g, [[cx + Math.sin(a) * (R - 18), cy - Math.cos(a) * (R - 18)], [cx + Math.sin(a) * (R - 18 - L), cy - Math.cos(a) * (R - 18 - L)]], i % 5 ? 3 : 6, alpha(ui.cream, 0.7)); }
  const tk = wt('সেকেন্ডের', info, 0.6), a = (ease.outBack(prog(t, tk, tk + 0.25))) / 60 * Math.PI * 2;
  seg(g, [[cx, cy], [cx + Math.sin(a) * (R - 40), cy - Math.cos(a) * (R - 40)]], 8, ui.accent); circle(g, cx, cy, 14, ui.accent);
  text(g, '১ সেকেন্ড', cx, cy + R + V(90, 110), { size: V(70, 76), color: ui.gold, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(ui.gold, 0.6), alpha: ease.out(prog(t, tk, tk + 0.4)) });
  FX.dust(g, t, { count: 20, a: 0.25 });
} });

// s12 — FREEZE: the Earth stops
registerShot('s12', { draw(g, t, info) {
  const cam = { z: 1.12 + 0.03 * t / info.dur, r: 0.01 * Math.sin(t * 0.7) };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.32 });
  layer(g, cam, 1, (g) => spinArrow(g, gx, gy, r, 1, S().ui.accent, 7));
  veil(g, '#7fb8ff', 0.08, 'screen'); FX.drops(g, t, { count: 50, color: '#cfe0ff', drift: 2 });
  UI.badge(g, { str: 'থেমে গেছে', color: S().ui.accent, a: ease.out(prog(t, 0.3, 0.7)), size: V(46, 50) });
} });

// s13 — title card over the frozen Earth
registerShot('s13', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.05 * t / info.dur, y: 60 };
  space(g, t, cam, { rot: 0.32, gy: E.H * 0.78, r: V(520, 560) });
  veil(g, '#000', 0.25);
  UI.titleCard(g, t, { lines: ['যদি পৃথিবী', 'ঘোরা থামিয়ে দেয়?'], dur: info.dur, y: E.H * 0.36 });
} });
