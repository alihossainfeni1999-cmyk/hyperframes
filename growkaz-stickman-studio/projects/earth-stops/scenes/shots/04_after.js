// shots/04_after.js — s37–s51: a year-long day, oceans fleeing to the poles, a weakened magnetic shield.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, wordTime, seg, circle, ring, rr, poly, glow, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { space } from '../sets/space.js';
import { splitworld, lab } from '../sets/indoor.js';
import { globe, bn } from '../sets/common.js';
import { YOU, DOC } from '../cast.js';

const wt = (w, info, d = 0.3) => (wordTime(w, info.shot.start) ?? info.shot.start + d) - info.shot.start;
const label = (g, str, x, y, a, color = S().ui.gold, size = V(64, 52)) => text(g, str, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: 10, strokeColor: 'rgba(10,8,20,.85)', glow: 20, glowColor: alpha(color, 0.6), alpha: a });

// s37 — frozen Earth with the sun: 1 day = 1 year
registerShot('s37', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.05 * t / info.dur, x: -40 };
  space(g, t, cam, { rot: 0.32, gx: E.W * 0.6, night: 0.92 });
  const k = ease.outBack(prog(t, wt('বছরের', info, 1.2) - 0.3, wt('বছরের', info, 1.2) + 0.2));
  UI.readout(g, { label: '', value: '১ দিন = ১ বছর', x: E.W * 0.6, y: E.H * V(0.2, 0.2), align: 'center', size: V(76, 80), a: clamp(k) });
} });

// s38 / s39 — split world wipes in, labels
registerShot('s38', { draw(g, t, info) {
  const cam = { z: 1.02 + 0.04 * t / info.dur }; splitworld(g, t, cam, { split: ease.out(prog(t, 0, 0.6)) });
  label(g, '৬ মাস দিন', E.W * 0.25, E.H * 0.2, ease.out(prog(t, wt('দিন', info, 1) - 0.2, wt('দিন', info, 1) + 0.2)), '#fff1c8');
} });
registerShot('s39', { draw(g, t, info) {
  splitworld(g, t, { z: 1.06 + 0.04 * t / info.dur });
  label(g, '৬ মাস দিন', E.W * 0.25, E.H * 0.2, 1, '#fff1c8');
  label(g, '৬ মাস রাত', E.W * 0.75, E.H * 0.2, ease.out(prog(t, wt('রাত', info, 1) - 0.2, wt('রাত', info, 1) + 0.2)), '#cfe0ff');
} });

// s40 — scorching desert side: YOU shields eyes
registerShot('s40', { draw(g, t, info) {
  const cam = { z: 1.5 + 0.08 * t / info.dur, x: -E.W * 0.22 }; const { GY } = splitworld(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W * 0.3, y: GY - 40, s: 0.9, facing: -1, outfit: YOU, pose: breathe({ ...POSES.stand, eF: [16, -175], hF: [10, -205] }, t), expr: 'worried', rim: { color: '#fff1c8', dir: [-1, -0.5] } }));
  veil(g, '#ff8a3a', 0.08, 'screen'); FX.dust(g, t, { count: 40, color: '#ffd090', a: 0.4, speed: 30 });
} });

// s41 — frozen side: snow, YOU shivers
registerShot('s41', { draw(g, t, info) {
  const cam = { z: 1.5 + 0.08 * t / info.dur, x: E.W * 0.22 }; const { GY } = splitworld(g, t, cam);
  const sh = Math.sin(t * 40) * 2;
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W * 0.7 + sh, y: GY - 40, s: 0.9, facing: 1, outfit: YOU, pose: breathe(POSES.crossArms, t), expr: 'scared', rim: { color: '#cfe0ff', dir: [1, -0.5] } }));
  veil(g, '#5a8aff', 0.08, 'screen');
} });

// s42 — slow mysterious push on the globe
registerShot('s42', { draw(g, t, info) { space(g, t, { z: 1.05 + 0.12 * ease.inOut(t / info.dur), r: 0.02 * t / info.dur }, { rot: 0.32 }); FX.dust(g, t, { count: 20, a: 0.2 }); } });

// s43 — blueprint: Earth bulges at the equator
registerShot('s43', { draw(g, t, info) {
  UI.blueprint(g); const c = UI.bpStroke(), ui = S().ui, cx = E.W / 2, cy = E.H * 0.5, R = V(280, 300), b = ease.inOut(prog(t, 0.4, 1.6)) * 0.14;
  g.setLineDash([10, 10]); ring(g, cx, cy, R, 2, alpha(c, 0.4)); g.setLineDash([]);
  g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, R * (1 + b), R * (1 - b * 0.3), 0, 0, Math.PI * 2); g.stroke();
  seg(g, [[cx - R * 1.3, cy], [cx + R * 1.3, cy]], 2, alpha(c, 0.5));
  UI.dimension(g, t, { x1: cx + R, y1: cy - V(40, 40), x2: cx + R * (1 + b), y2: cy - V(40, 40), str: '', color: ui.gold, start: 1.2 }); text(g, 'ফোলা অংশ', E.vertical ? cx : cx + R * 1.5, E.vertical ? cy + R + 330 : cy - 40, { size: V(40, 50), color: ui.gold, font: FONTS.ui, weight: 800, alpha: ease.out(prog(t, 1.4, 1.8)) });
  UI.callout(g, t, { at: [cx, cy - R], to: [cx - V(R * 0.9, 60), cy - R - V(60, 120)], str: 'মেরু', start: 0.8 }); UI.callout(g, t, { at: [cx - R * (1 + b), cy], to: [cx - V(R * 1.45, 40), cy + R * V(0.6, 1.4)], str: 'বিষুবরেখা', start: 1.0 });
} });

// s44 — ocean water held in the bulge
registerShot('s44', { draw(g, t, info) {
  UI.blueprint(g); const c = UI.bpStroke(), ui = S().ui, cx = E.W / 2, cy = E.H * 0.5, R = V(280, 300), b = 0.14;
  g.save(); g.beginPath(); g.ellipse(cx, cy, R * (1 + b), R * (1 - b * 0.3), 0, 0, Math.PI * 2); g.clip();
  const k = ease.out(prog(t, wt('পানি', info, 1) - 0.3, wt('পানি', info, 1) + 0.6)); g.fillStyle = alpha('#3a8ae0', 0.55 * k); g.fillRect(cx - R * 1.3, cy - R * 0.35, R * 2.6, R * 0.7); g.restore();
  g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, R * (1 + b), R * (1 - b * 0.3), 0, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 6; i++) { const x = cx - R + i * R * 0.4 + Math.sin(t * 2 + i) * 8; g.strokeStyle = alpha('#cfe6ff', 0.6 * k); g.lineWidth = 3; g.beginPath(); g.arc(x, cy, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  UI.callout(g, t, { at: [cx + R * 0.6, cy], to: [cx + V(R * 1.3, 40), cy - R * V(0.8, 1.6)], str: 'সমুদ্রের পানি', color: '#9fd0ff', start: wt('পানি', info, 1) });
} });

// s45 — water flows to the poles
registerShot('s45', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.05 * t / info.dur }; const p = ease.inOut(prog(t, 0.4, info.dur - 0.3));
  const { gx, gy, r } = space(g, t, cam, { rot: 0.32 + t * 0.01, oceanPoles: p, night: 0.55 });
  layer(g, cam, 1, (g) => { const a = alpha('#9fd0ff', 0.9); for (const d of [-1, 1]) { const y0 = gy + d * r * 0.15, y1 = gy + d * r * 0.7, k = (t * 0.8) % 1; seg(g, [[gx, y0], [gx, lerp(y0, y1, 0.3 + 0.7 * k)]], 6, a); poly(g, [[gx, y1 + d * 20], [gx - 16, y1 - d * 6], [gx + 16, y1 - d * 6]], a); } });
} });

// s46 — two polar oceans
registerShot('s46', { draw(g, t, info) {
  const cam = { z: 1.1 + 0.04 * t / info.dur };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.34, oceanPoles: 1, night: 0.5 });
  layer(g, cam, 1, (g) => { UI.callout(g, t, { at: [gx + r * 0.3, gy - r * 0.75], to: [gx + V(r * 1.1, 20), gy - r * V(1.0, 1.45)], str: 'উত্তরের সমুদ্র', color: '#9fd0ff', start: 0.3, size: V(40, 40) }); UI.callout(g, t, { at: [gx + r * 0.3, gy + r * 0.75], to: [gx + V(r * 1.1, 20), gy + r * V(1.0, 1.45)], str: 'দক্ষিণের সমুদ্র', color: '#9fd0ff', start: 0.6, size: V(40, 40) }); });
} });

// s47 — a dry continent belts the equator
registerShot('s47', { draw(g, t, info) {
  const cam = { z: 1.1 + 0.06 * t / info.dur, x: 30 * t };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.36, oceanPoles: 1, night: 0.5 });
  layer(g, cam, 1, (g) => { const k = ease.out(prog(t, wt('মহাদেশ', info, 1.4) - 0.4, wt('মহাদেশ', info, 1.4))); g.save(); g.globalAlpha *= k; g.strokeStyle = S().ui.gold; g.lineWidth = 5; g.beginPath(); g.ellipse(gx, gy, r * 1.02, r * 0.3, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    UI.callout(g, t, { at: [gx - r * 0.6, gy], to: [gx - V(r * 1.3, 20), gy + r * V(0.8, 1.5)], str: 'এক বিশাল মহাদেশ', color: S().ui.gold, start: wt('মহাদেশ', info, 1.4) - 0.3, size: V(44, 42) }); });
} });

// s48 — lab: DOC by the globe model, thinking
registerShot('s48', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.06 * ease.inOut(t / info.dur), x: -20 }; const { GY, M } = lab(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W / 2 + V(60, 60), y: GY, s: 1.35, facing: -1, outfit: DOC, pose: breathe(POSES.think, t), expr: 'thinking', blink: (t % 2.9) > 2.8, rim: { color: M.rim, dir: [-1, -0.4] } }));
  FX.dust(g, t, { count: 35 });
} });

// magnetic-field helper
function fieldLines(g, cx, cy, R, a, color, t) { g.save(); g.strokeStyle = alpha(color, a); g.lineWidth = 3; for (let i = 1; i <= 5; i++) { const s = R * (1 + i * 0.45); for (const d of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 40; k++) { const th = (k / 40) * Math.PI, rr2 = s * Math.sin(th) ** 2; const x = cx + d * rr2 * Math.sin(th), y = cy - rr2 * Math.cos(th); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } g.restore(); }

// s49 — blueprint: magnetic field lines dimming
registerShot('s49', { draw(g, t, info) {
  UI.blueprint(g); const c = UI.bpStroke(), cx = E.W / 2, cy = E.H * 0.5, R = V(150, 170);
  const dim = 1 - 0.75 * ease.inOut(prog(t, wt('দুর্বল', info, 1.5) - 0.2, wt('দুর্বল', info, 1.5) + 1.0));
  fieldLines(g, cx, cy, R, 0.8 * dim, c, t); ring(g, cx, cy, R, 5, c); text(g, 'চৌম্বক ক্ষেত্র', cx, E.H * V(0.14, 0.16), { size: V(52, 56), color: c, font: FONTS.ui, weight: 800 });
} });

// shield + particles helper (space shots)
function shield(g, gx, gy, r, t, strength, leak) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha('#7fd8ff', 0.5 * strength); g.lineWidth = 8 + 4 * Math.sin(t * 3); g.beginPath(); g.arc(gx, gy, r * 1.45, Math.PI * 0.6, Math.PI * 1.4); g.stroke(); glow(g, gx - r * 1.45, gy, r * 0.9, '#7fd8ff', 0.18 * strength); g.restore();
  for (let i = 0; i < 40; i++) { const y = gy - r * 1.2 + (i * 53) % (r * 2.4), ph = (t * 0.9 + i * 0.137) % 1, x = gx - E.W * 0.55 + ph * E.W * 0.6, through = (i % 5) / 5 < leak, stopX = gx - r * 1.45 * Math.cos(Math.asin(clamp((y - gy) / (r * 1.45), -1, 1)));
    if (!through && x > stopX) { const bx = stopX - (x - stopX) * 0.6, by = y + (y - gy) * (x - stopX) / r * 0.8; circle(g, bx, by, 4, alpha('#ffd59a', 0.7 * (1 - (x - stopX) / 200))); continue; }
    if (x > gx) continue; circle(g, x, y, 4, alpha(through ? '#ff5a4a' : '#ffd59a', 0.85)); seg(g, [[x - 26, y], [x, y]], 2, alpha(through ? '#ff5a4a' : '#ffd59a', 0.4)); }
}
// s50 — the invisible shield deflects solar particles
registerShot('s50', { draw(g, t, info) { const cam = { z: 1.0 + 0.05 * t / info.dur, x: 60 }; const { gx, gy, r } = space(g, t, cam, { rot: 0.32, gx: E.W * 0.68, r: V(230, 250) }); layer(g, cam, 1, (g) => shield(g, gx, gy, r, t, 1, 0)); } });
// s51 — the shield flickers; red particles get through
registerShot('s51', { draw(g, t, info) { const cam = { z: 1.06 + 0.05 * t / info.dur, x: 60 }; const fl = 0.35 + 0.3 * (Math.sin(t * 23) > 0.2 ? 1 : 0); const { gx, gy, r } = space(g, t, cam, { rot: 0.32, gx: E.W * 0.68, r: V(230, 250) }); layer(g, cam, 1, (g) => shield(g, gx, gy, r, t, fl, 0.6)); veil(g, '#ff3d2e', 0.06 + 0.04 * Math.sin(t * 6), 'screen'); } });
