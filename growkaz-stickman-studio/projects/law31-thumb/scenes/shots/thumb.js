// shots/thumb.js — the Law 31 thumbnail (works in 9:16 and 16:9 via V()).
import { E, V, S, registerShot, mood, blurLayer, veil, ease, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, text, measure, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cafe, cup, priceTag } from '../sets/istanbul.js';
import { MEHMET } from '../cast.js';

const T = (g, str, x, y, size, color, o = {}) => text(g, str, x, y, { size, color, weight: 700, stroke: size * 0.16, strokeColor: '#120a06', glow: o.glow ?? 0, glowColor: o.glowColor, align: o.align || 'center', font: o.font });

registerShot('thumb', { draw(g, t) {
  const ui = S().ui, M = mood('golden'), vert = E.vertical;
  blurLayer(g, 12, (g) => cafe(g, 0, { z: V(1.1, 1.3), x: V(-200, -150), y: V(-40, 40) }, { menu: false }));
  veil(g, '#0c0604', 0.45);
  // warm spotlight behind the cups
  const cupsY = E.H * V(0.76, 0.56), cupsX = E.W * V(0.68, 0.5), gap = V(330, 300), cs = V(1.75, 1.65);
  glow(g, cupsX, cupsY - 180, V(620, 720), M.key, 0.35);
  // three cups: small, medium (the trap), large (glowing)
  [[0, 40], [1, 65], [2, 70]].forEach(([size, price], i) => {
    const x = cupsX + (i - 1) * gap, y = cupsY;
    if (i === 2) glow(g, x, y - 140 * cs, 260 * cs / 1.4, ui.gold, 0.7);
    cup(g, x, y, size, { s: cs, dusty: i === 1 });
    priceTag(g, x, y + V(60, 75), price, { size: V(62, 78), color: i === 2 ? ui.gold : i === 1 ? '#ff8a6a' : '#f4efe6' });
  });
  // the trap marker around the medium cup
  const mx = cupsX, mTop = cupsY - 210 * cs;
  g.save(); g.setLineDash([22, 14]); g.strokeStyle = '#ff4a2a'; g.lineWidth = 12; rr(g, mx - 110 * cs, mTop - 30, 220 * cs, cupsY - mTop + V(170, 210), 30); g.stroke(); g.restore();
  // big ×2 badge on the large cup
  const bx = cupsX + gap + V(70, 60), by = cupsY - 250 * cs;
  circle(g, bx, by, V(78, 96), ui.gold); ring(g, bx, by, V(78, 96), 8, '#120a06'); text(g, '×২', bx, by + 6, { size: V(78, 96), color: '#120a06', font: FONTS.ui, weight: 900 });
  // headline
  if (vert) {
    T(g, 'এই কাপটা', E.W / 2, E.H * 0.14, 128, '#f4efe6');
    T(g, 'ফাঁদ!', E.W / 2, E.H * 0.245, 210, '#ff5a3a', { glow: 30, glowColor: 'rgba(255,80,40,.6)' });
    // arrow from headline to the medium cup
    seg(g, [[E.W / 2, E.H * 0.31], [E.W / 2, mTop - 50]], 16, '#ff5a3a'); poly(g, [[E.W / 2 - 34, mTop - 70], [E.W / 2 + 34, mTop - 70], [E.W / 2, mTop - 20]], '#ff5a3a');
  } else {
    T(g, 'এই কাপটা', E.W * 0.24, E.H * 0.3, 120, '#f4efe6');
    T(g, 'ফাঁদ!', E.W * 0.24, E.H * 0.52, 190, '#ff5a3a', { glow: 30, glowColor: 'rgba(255,80,40,.6)' });
    const ax0 = E.W * 0.4, ay = E.H * 0.5; seg(g, [[ax0, ay], [mx - 150, mTop + 60]], 14, '#ff5a3a'); poly(g, [[mx - 130, mTop + 40], [mx - 170, mTop + 95], [mx - 110, mTop + 95]], '#ff5a3a');
  }
  // Mehmet's sly face in the corner
  const fr = V(165, 230), fx = V(E.W * 0.11, E.W * 0.2), fy = V(E.H * 0.8, E.H * 0.83);
  bigFace(g, fx, fy, fr, { outfit: MEHMET, expr: 'smirk', look: [vert ? 0.5 : 0.6, -0.2], rimColor: M.rim, rimSide: 1, blink: false });
  const ex = fx + fr * 0.32, ey = fy - fr * 0.1; circle(g, ex, ey, fr * 0.2, S().ink); seg(g, [[ex - fr * 0.14, ey], [ex + fr * 0.14, ey + 4]], fr * 0.06, '#ffffff'); FX.sparkle(g, ex + fr * 0.35, ey - fr * 0.35, 46, ui.gold, 0.95);
  // LAW 31 tag
  const lx = V(E.W * 0.12, E.W * 0.82), ly = V(E.H * 0.1, E.H * 0.05);
  rr(g, lx - 120, ly - 42, 240, 84, 42); g.fillStyle = '#120a06'; g.fill(); g.strokeStyle = ui.gold; g.lineWidth = 5; g.stroke();
  text(g, 'LAW 31', lx, ly + 3, { size: 50, color: ui.gold, font: FONTS.title, weight: 700, spacing: 3 });
} });
