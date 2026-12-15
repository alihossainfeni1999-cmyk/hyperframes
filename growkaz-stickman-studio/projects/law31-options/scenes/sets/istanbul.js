// sets/istanbul.js — Mehmet's café in an old Istanbul lane: golden-hour interior with a dome-and-minaret view,
// mosaic lamps, a copper espresso machine and a chalk menu with up to three cup sizes; plus the lane outside.
import { E, V, S, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, text, FONTS, clamp, lerp, ease, prog, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bn } from './common.js';

export const GYf = () => E.H * V(0.8, 0.68);
export const CXf = () => E.W / 2;
export const LAMPS = ['#e8603a', '#3aa0c8', '#e8b83a', '#8a5ad6', '#4aa86a'];

// takeaway cup. size: 0 small, 1 medium, 2 large. o: {a, glowA, dusty, color}
export function cup(g, x, y, size, o = {}) {
  const k = [0.72, 0.9, 1.1][size] ?? 1, h = 150 * k * (o.s || 1), wTop = 100 * k * (o.s || 1), wBot = 72 * k * (o.s || 1);
  g.save(); g.globalAlpha *= o.a ?? 1;
  if (o.glowA) glow(g, x, y - h / 2, h * 1.2, o.glowC || S().ui.gold, o.glowA);
  const body = o.color || '#efe6d2';
  poly(g, [[x - wTop / 2, y - h], [x + wTop / 2, y - h], [x + wBot / 2, y], [x - wBot / 2, y]], o.dusty ? shade(body, -0.35) : body);
  rr(g, x - wTop / 2 - 8, y - h - 22, wTop + 16, 24, 10); g.fillStyle = o.dusty ? '#4a3a30' : '#6a3a22'; g.fill();
  g.fillStyle = o.dusty ? '#7a5a40' : '#c8781a'; poly(g, [[x - wTop * 0.47, y - h * 0.62], [x + wTop * 0.47, y - h * 0.62], [x + wTop * 0.42, y - h * 0.38], [x - wTop * 0.42, y - h * 0.38]], o.dusty ? '#7a5a40' : '#c8781a');
  if (o.steam && !o.dusty) for (let i = 0; i < 3; i++) { const u = ((o.t || 0) * 0.6 + i / 3) % 1; circle(g, x + Math.sin(u * 6 + i) * 14, y - h - 30 - u * 90, 10 + u * 14, alpha('#ffffff', 0.18 * (1 - u))); }
  if (o.dusty) { // cobweb in the corner + dust specks
    g.strokeStyle = alpha('#ffffff', 0.35); g.lineWidth = 1.5; const cx = x + wTop / 2 + 6, cy = y - h - 22;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 60 + i * 10, cy + 20 + i * 14); g.stroke(); }
    for (let r = 20; r < 70; r += 16) { g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.55, Math.PI * 0.95); g.stroke(); }
  }
  g.restore();
  return { top: y - h - 22, h };
}
// price tag under a cup
export function priceTag(g, x, y, price, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(o.scale || 1, o.scale || 1);
  text(g, bn(price), 0, 0, { size: o.size || 58, color: o.color || '#f4efe6', font: FONTS.ui, weight: 900 });
  text(g, 'লিরা', 0, (o.size || 58) * 0.78, { size: (o.size || 58) * 0.48, color: alpha(o.color || '#f4efe6', 0.75), weight: 700 });
  g.restore();
}
// chalk menu. o: {small, medium, large (alphas 0..1), decoy (0..1 highlight on medium), x, y, w}
export function menuBoard(g, t, o = {}) {
  const w = o.w ?? V(560, 600), h = w * 0.6, x = o.x ?? CXf() - w / 2, y = o.y ?? GYf() - V(780, 1100), ui = S().ui;
  rr(g, x - 14, y - 14, w + 28, h + 28, 16); g.fillStyle = '#5a3a26'; g.fill();
  rr(g, x, y, w, h, 8); g.fillStyle = '#1e2420'; g.fill();
  text(g, 'কফি', x + w / 2, y + h * 0.12, { size: w * 0.07, color: alpha('#f4efe6', 0.85), weight: 700 });
  const items = [['small', 0, 40], ['medium', 1, 65], ['large', 2, 70]];
  const shown = items.filter(([k]) => (o[k] ?? 0) > 0), n = Math.max(2, (o.medium ?? 0) > 0 ? 3 : 2);
  const slots = n === 3 ? { small: 0.2, medium: 0.5, large: 0.8 } : { small: 0.3, large: 0.7 };
  for (const [k, size, price] of items) {
    const a = o[k] ?? 0; if (a <= 0) continue; const cx = x + w * slots[k], base = y + h * 0.66;
    if (k === 'medium' && (o.decoy ?? 0) > 0) { g.save(); g.setLineDash([10, 8]); g.strokeStyle = alpha(ui.accent, o.decoy); g.lineWidth = 5; rr(g, cx - w * 0.13, y + h * 0.2, w * 0.26, h * 0.74, 14); g.stroke(); g.restore(); }
    cup(g, cx, base, size, { a, s: w / 600, dusty: k === 'medium' && o.dusty, glowA: k === 'large' ? (o.largeGlow || 0) : 0 });
    priceTag(g, cx, base + h * 0.1, price, { a, size: w * 0.075, color: k === 'medium' && (o.decoy ?? 0) > 0.5 ? mix('#f4efe6', ui.accent, o.decoy) : '#f4efe6' });
  }
  return { x, y, w, h };
}
// mosaic lamp hanging from the ceiling
export function mosaicLamp(g, x, y, r, color, t, a = 1) {
  seg(g, [[x, y - 500], [x, y - r]], 3, '#120c08');
  glow(g, x, y, r * 4, color, 0.35 * a);
  circle(g, x, y, r, color);
  for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + t * 0.2; circle(g, x + Math.cos(an) * r * 0.55, y + Math.sin(an) * r * 0.55, r * 0.22, mix(color, '#ffffff', 0.5)); }
  poly(g, [[x - r * 0.4, y - r], [x + r * 0.4, y - r], [x + r * 0.2, y - r * 1.3], [x - r * 0.2, y - r * 1.3]], '#b8862a');
}
// Istanbul skyline: domes and minarets
export function domes(g, x0, y, w, color, seed = 3) {
  const R = rng(seed); g.fillStyle = color;
  for (let x = x0; x < x0 + w;) {
    const kind = R(); if (kind < 0.35) { const r = 60 + R() * 70; g.beginPath(); g.arc(x + r, y - 60, r, Math.PI, 0); g.fill(); g.fillRect(x, y - 60, r * 2, 60); for (const dx of [-0.6, 0.6]) { g.beginPath(); g.arc(x + r + dx * r, y - 50, r * 0.35, Math.PI, 0); g.fill(); } seg(g, [[x + r, y - 60 - r], [x + r, y - 85 - r]], 4, color); x += r * 2 + 10; }
    else if (kind < 0.55) { const hh = 220 + R() * 160; g.fillRect(x, y - hh, 16, hh); poly(g, [[x - 4, y - hh], [x + 20, y - hh], [x + 8, y - hh - 60]], color); g.fillRect(x - 6, y - hh * 0.7, 28, 8); x += 40; }
    else { const bw = 60 + R() * 80, bh = 60 + R() * 120; g.fillRect(x, y - bh, bw, bh); x += bw + 6; }
  }
}
// café interior. o: {menu: {...menuBoard opts}, warm: 0..1}
export function cafe(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = GYf(), CX = CXf(), night = o.mood === 'night';
  layer(g, cam, 0.5, (g) => {
    const wall = shade(M.wall, -0.2), wallDark = shade(M.wall, -0.55);
    backdrop(g, [shade(wall, 0.05), wall, wallDark]);
    // tiles band
    for (let i = -20; i < 40; i++) { g.fillStyle = i % 2 ? alpha('#3aa0c8', 0.25) : alpha('#f4efe6', 0.12); g.fillRect(i * 60, GY - 300, 58, 58); }
    // big arched window with domes outside
    const wx = CX + V(160, 140), wy = GY - V(720, 1040), ww = V(420, 420), wh = V(560, 640);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 3, frame: wallDark, bar: 10, arch: true }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h);
      if (!night) FX.sun(g, x + w * 0.65, y + h * 0.45, 34, '#fff3dc', M.key, 4); else { FX.moon(g, x + w * 0.7, y + h * 0.25, 22); FX.stars(g, t, { area: [x, y, w, h * 0.5], count: 25 }); }
      domes(g, x - 40, y + h * 0.82, w + 80, mix(M.sky[0], M.dark, 0.6), 7);
      g.fillStyle = alpha(M.dark, 0.6); g.fillRect(x, y + h * 0.82, w, h * 0.2);
    });
    if (!night) FX.godRays(g, wx + ww * 0.6, wy + wh * 0.4, { angle: Math.PI * 0.68, spread: 0.7, len: V(1400, 1700), color: M.key, a: 0.08, t });
    if (o.menu !== false) menuBoard(g, t, { x: CX - V(820, 560), y: GY - V(760, 1040), w: V(560, 520), ...(o.menu || {}) });
    // shelves with cups
    g.fillStyle = shade(M.dark, -0.2); g.fillRect(CX - V(900, 600), GY - V(420, 520), V(600, 560), 14);
    for (let i = 0; i < 6; i++) cup(g, CX - V(860, 560) + i * 90, GY - V(420, 520), i % 3, { s: 0.45 });
    LAMPS.forEach((c, i) => mosaicLamp(g, CX - V(700, 480) + i * V(330, 250), GY - V(860, 1180) + (i % 2) * 60, 34, c, t, night ? 1 : 0.7));
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.05), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    // patterned rug
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.22)', 0.08);
  });
  return { GY, CX, M };
}
// counter + copper espresso machine (call after drawing the barista)
export function counterFront(g, GY, M, x0, x1, s) {
  const top = GY - 120 * s;
  g.fillStyle = '#4a2a1a'; g.fillRect(x0, top, x1 - x0, GY - top + 4);
  for (let x = x0 + 30; x < x1; x += 120) { g.fillStyle = alpha('#3aa0c8', 0.4); g.fillRect(x, top + 40, 80, 40); }
  rr(g, x0 - 10, top - 16, x1 - x0 + 20, 20, 8); g.fillStyle = '#8a5a3a'; g.fill(); g.fillStyle = alpha(M.key, 0.4); g.fillRect(x0, top - 16, x1 - x0, 3);
  return top - 16;
}
export function espresso(g, x, top, s, t) {
  const w = 200 * s, h = 150 * s; rr(g, x - w / 2, top - h, w, h, 14); g.fillStyle = '#b8742a'; g.fill(); g.fillStyle = '#d89a4a'; g.fillRect(x - w / 2 + 10, top - h + 10, w - 20, 16);
  circle(g, x - w * 0.2, top - h * 0.55, 18 * s, '#2a1a10'); circle(g, x + w * 0.2, top - h * 0.55, 18 * s, '#2a1a10');
  for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; circle(g, x + Math.sin(u * 5 + i) * 20, top - h - 20 - u * 160 * s, (12 + u * 24) * s, alpha('#ffffff', 0.14 * (1 - u))); }
}
// the lane outside: café front with lanterns. o: {queue}
export function lane(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = GYf(), CX = CXf();
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.sun(g, CX + 220, GY - V(700, 1100), 70, '#fff3dc', M.key, 5); });
  layer(g, cam, 0.3, (g) => domes(g, -E.W, GY - V(380, 560), E.W * 3, mix(M.sky[1], M.dark, 0.65), 11));
  layer(g, cam, 0.6, (g) => {
    const wall = shade(M.wall, -0.3), top = GY - V(560, 820);
    g.fillStyle = linGrad(g, 0, top, 0, GY, [shade(wall, 0.05), wall, shade(M.wall, -0.6)]); g.fillRect(-E.W * 2, top, E.W * 5, GY - top + 4);
    const w = V(620, 600), x0 = CX - w / 2, wt = GY - V(360, 440), wh = V(320, 380);
    g.fillStyle = linGrad(g, 0, wt, 0, wt + wh, [M.practical, shade(M.practical, -0.35), shade(M.practical, -0.6)]); g.fillRect(x0 + 30, wt, w - 60, wh);
    for (let i = 0; i < 8; i++) poly(g, [[x0 + i * w / 8, wt - 90], [x0 + (i + 1) * w / 8, wt - 90], [x0 + (i + 1) * w / 8 + 6, wt - 20], [x0 + i * w / 8 + 6, wt - 20]], i % 2 ? '#a83a2a' : '#ece2cc');
    // hanging sign: a cup
    circle(g, CX, wt - V(180, 200), 74, shade(M.dark, -0.3)); ring(g, CX, wt - V(180, 200), 74, 6, alpha(M.practical, 0.8)); cup(g, CX, wt - V(150, 170), 1, { s: 0.5 });
    LAMPS.forEach((c, i) => mosaicLamp(g, CX - V(760, 540) + i * V(380, 270), wt - V(300, 340) + (i % 2) * 40, 26, c, t, 0.9));
    FX.door(g, { x: CX + w / 2 - 120, y: GY, w: 90, h: V(250, 320), color: shade(M.wall, -0.5), open: 0.3, light: M.practical });
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 600, [shade(M.road, -0.1), shade(M.dark, -0.4)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2); for (let x = -E.W; x < E.W * 2; x += 70) for (let y = GY + 20; y < GY + 600; y += 40) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + ((y / 40) % 2) * 35, y, 64, 34); } FX.pool(g, CX, GY + 50, 420, 60, M.practical, 0.3); });
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.3 });
  return { GY, CX, M };
}
