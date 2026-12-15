// cover.js — 9:16 Reel cover for the aluminium-pot video.
import { E, S, registerShot, backdrop, glow, alpha, text, FONTS, rr, rng } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { pot, curry } from './_pot.js';
import { YOU } from '../cast.js';
const T = (g, s, x, y, size, color, o = {}) => text(g, s, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: size * 0.14, strokeColor: 'rgba(0,0,0,.9)', glow: o.glow ?? 24, glowColor: o.glowColor || alpha(color, 0.6), ...o });
registerShot('cover', { draw(g) {
  const W = E.W, H = E.H, RED = '#ff3b30';
  backdrop(g, ['#07060a', '#2a0c08', '#0b0a12']); FX.dust(g, 1, { count: 60, color: '#ffb080', a: 0.4 });
  glow(g, W / 2, H * 0.42, 800, '#ff5a20', 0.35);
  // steam
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(W / 2 - 160 + i * 80, H * 0.3 - i % 2 * 60, 70 + i * 10, 0, 7); g.fill(); }
  pot(g, W / 2, H * 0.56, 560, 360, { dents: true }); curry(g, W / 2, H * 0.56 - 345, 520, 1);
  const P = [[0.24, 0.27, 'Al'], [0.42, 0.21, 'Pb'], [0.62, 0.25, 'Al'], [0.8, 0.19, 'Pb'], [0.33, 0.33, 'Pb'], [0.55, 0.32, 'Al'], [0.76, 0.3, 'Al']]; for (let i = 0; i < P.length; i++) { const px = W * P[i][0], py = H * P[i][1]; glow(g, px, py, 50, RED, 0.5); rr(g, px - 44, py - 30, 88, 60, 14); g.fillStyle = RED; g.fill(); text(g, P[i][2], px, py + 2, { size: 38, color: '#ffffff', font: FONTS.ui, weight: 900 }); }
  T(g, 'সিলভারের পাতিলে রান্না করেন?', W / 2, H * 0.075, 66, '#ffffff');
  T(g, 'সাবধান!', W / 2, H * 0.66, 210, '#ffd23a', { glow: 44 });
  T(g, 'লুকানো বিপদ', W / 2, H * 0.745, 96, RED);
  bigFace(g, W / 2, H * 0.97, 230, { outfit: YOU, expr: 'shocked', look: [0, -0.6], rimColor: '#ffb080', rimSide: -1 });
} });
