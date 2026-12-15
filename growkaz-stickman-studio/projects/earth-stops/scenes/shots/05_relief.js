// shots/05_relief.js — s52–s62: don't worry; the slow tidal braking; the spin keeps us alive.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, clamp, lerp, wordTime, seg, circle, ring, rr, poly, glow, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { space } from '../sets/space.js';
import { lab } from '../sets/indoor.js';
import { room } from '../sets/room.js';
import { coast, rooftop } from '../sets/outdoor.js';
import { globe, spinArrow, bn } from '../sets/common.js';
import { YOU, DOC } from '../cast.js';

const wt = (w, info, d = 0.3) => (wordTime(w, info.shot.start) ?? info.shot.start + d) - info.shot.start;

function labTwo(g, t, info, docPose, docExpr, youExpr, z0 = 1.0) {
  const cam = { z: z0 + 0.05 * ease.inOut(t / info.dur), x: 10 * t }; const { GY, M } = lab(g, t, cam);
  layer(g, cam, 1, (g) => { const rim = { color: M.rim, dir: [-1, -0.4] };
    drawFigure(g, { x: E.W / 2 - V(40, 120), y: GY, s: 1.35, facing: 1, outfit: DOC, pose: breathe(docPose, t), expr: docExpr, blink: (t % 2.9) > 2.8, rim });
    drawFigure(g, { x: E.W / 2 + V(300, 200), y: GY, s: 1.35, facing: -1, outfit: YOU, pose: breathe(POSES.relaxed, t, 1, 4), expr: youExpr, blink: (t % 3.4) > 3.3, rim }); });
  blurLayer(g, 10, (g) => { g.fillStyle = 'rgba(200,140,120,.5)'; rr(g, E.W - 220, E.H - 280, 140, 260, 30); g.fill(); }, cam, 1.6);
  FX.dust(g, t, { count: 35 });
}

// s52 — DOC smiles, reassuring
registerShot('s52', { draw(g, t, info) { labTwo(g, t, info, posesAt(t, [[0, POSES.stand], [0.4, POSES.explain]]), 'smile', 'worried'); } });
// s53 — DOC: nothing could stop it; YOU relieved
registerShot('s53', { draw(g, t, info) { labTwo(g, t, info, posesAt(t, [[0, POSES.explain], [1.2, POSES.crossArms]]), 'smile', t > 1.5 ? 'smile' : 'neutral', 1.06); } });

// s54 — Earth and Moon, tidal pull, spin slowing gently
registerShot('s54', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.04 * t / info.dur };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.3 + t * 0.03, gx: E.W * 0.38, r: V(230, 250) });
  layer(g, cam, 1, (g) => { const mx = E.W * 0.82, my = E.H * 0.42; glow(g, mx, my, 120, '#cfd8ff', 0.3); FX.moon(g, mx, my, V(60, 66));
    const k = ease.out(prog(t, wt('চাঁদের', info, 1.5) - 0.3, wt('চাঁদের', info, 1.5) + 0.4));
    g.save(); g.setLineDash([14, 12]); g.lineDashOffset = t * 40; for (const d of [-1, 0, 1]) seg(g, [[mx - 80, my + d * 40], [gx + r * 1.15, gy + d * 60]], 3, alpha('#cfd8ff', 0.5 * k)); g.restore();
    spinArrow(g, gx, gy, r, 1, alpha(S().ui.gold, 0.8), 6);
    text(g, 'চাঁদের টান', (mx + gx) / 2 + 40, my - 110, { size: V(48, 50), color: '#cfd8ff', font: FONTS.ui, weight: 800, alpha: k }); });
} });

// s55 — readout: 100 years -> +2 ms
registerShot('s55', { draw(g, t, info) {
  backdrop(g, ['#05060c', '#0b0f1e']); const ui = S().ui; FX.dust(g, t, { count: 20, a: 0.2 });
  const k1 = ease.out(prog(t, wt('একশো', info, 0.8) - 0.3, wt('একশো', info, 0.8) + 0.2)), k2 = ease.outBack(prog(t, wt('মিলিসেকেন্ডের', info, 2) - 0.3, wt('মিলিসেকেন্ডের', info, 2) + 0.2));
  text(g, 'প্রতি ১০০ বছরে', E.W / 2, E.H * 0.36, { size: V(68, 70), color: ui.cream, font: FONTS.ui, weight: 800, alpha: k1 });
  g.save(); g.translate(E.W / 2, E.H * 0.56); g.scale(k2, k2); text(g, 'দিন +২ মিলিসেকেন্ড', 0, 0, { size: V(104, 96), color: ui.gold, font: FONTS.ui, weight: 900, glow: 26, glowColor: alpha(ui.gold, 0.6) }); g.restore();
} });

// s56 — one second bar with a tiny 0.002 sliver
registerShot('s56', { draw(g, t, info) {
  UI.blueprint(g); const ui = S().ui, c = UI.bpStroke(), x0 = V(220, 90), x1 = E.W - V(220, 90), y = E.H * 0.5, k = ease.inOut(prog(t, 0.2, 1.2));
  text(g, '১ সেকেন্ড', x0, y - 90, { size: V(54, 56), color: c, font: FONTS.ui, weight: 800, align: 'left' });
  rr(g, x0, y - 40, (x1 - x0) * k, 80, 14); g.fillStyle = alpha(c, 0.25); g.fill(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
  const sx = x0 + (x1 - x0) * 0.998, ks = ease.out(prog(t, wt('দুই', info, 2) - 0.2, wt('দুই', info, 2) + 0.3));
  g.save(); g.globalAlpha *= ks; g.fillStyle = ui.gold; g.fillRect(sx, y - 40, Math.max(4, (x1 - x0) * 0.002), 80); glow(g, sx, y, 60, ui.gold, 0.7);
  UI.callout(g, t, { at: [sx, y - 40], to: [sx - V(260, 180), y - V(200, 220)], str: '০.০০২ সেকেন্ড', color: ui.gold, start: wt('দুই', info, 2), size: V(48, 48) }); g.restore();
} });

// s57 — back in the room, calm
registerShot('s57', { draw(g, t, info) {
  const cam = { z: 1.08 - 0.05 * ease.inOut(t / info.dur), x: -10 + 20 * t / info.dur }; const { GY, M } = room(g, t, cam);
  layer(g, cam, 0.75, (g) => FX.chair(g, E.W / 2 - V(80, 40) + 10, GY, 1.3, '#1a1622'));
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W / 2 - V(80, 40), y: GY, s: 1.3, facing: 1, outfit: YOU, pose: breathe({ ...POSES.sit }, t, 0.6), expr: 'smile', blink: (t % 3.1) > 3.0, rim: { color: M.rim, dir: [0, -1] } }));
  FX.dust(g, t, { count: 35, color: '#cfd8ff', a: 0.35 });
} });

// s58 — pull out from Bangladesh to the spinning Earth
registerShot('s58', { draw(g, t, info) {
  const p = ease.inOut(prog(t, 0, info.dur)), cam = { z: lerp(1.6, 1.0, p), x: lerp(110, 0, p), y: lerp(-80, 0, p) };
  const { gx, gy, r } = space(g, t, cam, { rot: 0.42 + t * 0.05 });
  layer(g, cam, 1, (g) => { FX.rings(g, gx + r * 0.36, gy - r * 0.27, t, { color: S().ui.gold, r0: 6, r1: 60, a: 0.6 }); circle(g, gx + r * 0.36, gy - r * 0.27, 7, S().ui.gold); spinArrow(g, gx, gy, r, ease.out(prog(t, 0.6, 1.6)), S().ui.gold, 6); });
} });

// s59 — day and night sweep across the globe
registerShot('s59', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.04 * t / info.dur }; const { gx, gy, r } = space(g, t, cam, { rot: 0.2 + t * 0.12, sunX: -E.W * 0.05 + Math.sin(t * 0.3) * 40 });
  layer(g, cam, 1, (g) => spinArrow(g, gx, gy, r, 1, S().ui.gold, 6));
  const kd = ease.out(prog(t, wt('দিন', info, 1) - 0.2, wt('দিন', info, 1) + 0.2)), kn = ease.out(prog(t, wt('রাত', info, 2) - 0.2, wt('রাত', info, 2) + 0.2));
  text(g, 'দিন', E.W * 0.22, E.H * 0.2, { size: V(70, 72), color: '#fff1c8', font: FONTS.ui, weight: 900, glow: 18, glowColor: 'rgba(255,200,120,.6)', alpha: kd });
  text(g, 'রাত', E.W * 0.78, E.H * 0.2, { size: V(70, 72), color: '#cfe0ff', font: FONTS.ui, weight: 900, glow: 18, glowColor: 'rgba(140,170,255,.6)', alpha: kn });
} });

// s60 — calm moonlit sea and city
registerShot('s60', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.04 * t / info.dur, x: 15 * t }; const { GY } = coast(g, t, cam);
  layer(g, cam, 0.9, (g) => { g.fillStyle = linSea(g, GY); g.fillRect(-E.W, GY + 40, E.W * 3, E.H); for (let i = 0; i < 18; i++) { const y = GY + 60 + i * 14, x = E.W * 0.8 + Math.sin(t + i) * 30; seg(g, [[x - 40 - i * 4, y], [x + 40 + i * 4, y]], 2, alpha('#e8ecff', 0.25)); } });
} });
const linSea = (g, GY) => { const gr = g.createLinearGradient(0, GY + 40, 0, GY + 400); gr.addColorStop(0, '#1d2a55'); gr.addColorStop(1, '#070a18'); return gr; };

// s61 — rooftop at dusk, YOU looks at the stars
registerShot('s61', { draw(g, t, info) {
  const cam = { z: 1.0 + 0.05 * ease.inOut(t / info.dur), x: -15 * t }; const { GY, M } = rooftop(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W * 0.4, y: GY - 60, s: 1.2, facing: 1, outfit: YOU, pose: breathe({ ...POSES.sit }, t, 0.6), expr: 'awe', look: [0.4, -0.8], rim: { color: M.rim, dir: [1, -0.4] } }));
  FX.dust(g, t, { count: 30, color: '#ffd9b0', a: 0.35 });
} });

// s62 — pull back, final line glows over the sky
registerShot('s62', { draw(g, t, info) {
  const cam = { z: 1.1 - 0.12 * ease.inOut(t / info.dur), y: -30 * t }; const { GY, M } = rooftop(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W * 0.4, y: GY - 60, s: 1.2, facing: 1, outfit: YOU, pose: breathe({ ...POSES.sit }, t, 0.6), expr: 'smile', look: [0.4, -0.8], rim: { color: M.rim, dir: [1, -0.4] } }));
  UI.bigLine(g, t, { str: 'এই ঘূর্ণনটাই আমাদের বাঁচিয়ে রেখেছে', dur: info.dur, y: E.H * 0.24, size: V(70, 60) });
} });
