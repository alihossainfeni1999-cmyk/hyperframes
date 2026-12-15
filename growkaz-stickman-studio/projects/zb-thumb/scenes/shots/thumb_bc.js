// thumb_bc.js — two more 16:9 thumbnail designs for A/B testing.
import { E, registerShot, glow, alpha, text, FONTS, circle, ring, rng, radGrad, linGrad, ease } from '/engine/core.js';
import { bigFace, drawFigure, POSES } from '/engine/rig2d.js';
import { microbe, germ, KINDS } from '../_lib.js';
import * as FX from '/engine/fx2d.js';
import { YOU } from '../cast.js';
const T = (g, s, x, y, size, color, o = {}) => text(g, s, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: size * 0.16, strokeColor: 'rgba(0,0,0,.92)', glow: o.glow ?? 26, glowColor: o.glowColor || alpha(color, 0.6), ...o });

// B — giant shocked face, bacteria dissolving around it, "ZERO BACTERIA?!"
registerShot('thumb2', { draw(g) {
  const W = E.W, H = E.H;
  g.fillStyle = radGrad(g, W * 0.3, H * 0.55, 50, W * 0.9, ['#123a4a', '#0a1a28', '#05080f']); g.fillRect(0, 0, W, H);
  FX.stars(g, 0, { area: [0, 0, W, H], count: 120, color: '#c8d6ff' });
  const R = rng(7);
  for (let i = 0; i < 22; i++) { const an = R() * 6.28, d = 360 + R() * 260, x = W * 0.3 + Math.cos(an) * d, y = H * 0.58 + Math.sin(an) * d * 0.8, fade = 0.25 + R() * 0.75;
    microbe(g, x, y, 34 + R() * 18, KINDS[i % 4], i, { face: true, expr: 'scared', a: fade, rot: R() * 2 });
    for (let k = 0; k < 5; k++) circle(g, x + Math.cos(an) * (40 + k * 22), y + Math.sin(an) * (40 + k * 22), 6 - k, alpha('#bfe8ff', 0.6 * (1 - fade) * (1 - k / 5))); }
  glow(g, W * 0.3, H * 0.6, 520, '#ff6a4a', 0.25);
  bigFace(g, W * 0.3, H * 0.66, 360, { outfit: YOU, expr: 'shocked', look: [0.5, -0.2], rimColor: '#ff8a6a', rimSide: 1 });
  T(g, 'ZERO', W * 0.74, H * 0.36, 230, '#ff4a3a', { glow: 44 });
  T(g, 'BACTERIA?!', W * 0.74, H * 0.6, 150, '#ffffff');
} });

// C — you inside a sterile bubble, a red germ pressing on the outside, "SAFE... OR NOT?"
registerShot('thumb3', { draw(g) {
  const W = E.W, H = E.H, cx = W * 0.36, cy = H * 0.55, r = 400;
  g.fillStyle = linGrad(g, 0, 0, W, H, ['#0a1830', '#101a33', '#2a0a14']); g.fillRect(0, 0, W, H);
  FX.stars(g, 0, { area: [0, 0, W, H], count: 100, color: '#c8d6ff' });
  glow(g, cx, cy, r * 1.4, '#7fd0ff', 0.25);
  drawFigure(g, { x: cx, y: cy + 230, s: 1.9, facing: 1, outfit: YOU, pose: POSES.handsOnHead, expr: 'scared', rim: { color: '#bfe6ff', dir: [0, -1] }, shadow: false });
  g.fillStyle = radGrad(g, cx, cy, r * 0.2, r, [alpha('#bfe6ff', 0.02), alpha('#bfe6ff', 0.1), alpha('#dff4ff', 0.28)]); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  ring(g, cx, cy, r, 8, alpha('#dff4ff', 0.8)); g.strokeStyle = alpha('#ffffff', 0.6); g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r * 0.84, Math.PI * 1.15, Math.PI * 1.42); g.stroke();
  germ(g, cx + r + 10, cy - 120, 115, 0.3, { expr: 'smirk' }); germ(g, cx + r - 20, cy + 300, 80, 1.2, { expr: 'angry' });
  T(g, 'SAFE...', W * 0.8, H * 0.34, 135, '#7fe0b0'); T(g, 'OR NOT?', W * 0.8, H * 0.56, 135, '#ff4a3a', { glow: 40 });
} });
