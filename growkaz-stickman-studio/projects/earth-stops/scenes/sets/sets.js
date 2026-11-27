// sets/sets.js — Bangladeshi locations: village (paddy), street (Dhaka), ghat (river), courtyard (night), space.
import { E, V, mood, layer, blurLayer, rr, seg, circle, linGrad, radGrad, glow, alpha, shade, mix, rng, poly } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { palm, banana, hut, paddy, water, boat, lantern, fireflies, chouki } from '../_lib.js';

export const GYf = () => E.H * 0.68;
const sky = (g, M, y) => { g.fillStyle = linGrad(g, 0, -E.H, 0, y, M.sky); g.fillRect(-E.W, -E.H, E.W * 3, y + E.H + 4); };

// ---------- village: paddy field, palms, huts, sun low (golden). o.mood, o.dry, o.frozen, o.sunY ----------
export function village(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = GYf(), CX = E.W / 2, HZ = GY - 260;
  layer(g, cam, 0.12, (g) => {
    sky(g, M, HZ + 20);
    if (o.night) { FX.stars(g, t, { area: [-200, -400, E.W + 400, HZ + 300], count: 160 }); FX.moon(g, CX + 260, HZ - 820, 46); }
    else FX.sun(g, CX + (o.sunX ?? 220), HZ - (o.sunY ?? 260), o.sunR || 60, '#fff6e0', M.key, o.hot ? 6 : 3);
    FX.clouds(g, { y: HZ - 700, count: 5, h: 120, a: o.night ? 0.05 : 0.14, color: M.key });
  });
  layer(g, cam, 0.3, (g) => {
    FX.hills(g, { y: HZ + 10, amp: 18, color: shade(M.grass, -0.45), seed: 4 });
    for (let i = 0; i < 9; i++) palm(g, -200 + i * 190 + (i % 2) * 50, HZ + 10, 0.42 + (i % 3) * 0.08, shade(M.grass, -0.6), t, (i % 2 ? 0.3 : -0.2));
    hut(g, CX - 330, HZ + 14, 0.45, M, { lit: o.night });
  });
  layer(g, cam, 0.8, (g) => paddy(g, t, HZ + 10, GY + 40, M, o));
  layer(g, cam, 0.9, (g) => {
    // raised earthen path (aal) the cast stands on
    g.fillStyle = shade(mix('#7a5a3a', M.floor, 0.4), o.frozen ? 0.2 : 0); g.beginPath(); g.moveTo(-E.W, GY - 14); g.lineTo(E.W * 2, GY - 14); g.lineTo(E.W * 2, GY + 70); g.lineTo(-E.W, GY + 70); g.fill();
    if (o.frozen) { g.fillStyle = alpha('#eef6ff', 0.7); g.fillRect(-E.W, GY - 16, E.W * 3, 10); }
    FX.pool(g, CX, GY, 520, 70, o.night ? M.practical : M.key, 0.18);
  });
  return { GY, CX, M, HZ };
}

// ---------- street: Dhaka at dusk — buildings, signboards, wires, lamp posts ----------
export function street(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.15, (g) => { sky(g, M, GY); FX.sun(g, CX - 200, GY - 900, 50, '#fff0d8', M.key, 4); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - 120, w: E.W * 3, maxH: 900, color: shade(M.wall, -0.35), windowColor: alpha(M.practical, 0.7), seed: 21 }));
  layer(g, cam, 0.6, (g) => {
    const cols = ['#6a4a5a', '#4a5a6a', '#7a5a4a', '#5a4a6a'];
    for (let i = 0; i < 6; i++) { const x = -500 + i * 360, h = 700 + (i % 3) * 160; FX.facade(g, { x, y: GY - 40 - h, w: 330, h, color: shade(mix(cols[i % 4], M.wall, 0.5), -0.2), win: M.practical, dark: shade(M.wall, -0.5), cols: 3, rows: 6, seed: i + 3 });
      rr(g, x + 30, GY - 290, 270, 70, 6); g.fillStyle = ['#c8302a', '#2f8a4a', '#f2c21a', '#3a6ea5'][i % 4]; g.fill(); rr(g, x + 46, GY - 270, 180, 12, 4); g.fillStyle = alpha('#fff', 0.6); g.fill(); }
    g.strokeStyle = alpha('#0a0a10', 0.8); g.lineWidth = 2.5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-E.W, GY - 760 + k * 22); g.quadraticCurveTo(CX, GY - 680 + k * 26, E.W * 2, GY - 770 + k * 20); g.stroke(); }
    for (const x of [-200, 500, 1200]) { seg(g, [[x, GY - 40], [x, GY - 820]], 12, '#151220'); FX.lampPost(g, x + 40, GY - 40, 520, { light: M.practical }); }
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 700, [shade(M.road, 0.1), shade(M.road, -0.5)]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H);
    for (let x = -E.W; x < E.W * 2; x += 220) { g.fillStyle = alpha('#f2efe8', 0.35); g.fillRect(x, GY + 130, 110, 10); }
    FX.pool(g, CX, GY + 20, 600, 80, M.key, 0.15);
  });
  return { GY, CX, M };
}

// ---------- ghat: river bank at dusk with boats; o.mood='storm' for the flood ----------
export function ghat(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = GYf(), CX = E.W / 2, WY = GY - 180;
  layer(g, cam, 0.12, (g) => { sky(g, M, WY); if (o.mood !== 'storm') FX.sun(g, CX + 150, WY - 60, 60, '#fff0d8', M.key, 5); });
  layer(g, cam, 0.3, (g) => { for (let i = 0; i < 10; i++) palm(g, -300 + i * 170, WY + 4, 0.3 + (i % 3) * 0.05, shade(M.grass, -0.6), t * (o.mood === 'storm' ? 4 : 1), 0.2); FX.hills(g, { y: WY + 4, amp: 8, color: shade(M.grass, -0.55), seed: 7 }); });
  layer(g, cam, 0.55, (g) => { water(g, t, WY, M, { amp: o.mood === 'storm' ? 22 : 6 }); if (o.mood !== 'storm') FX.lensStreak(g, CX + 150, WY + 40, E.W * 1.2, M.key, 0.25, 3); boat(g, CX + 260, WY + 140, 0.7, t); });
  layer(g, cam, 0.9, (g) => {
    g.fillStyle = shade('#5a3a24', -0.25); g.fillRect(-E.W, GY - 24, E.W * 1.9, 30);              // bamboo jetty
    for (let x = -E.W; x < E.W * 0.9; x += 70) seg(g, [[x, GY], [x, GY + 300]], 10, shade('#5a3a24', -0.45));
    FX.pool(g, CX - 120, GY, 400, 60, M.key, 0.15);
  });
  return { GY, CX, M, WY };
}

// ---------- courtyard: night uthan — hut with lit door, lantern on a stool, chouki, banana trees, fireflies ----------
export function courtyard(g, t, cam, o = {}) {
  const M = mood('night'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { sky(g, M, GY - 300); FX.stars(g, t, { area: [-200, -500, E.W + 400, GY], count: 200 }); FX.moon(g, CX + 280, GY - 1100, 44); glow(g, CX + 280, GY - 1100, 220, '#dfe6ff', 0.2); });
  layer(g, cam, 0.35, (g) => { for (let i = 0; i < 6; i++) palm(g, -200 + i * 300, GY - 300, 0.6, '#0a1410', t, 0.2); });
  layer(g, cam, 0.6, (g) => {
    hut(g, CX - 140, GY - 60, 1.1, M, { lit: true });
    banana(g, CX + 400, GY - 40, 1.2, '#0c1a12', t);
    g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 500, [shade('#4a3a30', -0.3), shade('#2a2020', -0.4)]); g.fillRect(-E.W, GY - 60, E.W * 3, E.H);
  });
  layer(g, cam, 0.9, (g) => { if (o.chouki !== false) chouki(g, CX + 40, GY + 10, 520, M); lantern(g, CX + 330, GY - 10, 1.1, M, t); FX.pool(g, CX + 200, GY + 20, 520, 90, M.practical, 0.25); });
  fireflies(g, t, { area: [0, GY - 700, E.W, 700] });
  return { GY, CX, M };
}

// ---------- space: stars + soft nebula for globe shots ----------
export function space(g, t, cam, o = {}) {
  const M = mood('night');
  layer(g, cam, 0.1, (g) => {
    g.fillStyle = radGrad(g, E.W * 0.5, E.H * 0.45, 50, E.H * 0.9, [o.nebula || '#1a2a48', '#0a0f22', '#04060f']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    FX.stars(g, t, { area: [-300, -300, E.W + 600, E.H + 600], count: 320 });
    glow(g, E.W * 0.2, E.H * 0.2, 500, '#4a3a8a', 0.18); glow(g, E.W * 0.85, E.H * 0.8, 600, '#2a6a6a', 0.15);
  });
  return { M };
}
