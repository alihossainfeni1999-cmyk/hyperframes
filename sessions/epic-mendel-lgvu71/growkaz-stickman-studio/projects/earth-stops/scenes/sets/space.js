// sets/space.js — deep space with stars, a sun glow on the left and the Earth globe.
import { E, V, mood, layer, backdrop, glow, alpha } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { globe } from './common.js';

// o: { gx, gy, r (globe), rot, sun: true, ...globe opts }. Returns globe geometry in screen units (before cam).
export function space(g, t, cam, o = {}) {
  const M = mood('void'), gx = o.gx ?? E.W / 2, gy = o.gy ?? E.H / 2, r = o.r ?? V(300, 330);
  layer(g, cam, 0.1, (g) => { backdrop(g, ['#03050c', '#070b18', '#0b1024']); FX.stars(g, t, { count: 260, area: [-E.W * 0.5, -E.H * 0.5, E.W * 2, E.H * 2], seed: 17 }); });
  if (o.sun !== false) layer(g, cam, 0.25, (g) => { const sx = o.sunX ?? -E.W * 0.05, sy = o.sunY ?? E.H * 0.42; glow(g, sx, sy, E.W * 0.55, '#ffd59a', 0.45); FX.sun(g, sx, sy, V(70, 80), '#fff8e8', '#ffcf8a', 5); FX.lensStreak(g, sx, sy, E.W * 1.6, '#ffe6cc', 0.25); });
  layer(g, cam, 1, (g) => globe(g, gx, gy, r, { sunDir: -1, ...o }));
  return { M, gx, gy, r };
}
