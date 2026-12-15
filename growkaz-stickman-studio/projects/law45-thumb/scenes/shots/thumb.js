// shots/thumb.js — Law 45 thumbnail (9:16): 40-year-old biryani shop vs. the son's overnight makeover.
// Key content stays inside the centre 3:4 band (y ≈ 240–1680) so the Instagram grid crop still reads.
import { E, V, S, registerShot, mood, blurLayer, veil, circle, ring, rr, glow, mix, text, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { shop, handi, bench, machine, modernChair, NEON } from '../sets/dhaka.js';
import { checkMark, crossMark } from '../sets/common.js';
import { RAFI } from '../cast.js';

const T = (g, str, x, y, size, color, o = {}) => text(g, str, x, y, { size, color, weight: 700, stroke: size * 0.16, strokeColor: '#120a06', glow: o.glow ?? 0, glowColor: o.glowColor });

registerShot('thumb', { draw(g) {
  const ui = S().ui;
  blurLayer(g, 12, (g) => shop(g, 0, { z: 1.0, x: 0, y: 0 }, { modern: 0.5, menu: 'mixed' }));
  veil(g, '#0a0608', 0.55);
  // split: warm gold left (40 years), cold neon right (1 month)
  g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, E.W * 0.22, E.H * 0.56, 600, ui.gold, 0.24); glow(g, E.W * 0.8, E.H * 0.56, 600, NEON, 0.2); g.restore();
  // headline
  T(g, 'এক মাসেই', E.W / 2, E.H * 0.17, 132, '#f4efe6');
  T(g, 'সব শেষ!', E.W / 2, E.H * 0.27, 190, '#ff5a3a', { glow: 30, glowColor: 'rgba(255,80,40,.6)' });
  // left: the old shop (handi on a bench)
  const py = E.H * 0.62;
  bench(g, E.W * 0.23, py + 40, 1.1);
  handi(g, E.W * 0.23, py - 30, 1.5, 0, { glowA: 0.45 });
  T(g, '৪০ বছর', E.W * 0.23, py + 120, 64, ui.gold);
  checkMark(g, E.W * 0.23, py + 230, 56, '#7ad36a', 1);
  // right: the makeover (machine + chrome chair)
  machine(g, E.W * 0.74, py + 20, 1.25, 0);
  modernChair(g, E.W * 0.9, py + 40, 1.3, -1);
  T(g, '১ মাস', E.W * 0.77, py + 120, 64, NEON);
  crossMark(g, E.W * 0.77, py + 230, 56, '#ff4a2a', 1);
  // VS divider
  circle(g, E.W / 2, py - 60, 64, '#120a06'); ring(g, E.W / 2, py - 60, 64, 6, ui.gold);
  text(g, 'VS', E.W / 2, py - 56, { size: 58, color: ui.gold, font: FONTS.title, weight: 700 });
  // the son, shocked, between the two
  bigFace(g, E.W / 2, E.H * 0.43, 120, { outfit: RAFI, expr: 'shocked', look: [0, 0.2], rimColor: '#ffc68a', rimSide: 1, blink: false });
  // LAW 45 tag
  rr(g, E.W / 2 - 140, E.H * 0.885 - 42, 280, 84, 42); g.fillStyle = '#120a06'; g.fill(); g.strokeStyle = ui.gold; g.lineWidth = 5; g.stroke();
  text(g, 'LAW 45', E.W / 2, E.H * 0.885 + 3, { size: 50, color: ui.gold, font: FONTS.title, weight: 700, spacing: 3 });
  FX.sparkle(g, E.W * 0.12, E.H * 0.52, 36, ui.gold, 0.9);
} });
