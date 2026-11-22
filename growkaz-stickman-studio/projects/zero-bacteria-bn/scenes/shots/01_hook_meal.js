// shots/01_hook_meal.js — s001–s021: the hook, the title, digestion and fuel.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { kitchen, kTable, bowl, lab, gut, voidSet, isolator } from '../sets/sets.js';
import { YOU, DOC, MICROBES } from '../cast.js';
import { microbe, swarm, germ, crossOut, mouse, bean, broccoli, bread, fiber, hexMol, bodyOutline, organAt, stomachShape, gutShape, label, wt, fadeOut, KINDS } from '../_lib.js';

const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));
const rimTop = (M) => ({ color: M.rim, dir: [0, -1] });

// galaxy of microbes inside a circle (used for the belly glow)
function belly(g, t, x, y, R, a = 1, seed = 3, alive) {
  g.save(); g.globalAlpha *= a; glow(g, x, y, R * 1.8, '#7fe0b0', 0.25);
  g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
  swarm(g, t, { seed, count: 46, area: [x - R, y - R, R * 2, R * 2], r: [5, 11], speed: 14, alive });
  g.restore();
}

// s001 — 38 trillion bacteria living inside you
registerShot('s001', { draw(g, t, info) {
  const GYv = E.H * V(0.8, 0.68), bx = E.W / 2 - V(260, 0), s = V(2.0, 2.2);
  const by = GYv - 128 * s;
  const z = push(t, info.dur, 1, 1.16), cam = { z, x: (bx - E.W / 2) * 0.3 * ease.inOut(t / info.dur), y: (by - E.H / 2) * 0.25 * ease.inOut(t / info.dur) };
  const { GY, M } = voidSet(g, t, cam);
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: bx, y: GY, s, facing: 1, outfit: YOU, pose: breathe(POSES.relaxed, t), expr: 'neutral', look: [0.3, 0.6], rim: { color: '#9fe8c4', dir: [0.6, -0.6] } });
    belly(g, t, bx + 4, GY - 132 * s, 62 * s * 0.55, ease.out(prog(t, 0.2, 1.2)));
  });
  FX.dust(g, t, { count: 40, color: '#9fe8c4', a: 0.3 });
  const tT = wt(info, 'trillion', 1.7), p = ease.inOut(prog(t, tT - 0.6, tT + 0.4));
  const n = Math.round(38 * p); const str = n + ',000,000,000,000';
  UI.readout(g, { label: 'ব্যাকটেরিয়া', value: str, x: E.W - V(140, 80), y: E.H * V(0.3, 0.2), align: 'right', size: V(64, 58), a: ease.out(prog(t, 0.8, 1.2)) });
} });

// s002 — roughly one for every human cell
registerShot('s002', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold;
  const x0 = V(560, 200), w = V(1000, 720), y1 = E.H * 0.38, y2 = E.H * 0.6;
  const row = (y, lab, col, p, icon) => {
    text(g, lab, x0, y - 60, { size: V(38, 42), color: col, font: FONTS.ui, weight: 900, align: 'left', spacing: 2 });
    rr(g, x0, y - 24, w, 48, 24); g.fillStyle = alpha(col, 0.1); g.fill();
    rr(g, x0, y - 24, Math.max(48, w * p), 48, 24); g.fillStyle = col; g.fill(); glow(g, x0 + w * p, y, 60, col, 0.4);
    icon(V(380, 110), y);
  };
  const p1 = ease.inOut(prog(t, 0.2, 1.4)), p2 = ease.inOut(prog(t, 0.5, 1.7));
  row(y1, 'মানব কোষ', bp, p1, (x, y) => { ring(g, x, y, 44, 4, bp); circle(g, x + 8, y - 4, 13, alpha(bp, 0.6)); });
  row(y2, 'ব্যাকটেরিয়া', MICROBES.rod, p2, (x, y) => microbe(g, x, y, 30, 'rod', t, { glowA: 0.2 }));
  const tOne = wt(info, 'one', 0.6), k = ease.outBack(prog(t, tOne + 0.2, tOne + 0.6));
  if (k > 0) { g.save(); g.translate(E.W / 2 + V(120, 0), E.H * 0.8); g.scale(k, k); text(g, '≈ 1 : 1', 0, 0, { size: V(92, 96), color: gold, font: FONTS.ui, weight: 900, glow: 24, glowColor: alpha(gold, 0.6) }); g.restore(); }
} });

// s003 — title over a vanishing microbe galaxy
registerShot('s003', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.04, 1.0) };
  voidSet(g, t, cam, { floorGlow: '#203050' });
  const tGone = wt(info, 'every', 1.3);
  layer(g, cam, 0.6, (g) => swarm(g, t, { seed: 11, count: 70, area: [-100, 0, E.W + 200, E.H], r: [10, 22], speed: 18, alive: (i) => 1 - ease.inOut(prog(t, tGone + (i % 23) * 0.06, tGone + 0.3 + (i % 23) * 0.06)) }));
  UI.titleCard(g, t, { lines: ['যদি আপনার শরীরে', 'একটাও ব্যাকটেরিয়া না থাকে?'], dur: info.dur, y: E.H * 0.46 });
} });

// s004 — No germs. No stomach bugs.
registerShot('s004', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.02, 1.07), x: 20 };
  const { GY, CX, M } = kitchen(g, t, cam, { mood: 'golden' });
  const x = CX - V(320, 170), s = V(1.7, 1.8);
  layer(g, cam, 1, (g) => drawFigure(g, { x, y: GY, s, facing: 1, outfit: YOU, pose: breathe(posesAt(t, [[0, 'relaxed'], [0.4, 'explain']]), t), expr: 'smile', rim: rimTop(M) }));
  const t1 = wt(info, 'germs', 0.2), t2 = wt(info, 'stomach', 1.0);
  const icon = (tt, ix, iy, col, lab) => { const k = ease.outBack(prog(t, tt - 0.1, tt + 0.25)); if (k <= 0) return; g.save(); g.translate(ix, iy); g.scale(k, k); germ(g, 0, 0, 56, t, { color: col }); g.restore(); crossOut(g, ix, iy, 100, ease.out(prog(t, tt + 0.35, tt + 0.7))); label(g, t, lab, ix, iy + 150, { start: tt, size: V(34, 38) }); };
  icon(t1, CX + V(220, 140), E.H * V(0.42, 0.36), '#ff5a4a', 'জীবাণু');
  icon(t2, CX + V(560, 300), E.H * V(0.42, 0.52), '#b07a3a', 'পেটের অসুখ');
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s005 — A perfectly clean body. Sounds great, right?
registerShot('s005', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.04, 1.16), x: -60 };
  const { GY, CX, M } = kitchen(g, t, cam, { mood: 'golden' });
  const x = CX - V(120, 0), s = V(1.8, 1.9), tR = wt(info, 'right', 2.6);
  layer(g, cam, 1, (g) => drawFigure(g, { x, y: GY, s, facing: 1, outfit: YOU, pose: breathe(posesAt(t, [[0, 'relaxed'], [0.3, 'cheer'], [tR - 0.1, 'shrug']]), t), expr: t < tR - 0.1 ? 'joy' : 'smirk', rim: rimTop(M) }));
  const R = rng(5); for (let i = 0; i < 10; i++) { const ph = R() * 6, a = clamp(Math.sin(t * 3 + ph)) * clamp(1 - prog(t, tR - 0.3, tR + 0.3)); FX.sparkle(g, x + (R() - 0.5) * 520, GY - 250 * s * R() - 60, 14 + R() * 12, '#fff4d0', a); }
  FX.lensStreak(g, E.W / 2, E.H * 0.3, E.W, '#ffe0b0', 0.15);
} });

// s007 — inside the isolator, a mouse at the glass; DOC blurred behind
registerShot('s007', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1), x: 30 };
  const M = mood('interiorCool');
  blurLayer(g, 12, (g) => { const r = lab(g, t, { z: 1 }, { bench: false }); drawFigure(g, { x: E.W / 2 + V(420, 200), y: r.GY - 40, s: 2.2, facing: -1, outfit: DOC, pose: breathe(POSES.think, t), expr: 'thinking', rim: { color: M.rim, dir: [-1, -0.3] } }); }, cam, 0.5);
  layer(g, cam, 1, (g) => {
    const by = E.H * V(0.9, 0.75);
    isolator(g, E.W / 2, by, V(1500, 1000), V(760, 900), t, M, (g, x, y, w, h) => {
      g.fillStyle = alpha('#2a2c48', 0.6); g.fillRect(x, by - 50, w, 50);
      mouse(g, E.W / 2 + V(140, 60), by - 50, V(2.6, 2.4), { t, sniff: true, facing: 1, rim: M.practical });
    });
  });
  FX.dust(g, t, { count: 40, color: '#cfe0ff', a: 0.3 });
} });

// s008 — bacteria aren't just passengers
registerShot('s008', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  gut(g, t, cam);
  layer(g, cam, 1, (g) => swarm(g, t, { seed: 21, count: 16, area: [-200, E.H * 0.25, E.W + 400, E.H * 0.5], r: [36, 60], speed: 60, face: true, expr: 'smile' }));
} });

// s009 — doing jobs you never knew needed doing (hard hats, chomping food)
registerShot('s009', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.05, 1.0), x: -40 + 30 * t };
  gut(g, t, cam);
  const R = rng(4);
  layer(g, cam, 1, (g) => {
    for (let i = 0; i < 9; i++) {
      const x = 180 + i * 200 + R() * 60, y = E.H * (0.3 + R() * 0.4), kind = KINDS[i % 4], hatT = 0.3 + i * 0.12;
      const chomp = Math.abs(Math.sin(t * 7 + i)); const fx = x + 70, fy = y + 10;
      bean(g, fx, fy, 0.9 * (1 - 0.6 * ((t * 0.35 + R()) % 1)), t + i);
      microbe(g, x + chomp * 10, y, 44, kind, t + i, { face: true, expr: chomp > 0.5 ? 'happy' : 'determined', hat: t > hatT, rot: 0 });
      if (chomp > 0.85) FX.sparkle(g, fx - 10, fy - 20, 12, '#fff2c0', 0.8);
    }
  });
} });

// s010 — Let's start with your next meal (kitchen wide)
registerShot('s010', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06), x: 30 };
  const { GY, CX, M } = kitchen(g, t, cam);
  layer(g, cam, 1, (g) => {
    const tx = CX + V(80, 40); FX.chair(g, tx - 200, GY, 1.3, shade(M.wall, -0.55));
    const { top } = kTable(g, tx, GY, M, 320); bowl(g, tx + 40, top, 1.1);
    drawFigure(g, { x: tx - 220, y: GY, s: 1.3, facing: 1, outfit: YOU, pose: breathe(POSES.sit, t), expr: 'smile', look: [0.5, 0.4], rim: rimTop(M), shadow: false });
  });
  blurLayer(g, 10, (g) => { circle(g, E.W - 160, E.H - 120, 160, 'rgba(40,70,40,.8)'); circle(g, E.W - 300, E.H - 60, 120, 'rgba(30,55,30,.8)'); }, cam, 1.6);
  FX.dust(g, t, { count: 40, color: '#ffe2bd', a: 0.3 });
} });

// s011 — Beans, vegetables, a slice of bread (top-down plate)
registerShot('s011', { draw(g, t, info) {
  const M = mood('interiorWarm'), cx = E.W / 2, cy = E.H / 2;
  g.fillStyle = linGrad(g, 0, 0, E.W, E.H, [shade(M.wall, -0.3), shade(M.wall, -0.6)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  for (let i = -10; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * 120, -E.H, 4, E.H * 3); }
  glow(g, cx - 200, cy - 200, 900, M.key, 0.25);
  g.save(); g.translate(cx, cy); g.rotate(t * 0.05); g.scale(push(t, info.dur, 1, 1.08), push(t, info.dur, 1, 1.08));
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(14, 20, 330, 330, 0, 0, 7); g.fill();
  circle(g, 0, 0, 330, '#ece5da'); ring(g, 0, 0, 260, 3, 'rgba(0,0,0,.08)');
  const pop = (w, fb) => ease.outBack(prog(t, wt(info, w, fb) - 0.05, wt(info, w, fb) + 0.3));
  const kb = pop('beans', 0.1), kv = pop('vegetables', 0.7), kr = pop('bread', 1.6);
  if (kb > 0) { g.save(); g.translate(-110, -60); g.scale(kb, kb); const R = rng(8); for (let i = 0; i < 14; i++) bean(g, (R() - 0.5) * 150, (R() - 0.5) * 120, 1, R() * 6); g.restore(); }
  if (kv > 0) { g.save(); g.translate(120, -70); g.scale(kv, kv); broccoli(g, 0, 0, 1.6); broccoli(g, -70, 50, 1.2); g.restore(); }
  if (kr > 0) { g.save(); g.translate(10, 150); g.scale(kr, kr); g.rotate(-0.2); bread(g, 0, 0, 1.4); g.restore(); }
  g.restore();
  FX.dust(g, t, { count: 25, color: '#ffe2bd', a: 0.25 });
} });

// shared blueprint torso (s012 / s013)
function torso(g, t, o = {}) {
  UI.blueprint(g); const bp = UI.bpStroke(); const cx = E.W / 2 + V(-260, 0), top = V(-40, 120), s = V(1.45, 1.4);
  bodyOutline(g, cx, top, s, alpha(bp, 0.85));
  const [sx, sy] = organAt(cx, top, s, 'stomach'), [gx, gy] = organAt(cx, top, s, 'gut');
  stomachShape(g, sx, sy, s * 1.2, bp, alpha(bp, 0.08)); gutShape(g, gx, gy + 40, s * 0.9, alpha(bp, 0.7), { w: 8 });
  seg(g, [[cx, top + 112 * s], [cx, sy - 30 * s]], 3, alpha(bp, 0.5));
  return { cx, top, s, sx, sy, gx, gy: gy + 40 * 1, bp };
}
registerShot('s012', { draw(g, t, info) {
  const b = torso(g, t), R = rng(3);
  for (let i = 0; i < 14; i++) { const st = i * 0.11, p = prog(t, st, st + 0.9); if (p <= 0) continue; const x = b.cx + (R() - 0.5) * 50, y0 = b.top + 120 * b.s, y1 = b.sy + (R() - 0.3) * 30;
    const y = lerp(y0, y1, ease.in(Math.min(1, p * 1.4))); const dis = clamp((p - 0.7) / 0.3); circle(g, x, y, 10 * (1 - dis), mix('#f0c070', '#ffffff', dis)); if (dis > 0) glow(g, x, y, 30, S().ui.gold, 0.5 * (1 - dis)); }
  glow(g, b.sx, b.sy, 140, S().ui.gold, 0.25 * ease.inOut(prog(t, 0.6, 1.4)));
  UI.callout(g, t, { at: [b.sx + 50, b.sy], to: [b.sx + V(360, 260), b.sy - 80], str: 'পাকস্থলী', start: 0.3, size: V(40, 44) });
} });
registerShot('s013', { draw(g, t, info) {
  const b = torso(g, t), tF = wt(info, 'fiber', 0.8);
  for (let i = 0; i < 4; i++) { const p = ease.inOut(prog(t, i * 0.18, i * 0.18 + 1.3)); const y = lerp(b.top + 110 * b.s, b.gy + 40, p); fiber(g, b.cx - 60 + i * 20, y, 120, t, { amp: 6, w: 5, ph: i }); }
  UI.callout(g, t, { at: [b.cx + 40, b.gy - 20], to: [b.cx + V(380, 260), b.gy - 120], str: 'ফাইবার', color: '#7fd06a', start: tF, size: V(44, 48) });
} });

// s014 — giant face: you can't break it down
registerShot('s014', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) };
  blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.2 }), cam, 0.4); veil(g, '#120a10', 0.35);
  const M = mood('interiorWarm');
  layer(g, cam, 1, (g) => bigFace(g, E.W / 2 - V(140, 0), E.H * 0.6, V(320, 340), { outfit: YOU, expr: 'confused', look: [0.2, 0.8], rimColor: M.rim, rimSide: 1, tilt: -0.06 }));
} });

// s015 — Your bacteria do (swarm attacks a fibre strand)
registerShot('s015', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  gut(g, t, cam);
  layer(g, cam, 1, (g) => {
    const y = E.H * 0.52, cut = ease.in(prog(t, 0.6, 1.4));
    for (let k = 0; k < 6; k++) { const len = 300 * (1 - cut * 0.8); fiber(g, 60 + k * 320 + cut * 40 * (k % 2 ? 1 : -1), y + Math.sin(k) * 20 * cut, len, t, { amp: 14, w: 12, ph: k }); }
    const R = rng(9);
    for (let i = 0; i < 18; i++) { const sx = R() * E.W, sy = R() < 0.5 ? -80 : E.H + 80, tx = 120 + R() * (E.W - 240), ty = y + (R() - 0.5) * 70, p = ease.out(prog(t, R() * 0.3, 0.6 + R() * 0.3));
      microbe(g, lerp(sx, tx, p), lerp(sy, ty, p), 30 + R() * 16, KINDS[i % 4], t + i, { face: true, expr: p > 0.9 ? 'happy' : 'determined', rot: 0 }); }
  });
} });

// s016 — ferment into short-chain fatty acids (fibre -> microbe -> molecules)
registerShot('s016', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold, cy = E.H * 0.48;
  const xF = E.W * 0.2, xM = E.W * 0.5, xO = E.W * 0.8, tS = wt(info, 'short', 2.0);
  fiber(g, xF - 150, cy, 300, t, { amp: 16, w: 10 }); label(g, t, 'ফাইবার', xF, cy + 130, { color: '#7fd06a', start: 0.1 });
  g.setLineDash([10, 12]); seg(g, [[xF + 170, cy], [xM - 120, cy]], 3, alpha(bp, 0.5)); seg(g, [[xM + 120, cy], [xO - 140, cy]], 3, alpha(bp, 0.5)); g.setLineDash([]);
  const pul = 1 + 0.06 * Math.sin(t * 8); microbe(g, xM, cy, 70 * pul, 'rod', t, { face: true, expr: 'happy' });
  for (let i = 0; i < 10; i++) { const ph = ((t * 0.6 + i / 10) % 1), on = prog(t, 0.6, 1.0); if (on <= 0) continue; const x = lerp(xM + 100, xO + 120, ph), y = cy + Math.sin(ph * 6 + i) * 70 * ph; hexMol(g, x, y, 18 + 6 * (i % 3), gold, on * (1 - ph * 0.3)); }
  label(g, t, 'শর্ট-চেইন', xO, cy + 150, { color: gold, start: tS }); label(g, t, 'ফ্যাটি অ্যাসিড', xO, cy + 200, { color: gold, start: tS + 0.2 });
} });

// shared colon cells (s017 / s018)
function colon(g, t, info, fuel, dim) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold, acc = S().ui.accent;
  const n = 5, cw = V(230, 160), gap = V(40, 24), x0 = E.W / 2 - (n * cw + (n - 1) * gap) / 2, y = E.H * 0.62, ch = V(220, 200);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (cw + gap), lvl = fuel(i), col = mix(acc, gold, clamp(lvl * 1.2));
    rr(g, x, y, cw, ch, 40); g.fillStyle = alpha(col, 0.08 + 0.18 * lvl); g.fill(); g.strokeStyle = alpha(col, 0.9); g.lineWidth = 4; g.stroke();
    circle(g, x + cw / 2, y + ch * 0.4, 22, alpha(col, 0.6));
    if (lvl > 0.3) glow(g, x + cw / 2, y + ch / 2, cw, gold, 0.25 * lvl);
    rr(g, x + 26, y + ch - 46, cw - 52, 18, 9); g.fillStyle = alpha(col, 0.2); g.fill(); rr(g, x + 26, y + ch - 46, Math.max(18, (cw - 52) * lvl), 18, 9); g.fillStyle = col; g.fill();
  }
  return { x0, y, cw, gap, n, ch };
}
registerShot('s017', { draw(g, t, info) {
  const gold = S().ui.gold, tB = wt(info, 'butyrate', 0.8), tC = wt(info, 'colon', 3.0);
  const c = colon(g, t, info, (i) => ease.inOut(prog(t, tB + 0.3 + i * 0.15, tB + 1.6 + i * 0.15)));
  for (let i = 0; i < 16; i++) { const ph = ((t * 0.5 + i / 16) % 1), on = prog(t, tB - 0.2, tB + 0.3); if (on <= 0) continue; const k = i % c.n; const x = c.x0 + k * (c.cw + c.gap) + c.cw / 2 + Math.sin(i * 3 + t) * 30; hexMol(g, x, lerp(E.H * 0.08, c.y + 20, ph), 18, gold, on * (1 - ph * 0.5)); }
  label(g, t, 'বিউটিরেট', E.W / 2, E.H * 0.12, { color: gold, start: tB, size: V(56, 56) });
  label(g, t, 'কোলনের কোষ', E.W / 2, c.y + c.ch + 70, { start: tC });
} });
registerShot('s018', { draw(g, t, info) {
  const acc = S().ui.accent, gold = S().ui.gold, tS = wt(info, 'stops', 1.4);
  const drain = ease.inOut(prog(t, tS - 0.3, tS + 1.0));
  const c = colon(g, t, info, (i) => 1 - drain * (0.8 + 0.2 * Math.sin(i)));
  for (let i = 0; i < 16; i++) { const ph = ((t * 0.5 + i / 16) % 1), on = 1 - ease.out(prog(t, 0.2, tS)); if (on <= 0.01) continue; const k = i % c.n; const x = c.x0 + k * (c.cw + c.gap) + c.cw / 2 + Math.sin(i * 3 + t) * 30; hexMol(g, x, lerp(E.H * 0.08, c.y + 20, ph), 18, gold, on * (1 - ph * 0.5)); }
  label(g, t, 'জ্বালানি নেই', E.W / 2, E.H * 0.24, { color: acc, start: tS + 0.2, size: V(64, 62), glow: 20 });
} });

// s019 — germ-free rats need ~30% more food for the same weight
registerShot('s019', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06), x: -20 };
  const { GY, CX, M } = lab(g, t, cam);
  const tT = wt(info, 'thirty', 1.8), tS = wt(info, 'same', 3.9), grow = ease.outBack(prog(t, tT, tT + 0.6));
  const y = GY - 158, xs = [CX - V(420, 230), CX + V(300, 200)];
  layer(g, cam, 1, (g) => {
    xs.forEach((x, i) => {
      const bs = i ? 1 + 0.3 * grow : 1; g.save(); g.translate(x + 150, y); g.scale(bs, bs);
      g.fillStyle = '#cfd6ea'; g.beginPath(); g.moveTo(-70, -50); g.lineTo(70, -50); g.lineTo(52, 0); g.lineTo(-52, 0); g.closePath(); g.fill();
      for (let k = 0; k < 7; k++) circle(g, -44 + k * 15, -54 - (k % 2) * 8, 10, '#c9a26a'); g.restore();
      mouse(g, x - 40, y, 1.6, { t: t + i, sniff: true, facing: 1, rim: M.rim });
      label(g, t, i ? 'জীবাণুমুক্ত' : 'স্বাভাবিক', x + 40, y + 70, { start: 0.2, size: V(32, 34) });
    });
  });
  UI.readout(g, { label: 'খাবার', value: '+30%', x: xs[1] + 150, y: E.H * 0.26, align: 'center', color: S().ui.accent, size: V(80, 76), a: ease.out(prog(t, tT, tT + 0.3)) });
  label(g, t, 'তবুও একই ওজন', E.W / 2, E.H * 0.12, { start: tS, color: S().ui.gold, size: V(44, 44) });
  FX.dust(g, t, { count: 30, color: '#cfe0ff', a: 0.25 });
} });

// s020 — eating more and getting less
registerShot('s020', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.02, 1.1), x: 40 };
  const { GY, CX, M } = kitchen(g, t, cam);
  const tx = CX + V(60, 40), tL = wt(info, 'getting', 1.2);
  layer(g, cam, 1, (g) => {
    FX.chair(g, tx - 220, GY, 1.6, shade(M.wall, -0.55));
    const { top } = kTable(g, tx, GY, M, 380);
    const n = Math.min(6, Math.floor(t * 2.6)); for (let i = 0; i < n; i++) bowl(g, tx + 120, top - i * 18, 1.0);
    bowl(g, tx - 20, top, 1.1);
    drawFigure(g, { x: tx - 240, y: GY, s: 1.6, facing: 1, outfit: YOU, pose: breathe(posesAt(t, [[0, 'sit'], [0.2, { ...POSES.sit, hF: [44, -150], eF: [30, -120] }], [0.6, 'sit'], [1.0, { ...POSES.sit, hF: [44, -150], eF: [30, -120] }], [1.4, 'sit']], 0.2), t), expr: t < tL ? 'happy' : 'worried', rim: rimTop(M), shadow: false });
  });
  const lvl = 1 - ease.inOut(prog(t, tL - 0.2, tL + 1.0)), mx = E.W - V(200, 120), my = E.H * 0.25, mh = V(420, 520), acc = S().ui.accent, good = '#5fd39a';
  rr(g, mx - 30, my, 60, mh, 30); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill();
  rr(g, mx - 30, my + mh * (1 - lvl), 60, Math.max(30, mh * lvl), 30); g.fillStyle = mix(acc, good, lvl); g.fill();
  label(g, t, 'শক্তি', mx, my - 40, { size: V(30, 34) });
} });

// s021 — And that's only the beginning (giant face, worried)
registerShot('s021', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.2 }, { mood: 'dusk' }), cam, 0.4); veil(g, '#0a0610', 0.5);
  const M = mood('dusk');
  layer(g, cam, 1, (g) => bigFace(g, E.W / 2 + V(140, 0), E.H * 0.62, V(330, 350), { outfit: YOU, expr: 'worried', look: [-0.3, 0], rimColor: M.rim, rimSide: -1 }));
} });
