// cover.js — 9:16 Reel cover for the leftover-rice video.
import { E, registerShot, backdrop, glow, alpha, text, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { bowl, bacillus, toxin } from './_rice.js';
import { YOU } from '../cast.js';
const T = (g, s, x, y, size, color, o = {}) => text(g, s, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: size * 0.14, strokeColor: 'rgba(0,0,0,.9)', glow: o.glow ?? 24, glowColor: o.glowColor || alpha(color, 0.6), ...o });
registerShot('cover', { draw(g) {
  const W = E.W, H = E.H;
  backdrop(g, ['#07060a', '#2a0c08', '#0b0a12']); FX.dust(g, 1, { count: 60, color: '#ffb080', a: 0.4 });
  glow(g, W / 2, H * 0.42, 800, '#ff5a20', 0.3);
  bowl(g, W / 2, H * 0.5, 1.9);
  for (const [x, y, r] of [[0.25, 0.24, 46], [0.75, 0.22, 52], [0.5, 0.17, 40]]) bacillus(g, W * x, H * y, r, 1, { expr: 'smirk', rot: (x - 0.5) * 0.8 });
  for (const [x, y] of [[0.36, 0.3], [0.62, 0.31], [0.15, 0.36], [0.86, 0.35], [0.5, 0.27]]) toxin(g, W * x, H * y, 2.4);
  T(g, 'বাসি ভাত গরম করে খান?', W / 2, H * 0.075, 76, '#ffffff');
  T(g, 'সাবধান!', W / 2, H * 0.64, 210, '#ffd23a', { glow: 44 });
  T(g, 'গরম করলেও বিষ যায় না', W / 2, H * 0.725, 74, '#ff4a3a');
  bigFace(g, W / 2, H * 0.97, 230, { outfit: YOU, expr: 'shocked', look: [0, -0.6], rimColor: '#ffb080', rimSide: -1 });
} });
