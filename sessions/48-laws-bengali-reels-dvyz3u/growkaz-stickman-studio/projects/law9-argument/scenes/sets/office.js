// sets/office.js — the Bengaluru software office: meeting room (dusk window), open-plan desks (day / dusk / night),
// the boss's cabin (morning), the city tower, plus shared props (plan diagram, folder, tablet, book, heart, shield, crown).
// Everything takes colours from mood()/S() so the style grade re-themes it.
import { E, V, S, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, text, FONTS, clamp, lerp, ease, prog, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawFigure, POSES, breathe } from '/engine/rig2d.js';

export const GYf = () => E.H * V(0.8, 0.68);
export const CXf = () => E.W / 2;
// global time of word i -> local time inside the shot
export const lw = (info, i) => (E.words[i]?.start ?? 0) - info.shot.start;

// ---------------------------------------------------------------- windows with a city view
function cityView(g, M, x, y, w, h, seed = 3, o = {}) {
  g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h);
  if (o.sun) FX.sun(g, x + w * o.sun[0], y + h * o.sun[1], 46, '#fff3dc', M.key, 4);
  if (o.moon) FX.moon(g, x + w * 0.75, y + h * 0.18, 26);
  if (o.stars) FX.stars(g, 0, { area: [x, y, w, h * 0.5], count: 40, seed });
  FX.skyline(g, { x: x - 40, y: y + h * 0.55, w: w + 80, minH: h * 0.12, maxH: h * 0.42, color: mix(M.sky[0], M.dark, 0.55), windowColor: alpha(M.practical, o.lit ?? 0.5), lit: o.lit ?? 0.25, seed });
}

// ---------------------------------------------------------------- the plan diagram (3 boxes -> arrows)
// o: {p: draw-on 0..1, changed: 0..1 (boxes 2&3 swap + turn gold), cross: 0..1, color, gold, lw}
export function planDiagram(g, x, y, w, h, o = {}) {
  const ui = S().ui, col = o.color || ui.cream, gold = o.gold || ui.gold, p = o.p ?? 1, ch = o.changed ?? 0, lwid = o.lw || Math.max(3, w * 0.012);
  const bw = w * 0.24, bh = h * 0.34, cy = y + h * 0.5;
  const xs = [x + w * 0.04, x + w * 0.38, x + w * 0.72];
  const order = [0, lerp(1, 2, ch), lerp(2, 1, ch)];          // boxes 2 & 3 trade places
  const icon = (k, bx, by, c) => {
    if (k === 0) { for (let i = 0; i < 3; i++) seg(g, [[bx + bw * 0.25, by + bh * (0.3 + i * 0.2)], [bx + bw * 0.75, by + bh * (0.3 + i * 0.2)]], lwid, c); }
    else if (k === 1) { ring(g, bx + bw / 2, by + bh / 2, bh * 0.26, lwid, c); seg(g, [[bx + bw / 2, by + bh / 2], [bx + bw / 2 + bh * 0.16, by + bh * 0.36]], lwid, c); }
    else { poly(g, [[bx + bw * 0.3, by + bh * 0.7], [bx + bw * 0.5, by + bh * 0.28], [bx + bw * 0.7, by + bh * 0.7]], alpha(c, 0.9)); }
  };
  for (let k = 0; k < 3; k++) {
    const a = clamp(p * 3 - k); if (a <= 0) continue;
    const bx = lerp(xs[0], xs[2], order[k] / 2), by = cy - bh / 2 - (k > 0 ? Math.sin(Math.PI * ch) * bh * 0.6 * (k === 1 ? 1 : -1) : 0);
    const c = k > 0 ? mix(col, gold, ch) : col;
    g.save(); g.globalAlpha *= a; rr(g, bx, by, bw, bh, bh * 0.15); g.strokeStyle = c; g.lineWidth = lwid; g.stroke();
    if (k > 0 && ch > 0.5) glow(g, bx + bw / 2, by + bh / 2, bw * 0.9, gold, 0.25 * ch);
    icon(k, bx, by, c); g.restore();
  }
  for (let k = 0; k < 2; k++) {
    const a = clamp(p * 3 - k - 0.6); if (a <= 0) continue;
    const x0 = xs[k] + bw + w * 0.015, x1 = xs[k + 1] - w * 0.015, xe = lerp(x0, x1, a);
    seg(g, [[x0, cy], [xe, cy]], lwid, alpha(col, 0.85));
    if (a > 0.95) poly(g, [[x1, cy], [x1 - lwid * 3, cy - lwid * 2.2], [x1 - lwid * 3, cy + lwid * 2.2]], alpha(col, 0.85));
  }
  const cr = o.cross ?? 0;
  if (cr > 0) {
    const red = ui.accent, k1 = clamp(cr * 2), k2 = clamp(cr * 2 - 1), m = w * 0.06;
    seg(g, [[x + m, y + m], [lerp(x + m, x + w - m, k1), lerp(y + m, y + h - m, k1)]], lwid * 3.2, red);
    if (k2 > 0) seg(g, [[x + w - m, y + m], [lerp(x + w - m, x + m, k2), lerp(y + m, y + h - m, k2)]], lwid * 3.2, red);
    glow(g, x + w / 2, y + h / 2, w * 0.5, red, 0.25 * cr);
  }
}

// ---------------------------------------------------------------- MEETING ROOM (dusk, big window behind)
// chars: [{of, x, pose, expr, facing, talk, look, standing, prop, blink, seed}]
// meeting framing: every meeting camera is pushed in 1.3x (vertical) so seated people fill the frame
export const meetCam = (cam) => ({ ...cam, z: (cam.z ?? 1) * V(1, 1.3), y: (cam.y ?? 0) + V(0, 45) });
export function meeting(g, t, cam, o = {}) {
  cam = meetCam(cam);
  const M = mood(o.mood || 'dusk'), GY = GYf(), CX = CXf();
  const wall = shade(M.wall, -0.3), wallDark = shade(M.wall, -0.6);
  layer(g, cam, 0.5, (g) => {
    backdrop(g, [shade(wall, 0.05), wall, wallDark]);
    // floor-to-ceiling window wall on the right, screen on the left
    const wy = GY - V(560, 900), wh = V(520, 820);
    for (let i = 0; i < 3; i++) {
      const wx = CX + V(120, 60) + i * V(300, 330);
      FX.windowFrame(g, { x: wx, y: wy, w: V(280, 310), h: wh, cols: 2, rows: 2, frame: wallDark, bar: 8, blinds: 0 }, (g, x, y, w, h) => cityView(g, M, x, y, w, h, 5 + i, { sun: i === 1 ? [0.4, 0.62] : null, lit: 0.35 }));
    }
    FX.godRays(g, CX + V(560, 470), wy + wh * 0.6, { angle: Math.PI * 0.72, spread: 0.6, len: V(1500, 1700), color: M.key, a: 0.07, t });
    // projector screen on the left wall
    const sx = CX - V(900, 840), sw = V(660, 700), sh = V(330, 360), sy = GY - V(620, 900);
    FX.screen(g, { x: sx, y: sy, w: sw, h: sh, bg: shade(M.dark, -0.2), glowC: M.practical, a: 0.12 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, [shade(M.dark, 0.15), shade(M.dark, -0.1)]); g.fillRect(x, y, w, h);
      planDiagram(g, x + w * 0.06, y + h * 0.12, w * 0.88, h * 0.76, { p: o.planP ?? 1, changed: o.planChanged ?? 0, cross: o.planCross ?? 0, color: mix(M.practical, '#ffffff', 0.4) });
    });
    // ceiling lamps
    for (const i of [-2, -1, 0, 1, 2]) { const lx = CX + i * V(420, 380), ly = GY - V(760, 1060); rr(g, lx - 50, ly, 100, 10, 5); g.fillStyle = M.practical; g.fill(); glow(g, lx, ly + 10, 160, M.practical, 0.25); }
  });
  layer(g, cam, 0.85, (g) => {   // floor
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.05), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.25)', 0.08);
    FX.pool(g, CX + V(450, 380), GY + 30, 520, 50, M.key, 0.18);
  });
  const rim = { color: M.rim, dir: [0.7, -0.6], w: 5 }, s = o.s ?? V(1.5, 2.5);
  layer(g, cam, 1, (g) => {
    const tableTop = GY - 108 * s;
    for (const c of o.chars || []) {
      const standing = c.standing;
      if (!standing) { g.save(); g.translate(c.x, 0); g.scale(c.facing || 1, 1); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore(); }
      drawFigure(g, { x: c.x, y: GY, s, facing: c.facing || 1, outfit: c.of, pose: breathe(c.pose || POSES.sit, t, 1, c.seed || 0), expr: c.expr || 'neutral',
        talk: c.talk || 0, look: c.look, prop: c.prop, rim: { ...rim, dir: [c.facing === -1 ? 0.7 : 0.7, -0.6] }, shadow: !!standing, blink: (t + (c.seed || 0)) % 3.3 > 3.18, alpha: c.alpha });
    }
    if (o.table !== false) {   // long table (slab + apron + legs) across the laps of seated people
      const tx0 = (o.tableX ?? [CX - V(1100, 760), CX + V(1500, 1300)]);
      for (let lx = tx0[0] + 60; lx < tx0[1]; lx += 420) { seg(g, [[lx, tableTop], [lx, GY]], 12, shade(M.dark, -0.25)); }
      g.fillStyle = shade(M.dark, -0.15); g.fillRect(tx0[0], tableTop, tx0[1] - tx0[0], 34);
      rr(g, tx0[0] - 10, tableTop - 14, tx0[1] - tx0[0] + 20, 18, 8); g.fillStyle = shade(M.wall, -0.1); g.fill();
      g.fillStyle = alpha(M.key, 0.35); g.fillRect(tx0[0], tableTop - 14, tx0[1] - tx0[0], 3);
      for (const c of o.cups || []) { rr(g, c - 12, tableTop - 40, 24, 26, 4); g.fillStyle = '#e8e2d8'; g.fill(); }
      for (const n of o.laptops || []) { poly(g, [[n - 46, tableTop - 14], [n + 46, tableTop - 14], [n + 40, tableTop - 74], [n - 40, tableTop - 74]], shade(M.dark, -0.3)); glow(g, n, tableTop - 44, 70, M.practical, 0.15); }
    }
    o.extra?.(g, GY, M, s);
  });
  FX.dust(g, t, { count: 45, color: M.practical, a: o.frozen ? 0.6 : 0.35, speed: o.frozen ? 0 : 14 });
  return { GY, CX, M, s };
}

// ---------------------------------------------------------------- OPEN-PLAN DESK (mood: interiorWarm | dusk | night)
export function deskArea(g, t, cam, o = {}) {
  const M = mood(o.mood || 'interiorWarm'), GY = GYf(), CX = CXf(), night = o.mood === 'night';
  const wall = shade(M.wall, night ? -0.45 : -0.3), wallDark = shade(M.wall, -0.65);
  layer(g, cam, 0.15, (g) => { backdrop(g, M.sky); });
  layer(g, cam, 0.5, (g) => {
    g.fillStyle = wall; g.fillRect(-E.W * 2, -E.H, E.W * 5, GY + E.H);
    const wy = GY - V(620, 1000), wh = V(560, 880);
    for (let i = -2; i <= 2; i++) {
      const wx = CX - V(160, 150) + i * V(340, 340);
      FX.windowFrame(g, { x: wx, y: wy, w: V(320, 320), h: wh, cols: 2, rows: 3, frame: wallDark, bar: 8, blinds: night ? 0 : 8 }, (g, x, y, w, h) => cityView(g, M, x, y, w, h, 20 + i, { stars: night, moon: night && i === 1, sun: !night && i === 1 && o.mood === 'dusk' ? [0.5, 0.7] : null, lit: night ? 0.6 : 0.2 }));
    }
    if (!night) FX.godRays(g, CX + V(200, 180), wy + wh * 0.4, { angle: Math.PI * 0.62, spread: 0.7, len: V(1400, 1600), color: M.key, a: 0.06, t });
    // empty desks in the back
    for (let i = -3; i <= 3; i++) { const dx = CX + i * V(380, 330) + 160; g.fillStyle = shade(M.dark, -0.1); g.fillRect(dx - 90, GY - V(200, 220), 180, 10); seg(g, [[dx - 80, GY - V(200, 220)], [dx - 80, GY - 60]], 6, shade(M.dark, -0.1)); rr(g, dx - 30, GY - V(260, 280), 60, 48, 4); g.fillStyle = shade(M.dark, -0.2); g.fill(); if (night && i === 2) glow(g, dx, GY - V(240, 256), 40, M.practical, 0.2); }
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, night ? -0.3 : -0.05), shade(M.dark, -0.35)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.25)', 0.08);
  });
  return { GY, CX, M };
}
// a desk with 1–2 monitors, returns monitor rect(s); content(g,x,y,w,h) draws on the main screen
export function workDesk(g, x, GY, s, M, o = {}) {
  const top = GY - 150 * s, glowC = o.glowC || M.practical;
  g.fillStyle = shade(M.dark, -0.2); g.fillRect(x - 210 * s, top, 420 * s, 14 * s); seg(g, [[x - 190 * s, top], [x - 190 * s, GY]], 8 * s, shade(M.dark, -0.2)); seg(g, [[x + 190 * s, top], [x + 190 * s, GY]], 8 * s, shade(M.dark, -0.2));
  const mons = [];
  const n = o.monitors ?? 2;
  for (let i = 0; i < n; i++) {
    const mw = 150 * s, mh = 96 * s, mx = x - (n === 2 ? (i === 0 ? 170 : 10) : 80) * s, my = top - 128 * s;
    seg(g, [[mx + mw / 2, my + mh], [mx + mw / 2, top]], 6 * s, shade(M.dark, -0.3));
    FX.screen(g, { x: mx, y: my, w: mw, h: mh, bg: shade(M.dark, -0.1), glowC, a: o.glowA ?? 0.3 }, (g, X, Y, W, H) => {
      g.fillStyle = linGrad(g, 0, Y, 0, Y + H, [mix(glowC, M.dark, 0.6), mix(glowC, M.dark, 0.85)]); g.fillRect(X, Y, W, H);
      if (i === 0 && o.content) o.content(g, X, Y, W, H); else codeLines(g, X, Y, W, H, o.t || 0, glowC, 9 + i);
    });
    mons.push([mx, my, mw, mh]);
  }
  return { top, mons };
}
export function codeLines(g, x, y, w, h, t, c, seed = 9) {
  const r = rng(seed); const n = 7, scroll = (t * 14) % (h / n);
  for (let i = -1; i < n + 1; i++) { const yy = y + i * (h / n) + h / n / 2 - scroll; const ind = Math.floor(r() * 3) * w * 0.07; seg(g, [[x + w * 0.08 + ind, yy], [x + w * 0.08 + ind + w * (0.2 + r() * 0.5), yy]], Math.max(2, h * 0.04), alpha(i % 3 === 0 ? '#ffffff' : c, 0.7)); }
}

// ---------------------------------------------------------------- THE BOSS'S CABIN (golden morning)
export function cabin(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = GYf(), CX = CXf();
  const wall = shade(M.wall, -0.25), wallDark = shade(M.wall, -0.6);
  layer(g, cam, 0.5, (g) => {
    backdrop(g, [shade(wall, 0.05), wall, wallDark]);
    const wx = CX - V(380, 330), wy = GY - V(640, 980), ww = V(760, 660), wh = V(560, 820);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 3, rows: 2, frame: wallDark, bar: 10, blinds: 0 }, (g, x, y, w, h) => cityView(g, M, x, y, w, h, 31, { sun: [0.72, 0.45], lit: 0.1 }));
    FX.godRays(g, wx + ww * 0.72, wy + wh * 0.45, { angle: Math.PI * 0.6, spread: 0.8, len: V(1500, 1800), color: M.key, a: 0.09, t });
    // bookshelf + plant at the sides
    const bx = CX - V(980, 860); g.fillStyle = wallDark; g.fillRect(bx, GY - V(520, 700), 220, V(520, 700));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { g.fillStyle = shade(r % 2 ? M.practical : M.wall, -0.35 - (k % 3) * 0.08); g.fillRect(bx + 14 + k * 33, GY - V(500, 680) + r * V(120, 160), 24, V(90, 120)); }
    FX.tree(g, CX + V(820, 700), GY, 0.9, shade(M.dark, -0.2));
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.05), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.25)', 0.08); FX.pool(g, CX + V(150, 120), GY + 40, 600, 60, M.key, 0.22);
  });
  return { GY, CX, M };
}
export function bossDesk(g, x, GY, s, M) {
  const top = GY - 140 * s; g.fillStyle = shade(M.dark, -0.2); g.fillRect(x - 230 * s, top, 460 * s, GY - top);
  rr(g, x - 245 * s, top - 14 * s, 490 * s, 18 * s, 8 * s); g.fillStyle = shade(M.wall, -0.05); g.fill(); g.fillStyle = alpha(M.key, 0.4); g.fillRect(x - 240 * s, top - 14 * s, 480 * s, 3);
  rr(g, x + 120 * s, top - 44 * s, 70 * s, 30 * s, 4); g.fillStyle = '#e8e2d8'; g.fill();   // papers
  return top - 14 * s;
}

// ---------------------------------------------------------------- props
export function folder(g, x, y, w, rot = 0, o = {}) {
  const ui = S().ui, c = o.color || ui.gold, h = w * 0.72;
  g.save(); g.translate(x, y); g.rotate(rot);
  if (o.glowA) glow(g, 0, 0, w * 1.2, c, o.glowA);
  rr(g, -w / 2, -h / 2 - h * 0.1, w * 0.38, h * 0.2, 6); g.fillStyle = shade(c, -0.25); g.fill();
  rr(g, -w / 2, -h / 2, w, h, w * 0.04); g.fillStyle = shade(c, -0.1); g.fill();
  rr(g, -w / 2, -h / 2 + h * 0.12, w, h * 0.88, w * 0.04); g.fillStyle = c; g.fill();
  g.fillStyle = alpha('#ffffff', 0.25); g.fillRect(-w / 2 + 6, -h / 2 + h * 0.12 + 4, w - 12, 4);
  // star = "the project"
  const r = w * 0.13; g.fillStyle = shade(c, -0.45); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr2, h * 0.06 + Math.sin(a) * rr2); } g.closePath(); g.fill();
  g.restore();
}
// big insert hand + sleeve coming from a side (side = 1 from the right, -1 from the left)
export function sleeveHand(g, x, y, s, color, side = 1, rimC = '#ffc68a') {
  const ink = S().ink, far = E.W * 1.6 * side + E.W / 2;
  g.save(); g.translate(-4 * side, -5); seg(g, [[x + 40 * s * side, y + 20 * s], [far, y + 240 * s]], 72 * s, rimC); g.restore();
  seg(g, [[x + 40 * s * side, y + 20 * s], [far, y + 240 * s]], 70 * s, ink);
  seg(g, [[x + 160 * s * side, y + 70 * s], [far, y + 260 * s]], 100 * s, color);
  circle(g, x, y, 44 * s, ink); for (let i = 0; i < 4; i++) circle(g, x - 30 * s * side, y - 26 * s + i * 18 * s, 15 * s, ink);
}
export function tablet(g, x, y, w, M, content) {
  const h = w * 0.68; rr(g, x - w / 2 - 10, y - h / 2 - 10, w + 20, h + 20, 16); g.fillStyle = '#0c0c12'; g.fill();
  g.save(); rr(g, x - w / 2, y - h / 2, w, h, 6); g.clip(); g.fillStyle = linGrad(g, 0, y - h / 2, 0, y + h / 2, [shade(M.dark, 0.1), shade(M.dark, -0.2)]); g.fillRect(x - w / 2, y - h / 2, w, h);
  content?.(g, x - w / 2, y - h / 2, w, h); g.restore(); glow(g, x, y, w * 0.8, M.practical, 0.2);
}
export function heart(g, x, y, r, color, fill = 1) {
  g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, r * 0.35);
  g.bezierCurveTo(-r * 1.1, -r * 0.4, -r * 0.5, -r * 1.05, 0, -r * 0.45); g.bezierCurveTo(r * 0.5, -r * 1.05, r * 1.1, -r * 0.4, 0, r * 0.35 + r * 0.55);
  g.lineTo(0, r * 0.35); g.closePath();
  g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.3, 0, -r * 0.7, -r * 1.1, 0, -r * 0.45); g.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.3, 0, 0, r * 0.9); g.closePath();
  if (fill > 0) { g.fillStyle = alpha(color, fill); g.fill(); } g.lineWidth = r * 0.1; g.strokeStyle = color; g.stroke(); g.restore();
}
export function padlock(g, x, y, r, color, closedK = 1) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = r * 0.22; g.lineCap = 'round';
  g.beginPath(); g.arc(0, -r * 0.4 - (1 - closedK) * r * 0.5, r * 0.55, Math.PI, 0); g.lineTo(r * 0.55, -r * 0.1 - (1 - closedK) * r * 0.5); g.stroke();
  rr(g, -r * 0.85, -r * 0.2, r * 1.7, r * 1.3, r * 0.2); g.fillStyle = color; g.fill(); circle(g, 0, r * 0.35, r * 0.18, S().ink); g.restore();
}
export function crown(g, x, y, w, color) {
  const h = w * 0.62; poly(g, [[x - w / 2, y], [x - w / 2, y - h], [x - w / 4, y - h * 0.5], [x, y - h * 1.05], [x + w / 4, y - h * 0.5], [x + w / 2, y - h], [x + w / 2, y]], color);
  for (const k of [-0.5, 0, 0.5]) circle(g, x + k * w, y - h * (k === 0 ? 1.05 : 1), w * 0.06, '#fff4d0');
}
export function book(g, x, y, w, M, o = {}) {
  const ui = S().ui, h = w * 1.35, c = o.color || '#1a1a1e';
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  rr(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = c; g.fill(); g.fillStyle = shade(c, 0.25); g.fillRect(-w / 2, -h / 2, w * 0.07, h);
  g.strokeStyle = alpha(ui.gold, 0.8); g.lineWidth = 3; g.strokeRect(-w / 2 + w * 0.14, -h / 2 + h * 0.07, w * 0.78, h * 0.86);
  const lines = o.lines || ['THE', '48 LAWS', 'OF POWER'];
  lines.forEach((ln, i) => text(g, ln, w * 0.035, -h * 0.12 + i * w * 0.17, { size: w * (i === 1 ? 0.15 : 0.1), color: ui.gold, font: FONTS.ui, weight: 900, spacing: 2 }));
  g.restore();
}
export function speech(g, x, y, w, h, color, o = {}) {   // speech bubble with optional jagged (shouty) outline
  const tail = o.tail || [x - w * 0.2, y + h * 0.75];
  g.save(); g.globalAlpha *= o.a ?? 1; g.fillStyle = color;
  if (o.jag) { g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = i % 2 ? 0.8 : 1.05; g.lineTo(x + Math.cos(a) * w / 2 * r, y + Math.sin(a) * h / 2 * r); } g.closePath(); g.fill(); }
  else { rr(g, x - w / 2, y - h / 2, w, h, h * 0.45); g.fill(); }
  poly(g, [[x - w * 0.12, y + h * 0.3], [tail[0], tail[1]], [x + w * 0.05, y + h * 0.35]], color);
  if (o.str) text(g, o.str, x, y, { size: o.size || h * 0.5, color: o.ink || S().ink, font: FONTS.ui, weight: 900 });
  g.restore();
}
export function checkMark(g, x, y, r, color, p = 1) {
  const pts = [[x - r * 0.5, y], [x - r * 0.12, y + r * 0.4], [x + r * 0.6, y - r * 0.45]];
  const k1 = clamp(p * 2), k2 = clamp(p * 2 - 1);
  seg(g, [pts[0], [lerp(pts[0][0], pts[1][0], k1), lerp(pts[0][1], pts[1][1], k1)]], r * 0.22, color);
  if (k2 > 0) seg(g, [pts[1], [lerp(pts[1][0], pts[2][0], k2), lerp(pts[1][1], pts[2][1], k2)]], r * 0.22, color);
}
export function crossMark(g, x, y, r, color, p = 1) {
  const k1 = clamp(p * 2), k2 = clamp(p * 2 - 1);
  seg(g, [[x - r, y - r], [lerp(x - r, x + r, k1), lerp(y - r, y + r, k1)]], r * 0.22, color);
  if (k2 > 0) seg(g, [[x + r, y - r], [lerp(x + r, x - r, k2), lerp(y - r, y + r, k2)]], r * 0.22, color);
}
