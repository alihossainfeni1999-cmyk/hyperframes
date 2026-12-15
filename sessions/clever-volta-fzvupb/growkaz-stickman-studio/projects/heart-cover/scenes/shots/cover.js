// cover.js — 9:16 Reel cover for the heart Short.
import { E, S, registerShot, backdrop, glow, alpha, text, FONTS, rr, circle } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { heart } from './_heart.js';
import { YOU } from '../cast.js';
const T = (g, s, x, y, size, color, o = {}) => text(g, s, x, y, { size, color, font: FONTS.ui, weight: 900, stroke: size * 0.14, strokeColor: 'rgba(0,0,0,.9)', glow: o.glow ?? 24, glowColor: o.glowColor || alpha(color, 0.6), ...o });
registerShot('cover', { draw(g) {
  const W = E.W, H = E.H, gold = S().ui.gold;
  backdrop(g, ['#05060d', '#2a0a16', '#0b1020']); FX.stars(g, 0, { area: [0, 0, W, H], count: 160, color: '#c8d6ff' });
  glow(g, W / 2, H * 0.36, 900, '#ff3a50', 0.35);
  // ECG line through the heart
  g.strokeStyle = '#5fd39a'; g.lineWidth = 10; g.lineJoin = 'round'; g.shadowColor = '#5fd39a'; g.shadowBlur = 30; g.beginPath();
  const y = H * 0.36; g.moveTo(-20, y); g.lineTo(W * 0.22, y); g.lineTo(W * 0.27, y - 40); g.lineTo(W * 0.31, y + 30); g.lineTo(W * 0.35, y - 260); g.lineTo(W * 0.4, y + 140); g.lineTo(W * 0.44, y);
  g.lineTo(W * 0.56, y); g.lineTo(W * 0.6, y - 220); g.lineTo(W * 0.65, y + 120); g.lineTo(W * 0.69, y); g.lineTo(W + 20, y); g.stroke(); g.shadowBlur = 0;
  heart(g, W / 2, H * 0.35, 250, 1);
  for (const r of [330, 400, 470]) { g.strokeStyle = alpha('#ff8a8a', 0.25 - (r - 330) / 700); g.lineWidth = 6; g.beginPath(); g.arc(W / 2, H * 0.35, r, 0, 7); g.stroke(); }
  T(g, 'আপনার হৃদপিণ্ড প্রতিদিন', W / 2, H * 0.085, 74, '#ffffff');
  T(g, '১ লাখ বার!', W / 2, H * 0.6, 200, gold, { glow: 40 });
  T(g, 'ধুকপুক করে', W / 2, H * 0.68, 88, '#ff5a6a');
  bigFace(g, W / 2, H * 0.93, 250, { outfit: YOU, expr: 'shocked', look: [0, -0.6], rimColor: '#ff8a8a', rimSide: -1 });
} });
