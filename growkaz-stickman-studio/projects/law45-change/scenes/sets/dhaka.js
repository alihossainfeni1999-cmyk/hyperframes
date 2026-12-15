// sets/dhaka.js — Rahmat Mia's biryani shop in an Old Dhaka lane: the lane (rickshaws, wires, old balconies),
// the shop inside in two looks (old: wooden benches + copper handi; modern: shiny chairs + machine + neon),
// and props (handi, bench, chair, machine, burger, pasta, wash basin, firni bowl, keys, tree with roots).
import { E, V, S, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, text, FONTS, clamp, lerp, ease, prog, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawFigure, POSES, breathe } from '/engine/rig2d.js';
import { bn } from './common.js';

export const GYf = () => E.H * V(0.8, 0.68);
export const CXf = () => E.W / 2;
export const COPPER = '#c8783a', WOOD = '#7a4a2a', CHROME = '#c8d0dc', NEON = '#4ad8f0';

// ---------------------------------------------------------------- props
export function handi(g, x, y, s, t = 0, o = {}) {   // copper biryani pot with a red cloth tied over the lid
  const w = 150 * s, h = 110 * s;
  if (o.glowA) glow(g, x, y - h * 0.6, w * 1.3, '#ffb040', o.glowA);
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, [shade(COPPER, -0.35), COPPER, shade(COPPER, 0.3), shade(COPPER, -0.2)]);
  g.beginPath(); g.moveTo(x - w * 0.42, y); g.quadraticCurveTo(x - w * 0.62, y - h * 0.55, x - w * 0.36, y - h * 0.85); g.lineTo(x + w * 0.36, y - h * 0.85); g.quadraticCurveTo(x + w * 0.62, y - h * 0.55, x + w * 0.42, y); g.closePath(); g.fill();
  rr(g, x - w * 0.42, y - h * 0.98, w * 0.84, h * 0.16, 6 * s); g.fillStyle = '#a83a2a'; g.fill();          // red cloth
  seg(g, [[x - w * 0.36, y - h * 0.84], [x + w * 0.36, y - h * 0.84]], 5 * s, '#e8c86a');                // string
  if (o.steam !== false) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; circle(g, x + Math.sin(u * 6 + i) * 18 * s, y - h - 20 * s - u * 150 * s, (12 + u * 26) * s, alpha('#ffffff', 0.16 * (1 - u))); }
}
export function bench(g, x, y, s, o = {}) {   // long wooden bench (side view)
  const w = 260 * s, c = o.color || WOOD;
  rr(g, x - w / 2, y - 70 * s, w, 16 * s, 4 * s); g.fillStyle = shade(c, 0.1); g.fill();
  for (const dx of [-0.4, 0.4]) seg(g, [[x + dx * w, y - 56 * s], [x + dx * w, y]], 10 * s, shade(c, -0.25));
  g.fillStyle = alpha('#000', 0.25); g.fillRect(x - w / 2, y - 56 * s, w, 4 * s);
}
export function modernChair(g, x, y, s, facing = 1) {   // shiny chrome + red seat
  g.save(); g.translate(x, y); g.scale(facing, 1);
  seg(g, [[-22 * s, 0], [-18 * s, -70 * s], [26 * s, -70 * s], [30 * s, 0]], 5 * s, CHROME);
  rr(g, -28 * s, -78 * s, 60 * s, 12 * s, 5 * s); g.fillStyle = '#d64a33'; g.fill();
  seg(g, [[-24 * s, -76 * s], [-30 * s, -150 * s]], 6 * s, CHROME); rr(g, -40 * s, -158 * s, 24 * s, 64 * s, 8 * s); g.fillStyle = '#d64a33'; g.fill();
  g.restore();
}
export function machine(g, x, y, s, t = 0) {   // stainless rice-cooker machine with a blue display
  const w = 170 * s, h = 190 * s; rr(g, x - w / 2, y - h, w, h, 14 * s); g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#8a929e', CHROME, '#9aa2ae']); g.fill();
  rr(g, x - w * 0.3, y - h * 0.8, w * 0.6, h * 0.22, 6 * s); g.fillStyle = '#10202a'; g.fill();
  text(g, '88:88', x, y - h * 0.69, { size: 30 * s, color: NEON, font: FONTS.ui, weight: 900 }); glow(g, x, y - h * 0.69, w * 0.5, NEON, 0.2);
  circle(g, x - w * 0.18, y - h * 0.35, 12 * s, '#3a4048'); circle(g, x + w * 0.18, y - h * 0.35, 12 * s, '#3a4048');
}
export function burger(g, x, y, s) {
  g.fillStyle = '#d89a4a'; g.beginPath(); g.arc(x, y - 18 * s, 50 * s, Math.PI, 0); g.fill();
  rr(g, x - 54 * s, y - 20 * s, 108 * s, 10 * s, 4 * s); g.fillStyle = '#5aa84a'; g.fill();
  rr(g, x - 52 * s, y - 10 * s, 104 * s, 16 * s, 6 * s); g.fillStyle = '#6a3a22'; g.fill();
  rr(g, x - 50 * s, y + 6 * s, 100 * s, 18 * s, 8 * s); g.fillStyle = '#d89a4a'; g.fill();
}
export function pasta(g, x, y, s) {
  g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(x, y + 10 * s, 62 * s, 18 * s, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e8c86a'; g.lineWidth = 4 * s; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x - 20 * s + i * 8 * s, y - 4 * s, 22 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  circle(g, x + 10 * s, y - 10 * s, 10 * s, '#d64a33');
}
export function biryaniPlate(g, x, y, s) {
  g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(x, y + 10 * s, 66 * s, 18 * s, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8b85a'; g.beginPath(); g.ellipse(x, y - 2 * s, 50 * s, 22 * s, 0, Math.PI, Math.PI * 2); g.fill();
  circle(g, x + 14 * s, y - 14 * s, 12 * s, '#8a4a2a'); circle(g, x - 18 * s, y - 8 * s, 6 * s, '#f4efe6');
}
export function firni(g, x, y, s) {   // clay bowl of firni (the small new item)
  g.fillStyle = '#b8643a'; g.beginPath(); g.moveTo(x - 46 * s, y - 30 * s); g.lineTo(x + 46 * s, y - 30 * s); g.lineTo(x + 30 * s, y); g.lineTo(x - 30 * s, y); g.closePath(); g.fill();
  g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(x, y - 30 * s, 46 * s, 10 * s, 0, 0, Math.PI * 2); g.fill(); circle(g, x + 8 * s, y - 32 * s, 4 * s, '#5aa84a');
}
export function basin(g, x, y, s, o = {}) {   // hand-wash basin with a tap, sparkling when new
  rr(g, x - 70 * s, y - 120 * s, 140 * s, 36 * s, 12 * s); g.fillStyle = '#f4efe6'; g.fill();
  seg(g, [[x, y - 84 * s], [x, y]], 12 * s, '#d8d4dc'); seg(g, [[x + 20 * s, y - 150 * s], [x + 20 * s, y - 120 * s]], 8 * s, CHROME); seg(g, [[x + 20 * s, y - 150 * s], [x - 6 * s, y - 150 * s]], 8 * s, CHROME);
  if (o.shine) for (let i = 0; i < 3; i++) FX.sparkle(g, x - 50 * s + i * 50 * s, y - 150 * s - (i % 2) * 30 * s, 18 * s, '#ffffff', 0.8 * o.shine);
}
export function keys(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); ring(g, 0, 0, 30 * s, 6 * s, '#e8c86a');
  for (const a of [-0.4, 0.5]) { g.save(); g.rotate(a); rr(g, 22 * s, -8 * s, 90 * s, 16 * s, 6 * s); g.fillStyle = '#e8c86a'; g.fill(); for (let i = 0; i < 3; i++) g.fillRect(80 * s + i * 10 * s, 6 * s, 6 * s, 12 * s); g.restore(); }
  g.restore();
}
export function tree(g, x, y, s, t, o = {}) {   // tree with visible roots; uprooted -> tilted, roots in the air, wilting
  const up = o.uproot ?? 0, wilt = o.wilt ?? 0;
  g.save(); g.translate(x, y - up * 120 * s); g.rotate(-up * 0.5);
  const rootC = '#6a4a2a'; for (let i = 0; i < 6; i++) { const a = Math.PI * (0.15 + i * 0.14); seg(g, [[0, 0], [Math.cos(a) * 90 * s, Math.sin(a) * 70 * s], [Math.cos(a) * 140 * s, Math.sin(a) * 110 * s]], 8 * s, alpha(rootC, o.showRoots ?? 1)); }
  seg(g, [[0, 0], [0, -200 * s]], 26 * s, '#5a3a22');
  const leaf = mix('#4aa86a', '#8a7a4a', wilt); for (const [dx, dy, r] of [[0, -280, 90], [-70, -230, 66], [70, -230, 66], [-30, -330, 60], [40, -320, 62]]) circle(g, dx * s, (dy + wilt * 30) * s, r * s * (1 - wilt * 0.3), leaf);
  g.restore();
}

// ---------------------------------------------------------------- the lane
// o: {queue, lunch (sun high & warm), empty (customers walking away), modern (neon sign), mood}
export function lane(g, t, cam, o = {}) {
  const M = mood(o.mood || (o.lunch ? 'day' : 'golden')), GY = GYf(), CX = CXf(), ui = S().ui;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); if (o.lunch) FX.sun(g, CX + 200, GY - V(1000, 1300), 60, '#fff8e0', M.key, 4); });
  layer(g, cam, 0.35, (g) => {   // old buildings with balconies
    const R = rng(45);
    for (let i = -4; i < 8; i++) { const bx = CX - 1200 + i * 330, bh = V(600, 900) + R() * 300, bw = 300; g.fillStyle = shade(mix(M.wall, '#8a6a5a', 0.4), -0.2 - R() * 0.2); g.fillRect(bx, GY - bh, bw, bh);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const wx = bx + 30 + c * 90, wy = GY - bh + 50 + r * 150; g.fillStyle = R() < 0.4 ? alpha(M.practical, 0.7) : alpha(M.dark, 0.85); g.fillRect(wx, wy, 50, 70); g.fillStyle = alpha('#2a1a14', 0.9); g.fillRect(wx - 10, wy + 70, 70, 8); for (let k = 0; k < 6; k++) g.fillRect(wx - 6 + k * 12, wy + 50, 3, 20); } }
  });
  layer(g, cam, 0.45, (g) => { for (let k = 0; k < 4; k++) { g.strokeStyle = alpha('#14100c', 0.85); g.lineWidth = 3; g.beginPath(); g.moveTo(-E.W, GY - V(720, 1050) + k * 26); g.quadraticCurveTo(CX, GY - V(600, 900) + k * 30, E.W * 2, GY - V(740, 1080) + k * 22); g.stroke(); } });
  layer(g, cam, 0.6, (g) => {   // the shop front
    const w = V(600, 620), x0 = CX - w / 2, wt = GY - V(380, 460), wh = V(340, 400), wall = shade(M.wall, -0.3);
    g.fillStyle = wall; g.fillRect(x0 - 40, GY - V(600, 760), w + 80, V(600, 760));
    g.fillStyle = linGrad(g, 0, wt, 0, wt + wh, [M.practical, shade(M.practical, -0.35), shade(M.practical, -0.65)]); g.fillRect(x0 + 20, wt, w - 40, wh);
    handi(g, x0 + w * 0.3, wt + wh * 0.7, 0.9, t);
    // sign board
    const sy = wt - V(110, 130); rr(g, x0, sy - 60, w, 110, 12); g.fillStyle = o.modern ? '#10202a' : '#7a2a1a'; g.fill();
    if (o.modern) { g.strokeStyle = NEON; g.lineWidth = 5; rr(g, x0 + 8, sy - 52, w - 16, 94, 10); g.stroke(); glow(g, CX, sy, w * 0.6, NEON, 0.25); }
    text(g, o.modern ? 'R. BIRYANI CAFÉ' : 'রহমত মিয়ার বিরিয়ানি', CX, sy, { size: V(44, 50), color: o.modern ? NEON : '#f4e8c8', weight: 700, font: o.modern ? FONTS.ui : FONTS.title });
    if (o.shutter) { g.fillStyle = '#6a6670'; g.fillRect(x0 + 20, wt, w - 40, wh * o.shutter); }
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 600, [shade(M.road, -0.1), shade(M.dark, -0.4)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2); FX.pool(g, CX, GY + 50, 420, 60, M.practical, 0.25); });
  const s = o.s ?? V(1.1, 1.5), rim = { color: M.rim, dir: [0, -1], w: 3.5 };
  layer(g, cam, 1, (g) => {
    // a rickshaw parked at the side
    const rx = CX + V(520, 470), ry = GY + 60; ring(g, rx - 60, ry - 40, 40, 6, '#1a1410'); ring(g, rx + 70, ry - 40, 40, 6, '#1a1410');
    poly(g, [[rx - 20, ry - 170], [rx + 110, ry - 170], [rx + 120, ry - 70], [rx - 30, ry - 70]], '#d64a33'); g.fillStyle = '#e8c86a'; g.fillRect(rx - 26, ry - 90, 140, 14);
    for (let i = 0; i < (o.queue || 0); i++) drawFigure(g, { x: CX - V(160, 180) - i * 92 * s * 0.85, y: GY + 40, s: s * (0.92 + (i % 3) * 0.05), facing: 1, outfit: { top: 'none', head: ['none', 'cap', 'curly', 'bun'][i % 4], headColor: '#2a2630' }, pose: breathe(POSES.relaxed, t, 1, i), expr: 'smile', rim });
    for (let i = 0; i < (o.leaving || 0); i++) drawFigure(g, { x: CX - 200 - i * 160 - t * 140, y: GY + 40, s, facing: -1, outfit: { top: 'none', head: ['cap', 'none', 'curly'][i % 3], headColor: '#2a2630' }, pose: POSES.relaxed, expr: 'sad', rim, alpha: 0.9 });
    o.extra?.(g, GY, M, s);
  });
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.25 });
  return { GY, CX, M };
}

// ---------------------------------------------------------------- inside the shop
// o: {modern: 0..1 (0 = old look, 1 = new look), empty, benches, handis, menu: 'old'|'new'|'mixed', basin, firni}
export function shop(g, t, cam, o = {}) {
  const md = o.modern ?? 0, M = mood('interiorWarm'), GY = GYf(), CX = CXf(), ui = S().ui;
  layer(g, cam, 0.5, (g) => {
    const wall = mix(shade(M.wall, -0.2), '#2a3440', md), wallDark = shade(wall, -0.45);
    backdrop(g, [shade(wall, 0.05), wall, wallDark]);
    // tiled lower wall (old: green-white tiles, new: plain white)
    for (let i = -12; i < 30; i++) { g.fillStyle = md > 0.5 ? alpha('#ffffff', 0.08) : (i % 2 ? alpha('#3a8a6a', 0.35) : alpha('#f4efe6', 0.15)); g.fillRect(i * 70, GY - 260, 68, 68); }
    // window with the lane outside
    const wx = CX + V(160, 140), wy = GY - V(700, 1000), ww = V(400, 400), wh = V(460, 520);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 2, frame: wallDark, bar: 10, arch: md < 0.5 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, mood('day').sky); g.fillRect(x, y, w, h); g.fillStyle = alpha('#8a6a5a', 0.8); for (let k = 0; k < 4; k++) g.fillRect(x + k * w / 4, y + h * 0.4, w / 4 - 8, h * 0.6); });
    FX.godRays(g, wx + ww * 0.5, wy + wh * 0.3, { angle: Math.PI * 0.68, spread: 0.6, len: V(1300, 1500), color: M.key, a: 0.08 * (1 - md), t });
    // menu board
    const mx = CX - V(800, 520), my = GY - V(760, 1050), mw = V(480, 460), mh = V(240, 260);
    rr(g, mx, my, mw, mh, 14); g.fillStyle = md > 0.5 ? '#10202a' : '#2a1e16'; g.fill(); g.strokeStyle = md > 0.5 ? NEON : '#c8783a'; g.lineWidth = 6; g.stroke();
    const menu = o.menu || (md > 0.5 ? 'new' : 'old');
    if (menu === 'old' || menu === 'mixed') biryaniPlate(g, mx + mw * 0.3, my + mh * 0.55, 0.9); else burger(g, mx + mw * 0.3, my + mh * 0.55, 0.8);
    if (menu === 'old') handi(g, mx + mw * 0.72, my + mh * 0.8, 0.5, t, { steam: false }); else if (menu === 'mixed') firni(g, mx + mw * 0.72, my + mh * 0.75, 1.0); else pasta(g, mx + mw * 0.72, my + mh * 0.58, 0.9);
    if (md > 0.5) glow(g, mx + mw / 2, my + mh / 2, mw * 0.7, NEON, 0.15);
    // lamps: old bulbs / new neon strip
    if (md < 0.5) for (const i of [-1, 0, 1]) { const lx = CX + i * V(400, 340) - 40, ly = GY - V(820, 1160); seg(g, [[lx, ly - 400], [lx, ly]], 3, '#120c08'); circle(g, lx, ly + 16, 16, '#ffe0a0'); glow(g, lx, ly + 16, 200, M.practical, 0.4); }
    else { g.fillStyle = NEON; g.fillRect(-E.W, GY - V(880, 1220), E.W * 3, 10); glow(g, CX, GY - V(875, 1215), E.W, NEON, 0.15); }
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [mix(shade(M.floor, -0.05), '#3a4048', md), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2); FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.22)', 0.08); });
  if (md > 0.5) veil(g, NEON, 0.04);
  return { GY, CX, M, md };
}
function veil(g, c, a) { g.save(); g.fillStyle = alpha(c, a); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); }
