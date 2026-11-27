// sets/sets.js — Dhaka in the rain (street, tea stall), office front, bosti (slum), Kashem's room, village (flashback).
import { E, V, mood, layer, rr, seg, circle, linGrad, radGrad, glow, alpha, shade, mix, rng, poly } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { palm, banana, hut, paddy, teaStall, lantern, fireflies, chouki } from '../_lib.js';

export const GYf = () => E.H * 0.68;
const sky = (g, M, y) => { g.fillStyle = linGrad(g, 0, -E.H, 0, y, M.sky); g.fillRect(-E.W, -E.H, E.W * 3, y + E.H + 4); };
const rainy = (o) => o.rain !== false;

// ---------- street: Dhaka lane, signboards, wires; o.mood ('storm' = rainy morning, 'day', 'dusk', 'night'), o.puddles ----------
export function street(g, t, cam, o = {}) {
  const M = mood(o.mood || 'storm'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.15, (g) => { sky(g, M, GY); if (o.mood === 'dusk' || o.mood === 'golden') FX.sun(g, CX - 200, GY - 900, 50, '#fff0d8', M.key, 3); FX.clouds(g, { y: GY - 1100, count: 6, h: 180, a: 0.18, color: M.fog }); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - 120, w: E.W * 3, maxH: 900, color: shade(M.wall, -0.25), windowColor: alpha(M.practical, 0.6), seed: 21 }));
  layer(g, cam, 0.6, (g) => {
    const cols = ['#8a6a5a', '#5a7a8a', '#9a7a5a', '#7a6a8a', '#6a8a7a'];
    for (let i = 0; i < 7; i++) { const x = -700 + i * 340, h = 680 + (i % 3) * 170; FX.facade(g, { x, y: GY - 40 - h, w: 320, h, color: shade(mix(cols[i % 5], M.wall, 0.45), -0.05), win: M.practical, dark: shade(M.wall, -0.45), cols: 3, rows: 6, seed: i + 3 });
      rr(g, x + 26, GY - 300, 268, 72, 6); g.fillStyle = ['#c8302a', '#2f8a4a', '#e8b030', '#3a6ea5', '#8a3a8a'][i % 5]; g.fill(); rr(g, x + 46, GY - 280, 160, 12, 4); g.fillStyle = alpha('#fff', 0.7); g.fill(); rr(g, x + 46, GY - 260, 110, 8, 4); g.fill();
      rr(g, x + 40, GY - 200, 240, 160, 4); g.fillStyle = shade(M.wall, -0.5); g.fill(); for (let k = 0; k < 8; k++) { g.fillStyle = alpha('#000', 0.25); g.fillRect(x + 40, GY - 200 + k * 20, 240, 3); } }
    g.strokeStyle = alpha('#0a0a10', 0.85); g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-E.W, GY - 780 + k * 18); g.quadraticCurveTo(CX, GY - 690 + k * 24, E.W * 2, GY - 790 + k * 16); g.stroke(); }
    for (const x of [-260, 520, 1300]) { seg(g, [[x, GY - 40], [x, GY - 840]], 14, '#2a2630'); for (let k = 0; k < 3; k++) seg(g, [[x - 40, GY - 800 + k * 26], [x + 40, GY - 800 + k * 26]], 5, '#2a2630'); }
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 700, [shade(M.road, 0.15), shade(M.road, -0.4)]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H);
    g.fillStyle = shade(M.road, 0.25); g.fillRect(-E.W, GY - 52, E.W * 3, 16);
    if (rainy(o)) { const R = rng(4); for (let i = 0; i < 9; i++) { const px = R() * E.W * 1.6 - E.W * 0.3, py = GY + 30 + R() * 500, w = 120 + R() * 220; g.fillStyle = alpha(M.sky[2] || M.key, 0.25); g.beginPath(); g.ellipse(px, py, w, w * 0.12, 0, 0, 7); g.fill(); for (let k = 0; k < 2; k++) { const u = ((t * 0.9 + i * 0.37 + k * 0.5) % 1); g.strokeStyle = alpha('#ffffff', 0.35 * (1 - u)); g.lineWidth = 1.5; g.beginPath(); g.ellipse(px + (k - 0.5) * w * 0.5, py, 10 + u * 50, (10 + u * 50) * 0.25, 0, 0, 7); g.stroke(); } } }
  });
  return { GY, CX, M };
}
export function rainFX(g, t, o = {}) { FX.rain(g, t, { count: o.count || 320, a: o.a ?? 0.3, angle: 0.12, color: '#c8d8f0' }); }

// ---------- tea corner: street + Majid's tea stall in front ----------
export function teaCorner(g, t, cam, o = {}) {
  const r = street(g, t, cam, { ...o, mood: o.mood || 'storm' });
  layer(g, cam, 0.92, (g) => teaStall(g, r.CX + (o.stallX ?? 180), r.GY + 10, 1.0, r.M, t));
  return r;
}

// ---------- office: glass tower front, lobby doors, steps ----------
export function office(g, t, cam, o = {}) {
  const M = mood(o.mood || 'storm'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => sky(g, M, GY));
  layer(g, cam, 0.5, (g) => {
    rr(g, CX - 520, GY - 1500, 1040, 1460, 0); g.fillStyle = shade(M.wall, 0.05); g.fill();
    for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) { rr(g, CX - 490 + c * 166, GY - 1460 + r * 110, 150, 92, 2); g.fillStyle = (r * 7 + c * 3) % 5 === 0 ? alpha(M.practical, 0.7) : alpha(mix(M.sky[1], '#8ab0d0', 0.5), 0.55); g.fill(); }
    rr(g, CX - 260, GY - 360, 520, 320, 4); g.fillStyle = alpha('#cfe4f0', 0.35); g.fill(); g.strokeStyle = shade(M.wall, -0.4); g.lineWidth = 10; g.stroke(); seg(g, [[CX, GY - 360], [CX, GY - 40]], 8, shade(M.wall, -0.4)); glow(g, CX, GY - 200, 400, M.practical, 0.25);
    rr(g, CX - 300, GY - 420, 600, 50, 6); g.fillStyle = shade(M.wall, -0.35); g.fill();
  });
  layer(g, cam, 0.85, (g) => { for (let k = 0; k < 3; k++) { g.fillStyle = shade(M.floor, 0.15 - k * 0.08); g.fillRect(CX - 360 - k * 40, GY - 40 + k * 26, 720 + k * 80, 28); } g.fillStyle = linGrad(g, 0, GY + 38, 0, GY + 700, [shade(M.road, 0.1), shade(M.road, -0.4)]); g.fillRect(-E.W, GY + 38, E.W * 3, E.H); });
  return { GY, CX, M };
}

// ---------- bosti: row of tin shacks, clothesline, narrow lane ----------
export function bosti(g, t, cam, o = {}) {
  const M = mood(o.mood || 'day'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { sky(g, M, GY - 400); FX.clouds(g, { y: GY - 1200, count: 5, h: 140, a: 0.2, color: '#ffffff' }); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W, y: GY - 420, w: E.W * 3, maxH: 600, color: shade(M.wall, -0.1), windowColor: alpha(M.practical, 0.3), seed: 33 }));
  layer(g, cam, 0.6, (g) => {
    const R = rng(12), tins = ['#8a8f99', '#9a7a5a', '#7a8a9a', '#a8885a', '#6a7a6a'];
    for (let i = 0; i < 6; i++) { const x = -560 + i * 330, w = 310, h = 380 + R() * 80, c = mix(tins[i % 5], M.wall, 0.3);
      rr(g, x, GY - 40 - h, w, h, 0); g.fillStyle = c; g.fill(); g.strokeStyle = alpha(shade(c, -0.35), 0.6); g.lineWidth = 2; for (let k = 0; k < w; k += 18) { g.beginPath(); g.moveTo(x + k, GY - 40 - h); g.lineTo(x + k, GY - 40); g.stroke(); }
      poly(g, [[x - 20, GY - 40 - h], [x + w + 20, GY - 40 - h], [x + w, GY - 70 - h], [x, GY - 70 - h]], shade(c, -0.25));
      rr(g, x + 110, GY - 260, 90, 220, 3); g.fillStyle = i % 2 ? alpha(M.practical, 0.6) : shade(c, -0.5); g.fill();
      rr(g, x + 230, GY - 300, 54, 54, 3); g.fillStyle = shade(c, -0.45); g.fill(); }
    g.strokeStyle = '#3a3030'; g.lineWidth = 2; g.beginPath(); g.moveTo(-E.W, GY - 520); g.quadraticCurveTo(CX, GY - 470, E.W * 2, GY - 520); g.stroke();
    const clothes = ['#c8302a', '#3a6ea5', '#f2c21a', '#2f8a4a', '#e8e4dc', '#8a3a8a']; for (let i = 0; i < 10; i++) { const x = -300 + i * 180, y = GY - 505 + Math.sin(i) * 6, sw = Math.sin(t * 2 + i) * 4; poly(g, [[x, y], [x + 70, y], [x + 64 + sw, y + 90], [x + 6 + sw, y + 90]], clothes[i % 6]); }
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 700, [shade('#7a6a5a', 0), shade('#4a3a30', -0.2)]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H); seg(g, [[-E.W, GY + 80], [E.W * 2, GY + 80]], 18, alpha('#3a4a5a', 0.5)); });
  return { GY, CX, M };
}

// ---------- room: Kashem's one-room home at night; window, chouki, hanging lantern bulb ----------
export function room(g, t, cam, o = {}) {
  const M = mood(o.mood || 'night'), GY = GYf(), CX = E.W / 2, wall = mix('#8a7a5a', M.wall, 0.45);
  layer(g, cam, 0.4, (g) => {
    g.fillStyle = wall; g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    g.strokeStyle = alpha(shade(wall, -0.3), 0.5); g.lineWidth = 2; for (let x = -E.W; x < E.W * 2; x += 22) { g.beginPath(); g.moveTo(x, -E.H); g.lineTo(x, GY); g.stroke(); }
    FX.windowFrame(g, { x: CX + 120, y: GY - 760, w: 300, h: 300, cols: 1, rows: 1, frame: shade(wall, -0.5), bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, o.dawn ? mood('dusk').sky : M.sky); g.fillRect(x, y, w, h); if (!o.dawn) { FX.stars(g, t, { area: [x, y, w, h], count: 25 }); FX.moon(g, x + w * 0.65, y + h * 0.3, 22); } for (let i = 1; i < 5; i++) seg(g, [[x + i * w / 5, y], [x + i * w / 5, y + h]], 5, shade(wall, -0.5)); });
    seg(g, [[CX - 200, -300], [CX - 200, GY - 820]], 3, '#2a2420'); circle(g, CX - 200, GY - 800, 18, '#fff4c8'); glow(g, CX - 200, GY - 800, 500, M.practical, 0.45);
    for (let i = 0; i < 4; i++) { rr(g, CX - 560 + i * 40, GY - 560, 30, 46, 4); g.fillStyle = ['#a85a3a', '#c8a040', '#5a8a6a', '#8a8f99'][i]; g.fill(); } g.fillStyle = shade(wall, -0.45); g.fillRect(CX - 580, GY - 514, 200, 10);
  });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 600, [shade('#6a5040', -0.1), shade('#3a2a20', -0.2)]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H); if (o.chouki !== false) chouki(g, CX - 160, GY + 30, 560, M); FX.pool(g, CX - 200, GY + 20, 600, 100, M.practical, 0.25); });
  return { GY, CX, M };
}

// ---------- village (father's memory): golden paddy, palms, hut ----------
export function village(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = GYf(), CX = E.W / 2, HZ = GY - 260;
  layer(g, cam, 0.12, (g) => { sky(g, M, HZ + 20); FX.sun(g, CX + 220, HZ - 260, 60, '#fff6e0', M.key, 3); FX.clouds(g, { y: HZ - 700, count: 5, h: 120, a: 0.14, color: '#ffffff' }); });
  layer(g, cam, 0.3, (g) => { FX.hills(g, { y: HZ + 10, amp: 18, color: shade(M.grass, -0.35), seed: 4 }); for (let i = 0; i < 9; i++) palm(g, -200 + i * 190 + (i % 2) * 50, HZ + 10, 0.42 + (i % 3) * 0.08, shade(M.grass, -0.5), t, (i % 2 ? 0.3 : -0.2)); hut(g, CX - 330, HZ + 14, 0.45, M); });
  layer(g, cam, 0.8, (g) => paddy(g, t, HZ + 10, GY + 40, M, o));
  layer(g, cam, 0.9, (g) => { g.fillStyle = mix('#8a6a4a', M.floor, 0.3); g.beginPath(); g.moveTo(-E.W, GY - 14); g.lineTo(E.W * 2, GY - 14); g.lineTo(E.W * 2, GY + 70); g.lineTo(-E.W, GY + 70); g.fill(); });
  return { GY, CX, M, HZ };
}
