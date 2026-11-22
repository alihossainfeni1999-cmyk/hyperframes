// shots/02_body_mind.js — s022–s043: the cecum, vitamin K, the immune army, the gut-brain link.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { kitchen, lab, gut, voidSet, isolator } from '../sets/sets.js';
import { YOU, DOC, PEER } from '../cast.js';
import { microbe, swarm, mouse, bean, fiber, capsule, immuneCell, antibody, bodyOutline, organAt, stomachShape, gutShape, brainShape, label, wt, KINDS } from '../_lib.js';

const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));

// full blueprint body (s022, s041, s042)
function fullBody(g, o = {}) {
  UI.blueprint(g); const bp = UI.bpStroke(); const s = V(1.25, 1.3), cx = E.W / 2 + (o.dx ?? 0), top = V(80, 300);
  bodyOutline(g, cx, top, s, alpha(bp, 0.85));
  const [gx, gy] = organAt(cx, top, s, 'gut'), [sx, sy] = organAt(cx, top, s, 'stomach'), [bx, by] = organAt(cx, top, s, 'brain');
  stomachShape(g, sx, sy, s * 1.1, alpha(bp, 0.7));
  return { bp, s, cx, top, gx, gy: gy + 30 * s, bx, by };
}

// s022 — within weeks your gut starts to look different
registerShot('s022', { draw(g, t, info) {
  const b = fullBody(g, { dx: V(-120, 0) }), pul = 0.5 + 0.5 * Math.sin(t * 5), on = ease.inOut(prog(t, 0.6, 1.6));
  gutShape(g, b.gx, b.gy, b.s * (0.9 + 0.08 * on * pul), mix(b.bp, S().ui.accent, on), { w: 9, glow: on > 0.1 ? alpha(S().ui.accent, 0.8 * on) : null });
  UI.badge(g, { str: 'কয়েক সপ্তাহ পর', a: ease.out(prog(t, 0.1, 0.5)), size: V(48, 50) });
} });

// mouse-gut line diagram (s023)
function mouseGut(g, x, y, s, cec, c, hi) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 4 / s; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 240, 130, 0, 0, 7); g.stroke();                     // body outline
  g.beginPath(); g.ellipse(250, -40, 70, 55, -0.3, 0, 7); g.stroke();                 // head
  g.beginPath(); g.moveTo(-240, 10); g.quadraticCurveTo(-330, 60, -380, -20); g.stroke(); // tail
  // small intestine squiggle
  g.beginPath(); g.moveTo(140, -40); for (let i = 0; i < 9; i++) g.quadraticCurveTo(100 - i * 18, i % 2 ? -70 : 10, 80 - i * 18, -30); g.stroke();
  // cecum pouch
  g.fillStyle = alpha(hi, 0.18); g.strokeStyle = hi; g.lineWidth = 5 / s; g.beginPath(); g.arc(-90, 20, cec, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = c; g.lineWidth = 4 / s; g.beginPath(); g.moveTo(-90 + cec * 0.7, 20 - cec * 0.7); g.quadraticCurveTo(-20, -90, 60, -60); g.stroke();
  g.restore();
}
registerShot('s023', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), acc = S().ui.accent, gold = S().ui.gold;
  const tC = wt(info, 'cecum', 3.2), tS = wt(info, 'swells', 4.0), grow = ease.inOut(prog(t, tS, tS + 1.6));
  const cam = 1 + 0.05 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(cam, cam); g.translate(-E.W / 2, -E.H / 2);
  const pos = E.vertical ? [[E.W / 2, E.H * 0.3], [E.W / 2, E.H * 0.68]] : [[E.W * 0.27, E.H * 0.52], [E.W * 0.73, E.H * 0.52]];
  mouseGut(g, pos[0][0], pos[0][1], V(0.95, 0.95), 40, alpha(bp, 0.8), t > tC ? gold : bp);
  mouseGut(g, pos[1][0], pos[1][1], V(0.95, 0.95), 40 + 85 * grow, alpha(bp, 0.8), t > tC ? mix(gold, acc, grow) : bp);
  label(g, t, 'স্বাভাবিক', pos[0][0], pos[0][1] - V(220, 200), { start: 0.3 }); label(g, t, 'জীবাণুমুক্ত', pos[1][0], pos[1][1] - V(220, 200), { start: 0.6, color: acc });
  UI.callout(g, t, { at: [pos[0][0] - 86, pos[0][1] + 20], to: [pos[0][0] - 60, pos[0][1] + V(220, 200)], str: 'সিকাম', color: gold, start: tC, size: V(40, 42) });
  if (grow > 0.3) label(g, t, 'কয়েক গুণ বড়', pos[1][0], pos[1][1] + V(230, 220), { start: tS + 0.6, color: acc, size: V(36, 38) });
  g.restore();
} });

// s024 — packed with food nobody is digesting
registerShot('s024', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.08, 1.0) };
  gut(g, t, cam, { wall: '#5a2440', hi: '#e0909c', seed: 44 });
  const R = rng(12);
  layer(g, cam, 1, (g) => { for (let i = 0; i < 26; i++) { const x = ((R() * E.W + t * (20 + R() * 30)) % (E.W + 200)) - 100, y = R() * E.H, rot = t * (R() - 0.5) + R() * 6; if (i % 3 === 0) fiber(g, x - 80, y, 160, t, { amp: 8, w: 8, ph: i, color: '#8ab070' }); else bean(g, x, y, 1.2 + R(), rot); } });
  layer(g, cam, 0.6, (g) => FX.fog(g, E.H * 0.3, E.H * 0.5, '#3a1430', 0.3));
} });

// s025 — a quieter problem: DOC at a monitor at night
registerShot('s025', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08), x: 40 };
  const { GY, CX, M, benchTop } = lab(g, t, cam);
  layer(g, cam, 1, (g) => {
    const mx = CX + V(160, 60);
    FX.screen(g, { x: mx, y: benchTop - 170, w: 240, h: 150, glowC: '#7fd0d6', a: 0.3 }, (g, x, y, w, h) => { for (let i = 0; i < 5; i++) { g.fillStyle = alpha('#7fd0d6', 0.6); g.fillRect(x + 20, y + 20 + i * 24, (w - 40) * (0.4 + 0.5 * Math.abs(Math.sin(i * 1.7))), 8); } });
    glow(g, mx + 120, benchTop - 90, 420, '#7fd0d6', 0.18);
    drawFigure(g, { x: mx - V(180, 120), y: GY, s: 1.7, facing: 1, outfit: DOC, pose: breathe(POSES.think, t), expr: 'thinking', look: [0.6, 0], rim: { color: '#9fe0ff', dir: [1, -0.2] } });
  });
  FX.dust(g, t, { count: 30, color: '#cfe0ff', a: 0.25 });
} });

// s026 — some gut bacteria make vitamin K
registerShot('s026', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) };
  gut(g, t, cam);
  const gold = S().ui.gold, tK = wt(info, 'vitamin', 0.8), tC = wt(info, 'clot', 2.8);
  layer(g, cam, 1, (g) => {
    const xs = [E.W * 0.25, E.W * 0.5, E.W * 0.75];
    xs.forEach((x, i) => { const y = E.H * 0.62 + Math.sin(t * 2 + i) * 10; microbe(g, x, y, 60, KINDS[i], t + i, { face: true, expr: 'happy' });
      for (let k = 0; k < 4; k++) { const ph = ((t - tK + 0.2) * 0.7 + k / 4 + i * 0.13) % 1; if (t < tK - 0.2) continue; const ky = lerp(y - 70, E.H * 0.12, ph), kx = x + Math.sin(ph * 6 + k) * 40; capsule(g, kx, ky, 0.7, Math.sin(ph * 4), gold, shade(gold, -0.15)); text(g, 'K', kx, ky + 1, { size: 26, color: '#3a2a10', font: FONTS.ui, weight: 900 }); } });
  });
  label(g, t, 'ভিটামিন কে', E.W / 2, E.H * 0.4, { start: tK + 0.2, color: gold, size: V(64, 64), glow: 20 });
  label(g, t, '→ রক্ত জমাট বাঁধা', E.W / 2, E.H * 0.4 + V(70, 76), { start: tC, size: V(38, 40) });
} });

// s027 — germ-free rats on a low vitamin K diet started to bleed
registerShot('s027', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12), x: -40 };
  const { GY, CX, M, benchTop } = lab(g, t, cam);
  const tB = wt(info, 'bleed', 3.0), drop = ease.out(prog(t, tB - 0.1, tB + 0.4));
  layer(g, cam, 1, (g) => {
    const y = benchTop, x = CX - V(120, 60);
    g.fillStyle = '#cfd6ea'; g.beginPath(); g.moveTo(x + 150, y - 50); g.lineTo(x + 300, y - 50); g.lineTo(x + 280, y); g.lineTo(x + 170, y); g.closePath(); g.fill();
    text(g, 'কম K', x + 225, y - 25, { size: 26, color: '#2a2c48', font: FONTS.ui, weight: 900 });
    mouse(g, x, y, 2.0, { t, facing: 1, expr: t > tB ? 'scared' : 'neutral', jitter: t > tB, rim: M.rim });
    if (drop > 0) { const dx = x + 10, dy = y - 30 + drop * 26; g.fillStyle = '#d63a3a'; g.beginPath(); g.moveTo(dx, dy - 22 * drop); g.quadraticCurveTo(dx + 14 * drop, dy, dx, dy + 8 * drop); g.quadraticCurveTo(dx - 14 * drop, dy, dx, dy - 22 * drop); g.fill(); glow(g, dx, dy, 60, '#ff4a4a', 0.4 * drop); }
  });
  label(g, t, 'জীবাণুমুক্ত ইঁদুর', E.W / 2 - V(100, 0), E.H * 0.18, { start: 0.2 });
  FX.dust(g, t, { count: 30, color: '#cfe0ff', a: 0.25 });
} });

// s028 — a missing microbe showing up as a bruise (forearm insert)
registerShot('s028', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  voidSet(g, t, cam, { floorGlow: '#5a3a6a' });
  const tM = wt(info, 'missing', 0.1), tB = wt(info, 'bruise', 2.4), bz = ease.out(prog(t, tB - 0.1, tB + 0.8));
  layer(g, cam, 1, (g) => {
    const y = E.H * 0.6, ink = S().ink, x0 = -60, x1 = E.W * 0.78;
    rr(g, x0, y - 85, x1 - x0, 170, 85); g.fillStyle = ink; g.fill();                       // forearm
    g.strokeStyle = alpha('#ffc68a', 0.9); g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 300, y - 83); g.lineTo(x1 - 90, y - 83); g.stroke();
    circle(g, x1 + 20, y, 120, ink); g.strokeStyle = alpha('#ffc68a', 0.9); g.beginPath(); g.arc(x1 + 20, y, 120, Math.PI * 1.15, Math.PI * 1.7); g.stroke(); // fist
    rr(g, -120, y - 115, 420, 230, 60); g.fillStyle = '#d64a33'; g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(260, y - 115, 40, 230); // hoodie sleeve
    const bx = E.W * 0.5; if (bz > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, bx, y + 10, 0, 110 * bz, [alpha('#9a5ad0', 0.95), alpha('#6a2a90', 0.55), alpha('#5a2a80', 0)]); g.beginPath(); g.arc(bx, y + 10, 120 * bz, 0, 7); g.fill(); g.restore(); }
    const ga = clamp(1 - prog(t, tM + 0.4, tM + 1.6)); microbe(g, bx, y - 280, 70, 'rod', t, { a: ga * 0.8, glowA: 0.15 });
  });
  label(g, t, 'কালশিটে দাগ', E.W * 0.5, E.H * 0.82, { start: tB + 0.3, color: '#c08ae8' });
} });

// s029 — Next, your immune system
registerShot('s029', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) };
  gut(g, t, cam, { wall: '#3a2a5a', hi: '#a0a0ff', seed: 5 });
  layer(g, cam, 1, (g) => { for (let i = 0; i < 7; i++) immuneCell(g, E.W * (0.12 + i * 0.127), E.H * 0.72 + Math.sin(t * 2 + i) * 8, 52, t + i, { expr: 'determined' }); });
  UI.bigLine(g, t, { str: 'আপনার রোগ প্রতিরোধ ব্যবস্থা', dur: info.dur, y: E.H * 0.3, color: '#e8ecf6' });
} });

// training camp helper
function camp(g, t, cam, o = {}) {
  gut(g, t, cam, { wall: '#3a2a5a', hi: '#a0a0ff', seed: 5 });
  layer(g, cam, 0.9, (g) => { const fy = E.H * 0.8; g.fillStyle = alpha('#140c22', 0.7); g.fillRect(-E.W, fy, E.W * 3, E.H); for (let i = 0; i < 10; i++) { g.setLineDash([12, 12]); ring(g, 150 + i * 190, fy - 10, 60, 2, alpha('#a0a0ff', 0.25)); g.setLineDash([]); } });
  return E.H * 0.8;
}
// s030 — learns by practicing on your bacteria
registerShot('s030', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06), x: 20 * t };
  const fy = camp(g, t, cam);
  layer(g, cam, 1, (g) => { for (let i = 0; i < 4; i++) { const x = 260 + i * 440, hit = Math.sin(t * 6 + i * 1.3), lean = Math.max(0, hit) * 26;
    immuneCell(g, x + lean, fy - 80, 62, t + i, { expr: 'determined' }); microbe(g, x + 170 + lean * 0.4, fy - 80, 46, KINDS[i], t + i, { face: true, expr: 'happy' });
    if (hit > 0.92) FX.sparkle(g, x + 110, fy - 100, 22, '#fff4d0', 0.9); } });
} });

// s031 — immune tissue stays small and underdeveloped
registerShot('s031', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), acc = S().ui.accent;
  const tS = wt(info, 'small', 2.4), pos = E.vertical ? [[E.W / 2, E.H * 0.32], [E.W / 2, E.H * 0.7]] : [[E.W * 0.3, E.H * 0.55], [E.W * 0.7, E.H * 0.55]];
  const R = rng(3);
  pos.forEach(([x, y], k) => { const n = k ? 7 : 34, rad = k ? 90 : 190, shrink = k ? lerp(1, 0.7, ease.inOut(prog(t, tS, tS + 0.8))) : 1;
    g.setLineDash([10, 10]); ring(g, x, y, rad * shrink + 30, 2, alpha(k ? acc : bp, 0.5)); g.setLineDash([]);
    for (let i = 0; i < n; i++) { const an = R() * 6.28, d = Math.sqrt(R()) * rad * shrink, on = ease.outBack(prog(t, 0.2 + i * 0.02, 0.5 + i * 0.02)); if (on > 0) { ring(g, x + Math.cos(an) * d, y + Math.sin(an) * d, 18 * on, 3, k ? acc : '#e8ecf6'); } }
    label(g, t, k ? 'জীবাণুমুক্ত' : 'স্বাভাবিক', x, y - V(270, 230), { start: 0.3 + k * 0.3, color: k ? acc : S().ui.cream }); });
  label(g, t, 'অন্ত্রের রোগ প্রতিরোধী টিস্যু', E.W / 2, E.H * 0.1, { start: 0.1, color: S().ui.gold, size: V(40, 40) });
} });

// s032 — fewer defenders
registerShot('s032', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.05) }; const fy = camp(g, t, cam);
  layer(g, cam, 1, (g) => { for (const i of [2, 5, 8]) immuneCell(g, 150 + i * 190, fy - 70, 58, t + i, { expr: 'nervous' }); });
  label(g, t, 'রক্ষী কম', E.W / 2, E.H * 0.2, { start: 0.05, color: S().ui.accent, size: V(56, 56) });
} });
// s033 — fewer antibodies
registerShot('s033', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.05, 1.0) };
  gut(g, t, cam, { wall: '#3a2a5a', hi: '#a0a0ff', seed: 5 });
  layer(g, cam, 1, (g) => { for (let i = 0; i < 4; i++) antibody(g, E.W * (0.2 + i * 0.2) + Math.sin(t + i) * 20, E.H * 0.55 + Math.sin(t * 1.4 + i) * 30, 2.2, Math.sin(t * 0.8 + i) * 0.5); });
  UI.readout(g, { label: 'অ্যান্টিবডি', value: '↓', x: E.W / 2, y: E.H * 0.22, align: 'center', color: S().ui.accent, size: V(80, 80), a: ease.out(prog(t, 0.05, 0.3)) });
} });
// s034 — an army that never got to train
registerShot('s034', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08), x: -30 }; const fy = camp(g, t, cam);
  layer(g, cam, 1, (g) => { for (let i = 0; i < 3; i++) { const x = 380 + i * 520;
    seg(g, [[x + 150, fy], [x + 150, fy - 170]], 8, '#3a2a40'); for (const r of [56, 38, 18]) ring(g, x + 150, fy - 220, r, 8, r === 18 ? '#d64a33' : '#e8e0d0');
    immuneCell(g, x - 20, fy - 70, 60, t + i, { expr: i === 1 ? 'confused' : 'sleepy' }); } });
} });

// s035 — Remember that. It's about to matter.
registerShot('s035', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.2 }, { mood: 'night' }), cam, 0.4); veil(g, '#05040a', 0.55);
  const M = mood('night');
  layer(g, cam, 1, (g) => bigFace(g, E.W / 2 - V(120, 0), E.H * 0.62, V(330, 350), { outfit: YOU, expr: 'determined', look: [0.4, 0], rimColor: M.rim, rimSide: 1 }));
} });

// isolator scene helper (s036, s037, s039)
function isoScene(g, t, cam, inside, o = {}) {
  const M = mood('interiorCool'); const r = lab(g, t, cam, { bench: o.bench });
  layer(g, cam, 1, (g) => isolator(g, E.W / 2 + (o.dx || 0), o.by ?? r.benchTop + 8, o.w ?? V(760, 620), o.h ?? V(420, 480), t, M, inside));
  return { ...r, M };
}
// s036 — But first, the strangest part
registerShot('s036', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12), x: -60 + 40 * t };
  isoScene(g, t, cam, (g, x, y, w, h) => { for (let i = 0; i < 3; i++) mouse(g, x + w * (0.25 + i * 0.25), y + h - 20, 1.0, { t: t + i, facing: i % 2 ? -1 : 1, rim: '#cfe0ff' }); });
  veil(g, '#04050c', 0.25);
  FX.dust(g, t, { count: 40, color: '#cfe0ff', a: 0.3 });
} });
// s037 — Germ-free mice behave differently
registerShot('s037', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const M = mood('interiorCool');
  blurLayer(g, 10, (g) => lab(g, t, { z: 1.3 }, { bench: false }), cam, 0.5);
  layer(g, cam, 1, (g) => { const by = E.H * V(0.9, 0.75); isolator(g, E.W / 2, by, V(1500, 1000), V(760, 900), t, M, (g, x, y, w, h) => {
    const px = E.W / 2 + Math.sin(t * 2.4) * 260; mouse(g, px, by - 40, V(2.4, 2.2), { t, facing: Math.cos(t * 2.4) > 0 ? 1 : -1, expr: 'nervous', jitter: true, rim: M.practical });
    FX.rings(g, px + 80, by - 200, t, { color: '#cfe0ff', a: 0.4, r1: 200 }); }); });
} });

// s038 — Japan 2004: exaggerated stress response
function gauge(g, x, y, r, v, c, acc, t) {
  g.lineWidth = 16; g.lineCap = 'round';
  g.strokeStyle = alpha(c, 0.25); g.beginPath(); g.arc(x, y, r, Math.PI, Math.PI * 1.66); g.stroke();
  g.strokeStyle = alpha(acc, 0.6); g.beginPath(); g.arc(x, y, r, Math.PI * 1.7, Math.PI * 2); g.stroke();
  const an = Math.PI + Math.PI * v + Math.sin(t * 30) * 0.02 * v; seg(g, [[x, y], [x + Math.cos(an) * r * 0.85, y + Math.sin(an) * r * 0.85]], 6, v > 0.75 ? acc : c); circle(g, x, y, 12, c);
}
registerShot('s038', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), acc = S().ui.accent, gold = S().ui.gold;
  const tJ = wt(info, 'japan', 0.6), tY = wt(info, 'two', 1.5), tE = wt(info, 'exaggerated', 3.6);
  label(g, t, 'জাপান', E.W / 2 - V(110, 100), E.H * 0.12, { start: tJ, color: gold, size: V(52, 52) }); label(g, t, '· ২০০৪', E.W / 2 + V(120, 110), E.H * 0.12, { start: tY, color: gold, size: V(52, 52) });
  const pos = E.vertical ? [[E.W / 2, E.H * 0.38], [E.W / 2, E.H * 0.72]] : [[E.W * 0.3, E.H * 0.62], [E.W * 0.7, E.H * 0.62]];
  pos.forEach(([x, y], k) => { const v = k ? lerp(0.35, 0.95, ease.outBack(prog(t, tE, tE + 0.8))) : 0.35 + 0.03 * Math.sin(t * 2);
    gauge(g, x, y - 40, V(170, 160), v, bp, acc, t); mouse(g, x - 30, y + V(150, 140), 1.3, { t: t + k, facing: 1, expr: k && t > tE ? 'nervous' : 'neutral', jitter: k && t > tE, rim: bp });
    label(g, t, k ? 'জীবাণুমুক্ত' : 'স্বাভাবিক', x, y + V(220, 210), { start: 0.2, color: k ? acc : S().ui.cream, size: V(34, 36) }); });
  label(g, t, 'স্ট্রেস প্রতিক্রিয়া', E.W / 2, E.H * 0.26, { start: tE - 0.6, size: V(40, 42) });
} });

// s039 — changes in anxiety and social behaviour
registerShot('s039', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) }; const M = mood('interiorCool');
  const tA = wt(info, 'anxiety', 1.4), tS = wt(info, 'social', 2.2);
  blurLayer(g, 10, (g) => lab(g, t, { z: 1.3 }, { bench: false }), cam, 0.5);
  layer(g, cam, 1, (g) => { const by = E.H * V(0.86, 0.75); isolator(g, E.W / 2, by, V(1600, 1000), V(700, 900), t, M, (g, x, y, w, h) => {
    mouse(g, x + 120, by - 30, 1.6, { t, facing: -1, expr: 'nervous', jitter: true, rim: M.practical });
    mouse(g, x + w * 0.55, by - 30, 1.6, { t: t + 1, facing: -1, rim: M.practical }); mouse(g, x + w * 0.8, by - 30, 1.6, { t: t + 2, facing: 1, rim: M.practical }); });
    UI.callout(g, t, { at: [E.W / 2 - V(680, 380), by - 90], to: [E.W / 2 - V(480, 300), by - V(380, 500)], str: 'উদ্বেগ', color: S().ui.gold, start: tA, size: V(40, 42) });
    UI.callout(g, t, { at: [E.W / 2 + V(250, 120), by - 110], to: [E.W / 2 + V(380, 180), by - V(420, 560)], str: 'সামাজিক আচরণ', color: S().ui.gold, start: tS, size: V(40, 42) }); });
} });

// s040 — still debated (two scientists shrug)
registerShot('s040', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06), x: 20 };
  const { GY, CX, M } = lab(g, t, cam);
  const tD = wt(info, 'debated', 1.8), rim = { color: M.rim, dir: [0, -1] };
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: CX - V(260, 180), y: GY, s: 1.7, facing: 1, outfit: DOC, pose: breathe(posesAt(t, [[0, 'explain'], [tD - 0.3, 'shrug']]), t), expr: t > tD - 0.3 ? 'confused' : 'thinking', rim });
    drawFigure(g, { x: CX + V(260, 180), y: GY, s: 1.7, facing: -1, outfit: PEER, pose: breathe(posesAt(t, [[0, 'crossArms'], [tD - 0.1, 'shrug']]), t, 1, 2), expr: t > tD - 0.1 ? 'confused' : 'neutral', rim });
    UI.bubble(g, CX, GY - V(470, 470), { w: 110, h: 76, str: '?' });
  });
  UI.badge(g, { str: 'এখনো বিতর্কিত', a: ease.out(prog(t, tD, tD + 0.3)), size: V(44, 46) });
} });

// s041 — it hints at something wild (gut glows)
registerShot('s041', { draw(g, t, info) {
  const b = fullBody(g), on = ease.inOut(prog(t, 0.3, 1.8)), gold = S().ui.gold;
  brainShape(g, b.bx, b.by, b.s * 0.9, alpha(b.bp, 0.8));
  gutShape(g, b.gx, b.gy, b.s * 0.9, mix(b.bp, '#7fe0b0', on), { w: 9, glow: alpha('#7fe0b0', on) });
  g.save(); g.beginPath(); g.rect(b.gx - 80 * b.s, b.gy - 55 * b.s, 160 * b.s, 115 * b.s); g.clip(); swarm(g, t, { seed: 4, count: 20, area: [b.gx - 80 * b.s, b.gy - 50 * b.s, 160 * b.s, 105 * b.s], r: [4, 9], a: on }); g.restore();
} });
// s042 — your gut bacteria might be nudging your mind
registerShot('s042', { draw(g, t, info) {
  const b = fullBody(g), gold = S().ui.gold, tM = wt(info, 'mind', 2.3);
  const lit = ease.inOut(prog(t, tM - 0.4, tM + 0.4));
  gutShape(g, b.gx, b.gy, b.s * 0.9, '#7fe0b0', { w: 9, glow: alpha('#7fe0b0', 0.9) });
  brainShape(g, b.bx, b.by, b.s * 0.9, mix(b.bp, gold, lit), alpha(gold, 0.3 * lit)); if (lit > 0) glow(g, b.bx, b.by, 200 * b.s, gold, 0.5 * lit);
  const path = (u) => [b.cx + Math.sin(u * 9) * 14 * b.s, lerp(b.gy - 40 * b.s, b.by + 30 * b.s, u)];
  g.strokeStyle = alpha(gold, 0.5); g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = path(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let k = 0; k < 4; k++) { const u = ((t * 0.7 + k / 4) % 1); const [x, y] = path(u); glow(g, x, y, 40, gold, 0.9); circle(g, x, y, 7, '#fff8e0'); }
  label(g, t, 'অন্ত্র', b.cx + V(220, 200), b.gy, { start: 0.2, size: V(36, 38) }); label(g, t, 'মস্তিষ্ক', b.cx + V(220, 200), b.by, { start: 0.6, size: V(36, 38) });
} });

// s043 — So... would you die? (scared face, void)
registerShot('s043', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12) };
  voidSet(g, t, cam, { floorGlow: '#6a1a1a' }); veil(g, '#200000', 0.2);
  layer(g, cam, 1, (g) => bigFace(g, E.W / 2, E.H * 0.62, V(330, 350), { outfit: YOU, expr: 'scared', look: [0, -0.2], rimColor: '#ff6a5a', rimSide: -1 }));
} });
