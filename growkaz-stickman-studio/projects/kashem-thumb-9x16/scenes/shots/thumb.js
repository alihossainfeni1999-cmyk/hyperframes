// YouTube thumbnail for "কাশেমের ভাইরাল দিন" (works in 16:9 and 9:16 via V()).
import { E, V, S, registerShot, blurLayer, veil, glow, alpha, text, FONTS, rr, circle, radGrad } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street } from '../sets/sets.js';
import { KASHEM } from '../cast.js';
import { bag, money } from '../_lib.js';

function pill(g, str, x, y, size, bg, fg, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px "Fredoka", "Hind Siliguri"`; const w = g.measureText(str).width + size * 0.9;
  rr(g, -w / 2 + 6, -size * 0.72 + 8, w, size * 1.44, size * 0.3); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
  rr(g, -w / 2, -size * 0.72, w, size * 1.44, size * 0.3); g.fillStyle = bg; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();
  text(g, str, 0, size * 0.04, { size, color: fg, weight: 700 }); g.restore();
}
registerShot('thumb', { draw(g, t) {
  const v = E.vertical;
  blurLayer(g, 10, (g) => street(g, 1.3, { z: 1.25 }, { mood: 'storm' }));
  veil(g, '#060a18', 0.45);
  // warm light from the money
  const bx = V(E.W * 0.74, E.W * 0.5), by = V(E.H * 0.7, E.H * 0.74);
  glow(g, bx, by - 120, V(700, 760), '#ffd36a', 0.55);
  FX.rain(g, 1.3, { count: 300, a: 0.22, color: '#c8d8f0' });
  // Kashem: big emotional close-up looking at the bag
  bigFace(g, V(E.W * 0.3, E.W * 0.5), V(E.H * 0.58, E.H * 0.38), V(330, 300), { outfit: KASHEM, expr: 'shocked', look: v ? [0, 1] : [1, 0.4], tilt: v ? 0 : 0.05 });
  for (const [dx, dy] of [[-0.42, 0.25], [0.42, 0.25]]) circle(g, V(E.W * 0.3, E.W * 0.5) + dx * V(330, 300), V(E.H * 0.58, E.H * 0.38) + dy * V(330, 300), 12, alpha('#bfe4ff', 0.85)); // tears
  // open bag with cash
  bag(g, bx, by + V(130, 120), V(4.6, 5.6), { open: true });
  for (let i = 0; i < 5; i++) money(g, bx - V(230, 260) + i * V(115, 130), by - V(150, 170) - Math.sin(i * 1.4) * 40, V(2.3, 2.6), (i - 2) * 0.16);
  FX.sparkle(g, bx + V(170, 190), by - V(230, 260), 34); FX.sparkle(g, bx - V(200, 220), by - V(120, 140), 22);
  // headline
  const hx = V(E.W * 0.72, E.W * 0.5), hy = V(E.H * 0.17, E.H * 0.1);
  text(g, '৫ লাখ টাকা', hx, hy, { size: V(150, 150), color: '#ffd23a', weight: 700, stroke: 26, strokeColor: '#140c06', glow: 30, glowColor: 'rgba(255,190,40,.6)' });
  pill(g, 'ফেরত দিল!', hx, hy + V(160, 170), V(78, 84), '#d6281e', '#ffffff', -0.03);
  pill(g, 'ভাইরাল', V(150, E.W - 170), V(90, E.H * 0.6), V(54, 58), '#1f8a3e', '#ffffff', -0.12);
} });
