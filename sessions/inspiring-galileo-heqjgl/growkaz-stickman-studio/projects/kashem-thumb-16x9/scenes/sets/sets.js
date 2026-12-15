// sets/sets.js — Dhaka in the rain (street, tea stall), office front, bosti (slum), Kashem's room, village (flashback).
import { E, V, mood, layer, rr, seg, circle, linGrad, radGrad, glow, alpha, shade, mix, rng, poly, text } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { palm, banana, hut, paddy, teaStall, lantern, fireflies, chouki } from '../_lib.js';

export const GYf = () => E.H * 0.68;
const sky = (g, M, y) => { g.fillStyle = linGrad(g, 0, -E.H, 0, y, M.sky); g.fillRect(-E.W, -E.H, E.W * 3, y + E.H + 4); };
const rainy = (o) => o.rain !== false;

// ---------- Dhaka building row: pastel 5–7 storeys, grilled windows, balconies, AC units, water tanks, shops with Bangla signboards ----------
const SIGNS = [['রহমান স্টোর', '#c8302a'], ['নিউ ফার্মেসি', '#1f8a5e'], ['মায়ের দোয়া হোটেল', '#e8a020'], ['আল-আমিন টেলিকম', '#2a6ab0'], ['বিসমিল্লাহ টি স্টল', '#8a3a8a'], ['সোনার বাংলা ক্লথ', '#c8302a'], ['ঢাকা ইলেকট্রনিক্স', '#2a6ab0']];
const PASTELS = ['#e8c8b0', '#f0dca0', '#bcd8c8', '#d8c0d8', '#f2e8d8', '#c8d4e8', '#e8b8a0'];
export function dhakaRow(g, t, GY, M, o = {}) {
  const R = rng(o.seed || 31), fog = o.fogAmt ?? 0.25, x0 = o.x0 ?? -900, n = o.count || 9;
  let x = x0;
  for (let i = 0; i < n; i++) {
    const w = 300 + Math.floor(R() * 4) * 30, floors = 5 + Math.floor(R() * 3), fh = 112, h = floors * fh + 170, top = GY - 40 - h;
    const wall = mix(PASTELS[i % PASTELS.length], M.fog, fog), dark = shade(wall, -0.35);
    rr(g, x, top, w, h, 0); g.fillStyle = wall; g.fill(); g.strokeStyle = shade(wall, -0.45); g.lineWidth = 2.5; g.stroke();
    g.fillStyle = alpha('#000', 0.08); g.fillRect(x + w - 26, top, 26, h);                          // side shade
    for (let k = 0; k < floors; k++) { g.fillStyle = alpha('#000', 0.05); g.fillRect(x, top + k * fh, w, 6); }      // floor slabs
    // rooftop: parapet, water tank, antenna
    rr(g, x - 6, top - 14, w + 12, 16, 2); g.fillStyle = shade(wall, -0.15); g.fill();
    if (R() < 0.8) { const tx = x + 30 + R() * (w - 120); rr(g, tx, top - 74, 64, 60, 8); g.fillStyle = '#2a2a30'; g.fill(); seg(g, [[tx + 4, top - 60], [tx + 60, top - 60]], 2, '#4a4a52'); }
    if (R() < 0.6) { const ax = x + w - 50; seg(g, [[ax, top - 14], [ax, top - 110]], 3, '#3a3a40'); seg(g, [[ax - 24, top - 90], [ax + 24, top - 90]], 3, '#3a3a40'); }
    // upper floors
    const cols = Math.max(2, Math.floor(w / 110)), cw = w / cols, balcony = R() < 0.55;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const wx = x + c * cw + cw * 0.18, wy = top + 30 + f * fh, ww = cw * 0.64, wh = fh * 0.56, lit = R() < (o.night ? 0.6 : 0.18);
      rr(g, wx, wy, ww, wh, 3); g.fillStyle = lit ? alpha(M.practical, 0.85) : mix('#3a4a5a', M.sky[1], 0.35); g.fill(); g.strokeStyle = dark; g.lineWidth = 2; g.stroke();
      g.strokeStyle = alpha('#2a2a30', 0.55); g.lineWidth = 1.6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(wx + (ww * k) / 5, wy); g.lineTo(wx + (ww * k) / 5, wy + wh); g.stroke(); }
      rr(g, wx - 4, wy + wh, ww + 8, 6, 2); g.fillStyle = shade(wall, -0.2); g.fill();          // sill
      if (balcony && c === 0) { rr(g, wx - 10, wy + wh - 26, ww + 20, 30, 2); g.fillStyle = shade(wall, 0.08); g.fill(); g.strokeStyle = dark; g.lineWidth = 1.6; g.stroke(); for (let k = 0; k < 8; k++) seg(g, [[wx - 6 + k * (ww + 12) / 7, wy + wh - 24], [wx - 6 + k * (ww + 12) / 7, wy + wh + 2]], 1.4, dark);
        if (R() < 0.6) { const cc = ['#c8302a', '#2a6ab0', '#f2c21a', '#1f8a5e'][Math.floor(R() * 4)]; poly(g, [[wx + 6, wy + wh - 26], [wx + 40, wy + wh - 26], [wx + 36, wy + wh + 10], [wx + 10, wy + wh + 10]], cc); } }
      if (!balcony && c === cols - 1 && R() < 0.5) { rr(g, wx + ww - 10, wy + wh + 8, 44, 28, 3); g.fillStyle = '#e8e8e4'; g.fill(); g.strokeStyle = '#8a8a8a'; g.lineWidth = 1.4; g.stroke(); for (let k = 0; k < 3; k++) seg(g, [[wx + ww - 4, wy + wh + 15 + k * 6], [wx + ww + 28, wy + wh + 15 + k * 6]], 1, '#a8a8a8'); }
    }
    // shop level: signboard + shutter
    const [label, sc] = SIGNS[(i + (o.signShift || 0)) % SIGNS.length], sy = GY - 40 - 170;
    rr(g, x + 10, sy, w - 20, 54, 4); g.fillStyle = mix(sc, M.fog, fog * 0.5); g.fill(); g.strokeStyle = '#1a1a1e'; g.lineWidth = 2.5; g.stroke();
    text(g, label, x + w / 2, sy + 28, { size: Math.min(34, (w - 40) / Math.max(4, label.length * 0.58)), color: '#ffffff', weight: 700 });
    rr(g, x + 20, sy + 62, w - 40, 108, 2); g.fillStyle = o.night || R() < 0.6 ? mix('#ffd890', M.practical, 0.3) : '#6a6e76'; g.fill();
    if (!o.night) { const open = 0.35 + R() * 0.4; g.fillStyle = '#8a8e96'; g.fillRect(x + 20, sy + 62, w - 40, 108 * (1 - open)); g.strokeStyle = alpha('#2a2a30', 0.35); g.lineWidth = 1.2; for (let k = 0; k < 108 * (1 - open); k += 8) { g.beginPath(); g.moveTo(x + 20, sy + 62 + k); g.lineTo(x + w - 20, sy + 62 + k); g.stroke(); } }
    for (let k = 0; k < 4; k++) { rr(g, x + 40 + k * (w - 80) / 4, sy + 140, (w - 80) / 5, 26, 3); g.fillStyle = ['#c8a060', '#d86a4a', '#5a8a5a', '#e8d8a0'][k]; g.fill(); }
    x += w + 8;
  }
}
function pole(g, x, GY, M) { seg(g, [[x, GY - 30], [x, GY - 900]], 16, '#6a6660'); seg(g, [[x - 60, GY - 860], [x + 60, GY - 860]], 7, '#4a4640'); seg(g, [[x - 50, GY - 820], [x + 50, GY - 820]], 6, '#4a4640'); rr(g, x + 10, GY - 760, 50, 70, 6); g.fillStyle = '#5a6a6a'; g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.stroke(); }
function rainTree(g, x, GY, s, t, M) { seg(g, [[x, GY - 30], [x - 10, GY - 330 * s]], 26 * s, '#4a3a2a'); const c = mix('#3f7a3c', M.fog, 0.2); for (const [dx, dy, r] of [[0, -400, 150], [-120, -340, 110], [120, -350, 120], [-60, -470, 110], [80, -470, 100]]) { const sw = Math.sin(t * 1.2 + dx) * 4; circle(g, x + dx * s + sw, GY + dy * s, r * s, c); circle(g, x + dx * s + sw - r * 0.3 * s, GY + dy * s - r * 0.3 * s, r * 0.45 * s, alpha('#ffffff', 0.08)); } }

// ---------- street: Dhaka road, footpath, poles and wires; o.mood ('rain' default, 'day', 'dusk', 'golden', 'night') ----------
export function street(g, t, cam, o = {}) {
  const mname = o.mood === 'storm' || !o.mood ? 'rain' : o.mood, M = mood(mname), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { sky(g, M, GY); if (mname === 'dusk' || mname === 'golden') FX.sun(g, CX - 200, GY - 1000, 55, '#fff0d8', M.key, 3); FX.clouds(g, { y: GY - 1250, count: 6, h: 200, a: mname === 'rain' ? 0.35 : 0.2, color: mname === 'rain' ? '#e8ecf2' : '#ffffff' }); });
  layer(g, cam, 0.3, (g) => { const R = rng(9); for (let i = 0; i < 14; i++) { const x = -E.W + i * 260, h = 900 + R() * 700; rr(g, x, GY - h, 220, h, 0); g.fillStyle = mix(mix('#8a92a0', M.wall, 0.3), M.fog, 0.6); g.fill(); for (let r = 0; r < h / 60; r++) { g.fillStyle = alpha(mix('#ffffff', M.fog, 0.5), 0.25); g.fillRect(x + 20, GY - h + 20 + r * 60, 180, 8); } } });
  layer(g, cam, 0.55, (g) => dhakaRow(g, t, GY, M, { fogAmt: mname === 'rain' ? 0.25 : 0.08, night: mname === 'night', signShift: o.signShift || 0 }));
  layer(g, cam, 0.7, (g) => {
    g.fillStyle = mix('#b8b4ac', M.floor, 0.35); g.fillRect(-E.W, GY - 40, E.W * 3, 40);                 // footpath
    for (let x = -E.W; x < E.W * 2; x += 70) seg(g, [[x, GY - 40], [x, GY]], 1.5, alpha('#000', 0.15));
    g.fillStyle = '#e8e4dc'; g.fillRect(-E.W, GY - 4, E.W * 3, 12); for (let x = -E.W; x < E.W * 2; x += 80) { g.fillStyle = '#2a2a30'; g.fillRect(x, GY - 4, 40, 12); }   // painted curb
    if (o.tree !== false) rainTree(g, CX + 520, GY - 20, 1.0, t, M);
    for (const x of [-320, 460, 1240]) pole(g, x, GY, M);
    g.strokeStyle = '#1e1e22'; g.lineWidth = 2.2; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-E.W, GY - 850 + k * 14); g.quadraticCurveTo(CX - 200, GY - 760 + k * 20 + Math.sin(k) * 20, E.W * 2, GY - 860 + k * 12); g.stroke(); }
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY + 8, 0, GY + 700, [M.road, shade(M.road, -0.3)]); g.fillRect(-E.W, GY + 8, E.W * 3, E.H);
    for (let x = -E.W; x < E.W * 2; x += 260) { g.fillStyle = alpha('#f2efe8', 0.55); g.fillRect(x, GY + 300, 130, 12); }
    if (rainy(o) && mname === 'rain') { const R = rng(4); for (let i = 0; i < 8; i++) { const px = R() * E.W * 1.6 - E.W * 0.3, py = GY + 60 + R() * 480, w = 120 + R() * 220; g.fillStyle = alpha(M.sky[2], 0.35); g.beginPath(); g.ellipse(px, py, w, w * 0.12, 0, 0, 7); g.fill(); for (let k = 0; k < 2; k++) { const u = ((t * 0.9 + i * 0.37 + k * 0.5) % 1); g.strokeStyle = alpha('#ffffff', 0.45 * (1 - u)); g.lineWidth = 1.5; g.beginPath(); g.ellipse(px + (k - 0.5) * w * 0.5, py, 10 + u * 50, (10 + u * 50) * 0.25, 0, 0, 7); g.stroke(); } } }
  });
  return { GY, CX, M };
}
export function rainFX(g, t, o = {}) { FX.rain(g, t, { count: o.count || 260, a: (o.a ?? 0.3) * 0.75, angle: 0.12, color: '#e8f0ff' }); }

// ---------- tea corner: street + Majid's tea stall in front ----------
export function teaCorner(g, t, cam, o = {}) {
  const r = street(g, t, cam, { ...o, mood: o.mood || 'rain', tree: false });
  layer(g, cam, 0.92, (g) => teaStall(g, r.CX + (o.stallX ?? 180), r.GY + 10, 1.0, r.M, t));
  return r;
}

// ---------- office: blue-glass tower between Dhaka buildings, entrance canopy, nameplate, plants, steps ----------
export function office(g, t, cam, o = {}) {
  const M = mood(o.mood && o.mood !== 'storm' ? o.mood : 'rain'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { sky(g, M, GY); FX.clouds(g, { y: GY - 1250, count: 6, h: 200, a: 0.3, color: '#eef2f6' }); });
  layer(g, cam, 0.35, (g) => dhakaRow(g, t, GY, M, { fogAmt: 0.45, seed: 77, x0: -1100, count: 10, signShift: 3 }));
  layer(g, cam, 0.55, (g) => {
    const x0 = CX - 430, w = 860, top = GY - 1650;
    rr(g, x0 - 20, top - 30, w + 40, 40, 4); g.fillStyle = '#5a6270'; g.fill();
    g.fillStyle = linGrad(g, x0, top, x0 + w, GY, ['#3a6a9a', '#6a9ac8', '#4a7aaa']); g.fillRect(x0, top, w, GY - 40 - top);
    g.save(); g.beginPath(); g.rect(x0, top, w, GY - 40 - top); g.clip();
    for (let k = -3; k < 8; k++) { g.fillStyle = alpha('#ffffff', 0.12); g.beginPath(); g.moveTo(x0 + k * 220, top); g.lineTo(x0 + k * 220 + 120, top); g.lineTo(x0 + k * 220 - 380, GY); g.lineTo(x0 + k * 220 - 500, GY); g.fill(); }
    g.strokeStyle = '#2a3a4e'; g.lineWidth = 5; for (let x = x0; x <= x0 + w; x += 108) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, GY); g.stroke(); }
    g.lineWidth = 3; for (let y = top; y < GY; y += 96) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
    const R = rng(5); for (let i = 0; i < 18; i++) { const c = Math.floor(R() * 8), r = Math.floor(R() * 14); g.fillStyle = alpha(M.practical, 0.45); g.fillRect(x0 + c * 108 + 6, top + r * 96 + 6, 96, 84); }
    g.restore();
    // entrance: canopy, nameplate, glass doors
    rr(g, CX - 330, GY - 400, 660, 34, 6); g.fillStyle = '#e8e6e0'; g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = 2.5; g.stroke();
    rr(g, CX - 240, GY - 480, 480, 64, 8); g.fillStyle = '#1f4a7a'; g.fill(); g.stroke(); text(g, 'রহিম এন্টারপ্রাইজ', CX, GY - 447, { size: 40, color: '#ffffff', weight: 700 });
    rr(g, CX - 240, GY - 366, 480, 326, 4); g.fillStyle = alpha('#d8ecf8', 0.75); g.fill(); g.strokeStyle = '#3a4a5a'; g.lineWidth = 8; g.stroke(); seg(g, [[CX, GY - 366], [CX, GY - 40]], 7, '#3a4a5a');
    for (const dx of [-30, 30]) seg(g, [[CX + dx, GY - 230], [CX + dx, GY - 170]], 6, '#c8ccd4');
    glow(g, CX, GY - 200, 380, M.practical, 0.2);
    for (const px of [CX - 330, CX + 330]) { rr(g, px - 34, GY - 110, 68, 70, 6); g.fillStyle = '#8a5a3a'; g.fill(); for (let k = 0; k < 6; k++) { g.fillStyle = '#3f7a3c'; g.beginPath(); g.ellipse(px + Math.cos(k) * 26, GY - 150 + Math.sin(k * 1.7) * 20, 30, 18, k * 0.5, 0, 7); g.fill(); } }
  });
  layer(g, cam, 0.85, (g) => { for (let k = 0; k < 3; k++) { g.fillStyle = shade('#c8c4bc', -k * 0.08); g.fillRect(CX - 380 - k * 40, GY - 40 + k * 26, 760 + k * 80, 28); g.fillStyle = alpha('#000', 0.15); g.fillRect(CX - 380 - k * 40, GY - 14 + k * 26, 760 + k * 80, 3); }
    g.fillStyle = mix('#b8b4ac', M.floor, 0.35); g.fillRect(-E.W, GY + 38, E.W * 3, 50); g.fillStyle = linGrad(g, 0, GY + 88, 0, GY + 700, [M.road, shade(M.road, -0.3)]); g.fillRect(-E.W, GY + 88, E.W * 3, E.H); });
  return { GY, CX, M };
}

// ---------- bosti: row of tin shacks, clothesline, narrow lane ----------
export function bosti(g, t, cam, o = {}) {
  const M = mood(o.mood || 'day'), GY = GYf(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { sky(g, M, GY - 400); FX.clouds(g, { y: GY - 1200, count: 5, h: 140, a: 0.2, color: '#ffffff' }); });
  layer(g, cam, 0.3, (g) => dhakaRow(g, t, GY - 380, M, { fogAmt: 0.55, seed: 41, x0: -1000, count: 10, signShift: 2 }));
  layer(g, cam, 0.6, (g) => {
    const R = rng(12), tins = ['#8a8f99', '#9a7a5a', '#7a8a9a', '#a8885a', '#6a7a6a'];
    for (let i = 0; i < 6; i++) { const x = -560 + i * 330, w = 310, h = 380 + R() * 80, c = mix(tins[i % 5], M.wall, 0.3);
      rr(g, x, GY - 40 - h, w, h, 0); g.fillStyle = c; g.fill(); g.strokeStyle = alpha(shade(c, -0.35), 0.6); g.lineWidth = 2; for (let k = 0; k < w; k += 18) { g.beginPath(); g.moveTo(x + k, GY - 40 - h); g.lineTo(x + k, GY - 40); g.stroke(); }
      poly(g, [[x - 20, GY - 40 - h], [x + w + 20, GY - 40 - h], [x + w, GY - 70 - h], [x, GY - 70 - h]], shade(c, -0.25));
      rr(g, x + 110, GY - 260, 90, 220, 3); g.fillStyle = i % 2 ? alpha(M.practical, 0.6) : shade(c, -0.5); g.fill();
      rr(g, x + 230, GY - 300, 54, 54, 3); g.fillStyle = shade(c, -0.45); g.fill();
      for (let k = 0; k < 4; k++) { g.fillStyle = alpha('#8a4a2a', 0.35); g.beginPath(); g.ellipse(x + 40 + R() * (w - 80), GY - 60 - h + R() * h * 0.8, 20 + R() * 30, 10 + R() * 14, 0, 0, 7); g.fill(); }
      seg(g, [[x + w - 6, GY - 40], [x + w - 6, GY - 80 - h]], 9, '#b8a070'); }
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
