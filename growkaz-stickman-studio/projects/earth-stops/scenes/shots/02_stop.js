// shots/02_stop.js — s14–s22: the ground stops, everything keeps flying east; the bus-brake analogy.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, wordTime, seg, circle, rr, poly, glow, alpha, text, FONTS, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { street, stormland } from '../sets/outdoor.js';
import { bus } from '../sets/indoor.js';
import { space } from '../sets/space.js';
import { eastArrow, bn } from '../sets/common.js';
import { YOU, KID } from '../cast.js';

const wt = (w, info, d = 0.3) => (wordTime(w, info.shot.start) ?? info.shot.start + d) - info.shot.start;
const FALL = { ...POSES.fall };

// s14 — evening street, people walking; the ground lurches
registerShot('s14', { draw(g, t, info) {
  const stop = wt('থামবে', info, 0.6), sh = shake(t, 14 * prog(t, stop, stop + 0.1) * (1 - prog(t, stop + 0.3, stop + 1.2)), 6);
  const cam = { z: 1.0 + 0.05 * t / info.dur, x: -20 + sh[0], y: sh[1] };
  const { GY, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => {
    [[-0.32, 0, 1], [0.05, 1.7, -1], [0.28, 3.1, 1]].forEach(([fx, ph, dir], i) => { const k = prog(t, stop, stop + 0.25), x = E.W * (0.5 + fx) + dir * t * 70 * (1 - k);
      drawFigure(g, { x, y: GY, s: 0.95, facing: dir, outfit: i === 1 ? YOU : {}, pose: k < 1 ? walkPose((t * 2 * Math.PI * 0.9) + ph) : POSES.handsOnHead, expr: k < 1 ? 'neutral' : 'shocked', rim: { color: M.rim, dir: [-1, -0.3] } }); });
  });
  FX.dust(g, t, { count: 30, color: '#ffe0b8', a: 0.4 });
} });

// s15 — medium: YOU and a stranger tilt east, shocked
registerShot('s15', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.05 * t / info.dur, x: 40 * t };
  const { GY, M } = street(g, t, cam, { wind: 0.4 });
  const lean = ease.in(prog(t, 0.3, info.dur)) * 0.35;
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: E.W * 0.42, y: GY, s: 1.5, facing: 1, rot: lean, outfit: YOU, pose: posesAt(t, [[0, POSES.stand], [0.4, POSES.reach]]), expr: 'shocked', rim: { color: M.rim, dir: [-1, -0.3] } });
    drawFigure(g, { x: E.W * 0.68, y: GY, s: 1.45, facing: -1, rot: lean, outfit: {}, pose: POSES.handsOnHead, expr: 'scared', rim: { color: M.rim, dir: [-1, -0.3] } });
  });
  FX.speedLines(g, t, { a: 0.08 + lean * 0.2, inner: 600 });
} });

// s16 — people and a car sliding/flying east
registerShot('s16', { draw(g, t, info) {
  const cam = { z: 1.0, x: 260 * t };
  const { GY, M } = street(g, t, cam, { wind: 0.8 });
  layer(g, cam, 1, (g) => {
    const cx = E.W * 0.2 + t * 520; rr(g, cx - 150, GY - 120, 300, 80, 24); g.fillStyle = '#2a2238'; g.fill(); rr(g, cx - 90, GY - 170, 170, 60, 20); g.fill(); glow(g, cx + 150, GY - 90, 60, M.practical, 0.6); circle(g, cx - 90, GY - 40, 30, '#0e0c14'); circle(g, cx + 90, GY - 40, 30, '#0e0c14');
    for (let i = 0; i < 3; i++) { const x = E.W * (0.35 + i * 0.25) + t * (700 + i * 90), y = GY - 60 - Math.sin(t * 3 + i) * 40 - t * 30; drawFigure(g, { x, y, s: 0.9, facing: 1, rot: 0.9 + i * 0.3 + t, outfit: i === 1 ? YOU : {}, pose: FALL, expr: 'scared', rim: { color: M.rim, dir: [-1, -0.3] }, shadow: false }); }
  });
  FX.speedLines(g, t, { a: 0.18, inner: 300, cx: E.W * 0.2 });
  eastArrow(g, E.W * 0.62, E.H * 0.16, V(300, 260), ease.out(prog(t, 0.2, 0.6)));
} });

// s17 — trees bend, roof panels peel off
registerShot('s17', { draw(g, t, info) {
  const sh = shake(t, 5, 8);
  const cam = { z: 1.1 + 0.05 * t / info.dur, x: sh[0], y: sh[1] };
  const { GY, M } = street(g, t, cam, { wind: 1.4 });
  layer(g, cam, 0.9, (g) => { for (let i = 0; i < 8; i++) { const x = E.W * 0.1 + i * 140 + t * (500 + i * 60), y = GY - V(500, 700) + i * 30 - t * 80; g.save(); g.translate(x, y); g.rotate(t * (3 + i)); g.fillStyle = alpha(M.dark, 0.95); g.fillRect(-40, -12, 80, 24); g.restore(); } });
  FX.rain(g, t, { angle: -1.4, speed: 2400, len: 90, count: 120, a: 0.18, color: '#ffe6c8' });
} });

// s18 — water spray and wind racing right
registerShot('s18', { draw(g, t, info) {
  const cam = { z: 1.05, x: 120 * t };
  stormland(g, t, cam, { wind: 1.2 });
  g.save(); g.fillStyle = 'rgba(120,170,230,.35)'; for (let i = 0; i < 30; i++) { const x = ((i * 137 + t * 1500) % (E.W + 400)) - 200, y = E.H * 0.55 + Math.sin(i) * 120; g.beginPath(); g.ellipse(x, y, 120, 10, -0.05, 0, Math.PI * 2); g.fill(); } g.restore();
  eastArrow(g, E.W * 0.62, E.H * 0.16, V(300, 260), ease.out(prog(t, 0.2, 0.6)));
} });

// s19 — frozen globe, everything streams east
registerShot('s19', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.04 * t / info.dur };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.32 });
  layer(g, cam, 1, (g) => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const yy = gy - r * 0.8 + i * r * 0.07, ph = (t * 0.8 + i * 0.13) % 1, x0 = gx - r * 0.9 + ph * r * 1.8; seg(g, [[x0, yy], [x0 + 60, yy]], 3, alpha('#ffd59a', 0.6 * Math.sin(ph * Math.PI))); } g.restore(); });
  eastArrow(g, E.W / 2 - V(180, 160), E.H * 0.12, V(360, 320), ease.out(prog(t, 0.3, 0.8)));
} });

// s20 — bus interior, moving
registerShot('s20', { draw(g, t, info) {
  const sw = Math.sin(t * 2) * 0.02, cam = { z: 1.05 + 0.04 * t / info.dur, x: -20 };
  const { GY, M } = bus(g, t, cam, { speed: 900 });
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: E.W * 0.3, y: GY, s: 1.3, facing: 1, rot: sw, outfit: {}, pose: breathe({ ...POSES.stand, hF: [14, -270], eF: [14, -220] }, t), expr: 'sleepy', rim: { color: M.rim, dir: [0, -1] } });
    drawFigure(g, { x: E.W * 0.5, y: GY, s: 1.35, facing: 1, rot: sw, outfit: YOU, pose: breathe({ ...POSES.phone }, t, 1, 2), prop: { type: 'phone' }, expr: 'neutral', rim: { color: M.rim, dir: [0, -1] } });
    drawFigure(g, { x: E.W * 0.66, y: GY, s: 1.35, facing: -1, rot: sw, outfit: KID, pose: breathe(POSES.relaxed, t, 1, 5), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } });
  });
  FX.dust(g, t, { count: 30 });
} });

// s21 — brake! everyone lurches forward
registerShot('s21', { draw(g, t, info) {
  const b = wt('ব্রেক', info, 0.3), k = ease.out(prog(t, b, b + 0.25)), sh = shake(t, 12 * prog(t, b, b + 0.05) * (1 - prog(t, b + 0.3, b + 0.9)), 7);
  const cam = { z: 1.12, x: sh[0], y: sh[1] };
  const { GY, M } = bus(g, t, cam, { speed: 900 * (1 - k) });
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: E.W * 0.3 + k * 90, y: GY, s: 1.3, facing: 1, rot: 0.45 * k, outfit: {}, pose: k > 0.5 ? POSES.fall : POSES.stand, expr: k ? 'scared' : 'sleepy', rim: { color: M.rim, dir: [0, -1] } });
    drawFigure(g, { x: E.W * 0.5 + k * 120, y: GY, s: 1.35, facing: 1, rot: 0.5 * k, outfit: YOU, pose: k > 0.5 ? POSES.reach : POSES.phone, prop: k < 0.5 ? { type: 'phone' } : null, expr: k ? 'shocked' : 'neutral', rim: { color: M.rim, dir: [0, -1] } });
    drawFigure(g, { x: E.W * 0.66 + k * 140, y: GY, s: 1.35, facing: -1, rot: 0.55 * k, outfit: KID, pose: k > 0.5 ? POSES.handsOnHead : POSES.relaxed, expr: k ? 'scared' : 'smile', rim: { color: M.rim, dir: [0, -1] } });
  });
  if (k > 0 && k < 1) FX.speedLines(g, t, { a: 0.2 * (1 - k), inner: 400 });
} });

// s22 — now the bus is doing 1500 km/h
registerShot('s22', { draw(g, t, info) {
  const cam = { z: 1.0, x: 200 * t };
  const { GY, M } = street(g, t, cam);
  layer(g, { z: 1 }, 1, (g) => { const bx = E.W * 0.42, by = GY - 20; rr(g, bx - 280, by - 230, 560, 210, 26); g.fillStyle = '#c4462e'; g.fill(); for (let i = 0; i < 5; i++) { rr(g, bx - 250 + i * 100, by - 205, 80, 70, 8); g.fillStyle = alpha(M.practical, 0.75); g.fill(); } circle(g, bx - 170, by - 15, 38, '#0e0c14'); circle(g, bx + 170, by - 15, 38, '#0e0c14'); glow(g, bx + 280, by - 70, 90, M.practical, 0.7);
    for (let i = 0; i < 14; i++) seg(g, [[bx - 320 - i * 40 - (t * 3000 + i * 97) % 300, by - 220 + i * 15], [bx - 520 - i * 40 - (t * 3000 + i * 97) % 300, by - 220 + i * 15]], 3, alpha('#ffffff', 0.35)); });
  const tn = wt('দেড়', info, 0.8);
  UI.readout(g, { label: 'বাসের গতি', value: bn(Math.round(1500 * ease.out(prog(t, tn - 0.2, tn + 0.9)))) + ' কিমি/ঘণ্টা', x: E.W / 2, y: E.H * V(0.16, 0.2), align: 'center', size: V(70, 74), color: S().ui.accent });
} });
