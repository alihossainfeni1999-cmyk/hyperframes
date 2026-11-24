// thumb.js — 16:9 YouTube thumbnail: healthy gut vs zero-bacteria gut.
import { E, registerShot, glow, alpha, text, FONTS, circle, ring, seg, rng, radGrad, linGrad } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import { microbe, KINDS } from '../_lib.js';
import { YOU } from '../cast.js';
const T = (g, s, x, y, size, color, o = {}) => text(g, s, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: size * 0.16, strokeColor: 'rgba(0,0,0,.92)', glow: o.glow ?? 26, glowColor: o.glowColor || alpha(color, 0.6), ...o });
function gutDisc(g, x, y, r, healthy) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.fillStyle = radGrad(g, x, y, 10, r, healthy ? ['#ffd7a8', '#d0607e', '#5a1a3a'] : ['#2a1418', '#1a0a0e', '#0a0406']); g.fillRect(x - r, y - r, r * 2, r * 2);
  for (let k = 1; k < 5; k++) ring(g, x, y, r * k / 5, 10, healthy ? 'rgba(90,20,50,.35)' : 'rgba(255,60,50,.12)');
  if (healthy) { const R = rng(4); for (let i = 0; i < 26; i++) { const an = R() * 6.28, d = Math.sqrt(R()) * r * 0.85; microbe(g, x + Math.cos(an) * d, y + Math.sin(an) * d, 30 + R() * 16, KINDS[i % 4], i, { face: true, expr: 'happy', rot: R() * 2 }); } }
  else { g.strokeStyle = 'rgba(255,80,60,.75)'; g.lineWidth = 6; for (const [a, b] of [[[-0.2, -0.9], [0.1, -0.3]], [[0.1, -0.3], [-0.1, 0.2]], [[-0.1, 0.2], [0.3, 0.8]], [[0.1, -0.3], [0.6, -0.1]]]) seg(g, [[x + a[0] * r, y + a[1] * r], [x + b[0] * r, y + b[1] * r]], 6, 'rgba(255,80,60,.75)'); }
  g.restore(); ring(g, x, y, r, 14, healthy ? '#7fe0b0' : '#ff4a3a'); glow(g, x, y, r * 1.5, healthy ? '#7fe0b0' : '#ff3a30', 0.35);
}
registerShot('thumb', { draw(g) {
  const W = E.W, H = E.H;
  g.fillStyle = linGrad(g, 0, 0, W, 0, ['#0a2a22', '#0b1a24', '#2a0a0e']); g.fillRect(0, 0, W, H);
  gutDisc(g, W * 0.24, H * 0.6, 300, true); gutDisc(g, W * 0.76, H * 0.6, 300, false);
  T(g, 'NORMAL', W * 0.24, H * 0.13, 70, '#7fe0b0'); T(g, 'ZERO BACTERIA', W * 0.76, H * 0.13, 70, '#ff4a3a');
  bigFace(g, W / 2, H * 1.02, 300, { outfit: YOU, expr: 'shocked', look: [0.6, -0.3], rimColor: '#ffd27a', rimSide: 1 });
  T(g, 'WHAT', W / 2, H * 0.36, 120, '#ffffff'); T(g, 'HAPPENS?', W / 2, H * 0.5, 120, '#ffd23a', { glow: 40 });
} });
