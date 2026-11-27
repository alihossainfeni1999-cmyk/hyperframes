// _lib.js — Bangladeshi props and the globe for "পৃথিবী থেমে গেলে?" (skipped by the loader: leading _).
import { E, V, S, clamp, lerp, ease, prog, rng, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad } from '/engine/core.js';

export const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
export const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));
export const fadeOut = (t, dur, d = 0.3) => clamp((dur - t) / d);
// time (s, shot-relative) of a script word; fallback fb
export function wt(info, word, fb = 0.4, after = 0) { const w = E.words.find((w) => w.start >= info.shot.start + after - 0.05 && w.word.replace(/[,।?!]/g, '').startsWith(word)); return w ? w.start - info.shot.start : fb; }
export function label(g, t, str, x, y, o = {}) { const a = ease.out(prog(t, o.start ?? 0, (o.start ?? 0) + 0.35)) * (o.a ?? 1); if (a <= 0) return; text(g, str, x, y, { size: o.size || 52, color: o.color || S().ui.cream, font: FONTS.ui, weight: 900, align: o.align || 'center', alpha: a, glow: o.glow ?? 12, glowColor: alpha(o.color || S().ui.cream, 0.45), stroke: o.stroke ?? 8, strokeColor: 'rgba(0,0,0,.55)' }); }

// ---------- village props ----------
// coconut / supari palm: curved trunk + fronds; sway with t
export function palm(g, x, y, s = 1, color = '#1a2a20', t = 0, bend = 0.25) {
  const h = 420 * s, sw = Math.sin(t * 1.1 + x * 0.01) * 10 * s, tx = x + bend * 120 * s + sw, ty = y - h;
  g.strokeStyle = color; g.lineWidth = 16 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + bend * 20 * s, y - h * 0.6, tx, ty); g.stroke();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.42 + Math.sin(t * 1.4 + i) * 0.05, L = (150 + (i % 3) * 25) * s;
    g.lineWidth = 16 * s; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - 30 * s, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.4 + 60 * s); g.stroke(); }
  for (const [dx, dy] of [[-10, 14], [10, 16], [0, 26]]) circle(g, tx + dx * s, ty + dy * s, 9 * s, shade(color, 0.1));
}
export function banana(g, x, y, s = 1, color = '#1c2c22', t = 0) {
  seg(g, [[x, y], [x, y - 200 * s]], 14 * s, color);
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 1.2 + i) * 0.04; g.save(); g.translate(x, y - 200 * s); g.rotate(a + Math.PI / 2); g.fillStyle = color; g.beginPath(); g.ellipse(0, -90 * s, 28 * s, 95 * s, 0, 0, 7); g.fill(); g.restore(); }
}
// village hut (kureghor): bamboo-weave walls, tin roof, door; o.roofLift for storm
export function hut(g, x, y, s = 1, M, o = {}) {
  const w = 360 * s, h = 190 * s, wall = o.wall || mix('#a8844f', M.wall, 0.55), roof = o.roof || mix('#8a8f99', M.wall, 0.45);
  rr(g, x - w / 2, y - h, w, h, 4); g.fillStyle = wall; g.fill();
  g.strokeStyle = alpha(shade(wall, -0.35), 0.6); g.lineWidth = 2;
  for (let yy = y - h + 18 * s; yy < y; yy += 22 * s) { g.beginPath(); g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); g.stroke(); }
  for (const dx of [-0.5, -0.17, 0.17, 0.5]) seg(g, [[x + dx * w, y - h], [x + dx * w, y]], 8 * s, shade(wall, -0.3));
  rr(g, x - 40 * s, y - 140 * s, 80 * s, 140 * s, 3); g.fillStyle = o.lit ? alpha(M.practical, 0.85) : shade(wall, -0.6); g.fill();
  if (o.lit) glow(g, x, y - 70 * s, 160 * s, M.practical, 0.35);
  rr(g, x + 80 * s, y - 135 * s, 60 * s, 50 * s, 3); g.fillStyle = o.lit ? alpha(M.practical, 0.7) : shade(wall, -0.55); g.fill();
  for (let i = 1; i < 4; i++) seg(g, [[x + 80 * s + i * 15 * s, y - 135 * s], [x + 80 * s + i * 15 * s, y - 85 * s]], 2.5 * s, shade(wall, -0.5));
  const lift = o.roofLift || 0;
  g.save(); g.translate(x, y - h - lift * 300 * s); g.rotate(lift * 0.6);
  poly(g, [[-w / 2 - 40 * s, 10 * s], [w / 2 + 40 * s, 10 * s], [w / 2 - 20 * s, -110 * s], [-w / 2 + 20 * s, -110 * s]], roof);
  g.strokeStyle = alpha(shade(roof, 0.25), 0.6); g.lineWidth = 2; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(i * 22 * s, 10 * s); g.lineTo(i * 19 * s, -110 * s); g.stroke(); }
  seg(g, [[-w / 2 + 20 * s, -110 * s], [w / 2 - 20 * s, -110 * s]], 6 * s, shade(roof, -0.3));
  g.restore();
}
// paddy field: rows of rice clumps receding from y0 (horizon) to y1; o.dry, o.frozen
export function paddy(g, t, y0, y1, M, o = {}) {
  const base = o.dry ? '#6a5236' : o.frozen ? '#4a5a70' : mix('#3f7a3c', M.grass, 0.4), tip = o.dry ? '#a8864e' : o.frozen ? '#d8e6f4' : mix('#8ac25a', M.key, 0.25);
  g.fillStyle = linGrad(g, 0, y0, 0, y1, [shade(base, -0.15), shade(base, -0.35)]); g.fillRect(-E.W, y0, E.W * 3, y1 - y0 + 600);
  if (o.dry) { g.strokeStyle = alpha('#2a1a10', 0.5); g.lineWidth = 2; const R = rng(5); for (let i = 0; i < 60; i++) { const x = R() * E.W * 1.4 - E.W * 0.2, y = lerp(y0, y1 + 300, R()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 8); g.lineTo(x + 46, y - 6); g.stroke(); } return; }
  for (let r = 0; r < 14; r++) { const u = r / 13, y = lerp(y0, y1 + 300, u * u), sc = lerp(0.25, 1.6, u * u), gap = 60 * sc;
    for (let x = -E.W * 0.3 + (r % 2) * gap * 0.5; x < E.W * 1.3; x += gap) { const sw = Math.sin(t * 1.6 + x * 0.01 + r) * 4 * sc;
      for (const d of [-1, 0, 1]) seg(g, [[x + d * 5 * sc, y], [x + d * 14 * sc + sw, y - 34 * sc]], 3.2 * sc, d ? base : tip); } }
}
// cycle rickshaw (side view, front = +x). Local units ≈ figure units (human ≈ 240 tall).
// passenger hip ≈ (-95,-125), driver saddle ≈ (95,-138), crank ≈ (105,-40)
export function rickshaw(g, x, y, s = 1, t = 0, o = {}) {
  const ink = '#1e1a1c', steel = '#8a8f99', chrome = '#d8dce4', hood = o.hood || '#d4245a', hood2 = o.hood2 || '#f2c21a', seatC = o.seat || '#2a6ab0', spin = t * (o.spin ?? 6);
  const OLc = '#2a1b14';
  g.save(); g.translate(x, y); g.scale((o.facing || 1) * s, s); if (o.rot) g.rotate(o.rot);
  const wheel = (wx, r, far) => { circle(g, wx, -r, r, far ? '#2a2a30' : ink); circle(g, wx, -r, r - 6, far ? '#5a5a64' : '#3a3a44'); g.strokeStyle = far ? '#6a6a74' : chrome; g.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const a = spin + i * Math.PI / 8; g.beginPath(); g.moveTo(wx, -r); g.lineTo(wx + Math.cos(a) * (r - 6), -r + Math.sin(a) * (r - 6)); g.stroke(); } circle(g, wx, -r, 7, chrome); circle(g, wx, -r, 3, ink); };
  const tube = (pts, w, c = steel) => { seg(g, pts, w + 3, OLc); seg(g, pts, w, c); };
  // far rear wheel + mudguard
  wheel(-82, 47, true);
  // chassis: rear axle to front frame, chain
  tube([[-90, -47], [-20, -62], [105, -40]], 6, '#3a3f4a');
  tube([[-60, -62], [40, -62]], 5, '#3a3f4a');
  g.strokeStyle = '#4a4a52'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(105, -54); g.lineTo(-90, -61); g.moveTo(105, -26); g.lineTo(-90, -33); g.stroke(); g.setLineDash([]);
  // footboard + painted side tin under the seat
  rr(g, -170, -78, 160, 14, 3); g.fillStyle = '#6a4a2e'; g.fill(); g.strokeStyle = OLc; g.lineWidth = 2; g.stroke();
  rr(g, -165, -128, 120, 52, 6); g.fillStyle = o.panel || '#1f8a5e'; g.fill(); g.stroke();
  for (let i = 0; i < 5; i++) circle(g, -150 + i * 25, -102, 7, ['#f2c21a', '#ffffff', '#d4245a', '#ffffff', '#f2c21a'][i]);
  seg(g, [[-160, -122], [-50, -122]], 2, '#f2c21a'); seg(g, [[-160, -82], [-50, -82]], 2, '#f2c21a');
  // seat cushion + backrest
  rr(g, -160, -142, 112, 20, 8); g.fillStyle = seatC; g.fill(); g.stroke(); seg(g, [[-150, -136], [-58, -136]], 2, alpha('#ffffff', 0.35));
  poly(g, [[-176, -134], [-158, -134], [-150, -210], [-170, -212]], seatC); g.beginPath(); g.moveTo(-176, -134); g.lineTo(-158, -134); g.lineTo(-150, -210); g.lineTo(-170, -212); g.closePath(); g.stroke();
  // hood (folding canopy): fabric + ribs + decorative bands + tassels
  if (o.hood !== false) {
    g.fillStyle = shade(hood, -0.35); g.beginPath(); g.moveTo(-182, -150); g.quadraticCurveTo(-190, -300, -100, -312); g.lineTo(-40, -300); g.lineTo(-44, -276); g.quadraticCurveTo(-120, -280, -150, -150); g.closePath(); g.fill();
    g.fillStyle = hood; g.beginPath(); g.moveTo(-190, -148); g.quadraticCurveTo(-200, -310, -100, -322); g.lineTo(-36, -306); g.quadraticCurveTo(-110, -300, -160, -148); g.closePath(); g.fill(); g.strokeStyle = OLc; g.lineWidth = 2.4; g.stroke();
    g.save(); g.clip(); for (let i = 0; i < 4; i++) { g.strokeStyle = [hood2, '#ffffff', '#1f8a5e', hood2][i]; g.lineWidth = 6; g.beginPath(); g.moveTo(-196 + i * 10, -150); g.quadraticCurveTo(-200 + i * 12, -300 + i * 6, -100 + i * 4, -312 + i * 8); g.lineTo(-36, -298 + i * 9); g.stroke(); } g.restore();
    for (let i = 0; i < 9; i++) { const tx = -42 - i * 2, ty = -300 + i * 4; const px = lerp(-38, -100, i / 8), py = lerp(-304, -318, i / 8); seg(g, [[px, py], [px + 2, py + 14 + Math.sin(t * 4 + i) * 2]], 3, i % 2 ? hood2 : '#ffffff'); }
    tube([[-160, -150], [-130, -290]], 2.5, chrome); tube([[-150, -150], [-80, -300]], 2.5, chrome);
  }
  // near rear wheel + mudguard
  wheel(-90, 47, false);
  g.strokeStyle = shade(hood, -0.2); g.lineWidth = 7; g.beginPath(); g.arc(-90, -47, 56, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
  // rear painted plate (the "rickshaw art" panel)
  rr(g, -214, -118, 30, 56, 4); g.fillStyle = '#f2efe6'; g.fill(); g.strokeStyle = OLc; g.lineWidth = 2; g.stroke(); circle(g, -199, -98, 9, '#d4245a'); circle(g, -199, -98, 4, '#f2c21a'); seg(g, [[-210, -74], [-188, -74]], 3, '#1f8a5e');
  circle(g, -212, -66, 5, '#ff3a2a');
  // front bicycle: frame, saddle, crank, fork, handlebar
  tube([[105, -40], [92, -128]], 5);                   // seat tube
  tube([[92, -118], [160, -128]], 5);                  // top tube
  tube([[105, -40], [162, -112]], 5);                  // down tube
  tube([[165, -148], [196, -44]], 5, chrome);          // fork
  tube([[160, -150], [150, -170], [130, -172]], 4, ink); // handlebar
  seg(g, [[126, -172], [140, -172]], 7, '#d4245a');
  rr(g, 74, -146, 40, 12, 6); g.fillStyle = '#2a1a14'; g.fill();   // saddle
  wheel(196, 42, false);
  g.strokeStyle = shade(hood, -0.2); g.lineWidth = 6; g.beginPath(); g.arc(196, -42, 50, Math.PI * 1.1, Math.PI * 1.8); g.stroke();
  // crank + pedals
  circle(g, 105, -40, 13, '#4a4a52'); circle(g, 105, -40, 13 - 3, '#6a6a74');
  const pa = t * (o.spin ?? 6) * 0.9; for (const k of [0, Math.PI]) { const px = 105 + Math.cos(pa + k) * 16, py = -40 + Math.sin(pa + k) * 16; seg(g, [[105, -40], [px, py]], 4, '#3a3a44'); rr(g, px - 8, py - 3, 16, 6, 2); g.fillStyle = '#2a2a30'; g.fill(); }
  // bell + streamers
  circle(g, 146, -178, 5, chrome); for (let i = 0; i < 3; i++) seg(g, [[132, -172], [124 - i * 4, -150 + Math.sin(t * 5 + i) * 4]], 2, ['#f2c21a', '#1f8a5e', '#ffffff'][i]);
  g.restore();
}
// CNG auto-rickshaw (green), side view
export function cng(g, x, y, s = 1, t = 0, o = {}) {
  const ink = S().ink, body = o.color || '#2f8a4a';
  g.save(); g.translate(x, y); g.scale((o.facing || 1) * s, s); if (o.rot) g.rotate(o.rot);
  g.fillStyle = body; g.beginPath(); g.moveTo(-120, -40); g.lineTo(-120, -170); g.quadraticCurveTo(-110, -220, -40, -222); g.lineTo(60, -222); g.quadraticCurveTo(120, -200, 130, -120); g.lineTo(130, -40); g.closePath(); g.fill();
  rr(g, -100, -200, 90, 80, 8); g.fillStyle = alpha('#1a2a30', 0.85); g.fill(); rr(g, 0, -200, 100, 80, 8); g.fill();
  g.strokeStyle = shade(body, -0.35); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-100 + i * 30, -200); g.lineTo(-100 + i * 30, -120); g.stroke(); }
  rr(g, -125, -58, 260, 26, 6); g.fillStyle = '#f2c21a'; g.fill();
  for (const wx of [-80, 95]) { circle(g, wx, -28, 30, ink); circle(g, wx, -28, 11, '#6a6a74'); }
  circle(g, 128, -80, 9, '#fff2c0'); glow(g, 128, -80, 50, '#fff2c0', 0.4);
  g.restore();
}
// wooden country boat (nouka) with a bamboo canopy
export function boat(g, x, y, s = 1, t = 0, o = {}) {
  const wood = o.wood || '#5a3a24', bob = Math.sin(t * 1.5 + x * 0.01) * 6 * s;
  g.save(); g.translate(x, y + bob); g.scale(s, s); g.rotate((o.rot || 0) + Math.sin(t * 1.2) * 0.02);
  g.fillStyle = wood; g.beginPath(); g.moveTo(-220, -40); g.quadraticCurveTo(-160, 30, 0, 30); g.quadraticCurveTo(160, 30, 230, -50); g.lineTo(200, -20); g.lineTo(-190, -14); g.closePath(); g.fill();
  seg(g, [[-200, -24], [210, -30]], 5, shade(wood, 0.3));
  g.fillStyle = shade('#8a6a3a', -0.1); g.beginPath(); g.moveTo(-90, -16); g.quadraticCurveTo(0, -150, 90, -16); g.closePath(); g.fill();
  g.strokeStyle = alpha('#3a2a18', 0.6); g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 26, -16); g.lineTo(i * 18, -110 + Math.abs(i) * 18); g.stroke(); }
  g.restore();
}
// water surface with waves between y and bottom
export function water(g, t, y, M, o = {}) {
  const c = o.color || mix('#3a6a8a', M.ambient, 0.4), amp = o.amp ?? 8;
  g.fillStyle = linGrad(g, 0, y, 0, y + 700, [shade(c, 0.15), shade(c, -0.45)]);
  g.beginPath(); g.moveTo(-E.W, y + 1200); for (let x = -E.W; x <= E.W * 2; x += 30) g.lineTo(x, y + Math.sin(x * 0.012 + t * 2) * amp); g.lineTo(E.W * 2, y + 1200); g.closePath(); g.fill();
  g.strokeStyle = alpha(M.key, 0.22); g.lineWidth = 3; const R = rng(9); for (let i = 0; i < 26; i++) { const xx = R() * E.W * 1.2 - E.W * 0.1, yy = y + 20 + R() * 500, L = 40 + R() * 80; g.beginPath(); g.moveTo(xx + Math.sin(t + i) * 10, yy); g.lineTo(xx + L + Math.sin(t + i) * 10, yy); g.stroke(); }
}
// giant curling wave rising from the left; p = 0..1 height
export function bigWave(g, t, baseY, p, M, o = {}) {
  const c = o.color || mix('#2e5e7e', M.ambient, 0.3), H = (o.h || 1300) * p, x0 = o.x ?? -200, W = o.w || E.W + 600;
  if (p <= 0) return;
  g.fillStyle = linGrad(g, 0, baseY - H, 0, baseY, [shade(c, 0.35), shade(c, -0.4)]);
  g.beginPath(); g.moveTo(x0 - 400, baseY + 600); g.lineTo(x0 - 400, baseY - H * 0.85);
  for (let i = 0; i <= 40; i++) { const u = i / 40, x = x0 + u * W, y = baseY - H * (1 - u * u * 0.9) + Math.sin(u * 14 + t * 3) * 14; g.lineTo(x, y); }
  g.lineTo(x0 + W, baseY + 600); g.closePath(); g.fill();
  // curl lip + foam
  const lx = x0 + W * 0.05, ly = baseY - H; g.strokeStyle = alpha('#e8f4ff', 0.85); g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.arc(lx + 120, ly + 60, 110, Math.PI * 1.05, Math.PI * 1.9); g.stroke();
  const R = rng(3); for (let i = 0; i < 40; i++) circle(g, lx + R() * W * 0.7, ly + R() * 80 - 30 + (R() * W * 0.7) * 0.02 * p, 4 + R() * 10, alpha('#f0f8ff', 0.5 + R() * 0.4));
}
export function lantern(g, x, y, s = 1, M, t = 0) {
  const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  glow(g, x, y - 30 * s, 260 * s, M.practical, 0.45 * fl);
  seg(g, [[x - 18 * s, y - 70 * s], [x, y - 90 * s], [x + 18 * s, y - 70 * s]], 3 * s, S().ink);
  rr(g, x - 24 * s, y - 70 * s, 48 * s, 12 * s, 3); g.fillStyle = S().ink; g.fill();
  g.fillStyle = alpha('#fff0c0', 0.85 * fl); g.beginPath(); g.ellipse(x, y - 36 * s, 20 * s, 26 * s, 0, 0, 7); g.fill();
  rr(g, x - 26 * s, y - 10 * s, 52 * s, 12 * s, 3); g.fillStyle = S().ink; g.fill();
}
export function fireflies(g, t, o = {}) { const { seed = 21, count = 30, area = [0, E.H * 0.4, E.W, E.H * 0.4], color = '#d8ff7a' } = o; const R = rng(seed); for (let i = 0; i < count; i++) { const ph = R() * 6.28, x = area[0] + R() * area[2] + Math.sin(t * 0.7 + ph) * 30, y = area[1] + R() * area[3] + Math.cos(t * 0.9 + ph) * 20, a = 0.5 + 0.5 * Math.sin(t * 3 + ph * 3); glow(g, x, y, 18, color, 0.6 * a); circle(g, x, y, 2.5, alpha(color, a)); } }
// chouki (low wooden bed / bench)
export function chouki(g, x, y, w, M) { const c = shade('#5a3a24', -0.2); rr(g, x - w / 2, y - 70, w, 16, 4); g.fillStyle = c; g.fill(); for (const dx of [-w / 2 + 14, w / 2 - 22]) { g.fillStyle = shade(c, -0.3); g.fillRect(x + dx, y - 56, 10, 56); } }
// tea stall (cha-er dokan): counter, kettle, jars, tin awning
export function teaStall(g, x, y, s, M, t) {
  const wood = mix('#6a4a2e', M.wall, 0.4);
  poly(g, [[x - 260 * s, y - 330 * s], [x + 260 * s, y - 330 * s], [x + 300 * s, y - 270 * s], [x - 300 * s, y - 270 * s]], mix('#8a8f99', M.wall, 0.5));
  for (const dx of [-250, 250]) seg(g, [[x + dx * s, y - 280 * s], [x + dx * s, y]], 10 * s, shade(wood, -0.3));
  rr(g, x - 250 * s, y - 120 * s, 500 * s, 120 * s, 4); g.fillStyle = wood; g.fill();
  for (let i = 0; i < 4; i++) { rr(g, x - 200 * s + i * 60 * s, y - 175 * s, 40 * s, 55 * s, 8); g.fillStyle = alpha(mix(M.practical, '#d8b070', 0.5), 0.7); g.fill(); }
  circle(g, x + 150 * s, y - 145 * s, 28 * s, '#6a6a74'); seg(g, [[x + 172 * s, y - 150 * s], [x + 200 * s, y - 165 * s]], 6 * s, '#6a6a74');
  for (let i = 0; i < 3; i++) { const ph = t * 0.8 + i * 0.33, u = ph % 1; circle(g, x + 150 * s + Math.sin(ph * 6) * 8, y - 190 * s - u * 120 * s, (8 + u * 14) * s, alpha('#ffffff', 0.18 * (1 - u))); }
  glow(g, x, y - 200 * s, 300 * s, M.practical, 0.25);
}

// ---------- the globe ----------
// land blobs: [lon(deg), lat(deg), rx(deg), ry(deg)] — stylised continents, Bangladesh marked separately
const LAND = [[20, 8, 28, 30], [15, 48, 22, 10], [80, 48, 55, 16], [100, 30, 25, 14], [78, 20, 12, 12], [135, -25, 20, 12], [-100, 45, 32, 16], [-90, 20, 10, 10], [-60, -15, 18, 26], [-40, 72, 14, 8]];
export function globe(g, t, cx, cy, R, o = {}) {
  const rot = o.rot ?? t * 40, ui = S().ui, ocean = o.ocean || '#2a6a9a', land = o.land || '#4f9a55';
  glow(g, cx, cy, R * 1.5, o.atmos || '#7fc8ff', 0.25);
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  g.fillStyle = radGrad(g, cx - R * 0.3, cy - R * 0.3, R * 0.1, R * 1.2, [shade(ocean, 0.3), ocean, shade(ocean, -0.5)]); g.fillRect(cx - R, cy - R, R * 2, R * 2);
  const P = (lon, lat) => { const l = ((lon - rot + 540) % 360 - 180) * Math.PI / 180, la = lat * Math.PI / 180; return { x: cx + R * Math.cos(la) * Math.sin(l), y: cy - R * Math.sin(la), z: Math.cos(la) * Math.cos(l) }; };
  if (o.migrate != null) { // oceans move to poles, land band appears at the equator
    const m = o.migrate; g.fillStyle = shade('#9a7a4a', -0.1); g.fillRect(cx - R, cy - R * 0.75 * m, R * 2, R * 1.5 * m);
    g.fillStyle = alpha('#c8a060', 0.5); for (let i = 0; i < 12; i++) { const p = P(i * 30 + 10, (i % 3 - 1) * 15 * m); if (p.z > 0) { g.beginPath(); g.ellipse(p.x, p.y, R * 0.12 * p.z, R * 0.06 * m, 0, 0, 7); g.fill(); } }
  }
  if (!o.noLand) for (const [lon, lat, rx, ry] of LAND) { const p = P(lon, lat); if (p.z <= 0.02) continue; g.fillStyle = shade(land, -0.25 * (1 - p.z)); g.beginPath(); g.ellipse(p.x, p.y, R * Math.sin(rx * Math.PI / 180) * p.z, R * Math.sin(ry * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 1.0, 0, 0, 7); g.fill(); }
  if (o.ice != null) { g.fillStyle = alpha('#eef6ff', 0.9); g.fillRect(cx - R, cy - R, R * 2, R * (0.18 + o.ice * 0.1)); g.fillRect(cx - R, cy + R * (0.82 - o.ice * 0.1), R * 2, R); }
  if (o.night) { g.fillStyle = linGrad(g, cx - R, 0, cx + R, 0, [alpha('#050818', 0), alpha('#050818', 0.2), alpha('#050818', o.night)]); g.fillRect(cx - R, cy - R, R * 2, R * 2); }
  g.fillStyle = radGrad(g, cx + R * 0.4, cy + R * 0.4, R * 0.2, R * 1.3, [alpha('#000', 0), alpha('#000', 0.55)]); g.fillRect(cx - R, cy - R, R * 2, R * 2);
  if (o.equator) { const a = o.equator; g.strokeStyle = alpha(ui.gold, 0.9 * a); g.lineWidth = 5; g.setLineDash([18, 12]); g.beginPath(); g.ellipse(cx, cy, R, R * 0.12, 0, 0, Math.PI); g.stroke(); g.setLineDash([]); }
  g.restore();
  ring(g, cx, cy, R, 3, alpha('#bfe6ff', 0.5));
  const bd = P(90, 23.7); if (o.bd !== false && bd.z > 0.1) { glow(g, bd.x, bd.y, 40, '#ff4a3a', 0.6); circle(g, bd.x, bd.y, 9, '#ff4a3a'); circle(g, bd.x, bd.y, 4, '#2f8a4a'); }
  return { bd };
}

// ================= কাশেমের ভাইরাল দিন: props =================
// pedalling pose for a rickshaw driver (figure origin on the ground under the saddle)
// figure origin = rickshaw-local (95, 0); hip on the saddle (-138), feet on the pedals around (10,-40)
export function pedalPose(t, speed = 5) {
  const ph = t * speed * 0.9, fF = [10 + Math.cos(ph) * 16, -40 + Math.sin(ph) * 16], fB = [10 + Math.cos(ph + Math.PI) * 16, -40 + Math.sin(ph + Math.PI) * 16];
  const knee = (f) => [lerp(0, f[0], 0.5) + 26, (f[1] - 138) / 2 - 6];
  return { head: [34, -240], sh: [22, -206], hip: [0, -140], eF: [46, -186], hF: [44, -172], eB: [42, -188], hB: [38, -174], kF: knee(fF), fF, kB: knee(fB), fB };
}
export function bag(g, x, y, s = 1, o = {}) {
  const c = o.color || '#1c1c22'; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  rr(g, -46, -62, 92, 62, 8); g.fillStyle = c; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = '#3a3a44'; g.lineWidth = 6; g.beginPath(); g.arc(0, -62, 18, Math.PI, 0); g.stroke();
  rr(g, -40, -40, 80, 4, 2); g.fillStyle = '#3a3a44'; g.fill(); rr(g, -6, -46, 12, 10, 2); g.fillStyle = '#c8a040'; g.fill();
  if (o.open) { poly(g, [[-46, -62], [46, -62], [40, -86], [-40, -86]], shade(c, 0.15)); for (let i = 0; i < 4; i++) money(g, -28 + i * 18, -66, 0.7, (i - 1.5) * 0.08); }
  g.fillStyle = alpha('#fff', 0.08); g.fillRect(-40, -58, 30, 50); g.restore();
}
export function money(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (let k = 0; k < 3; k++) { rr(g, -22, -12 - k * 3, 44, 22, 2); g.fillStyle = k === 2 ? '#7ab07a' : '#5a8a5a'; g.fill(); } g.fillStyle = '#f2e8c8'; g.fillRect(-4, -18, 8, 22); circle(g, 12, -7, 5, alpha('#2a4a2a', 0.5)); g.restore(); }
export function smartphone(g, x, y, s = 1, t = 0, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  rr(g, -70, -140, 140, 280, 18); g.fillStyle = '#111116'; g.fill(); rr(g, -62, -126, 124, 252, 10); g.fillStyle = o.screen || '#1e2a3a'; g.fill();
  o.content?.(g, -62, -126, 124, 252);
  if (o.rec) { circle(g, -42, -108, 7, (t % 1) < 0.6 ? '#ff3a3a' : alpha('#ff3a3a', 0.3)); }
  g.restore();
}
// social-post card (generic, no brand): avatar, caption, video frame, counters
export function postCard(g, x, y, w, t, o = {}) {
  const h = w * 1.25; g.save(); g.translate(x - w / 2, y - h / 2);
  rr(g, 0, 0, w, h, 22); g.fillStyle = '#f7f6f2'; g.fill();
  circle(g, 48, 48, 26, '#7a8a4a'); rr(g, 86, 30, w * 0.45, 14, 7); g.fillStyle = '#c8c4bc'; g.fill(); rr(g, 86, 54, w * 0.28, 10, 5); g.fillStyle = '#dedad2'; g.fill();
  o.title && o.text?.(g, 30, 110);
  rr(g, 24, 150, w - 48, h * 0.5, 12); g.fillStyle = '#2a3a4a'; g.fill(); o.frame?.(g, 24, 150, w - 48, h * 0.5);
  poly(g, [[w / 2 - 22, 150 + h * 0.25 - 26], [w / 2 + 26, 150 + h * 0.25], [w / 2 - 22, 150 + h * 0.25 + 26]], alpha('#fff', 0.85));
  g.restore();
}
export function tvCamera(g, x, y, s = 1, o = {}) {
  const ink = '#1a1a20'; g.save(); g.translate(x, y); g.scale((o.facing || 1) * s, s);
  for (const dx of [-40, 0, 40]) seg(g, [[0, -150], [dx, 0]], 5, '#3a3a44');
  rr(g, -60, -210, 120, 64, 10); g.fillStyle = ink; g.fill(); rr(g, 60, -196, 50, 36, 6); g.fillStyle = '#2a2a32'; g.fill(); circle(g, 112, -178, 16, '#3a4a6a'); circle(g, 112, -178, 8, '#9fd8ff');
  circle(g, -40, -200, 5, '#ff3a3a'); rr(g, -50, -236, 40, 26, 4); g.fillStyle = '#2a2a32'; g.fill(); g.restore();
}
export function mic(g, x, y, s = 1, rot = 0, col = '#c8302a') { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); seg(g, [[0, 0], [0, 60]], 8, '#1a1a20'); rr(g, -14, -6, 28, 22, 4); g.fillStyle = col; g.fill(); circle(g, 0, -14, 15, '#3a3a44'); circle(g, -4, -18, 4, alpha('#fff', 0.3)); g.restore(); }
export function envelope(g, x, y, s = 1, rot = 0, open = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(g, -50, -32, 100, 64, 4); g.fillStyle = '#efe4c8'; g.fill(); g.strokeStyle = '#8a7a5a'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(-50, -32); g.lineTo(0, open > 0.5 ? -70 : 4); g.lineTo(50, -32); g.stroke(); if (open > 0.5) { rr(g, -38, -60, 76, 50, 2); g.fillStyle = '#ffffff'; g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = '#b8b0a0'; g.fillRect(-30, -50 + i * 12, 50, 4); } } g.restore(); }
export function card(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(g, -60, -34, 120, 68, 4); g.fillStyle = '#fbfaf6'; g.fill(); g.strokeStyle = '#8a8478'; g.lineWidth = 1.5; g.stroke(); rr(g, -48, -20, 60, 9, 3); g.fillStyle = '#3a3a44'; g.fill(); for (let i = 0; i < 2; i++) { rr(g, -48, 0 + i * 12, 80, 5, 2); g.fillStyle = '#a8a49a'; g.fill(); } circle(g, 36, -12, 10, '#2f8a4a'); g.restore(); }
// heart / like / view counter popups
export function likeBurst(g, t, cx, cy, o = {}) { const R = rng(o.seed || 7), n = o.count || 18; for (let i = 0; i < n; i++) { const st = R() * (o.span || 2), u = ((t - st) % 2.2 + 2.2) % 2.2 / 2.2, x = cx + (R() - 0.5) * (o.w || 600) + Math.sin(u * 6 + i) * 20, y = cy - u * (o.h || 700); if (t < st) continue; const a = Math.sin(u * Math.PI); const heart = R() < 0.6; g.save(); g.globalAlpha *= a; g.translate(x, y); const sc = 0.8 + R() * 0.8; g.scale(sc, sc);
  if (heart) { g.fillStyle = '#ff4a5a'; g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-24, -6, -12, -24, 0, -10); g.bezierCurveTo(12, -24, 24, -6, 0, 10); g.fill(); } else { circle(g, 0, 0, 16, '#3a7af0'); seg(g, [[-6, 2], [-2, 6], [7, -5]], 3.5, '#fff'); } g.restore(); } }
