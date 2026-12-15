// sets/seoul.js — a Seoul alley at night with two chicken shops (Min-jun's yellow awning, the grandmother's green one),
// the shop interior, and shared props: phone + review card, stars, fire motif, book, speech bubbles.
import { E, V, S, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, text, measure, FONTS, clamp, lerp, ease, prog, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawFigure, POSES, breathe } from '/engine/rig2d.js';

export const GYf = () => E.H * V(0.8, 0.68);
export const CXf = () => E.W / 2;
export const lw = (info, i) => (E.words[i]?.start ?? 0) - info.shot.start;   // local time of word i
export const toScreen = (cam, x, y) => [E.W / 2 + (x - E.W / 2 - (cam.x || 0)) * (cam.z ?? 1), E.H / 2 + (y - E.H / 2 - (cam.y || 0)) * (cam.z ?? 1)];
export const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

// ---------------------------------------------------------------- icons
export function drumstick(g, x, y, s, color, rot = -0.6) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = color; g.beginPath(); g.ellipse(0, -20, 34, 44, 0, 0, Math.PI * 2); g.fill();
  seg(g, [[0, 18], [0, 60]], 14, mix(color, '#ffffff', 0.6)); circle(g, -8, 66, 10, mix(color, '#ffffff', 0.7)); circle(g, 8, 66, 10, mix(color, '#ffffff', 0.7));
  g.restore();
}
export function star(g, x, y, r, fill, stroke, lwid = 3) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lwid; g.stroke(); }
}
export function starRow(g, x, y, r, filled, o = {}) {   // filled may be fractional (animated)
  const gold = o.gold || S().ui.gold, empty = o.empty || alpha('#ffffff', 0.25);
  for (let i = 0; i < 5; i++) { const cx = x + (i - 2) * r * 2.3, k = clamp(filled - i); star(g, cx, y, r, null, empty, 3); if (k > 0) { g.save(); g.translate(cx, y); g.scale(k, k); star(g, 0, 0, r, gold); g.restore(); } }
}
// a hooded "anonymous" avatar
export function hoodAvatar(g, x, y, r, color) {
  circle(g, x, y, r, shade(color, -0.35)); g.fillStyle = shade(color, -0.1); g.beginPath(); g.arc(x, y + r * 0.1, r * 0.82, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(x + r * 0.6, y + r * 0.6); g.lineTo(x - r * 0.6, y + r * 0.6); g.closePath(); g.fill();
  circle(g, x, y + r * 0.15, r * 0.42, '#0c0a10'); circle(g, x - r * 0.13, y + r * 0.12, r * 0.06, '#e8e8f0'); circle(g, x + r * 0.13, y + r * 0.12, r * 0.06, '#e8e8f0');
}
// big phone (portrait) centred at x,y with width w; content(g, x0, y0, w, h)
export function phone(g, x, y, w, content, o = {}) {
  const h = w * 1.95; g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  rr(g, -w / 2 - 16, -h / 2 - 16, w + 32, h + 32, w * 0.14); g.fillStyle = '#0b0b10'; g.fill();
  g.save(); rr(g, -w / 2, -h / 2, w, h, w * 0.1); g.clip(); g.fillStyle = o.bg || '#15131c'; g.fillRect(-w / 2, -h / 2, w, h);
  content?.(g, -w / 2, -h / 2, w, h); g.restore();
  rr(g, -w * 0.15, -h / 2 + 10, w * 0.3, 22, 11); g.fillStyle = '#0b0b10'; g.fill();
  g.restore(); glow(g, x, y, w * 1.1, o.glowC || '#cfe0ff', o.glowA ?? 0.15);
}
// review card (drawn inside a phone or floating). o: {stars, text, followers, a, avatarColor, highlightFollowers}
export function reviewCard(g, x, y, w, o = {}) {
  const ui = S().ui, h = w * 0.62, a = o.a ?? 1; if (a <= 0) return;
  g.save(); g.globalAlpha *= a; rr(g, x, y, w, h, w * 0.05); g.fillStyle = o.card || '#f4efe6'; g.fill();
  const ink = '#221c24', sub = '#6a6070';
  hoodAvatar(g, x + w * 0.13, y + h * 0.2, w * 0.075, o.avatarColor || '#3a6ea5');
  rr(g, x + w * 0.25, y + h * 0.12, w * 0.32, h * 0.06, 6); g.fillStyle = alpha(ink, 0.75); g.fill();
  const fl = o.followers ?? null;
  if (fl != null) text(g, `${bn(fl)} ফলোয়ার`, x + w * 0.25, y + h * 0.28, { size: w * 0.05, color: o.highlightFollowers ? ui.accent : sub, font: FONTS.ui, weight: 900, align: 'left' });
  g.save(); g.translate(x + w * 0.62, y + h * 0.46); starRow(g, 0, 0, w * 0.035, o.stars ?? 1, { empty: alpha(ink, 0.2), gold: '#e8a21a' }); g.restore();
  (o.lines || ['চিকেন ঠান্ডা,', 'মালিক অভদ্র।']).forEach((ln, i) => text(g, ln, x + w * 0.08, y + h * (0.66 + i * 0.15), { size: w * 0.07, color: ink, font: FONTS.ui, weight: 800, align: 'left' }));
  g.restore();
}
// fire with logs. intensity 0..1.5 ; logs = how many logs are visible
export function fire(g, x, y, s, t, intensity = 1, o = {}) {
  const ui = S().ui, logs = o.logs ?? 2;
  for (let i = 0; i < logs; i++) { g.save(); g.translate(x, y - i * 14 * s); g.rotate((i % 2 ? 1 : -1) * 0.25); rr(g, -90 * s, -12 * s, 180 * s, 24 * s, 12 * s); g.fillStyle = '#3a2418'; g.fill(); g.fillStyle = '#5a3a26'; g.fillRect(-84 * s, -10 * s, 168 * s, 5 * s); g.restore(); }
  if (intensity <= 0.02) { // embers + smoke
    for (let i = 0; i < 6; i++) circle(g, x + (i - 2.5) * 22 * s, y - 6 * s, 5 * s, alpha(ui.accent, 0.5 + 0.3 * Math.sin(t * 3 + i)));
    for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; circle(g, x + Math.sin(u * 6 + i) * 30 * s, y - 40 * s - u * 300 * s, (14 + u * 40) * s, alpha('#8a8090', 0.25 * (1 - u))); }
    return;
  }
  const H = 200 * s * intensity;
  glow(g, x, y - H * 0.4, H * 1.6, ui.accent, 0.35 * Math.min(1, intensity));
  const layers = [[ui.accent, 1], [mix(ui.accent, ui.gold, 0.6), 0.72], ['#fff2c8', 0.4]];
  layers.forEach(([c, k], li) => {
    g.fillStyle = c; g.beginPath(); const w = 80 * s * Math.min(1.4, 0.6 + intensity * 0.5) * k;
    g.moveTo(x - w, y - 4 * s);
    for (let i = 0; i <= 12; i++) { const u = i / 12, xx = lerp(x - w, x + w, u), flick = Math.sin(t * 9 + i * 1.7 + li) * 0.12 + Math.sin(t * 5.3 + i) * 0.08; const hh = H * k * (1 - Math.abs(u - 0.5) * 1.6) * (1 + flick); g.lineTo(xx, y - 4 * s - Math.max(0, hh)); }
    g.lineTo(x + w, y - 4 * s); g.closePath(); g.fill();
  });
  for (let i = 0; i < 8; i++) { const u = (t * 0.7 + i / 8) % 1; circle(g, x + Math.sin(u * 9 + i * 2) * 60 * s, y - u * H * 1.6, 4 * s * (1 - u), alpha(ui.gold, 0.9 * (1 - u))); }
}
export function speech(g, x, y, w, h, color, o = {}) {
  const tail = o.tail || [x - w * 0.2, y + h * 0.75];
  g.save(); g.globalAlpha *= o.a ?? 1; g.fillStyle = color;
  if (o.jag) { g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = i % 2 ? 0.8 : 1.05; g.lineTo(x + Math.cos(a) * w / 2 * r, y + Math.sin(a) * h / 2 * r); } g.closePath(); g.fill(); }
  else { rr(g, x - w / 2, y - h / 2, w, h, h * 0.45); g.fill(); }
  poly(g, [[x - w * 0.12, y + h * 0.3], [tail[0], tail[1]], [x + w * 0.05, y + h * 0.35]], color);
  if (o.str) text(g, o.str, x, y, { size: o.size || h * 0.42, color: o.ink || S().ink, font: FONTS.ui, weight: 900 });
  g.restore();
}
export function checkMark(g, x, y, r, color, p = 1) {
  const pts = [[x - r * 0.5, y], [x - r * 0.12, y + r * 0.4], [x + r * 0.6, y - r * 0.45]], k1 = clamp(p * 2), k2 = clamp(p * 2 - 1);
  seg(g, [pts[0], [lerp(pts[0][0], pts[1][0], k1), lerp(pts[0][1], pts[1][1], k1)]], r * 0.22, color);
  if (k2 > 0) seg(g, [pts[1], [lerp(pts[1][0], pts[2][0], k2), lerp(pts[1][1], pts[2][1], k2)]], r * 0.22, color);
}
export function crossMark(g, x, y, r, color, p = 1) {
  const k1 = clamp(p * 2), k2 = clamp(p * 2 - 1);
  seg(g, [[x - r, y - r], [lerp(x - r, x + r, k1), lerp(y - r, y + r, k1)]], r * 0.22, color);
  if (k2 > 0) seg(g, [[x + r, y - r], [lerp(x + r, x - r, k2), lerp(y - r, y + r, k2)]], r * 0.22, color);
}
export function book(g, x, y, w, o = {}) {
  const ui = S().ui, h = w * 1.35, c = o.color || '#1a1a1e';
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  rr(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = c; g.fill(); g.fillStyle = shade(c, 0.25); g.fillRect(-w / 2, -h / 2, w * 0.07, h);
  g.strokeStyle = alpha(ui.gold, 0.8); g.lineWidth = 3; g.strokeRect(-w / 2 + w * 0.14, -h / 2 + h * 0.07, w * 0.78, h * 0.86);
  ['THE', '48 LAWS', 'OF POWER'].forEach((ln, i) => text(g, ln, w * 0.035, -h * 0.12 + i * w * 0.17, { size: w * (i === 1 ? 0.15 : 0.1), color: ui.gold, font: FONTS.ui, weight: 900, spacing: 2 }));
  g.restore();
}
// big insert hand + sleeve from a side (side 1 = from the right, -1 = from the left)
export function sleeveHand(g, x, y, s, color, side = 1, rimC = '#ffc68a') {
  const ink = S().ink, far = E.W * 1.6 * side + E.W / 2;
  g.save(); g.translate(-4 * side, -5); seg(g, [[x + 40 * s * side, y + 20 * s], [far, y + 240 * s]], 72 * s, rimC); g.restore();
  seg(g, [[x + 40 * s * side, y + 20 * s], [far, y + 240 * s]], 70 * s, ink);
  seg(g, [[x + 160 * s * side, y + 70 * s], [far, y + 260 * s]], 100 * s, color);
  circle(g, x, y, 44 * s, ink); for (let i = 0; i < 4; i++) circle(g, x - 30 * s * side, y - 26 * s + i * 18 * s, 15 * s, ink);
}

// ---------------------------------------------------------------- the alley (night). o: {queueA, queueB, signA (0..1 power), signB, shutterA (0..1)}
export function shopX() { const CX = CXf(); return { A: CX - V(380, 330), B: CX + V(520, 560) }; }   // shop centres (world x)
export function alley(g, t, cam, o = {}) {
  const M = mood('night'), GY = GYf(), CX = CXf(), { A, B } = shopX(), ui = S().ui;
  layer(g, cam, 0.1, (g) => { backdrop(g, M.sky); FX.stars(g, t, { area: [-E.W, 0, E.W * 3, E.H * 0.35], count: 90 }); FX.moon(g, CX + 280, E.H * 0.1, 30); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W * 1.5, y: GY - V(620, 980), w: E.W * 4, minH: 200, maxH: V(520, 700), color: mix(M.sky[1], M.dark, 0.6), windowColor: alpha(M.practical, 0.55), lit: 0.35, seed: 21 }));
  layer(g, cam, 0.45, (g) => {   // power lines
    for (let k = 0; k < 3; k++) { g.strokeStyle = alpha('#0a0a12', 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(-E.W, GY - V(760, 1120) + k * 30); g.quadraticCurveTo(CX, GY - V(640, 980) + k * 34, E.W * 2, GY - V(780, 1140) + k * 26); g.stroke(); }
  });
  layer(g, cam, 0.6, (g) => {
    const wall = shade(M.wall, -0.35), top = GY - V(560, 820);
    g.fillStyle = linGrad(g, 0, top, 0, GY, [shade(wall, 0.05), wall, shade(M.wall, -0.6)]); g.fillRect(-E.W * 2, top, E.W * 5, GY - top + 4);
    for (const [cx, col, sign, shut, key] of [[A, '#e8b83a', o.signA ?? 1, o.shutterA ?? 0, 'A'], [B, '#4a9a5a', o.signB ?? 1, 0, 'B']]) {
      const w = V(560, 520), x0 = cx - w / 2, winTop = GY - V(330, 420), winH = V(300, 390);
      // warm shop window
      g.fillStyle = linGrad(g, 0, winTop, 0, winTop + winH, [M.practical, shade(M.practical, -0.35), shade(M.practical, -0.6)]); g.fillRect(x0 + 30, winTop, w - 60, winH);
      g.fillStyle = alpha(M.dark, 0.6); g.fillRect(x0 + 30, winTop + winH * 0.62, w - 60, 14);
      glow(g, cx, winTop + winH / 2, w * 0.7, M.practical, 0.18 * (1 - shut));
      if (shut > 0) { g.fillStyle = shade('#6a6670', -0.3); g.fillRect(x0 + 30, winTop, w - 60, winH * shut); for (let y = winTop; y < winTop + winH * shut; y += 18) { g.fillStyle = alpha('#000', 0.25); g.fillRect(x0 + 30, y, w - 60, 3); } }
      // awning
      const ay = winTop - 20; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? col : '#ece2cc'; poly(g, [[x0 + i * w / 8, ay - 70], [x0 + (i + 1) * w / 8, ay - 70], [x0 + (i + 1) * w / 8 + 6, ay], [x0 + i * w / 8 + 6, ay]], i % 2 ? col : '#ece2cc'); }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0, ay - 8, w + 6, 10);
      // round neon sign with a drumstick
      const sx = cx, sy = ay - V(170, 200), on = sign * (0.85 + 0.15 * Math.sin(t * 7 + (key === 'A' ? 0 : 2)));
      circle(g, sx, sy, 78, shade(M.dark, -0.3)); ring(g, sx, sy, 78, 6, alpha(col, 0.3 + 0.7 * on));
      if (on > 0.05) glow(g, sx, sy, 200, col, 0.35 * on);
      drumstick(g, sx, sy + 6, 0.9, on > 0.05 ? mix(shade(col, -0.2), '#ffffff', 0.2 * on) : shade(col, -0.6));
      FX.door(g, { x: cx + w / 2 - 120, y: GY, w: 90, h: V(250, 320), color: shade(M.wall, -0.5), open: 0.2 * (1 - shut), light: M.practical });
    }
    FX.lampPost(g, CX + V(70, 110), GY, V(520, 700), { light: M.practical, a: 0.18 });
  });
  layer(g, cam, 0.85, (g) => {   // wet street
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 600, [shade(M.road, -0.2), shade(M.dark, -0.4)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    FX.floorLines(g, GY, GY + 700, 'rgba(0,0,0,.25)', 0.08);
    FX.pool(g, A, GY + 50, 380, 60, M.practical, 0.3 * (1 - (o.shutterA ?? 0) * 0.8)); FX.pool(g, B, GY + 50, 360, 60, M.practical, 0.3);
    FX.pool(g, CX + V(70, 110), GY + 30, 200, 30, M.practical, 0.2);
  });
  // queues
  const s = o.s ?? V(1.1, 1.55), rim = { color: M.rim, dir: [0, -1], w: 3.5 };
  layer(g, cam, 1, (g) => {
    for (let i = 0; i < (o.queueA || 0); i++) drawFigure(g, { x: A + V(260, 250) + i * 95 * s * 0.8, y: GY + 30, s: s * (0.92 + (i % 3) * 0.05), facing: -1, outfit: { top: 'none', head: ['none', 'bun', 'curly', 'capBack'][i % 4], headColor: '#2a2630' }, pose: breathe(i % 3 === 1 ? POSES.phone : POSES.relaxed, t, 1, i), prop: i % 3 === 1 ? 'phone' : undefined, expr: 'neutral', rim });
    for (let i = 0; i < (o.queueB || 0); i++) drawFigure(g, { x: B - V(260, 250) - i * 95 * s * 0.8, y: GY + 30, s: s * (0.92 + (i % 3) * 0.05), facing: 1, outfit: { top: 'none', head: ['curly', 'none', 'capBack', 'bun'][i % 4], headColor: '#2a2630' }, pose: breathe(POSES.relaxed, t, 1, i + 9), expr: 'smile', rim });
    o.extra?.(g, GY, M, s);
  });
  FX.rain(g, t, { count: 0 });
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.25 });
  return { GY, CX, M, A, B };
}

// ---------------------------------------------------------------- inside a shop (interiorWarm): counter, fryer, menu, window to the alley
// o: {accent: awning colour for the menu board, fryer: true, warmer: 'old'|'new'|null, warmerX}
export function shopInside(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), N = mood('night'), GY = GYf(), CX = CXf(), ui = S().ui, acc = o.accent || '#e8b83a';
  layer(g, cam, 0.5, (g) => {
    const wall = shade(M.wall, -0.25), wallDark = shade(M.wall, -0.6);
    backdrop(g, [shade(wall, 0.05), wall, wallDark]);
    // window to the night alley on the right
    const wx = CX + V(150, 120), wy = GY - V(640, 980), ww = V(520, 520), wh = V(420, 560);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 2, frame: wallDark, bar: 10 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, N.sky); g.fillRect(x, y, w, h);
      FX.skyline(g, { x: x - 30, y: y + h * 0.5, w: w + 60, minH: h * 0.15, maxH: h * 0.45, color: mix(N.sky[1], N.dark, 0.5), windowColor: alpha(N.practical, 0.6), lit: 0.35, seed: 33 });
    });
    // menu board with three icons
    const mx = CX - V(620, 470), my = GY - V(700, 1020), mw = V(460, 440), mh = V(230, 260);
    rr(g, mx, my, mw, mh, 14); g.fillStyle = '#1c1a1e'; g.fill(); g.strokeStyle = alpha(acc, 0.7); g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 3; i++) { drumstick(g, mx + mw * (0.2 + i * 0.3), my + mh * 0.45, 0.7, acc, -0.6 + i * 0.3); g.fillStyle = alpha(ui.cream, 0.5); g.fillRect(mx + mw * (0.1 + i * 0.3), my + mh * 0.8, mw * 0.2, 8); }
    glow(g, mx + mw / 2, my + mh / 2, mw * 0.7, acc, 0.12);
    // hanging lamps
    for (const i of [-1, 0, 1]) { const lx = CX + i * V(400, 360) - 60, ly = GY - V(780, 1140); seg(g, [[lx, ly - 400], [lx, ly]], 3, '#0c0a10'); poly(g, [[lx - 50, ly + 40], [lx + 50, ly + 40], [lx + 22, ly], [lx - 22, ly]], '#0c0a10'); glow(g, lx, ly + 50, 220, M.practical, 0.4); FX.lightCone(g, lx, ly + 40, { angle: Math.PI / 2, spread: 0.5, len: 900, color: M.practical, a: 0.08 }); }
  });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.05), shade(M.dark, -0.3)]); g.fillRect(-E.W * 2, GY, E.W * 5, E.H * 2);
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.25)', 0.08);
  });
  return { GY, CX, M };
}
// counter in front of the cook (call after drawing the cook). returns counter top y
export function counterFront(g, GY, M, x0, x1, s, o = {}) {
  const top = GY - 120 * s, acc = o.accent || '#e8b83a';
  g.fillStyle = shade(M.dark, -0.15); g.fillRect(x0, top, x1 - x0, GY - top + 4);
  rr(g, x0 - 10, top - 16, x1 - x0 + 20, 20, 8); g.fillStyle = shade(M.wall, 0.05); g.fill(); g.fillStyle = alpha(M.key, 0.4); g.fillRect(x0, top - 16, x1 - x0, 3);
  g.fillStyle = alpha(acc, 0.85); g.fillRect(x0, top + 30, x1 - x0, 14);
  return top - 16;
}
// deep fryer with steam (behind the cook)
export function fryer(g, x, GY, s, t, M) {
  const w = 170 * s, h = 150 * s, top = GY - h; rr(g, x - w / 2, top, w, h, 8); g.fillStyle = '#6c6a72'; g.fill(); g.fillStyle = '#4a4850'; g.fillRect(x - w / 2, top, w, 14 * s);
  g.fillStyle = '#e8a21a'; g.fillRect(x - w / 2 + 10, top - 6, w - 20, 10); glow(g, x, top, w, '#ffb040', 0.25);
  for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i / 4) % 1; circle(g, x + Math.sin(u * 7 + i) * 30 * s, top - 20 - u * 260 * s, (14 + u * 36) * s, alpha('#ffffff', 0.14 * (1 - u))); }
}
// food warmer cabinet. o: {fresh: true -> glowing new one}
export function warmer(g, x, y, s, o = {}) {
  const ui = S().ui, w = 200 * s, h = 170 * s, fresh = o.fresh;
  rr(g, x - w / 2, y - h, w, h, 10 * s); g.fillStyle = fresh ? '#d8d4dc' : '#5c5660'; g.fill();
  rr(g, x - w / 2 + 14 * s, y - h + 14 * s, w - 28 * s, h * 0.62, 6); g.fillStyle = fresh ? '#ffb040' : '#3a3036'; g.fill();
  if (fresh) { glow(g, x, y - h * 0.6, w, '#ffb040', 0.4); for (let i = 0; i < 3; i++) drumstick(g, x - w * 0.25 + i * w * 0.25, y - h * 0.62, 0.45 * s, '#c8781a', -0.4 + i * 0.4); }
  else { for (let i = 0; i < 3; i++) drumstick(g, x - w * 0.25 + i * w * 0.25, y - h * 0.62, 0.45 * s, '#5a4a40', -0.4 + i * 0.4); }
  for (const dx of [-0.35, 0.35]) circle(g, x + dx * w, y + 6 * s, 12 * s, '#111');
}
