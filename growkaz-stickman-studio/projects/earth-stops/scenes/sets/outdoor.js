// sets/outdoor.js — street (evening city), stormland (wrecked city in a storm), coast (night harbour city), rooftop (dusk).
import { E, V, mood, layer, backdrop, rr, linGrad, glow, alpha, shade, circle, poly, noise } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

const ground = () => E.H * V(0.8, 0.68);

// Evening city street: sky, skyline, facades with lit windows, lamp posts, trees, road.
export function street(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = ground(), CX = E.W / 2, wind = o.wind || 0;
  layer(g, cam, 0.15, (g) => { backdrop(g, M.sky); FX.sun(g, CX - V(380, 200), GY - V(330, 600), V(70, 80), '#fff3dc', M.key, 4); FX.clouds(g, { y: E.H * 0.12, color: '#ffe6c8', a: 0.1, seed: 4 }); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - V(170, 250), w: E.W * 3, minH: 80, maxH: V(320, 520), color: alpha(shade(M.wall, -0.2), 0.85), windowColor: alpha(M.practical, 0.6), lit: 0.3, seed: 31 }));
  layer(g, cam, 0.6, (g) => {
    const xs = [-900, -420, 60, 560, 1060, 1560, 2060];
    xs.forEach((x, i) => FX.facade(g, { x, y: GY - V(120, 180), w: 420, h: V(420, 640), color: shade(M.wall, -0.15 - (i % 2) * 0.08), win: M.practical, dark: shade(M.wall, -0.45), cols: 4, rows: V(3, 5), lit: 0.55, seed: 40 + i, door: i % 2 === 0 }));
    g.fillStyle = shade(M.floor, -0.15); g.fillRect(-E.W, GY - V(120, 180), E.W * 3, V(120, 180) + 4);
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 520, [M.road, M.dark]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H * 2);
    for (let x = -E.W; x < E.W * 2; x += 220) { rr(g, x, GY + 60, 110, 10, 5); g.fillStyle = alpha('#f2e6c8', 0.35); g.fill(); }
    for (const x of [-300, 420, 1180, 1900]) FX.lampPost(g, x, GY - 30, V(330, 420), { light: M.practical, a: 0.2 });
    for (const [x, s] of [[-80, 1.1], [820, 1.25], [1560, 1.05]]) { g.save(); g.translate(x, GY - 30); g.transform(1, 0, -0.25 * wind, 1, 0, 0); FX.tree(g, 0, 0, s, shade(M.dark, 0.05)); g.restore(); }
  });
  return { GY, CX, M };
}

// Storm-wrecked land: dark sky, lightning, bent trees, broken skyline, debris streaking east (to the right).
export function stormland(g, t, cam, o = {}) {
  const M = mood('storm'), GY = ground(), CX = E.W / 2, wind = o.wind ?? 1;
  layer(g, cam, 0.15, (g) => { backdrop(g, M.sky); const fl = (Math.sin(t * 9) > 0.93) ? 1 : 0; if (fl) { glow(g, E.W * 0.6, E.H * 0.2, E.W * 0.6, '#dfe6ff', 0.35); FX.lightning(g, { seed: 9 + Math.floor(t * 2), x1: E.W * 0.62, x2: E.W * 0.55, y2: GY - 200, a: 0.9 }); } FX.clouds(g, { y: E.H * 0.08, h: 220, color: '#0a0d1c', a: 0.5, count: 9, seed: 6 }); });
  layer(g, cam, 0.4, (g) => FX.skyline(g, { x: -E.W, y: GY - V(120, 200), w: E.W * 3, minH: 30, maxH: V(220, 360), color: shade(M.wall, -0.35), windowColor: alpha(M.practical, 0.15), lit: 0.05, seed: 77 }));
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 500, [shade(M.floor, 0.1), M.dark]); g.fillRect(-E.W, GY - 30, E.W * 3, E.H * 2);
    for (const [x, s] of [[-200, 1.2], [500, 1.0], [1300, 1.3], [2000, 1.1]]) { g.save(); g.translate(x, GY - 30); g.transform(1, 0, -0.55 * wind - 0.08 * Math.sin(t * 6 + x), 1, 0, 0); FX.tree(g, 0, 0, s, shade(M.dark, 0.05)); g.restore(); }
  });
  // debris and wind streaks flying to the right (east)
  FX.rain(g, t, { angle: -1.35, speed: 2600 * wind, len: 120, count: 200, a: 0.22, color: '#c8d4ff' });
  const r = (i) => noise(i * 7.3, 3) * 0.5 + 0.5;
  for (let i = 0; i < 26; i++) { const sp = 900 + r(i) * 900, x = ((r(i + 50) * E.W * 1.4 + t * sp * wind) % (E.W * 1.4)) - E.W * 0.2, y = GY - 40 - r(i + 9) * E.H * 0.6, s = 6 + r(i + 3) * 18, a = t * 6 + i;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = shade(M.dark, 0.2 + r(i + 1) * 0.2); g.fillRect(-s, -s * 0.4, s * 2, s * 0.8); g.restore(); }
  return { GY, CX, M };
}

// Coastal city at night with a giant wave (o.wave 0..1 = how far the wave has risen/advanced).
export function coast(g, t, cam, o = {}) {
  const M = mood('night'), GY = ground(), CX = E.W / 2, wave = o.wave || 0;
  layer(g, cam, 0.15, (g) => { backdrop(g, M.sky); FX.stars(g, t, { count: 80, seed: 8 }); FX.moon(g, E.W * 0.82, E.H * 0.16, 40); });
  layer(g, cam, 0.45, (g) => FX.skyline(g, { x: -E.W, y: GY - V(60, 120), w: E.W * 3, minH: 120, maxH: V(460, 700), color: shade(M.wall, -0.1), windowColor: alpha(M.practical, 0.9), lit: 0.5, seed: 91 }));
  layer(g, cam, 0.8, (g) => { g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 500, [M.road, M.dark]); g.fillRect(-E.W, GY - 60, E.W * 3, E.H * 2); for (const x of [-200, 500, 1200, 1900]) FX.lampPost(g, x, GY - 60, 300, { light: M.practical }); });
  if (wave > 0) { // the wave: a dark-blue wall with a foam crest, sweeping in from the left
    const front = -E.W * 0.3 + wave * E.W * 1.2, crestY = GY - V(260, 400) - wave * E.H * 0.55;
    g.save(); g.fillStyle = linGrad(g, 0, crestY, 0, GY + 200, ['#2c5a8a', '#123058', '#081428']); g.beginPath(); g.moveTo(-E.W, E.H * 2); g.lineTo(-E.W, crestY + 40);
    for (let x = -E.W; x <= front; x += 30) g.lineTo(x, crestY + Math.sin(x * 0.01 + t * 3) * 18 + (x > front - 300 ? (x - (front - 300)) * -0.15 : 0));
    g.quadraticCurveTo(front + 160, crestY - 40, front + 120, crestY + 140); g.lineTo(front + 40, E.H * 2); g.closePath(); g.fill();
    glow(g, front, crestY, 260, '#9fd0ff', 0.25); for (let i = 0; i < 40; i++) circle(g, front - i * 26 + Math.sin(i + t * 5) * 12, crestY + Math.cos(i * 1.7) * 14, 6 + (i % 4) * 3, alpha('#e8f4ff', 0.6));
    g.restore();
  }
  return { GY, CX, M };
}

// Rooftop at dusk with the city below and the first stars.
export function rooftop(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = ground(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.stars(g, t, { count: 90, seed: 14, area: [0, 0, E.W, E.H * 0.45] }); FX.sun(g, CX + V(420, 200), GY - V(120, 240), V(60, 70), '#fff1d8', M.key, 5); });
  layer(g, cam, 0.4, (g) => FX.skyline(g, { x: -E.W, y: GY - V(40, 80), w: E.W * 3, minH: 60, maxH: V(260, 420), color: shade(M.wall, -0.3), windowColor: alpha(M.practical, 0.85), lit: 0.45, seed: 55 }));
  layer(g, cam, 0.9, (g) => { g.fillStyle = linGrad(g, 0, GY - 20, 0, GY + 400, [shade(M.floor, -0.1), M.dark]); g.fillRect(-E.W, GY - 20, E.W * 3, E.H * 2); g.fillStyle = shade(M.dark, -0.2); g.fillRect(-E.W, GY - 60, E.W * 3, 14); for (let x = -E.W; x < E.W * 2; x += 120) g.fillRect(x, GY - 60, 10, 50); });
  return { GY, CX, M };
}
