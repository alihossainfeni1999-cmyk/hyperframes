// thumb.js — Facebook thumbnail for "যদি পৃথিবী ঘোরা থামিয়ে দেয়" (9:16; key content inside the central 4:5 crop).
import { E, S, registerShot, layer, veil, glow, alpha, text, rr, seg, poly, circle, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { space } from '/projects/earth-stops/scenes/sets/space.js';
import { spinArrow } from '/projects/earth-stops/scenes/sets/common.js';
import { YOU } from '/projects/earth-stops/scenes/cast.js';

const RED = '#ff3b30';
registerShot('thumb', { draw(g, t) {
  const ui = S().ui, W = E.W, cx = W / 2;
  // Earth, frozen, lit from the left
  const gy = 1010, r = 370;
  space(g, 0.4, { z: 1 }, { gx: cx + 40, gy, r, rot: 0.32, sunY: 900 });
  // red danger halo + frozen (red) spin arrow + STOP bars
  glow(g, cx + 40, gy, r * 1.6, RED, 0.28);
  spinArrow(g, cx + 40, gy, r, 1, RED, 16);
  g.save(); g.translate(cx + 40 + r * 0.72, gy - r * 0.72); circle(g, 0, 0, 92, RED); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.stroke();
  rr(g, -34, -40, 24, 80, 6); g.fillStyle = '#fff'; g.fill(); rr(g, 10, -40, 24, 80, 6); g.fill(); g.restore();
  // crack lines across the globe
  g.save(); g.strokeStyle = alpha('#fff2e0', 0.75); g.lineWidth = 4; g.shadowColor = '#ffb070'; g.shadowBlur = 16;
  [[[-0.55, -0.2], [-0.2, -0.05], [-0.05, 0.25], [0.3, 0.35]], [[-0.2, -0.05], [0.05, -0.4], [0.25, -0.55]], [[-0.05, 0.25], [-0.25, 0.6]]].forEach(p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(cx + 40 + x * r, gy + y * r) : g.moveTo(cx + 40 + x * r, gy + y * r)); g.stroke(); });
  g.restore();
  // top darkening for the headline
  const gr = g.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, 'rgba(2,4,12,.92)'); gr.addColorStop(1, 'rgba(2,4,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 760);
  const gb = g.createLinearGradient(0, 1250, 0, E.H); gb.addColorStop(0, 'rgba(2,4,12,0)'); gb.addColorStop(1, 'rgba(2,4,12,.95)'); g.fillStyle = gb; g.fillRect(0, 1250, W, E.H - 1250);
  // headline
  text(g, 'যদি পৃথিবী', cx, 400, { size: 118, color: '#ffffff', weight: 800, stroke: 10, strokeColor: '#000', glow: 20, glowColor: 'rgba(120,180,255,.6)' });
  text(g, 'থেমে যায়?', cx, 545, { size: 168, color: '#ffd21a', weight: 800, stroke: 12, strokeColor: '#000', glow: 40, glowColor: 'rgba(255,140,40,.9)' });
  // shocked face, bottom-left
  layer(g, { z: 1 }, 1, (g) => bigFace(g, 225, 1420, 150, { outfit: YOU, expr: 'shocked', look: [0.6, -0.5], rimColor: '#ffd59a', rimSide: -1 }));
  // speed panel, bottom-right
  const px = 715, py = 1420, Y = '#ffd21a';
  rr(g, px - 315, py - 165, 630, 330, 36); g.fillStyle = 'rgba(6,10,22,.88)'; g.fill(); g.strokeStyle = Y; g.lineWidth = 6; g.stroke();
  text(g, '১৬৭০ কিমি/ঘণ্টা', px, py - 95, { size: 64, color: '#e8eef8', weight: 800 });
  seg(g, [[px - 255, py - 92], [px + 255, py - 92]], 10, RED);
  text(g, '↓ শূন্য!', px, py + 5, { size: 96, color: RED, weight: 800, stroke: 6, strokeColor: '#000', glow: 30, glowColor: 'rgba(255,60,40,.8)' });
  text(g, 'মাত্র ১ সেকেন্ডে', px, py + 112, { size: 58, color: Y, weight: 800 });
} });
