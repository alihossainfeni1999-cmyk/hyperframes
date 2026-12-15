// sets/sets.js — reusable locations: kitchen, lab, gut, hospital, void.
import { E, V, mood, layer, blurLayer, backdrop, rr, seg, circle, ring, linGrad, radGrad, glow, alpha, shade, mix, rng, poly } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { isolator } from '../_lib.js';

export const GYf = () => E.H * V(0.8, 0.68);

// ---------- kitchen: YOU's home, big window, morning/golden light ----------
export function kitchen(g, t, cam, o = {}) {
  const M = mood(o.mood || 'interiorWarm'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wx = CX - V(380, 300), wy = GY - V(640, 860), ww = V(760, 600), wh = V(420, 480);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 3, rows: 2, frame: shade(M.wall, -0.55), bar: 12 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h);
      FX.sun(g, x + w * 0.62, y + h * 0.55, 48, '#fff7e6', M.key, 4.5);
      FX.hills(g, { y: y + h * 0.86, amp: 26, color: alpha(shade(M.wall, -0.1), 0.85), seed: 3 });
      FX.skyline(g, { x, y: y + h, w, maxH: h * 0.32, color: alpha(shade(M.wall, -0.25), 0.8), windowColor: alpha(M.practical, 0.6), seed: 9 });
    });
    FX.godRays(g, CX + V(60, 40), GY - V(420, 600), { count: 9, angle: Math.PI * 0.62, spread: 0.6, len: 1100, a: 0.05, t });
    // shelves with jars
    for (const [sx, n] of [[CX - V(880, 520), 4], [CX + V(520, 330), 3]]) {
      g.fillStyle = shade(M.wall, -0.45); g.fillRect(sx, GY - V(520, 980), V(300, 220), 12);
      for (let i = 0; i < n; i++) { rr(g, sx + 20 + i * V(70, 52), GY - V(520, 980) - 60, 44, 60, 8); g.fillStyle = alpha(mix(M.practical, M.wall, 0.5), 0.6); g.fill(); }
    }
    // hanging lamp
    seg(g, [[CX + V(560, 340), -200], [CX + V(560, 340), GY - V(640, 1040)]], 3, shade(M.wall, -0.6));
    poly(g, [[CX + V(510, 300), GY - V(600, 1000)], [CX + V(610, 380), GY - V(600, 1000)], [CX + V(580, 360), GY - V(640, 1040)], [CX + V(540, 320), GY - V(640, 1040)]], shade(M.wall, -0.6));
    glow(g, CX + V(560, 340), GY - V(590, 990), 160, M.practical, 0.45);
  });
  layer(g, cam, 0.75, (g) => {
    FX.counter(g, { x: CX - V(980, 560), y: GY - 30, w: V(520, 300), h: 110, color: shade(M.wall, -0.45), top: shade(M.wall, -0.2), doors: 3 });
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 600, [shade(M.floor, 0.12), M.dark]); g.fillRect(-E.W, GY - 30, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 30, GY + 600, 'rgba(0,0,0,.2)', 0.07);
    FX.pool(g, CX + V(40, 20), GY + 20, 520, 80, M.key, 0.2);
  });
  return { GY, CX, M };
}
export function kTable(g, x, GY, M, w = 300) {
  const top = GY - 112; rr(g, x - w / 2, top, w, 14, 5); g.fillStyle = shade(M.wall, -0.5); g.fill();
  seg(g, [[x - w / 2 + 24, top + 10], [x - w / 2 + 34, GY]], 8, shade(M.wall, -0.6)); seg(g, [[x + w / 2 - 24, top + 10], [x + w / 2 - 34, GY]], 8, shade(M.wall, -0.6));
  return { top };
}
export function bowl(g, x, y, s = 1, color = '#e9e2d6') { g.fillStyle = color; g.beginPath(); g.moveTo(x - 44 * s, y - 30 * s); g.quadraticCurveTo(x, y + 18 * s, x + 44 * s, y - 30 * s); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 44 * s, y - 32 * s, 88 * s, 4 * s); }

// ---------- lab: cool night lab, window skyline, bench with isolator ----------
export function lab(g, t, cam, o = {}) {
  const M = mood(o.mood || 'interiorCool'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wx = CX - V(900, 480), wy = GY - V(640, 980), ww = V(560, 440), wh = V(380, 420);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, frame: shade(M.wall, -0.55), bar: 10, blinds: 10 }, (g, x, y, w, h) => {
      const N = mood('night'); g.fillStyle = linGrad(g, 0, y, 0, y + h, N.sky); g.fillRect(x, y, w, h);
      FX.stars(g, t, { area: [x, y, w, h * 0.5], count: 30 }); FX.moon(g, x + w * 0.7, y + h * 0.25, 22);
      FX.skyline(g, { x, y: y + h, w, maxH: h * 0.6, color: '#151a30', windowColor: alpha(N.practical, 0.8), seed: 14 });
    });
    for (const x of [-600, 0, 600, 1200, 1800]) { g.fillStyle = shade(M.wall, 0.15); g.fillRect(x, -120, 260, 14); glow(g, x + 130, -110, 240, M.key, 0.12); }
    // shelf of flasks
    const sx = CX + V(300, 150), sy = GY - V(560, 1000);
    g.fillStyle = shade(M.wall, -0.45); g.fillRect(sx, sy, V(520, 360), 12);
    for (let i = 0; i < 6; i++) { const fx = sx + 30 + i * V(80, 56); poly(g, [[fx, sy], [fx + 40, sy], [fx + 28, sy - 40], [fx + 28, sy - 70], [fx + 12, sy - 70], [fx + 12, sy - 40]], alpha(i % 2 ? '#7fd0d6' : M.practical, 0.35)); }
  });
  layer(g, cam, 0.7, (g) => {
    if (o.bench !== false) { FX.counter(g, { x: CX - V(700, 520), y: GY - 30, w: V(1400, 1040), h: 120, color: shade(M.wall, -0.5), top: shade(M.wall, -0.15), doors: 10 }); }
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 600, [shade(M.floor, 0.1), M.dark]); g.fillRect(-E.W, GY - 30, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 30, GY + 600, 'rgba(0,0,0,.25)', 0.07);
    FX.pool(g, CX, GY + 10, 520, 70, M.key, 0.16);
  });
  return { GY, CX, M, benchTop: GY - 158 };
}

// ---------- gut: inside the intestine, glowing pink-violet tunnel ----------
export function gut(g, t, cam, o = {}) {
  const M = mood('dusk'), CX = E.W / 2, CY = E.H * 0.5, R = rng(o.seed || 31);
  const deep = o.deep || '#1a0b1e', wall = o.wall || '#6a2a4e', hi = o.hi || '#ff9fb4';
  layer(g, cam, 0.2, (g) => {
    g.fillStyle = radGrad(g, CX, CY, 20, E.W * 0.9, [mix(hi, '#ffd59a', 0.4), wall, shade(wall, -0.5), deep]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    glow(g, CX, CY, 260, '#ffe2b8', 0.4);
  });
  // tunnel rings (folds) receding
  for (let k = 7; k >= 1; k--) {
    const d = 0.25 + k * 0.1, ph = ((t * 0.12 + k / 7) % 1);
    layer(g, cam, d, (g) => {
      const rad = lerp2(120, E.W * 0.75, Math.pow(1 - ph, 1.6)); g.strokeStyle = alpha(shade(wall, -0.35), 0.55 * (1 - ph)); g.lineWidth = 40 * (1 - ph) + 6;
      g.beginPath(); g.ellipse(CX, CY, rad, rad * 0.62, 0, 0, 7); g.stroke();
    });
  }
  // villi along top and bottom edges
  layer(g, cam, 0.8, (g) => {
    for (const side of [-1, 1]) for (let i = -4; i < 28; i++) {
      const x = i * 90 + R() * 40, h = 120 + R() * 80, base = side < 0 ? -40 : E.H + 40, sway = Math.sin(t * 1.2 + i) * 10;
      const tip = base - side * h * 1.6;
      g.fillStyle = linGrad(g, 0, base, 0, tip, [shade(wall, -0.3), mix(wall, hi, 0.3 + R() * 0.2)]); g.beginPath(); g.moveTo(x - 38, base); g.quadraticCurveTo(x + sway, tip, x + 38, base); g.fill();
    }
  });
  FX.dust(g, t, { count: 50, color: '#ffd0dc', a: 0.35, speed: 8 });
  return { CX, CY, M, wall, hi, deep };
}
const lerp2 = (a, b, k) => a + (b - a) * k;

// ---------- hospital ward at night ----------
export function hospital(g, t, cam, o = {}) {
  const M = mood('night'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wx = CX + V(160, 60), wy = GY - V(660, 980), ww = V(520, 420), wh = V(400, 400);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 2, frame: shade(M.wall, -0.55), bar: 10, blinds: 8 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h); FX.moon(g, x + w * 0.3, y + h * 0.3, 26);
      FX.skyline(g, { x, y: y + h, w, maxH: h * 0.55, color: '#121630', windowColor: alpha(M.practical, 0.8), seed: 22 });
    });
    FX.godRays(g, wx + ww * 0.3, wy + wh * 0.2, { count: 8, angle: Math.PI * 0.7, spread: 0.5, len: 900, a: 0.04, t });
    // curtain rail + curtain
    seg(g, [[-400, GY - V(760, 1140)], [CX - V(200, 100), GY - V(760, 1140)]], 6, shade(M.wall, -0.4));
    g.fillStyle = alpha(mix(M.wall, '#7fa0c8', 0.35), 0.9); g.beginPath(); g.moveTo(-400, GY - V(756, 1136));
    for (let i = 0; i <= 12; i++) { const x = lerp2(-400, CX - V(220, 120), i / 12); g.lineTo(x, GY - V(756, 1136) + (i % 2) * 10); }
    g.lineTo(CX - V(260, 140), GY - 20); g.lineTo(-400, GY - 20); g.closePath(); g.fill();
    // monitor
    FX.screen(g, { x: CX + V(720, 360), y: GY - V(440, 820), w: 170, h: 110, glowC: '#5fd39a', a: 0.25 }, (g, x, y, w, h) => { g.strokeStyle = '#5fd39a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, ph = (u * 3 - t * 0.8) % 1, k = ph > 0.45 && ph < 0.55 ? Math.sin((ph - 0.45) * 31.4) * 30 : 0; g.lineTo(x + 8 + u * (w - 16), y + h / 2 - k); } g.stroke(); });
  });
  layer(g, cam, 0.75, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 600, [shade(M.floor, 0.12), M.dark]); g.fillRect(-E.W, GY - 30, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 30, GY + 600, 'rgba(0,0,0,.25)', 0.07);
    FX.pool(g, CX + V(200, 80), GY + 10, 520, 70, M.key, 0.14);
  });
  return { GY, CX, M };
}
export function hBed(g, x, GY, M) { const top = GY - 120; g.fillStyle = shade(M.wall, -0.5); g.fillRect(x - 260, top, 520, 30); seg(g, [[x - 250, top], [x - 250, GY]], 10, shade(M.wall, -0.55)); seg(g, [[x + 250, top], [x + 250, GY]], 10, shade(M.wall, -0.55)); seg(g, [[x - 270, top - 120], [x - 270, GY]], 12, shade(M.wall, -0.4)); rr(g, x - 250, top - 22, 500, 26, 12); g.fillStyle = '#dfe6f4'; g.fill(); rr(g, x - 240, top - 46, 110, 32, 14); g.fillStyle = '#eef2fa'; g.fill(); return { top: top - 22 }; }

// ---------- void: dark space with a subtle glow floor ----------
export function voidSet(g, t, cam, o = {}) {
  const M = mood('void'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.2, (g) => { backdrop(g, ['#05070f', '#0c1226', '#111a33']); FX.stars(g, t, { area: [-E.W, -E.H, E.W * 3, E.H * 2], count: 160, color: '#c8d6ff' }); });
  layer(g, cam, 0.8, (g) => { glow(g, CX, GY + 20, 700, o.floorGlow || '#4a6aa0', 0.18); FX.fog(g, GY - 120, 260, '#2a3a66', 0.25); });
  return { GY, CX, M };
}

export { isolator };
