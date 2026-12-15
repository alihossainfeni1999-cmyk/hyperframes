// shots/03_danger_end.js — s044–s063: the bubble, danger outside, hospitals, the resolution, end screen.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS, linGrad, radGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { kitchen, lab, gut, hospital, hBed, voidSet, isolator } from '../sets/sets.js';
import { YOU, DOC, PEER, BABY } from '../cast.js';
import { microbe, swarm, germ, mouse, capsule, bodyOutline, organAt, stomachShape, gutShape, brainShape, heartShape, lungShape, label, wt, KINDS } from '../_lib.js';

const push = (t, dur, a = 1, b = 1.08) => lerp(a, b, ease.inOut(clamp(t / dur)));

function bubble(g, x, y, r, t, a = 1) {
  g.save(); g.globalAlpha *= a;
  g.fillStyle = radGrad(g, x, y, r * 0.2, r, [alpha('#bfe6ff', 0.02), alpha('#bfe6ff', 0.08), alpha('#dff4ff', 0.2)]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  ring(g, x, y, r, 4, alpha('#dff4ff', 0.6)); glow(g, x, y, r * 1.3, '#9fd8ff', 0.12);
  g.strokeStyle = alpha('#ffffff', 0.45); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * 0.84, Math.PI * 1.15, Math.PI * 1.42); g.stroke();
  g.restore();
}
// s044 — Here's the twist (wide: YOU in a sterile bubble)
registerShot('s044', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.06, 1.0) };
  voidSet(g, t, cam, { floorGlow: '#2a5a80' });
  const cx = E.W / 2 + V(200, 0), cy = E.H * 0.5, R = V(330, 360), fy = Math.sin(t * 1.5) * 10;
  layer(g, cam, 1, (g) => { drawFigure(g, { x: cx, y: cy + 160 + fy, s: 1.1, facing: -1, outfit: YOU, pose: breathe(POSES.relaxed, t), expr: 'surprised', rim: { color: '#bfe6ff', dir: [0, -1] }, shadow: false }); bubble(g, cx, cy + fy, R, t); });
} });
// s045 — Inside a sterile bubble, probably not (medium)
registerShot('s045', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08), x: 20 };
  voidSet(g, t, cam, { floorGlow: '#2a5a80' });
  const cx = E.W / 2 - V(120, 0), cy = E.H * 0.52, fy = Math.sin(t * 1.5) * 8, tN = wt(info, 'probably', 1.4);
  layer(g, cam, 1, (g) => { drawFigure(g, { x: cx, y: cy + 330 + fy, s: 1.9, facing: 1, outfit: YOU, pose: breathe(posesAt(t, [[0, 'relaxed'], [tN, 'crossArms']]), t), expr: t > tN ? 'smile' : 'thinking', rim: { color: '#bfe6ff', dir: [0, -1] }, shadow: false });
    bubble(g, cx, cy + fy, V(560, 520), t); const R = rng(4); for (let i = 0; i < 6; i++) { const an = R() * 6.28; FX.sparkle(g, cx + Math.cos(an) * V(560, 520), cy + fy + Math.sin(an) * V(560, 520), 16, '#ffffff', clamp(Math.sin(t * 3 + i))); } });
} });

// s046 — germ-free mice can live full lives (happy isolator)
registerShot('s046', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; const M = mood('interiorWarm');
  blurLayer(g, 10, (g) => lab(g, t, { z: 1.3 }, { bench: false, mood: 'interiorWarm' }), cam, 0.5);
  layer(g, cam, 1, (g) => { const by = E.H * V(0.86, 0.75); isolator(g, E.W / 2, by, V(1600, 1000), V(700, 900), t, M, (g, x, y, w, h) => {
    for (let i = 0; i < 3; i++) { const hop = Math.max(0, Math.sin(t * 5 + i * 2)) * 30; mouse(g, x + w * (0.25 + i * 0.25), by - 30 - hop, 1.6, { t: t + i, facing: i === 1 ? -1 : 1, rim: M.practical }); } }); });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s047 — some studies even found they lived longer
registerShot('s047', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold, tL = wt(info, 'longer', 1.3);
  const x0 = V(560, 200), w = V(1050, 760);
  [['স্বাভাবিক', 0.78, bp], ['জীবাণুমুক্ত', 0.9, gold]].forEach(([lab, v, c], i) => { const y = E.H * (0.42 + i * 0.2), p = ease.inOut(prog(t, 0.1 + i * 0.3, 1.2 + i * 0.3));
    text(g, lab, x0, y - 58, { size: V(38, 40), color: c, font: FONTS.ui, weight: 900, align: 'left', spacing: 2 });
    rr(g, x0, y - 24, w, 48, 24); g.fillStyle = alpha(c, 0.1); g.fill(); rr(g, x0, y - 24, Math.max(48, w * v * p), 48, 24); g.fillStyle = c; g.fill(); });
  label(g, t, 'আয়ু', E.W / 2, E.H * 0.16, { start: 0.1, size: V(48, 50) });
  label(g, t, 'কিছু গবেষণা অনুযায়ী', E.W / 2, E.H * 0.86, { start: tL - 0.3, color: alpha(S().ui.cream, 0.7), size: V(30, 32) });
} });

// s048 — 3D: you step outside onto a dusk street
registerShot('s048', { kind: '3d',
  init(T) {
    const M = mood('dusk'); const st = T.stage({ mood: 'dusk', fov: V(36, 54), fog: [10, 45], keyPos: [6, 8, -10], keyIntensity: 2.2, ambient: 1.1 });
    st.add(T.ground(80, 80, M.road, T.tiles(M.road, 10, [12, 12])));
    st.add(T.box(80, 0.15, 3, shade(M.floor, 0.1), 0, 0.07, -3));                                 // sidewalk
    for (let i = -4; i <= 4; i++) { const b = T.building(5.5, 8 + (i % 3) * 3, 5, { color: shade(M.wall, -0.2), win: M.practical, lit: 0.5, seed: i + 9 }); b.position.set(i * 6, 0, -7.5); st.add(b); }
    for (let i = -3; i <= 3; i++) { const b = T.building(5, 9 + (i % 2) * 4, 5, { color: shade(M.wall, -0.35), win: M.practical, lit: 0.45, seed: i + 30 }); b.position.set(i * 7 + 2, 0, 12); st.add(b); }
    const door = T.windowPane(1.4, 2.5, { glowColor: '#dff4ff', cols: 1, rows: 1, power: 1.2 }); door.position.set(0, 1.25, -4.95); st.add(door);
    for (const x of [-7, 7]) st.add(T.cyl(0.06, 0.08, 4, '#15121c', x, 2, -2.2));
    st.add(T.tree3D(-11, -3, 1.1, '#2a1f2a'), T.tree3D(11, -3, 1.2, '#2a1f2a'));
    const you = T.figure3D(YOU, { rim: M.rim, pose: POSES.stand }); you.position.set(0, 0, -4.6); you.rotation.y = -Math.PI / 2; st.add(you);
    return { stage: st, you };
  },
  draw(s, t, info, T) {
    const k = ease.inOut(clamp(t / info.dur)); s.you.position.z = lerp(-4.6, -1.6, k);
    const ph = t * Math.PI * 2 * 0.9; s.you.setPose(k < 0.98 ? { ...POSES.stand, kF: [6 + Math.sin(ph) * 14, -50], fF: [3 + Math.sin(ph) * 28, 0], kB: [-6 - Math.sin(ph) * 14, -50], fB: [-11 - Math.sin(ph) * 28, 0] } : POSES.stand);
    T.dolly(s.stage.camera, t, [[0, { pos: [5, 0.8, 4], look: [0, 1.2, -3] }], [info.dur, { pos: [3.2, 0.7, 3.2], look: [0, 1.3, -1.8] }]]);
  },
  overlay(g, t, info) { veil(g, '#1a0606', 0.12); } });

// s049 — your bacteria take up the space and food that harmful germs need
registerShot('s049', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) }; gut(g, t, cam);
  const tN = wt(info, 'need', 3.4), bounce = prog(t, tN - 1.2, tN + 0.2);
  layer(g, cam, 1, (g) => {
    const R = rng(2); for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = 160 + c * 200 + (r % 2) * 100, y = E.H * 0.22 + r * 190; microbe(g, x + Math.sin(t * 2 + c) * 6, y, 48, KINDS[(r + c) % 4], t + c + r, { face: true, expr: 'smile', rot: (R() - 0.5) * 0.5 }); }
    const gx = lerp(E.W + 150, E.W - 200, ease.out(prog(t, 0.5, tN - 1.2))) + Math.sin(bounce * Math.PI) * 120 * (bounce > 0 ? 1 : 0) + ease.in(prog(t, tN, tN + 0.8)) * 300;
    germ(g, gx, E.H * 0.5, 70, t, { expr: bounce > 0.4 ? 'shocked' : 'smirk' });
  });
} });
// s050 — colonization resistance
registerShot('s050', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.04, 1.0) }; gut(g, t, cam);
  layer(g, cam, 1, (g) => { const y = E.H * 0.7; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, y - 120, 0, y + 120, [alpha('#7fe0b0', 0), alpha('#7fe0b0', 0.35), alpha('#7fe0b0', 0)]); g.fillRect(-100, y - 120, E.W + 200, 240); g.restore();
    for (let i = 0; i < 10; i++) microbe(g, 100 + i * 190, y, 52, KINDS[i % 4], t + i, { face: true, expr: 'determined' });
    germ(g, E.W * 0.5 + Math.sin(t * 3) * 40, E.H * 0.95, 60, t, { expr: 'angry' }); });
  UI.bigLine(g, t, { str: 'কলোনাইজেশন রেজিস্ট্যান্স', dur: info.dur, y: E.H * 0.3, color: '#7fe0b0' });
} });

// s051 — germ-free mice infected by far smaller doses (Salmonella)
registerShot('s051', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), acc = S().ui.accent, tS = wt(info, 'salmonella', 3.6), tF = wt(info, 'far', 2.0);
  const pos = E.vertical ? [[E.W / 2, E.H * 0.38], [E.W / 2, E.H * 0.78]] : [[E.W * 0.3, E.H * 0.72], [E.W * 0.7, E.H * 0.72]];
  pos.forEach(([x, y], k) => { mouse(g, x - 40, y, 1.6, { t: t + k, facing: 1, expr: k && t > tS ? 'scared' : 'neutral', rim: bp });
    const n = k ? 6 : 70, R = rng(6 + k); for (let i = 0; i < n; i++) { const on = ease.outBack(prog(t, (k ? tF : 0.3) + i * 0.012, (k ? tF : 0.3) + 0.3 + i * 0.012)); if (on <= 0) continue; const px = x + (R() - 0.5) * 300, py = y - V(200, 180) - Math.pow(R(), 1.5) * V(260, 180); circle(g, px, py, 11 * on, acc); }
    label(g, t, k ? 'জীবাণুমুক্ত' : 'স্বাভাবিক', x, y + 70, { start: 0.2, color: k ? acc : S().ui.cream, size: V(34, 36) }); });
  label(g, t, 'সালমোনেলা', E.W / 2, E.H * 0.1, { start: tS, color: acc, size: V(56, 56), glow: 18 });
  label(g, t, 'সংক্রমণে কত জীবাণু লাগে', E.W / 2, E.H * 0.18, { start: 0.2, size: V(32, 34) });
} });

// hospital ward helper with YOU in bed
function ward(g, t, cam, o = {}) {
  const { GY, CX, M } = hospital(g, t, cam);
  layer(g, cam, 1, (g) => { const bx = CX - V(120, 40); const { top } = hBed(g, bx, GY, M);
    drawFigure(g, { x: bx - 40, y: top + 108, s: 1.25, facing: 1, rot: -Math.PI / 2, outfit: YOU, pose: POSES.lie, expr: o.youExpr || 'sleepy', rim: { color: M.rim, dir: [0, -1] }, shadow: false });
    g.fillStyle = '#c8d2ea'; rr(g, bx - 120, top - 20, 360, 46, 20); g.fill();
    if (o.doc !== false) drawFigure(g, { x: bx + V(420, 260), y: GY, s: 1.5, facing: -1, outfit: DOC, pose: breathe(o.docPose || POSES.think, t), expr: o.docExpr || 'thinking', rim: { color: M.rim, dir: [1, -0.4] } }); });
  return { GY, CX, M };
}
// s052 — we see a small version of this in hospitals
registerShot('s052', { draw(g, t, info) { const cam = { z: push(t, info.dur, 0.96, 1.04), x: -40 }; ward(g, t, cam); FX.dust(g, t, { count: 30, color: '#cfe0ff', a: 0.25 }); } });

// s053 — strong antibiotics clear out the good bacteria
registerShot('s053', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.05) }; gut(g, t, cam);
  const front = lerp(-300, E.W + 300, ease.inOut(prog(t, 0.3, info.dur - 0.1)));
  layer(g, cam, 1, (g) => { swarm(g, t, { seed: 13, count: 36, area: [0, E.H * 0.15, E.W, E.H * 0.7], r: [22, 38], speed: 10, face: true, expr: 'scared', alive: (i, x) => clamp((x - front) / 120) });
    for (let i = 0; i < 6; i++) capsule(g, front - 80 - (i % 2) * 120, E.H * (0.18 + i * 0.13), 2.0, 0.2 * Math.sin(t * 3 + i)); });
  label(g, t, 'অ্যান্টিবায়োটিক', E.W / 2, E.H * 0.9, { start: 0.3, size: V(40, 42) });
} });
// s054 — a dangerous bug called C. diff moves into the empty space
registerShot('s054', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.12) }; gut(g, t, cam, { wall: '#4a1a30', hi: '#e07080' });
  const tC = wt(info, 'c-diff', 1.7), p = ease.inOut(prog(t, 0.2, 2.6));
  layer(g, cam, 1, (g) => { germ(g, lerp(E.W + 200, E.W * 0.55, p), E.H * 0.52 + Math.sin(t * 2) * 12, lerp(80, 140, p), t, { expr: 'smirk', color: '#ff4a3a' }); });
  label(g, t, 'সি-ডিফ', E.W * 0.55, E.H * 0.18, { start: tC, color: S().ui.accent, size: V(64, 64), glow: 22 });
  veil(g, '#200008', 0.15 * p);
} });
// s055 — one of the most effective treatments?
registerShot('s055', { draw(g, t, info) { const cam = { z: push(t, info.dur, 1.04, 1.14), x: 260 }; ward(g, t, cam, { docPose: posesAt(t, [[0, 'think'], [0.9, 'pointUp']]), docExpr: t > 0.9 ? 'smile' : 'thinking' }); } });

// s056 — a transplant of healthy bacteria from a donor's gut
registerShot('s056', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold, tD = wt(info, 'donor', 2.4);
  const y = E.H * V(0.78, 0.6), xs = [E.W * 0.18, E.W * 0.82];
  UI.lineFigure(g, { x: xs[0], y, s: 1.4, pose: POSES.stand, color: '#7fe0b0' }); UI.lineFigure(g, { x: xs[1], y, s: 1.4, pose: POSES.stand, color: bp, facing: -1 });
  const p = ease.inOut(prog(t, 0.3, 2.2)), cx = lerp(xs[0] + 80, xs[1] - 80, p), cy = y - 220 - Math.sin(p * Math.PI) * 160;
  g.setLineDash([10, 12]); seg(g, [[xs[0] + 80, y - 220], [xs[1] - 80, y - 220]], 3, alpha(bp, 0.4)); g.setLineDash([]);
  capsule(g, cx, cy, 2.2, p * 0.6, '#7fe0b0', '#5fb090'); for (let i = 0; i < 5; i++) microbe(g, cx - 50 + i * 25, cy - 70, 10, KINDS[i % 4], t + i, { glowA: 0.2 });
  const fill = ease.out(prog(t, 2.2, 3.0)); if (fill > 0) { glow(g, xs[1], y - 120, 90, '#7fe0b0', 0.6 * fill); swarm(g, t, { seed: 6, count: 10, area: [xs[1] - 40, y - 150, 80, 60], r: [4, 7], a: fill }); }
  label(g, t, 'সুস্থ দাতা', xs[0], y + 60, { start: tD, color: '#7fe0b0', size: V(32, 34) }); label(g, t, 'রোগী', xs[1], y + 60, { start: 0.3, size: V(32, 34) });
} });

// s057 — a truly bacteria-free human has never existed
registerShot('s057', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.1, 1.0) }; const { GY } = voidSet(g, t, cam, { floorGlow: '#2a6050' });
  const cx = E.W / 2, grow = ease.inOut(prog(t, 0.2, info.dur));
  layer(g, cam, 0.7, (g) => swarm(g, t, { seed: 17, count: 60, area: [cx - 700, E.H * 0.08, 1400, E.H * 0.8], r: [6, 14], speed: 10, a: grow, alive: (i, x, y) => clamp(1.4 - Math.hypot(x - cx, y - E.H * 0.5) / 700) }));
  layer(g, cam, 1, (g) => { drawFigure(g, { x: cx, y: GY, s: 1.5, facing: 1, outfit: YOU, pose: breathe(POSES.relaxed, t), expr: 'awe', look: [0.2, -0.5], rim: { color: '#9fe8c4', dir: [0, -1] } }); glow(g, cx, GY - 190, 160, '#7fe0b0', 0.4 * grow); });
} });
// s058 — from the day you're born, microbes move in and never leave
registerShot('s058', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1), x: -30 }; const { GY, CX, M } = hospital(g, t, cam);
  const cx = CX - V(60, 0), ty = GY - 200;
  layer(g, cam, 1, (g) => {
    glow(g, cx, ty - 260, 380, '#ffd59a', 0.3); seg(g, [[cx, -200], [cx, ty - 320]], 3, '#151222'); poly(g, [[cx - 60, ty - 290], [cx + 60, ty - 290], [cx + 30, ty - 330], [cx - 30, ty - 330]], '#151222');
    g.fillStyle = shade(M.wall, -0.45); g.fillRect(cx - 200, ty, 400, 20); for (let i = 0; i <= 10; i++) seg(g, [[cx - 200 + i * 40, ty - 110], [cx - 200 + i * 40, ty + 10]], 5, shade(M.wall, -0.3)); seg(g, [[cx - 200, ty - 110], [cx + 200, ty - 110]], 6, shade(M.wall, -0.3));
    seg(g, [[cx - 190, ty + 20], [cx - 190, GY]], 8, shade(M.wall, -0.5)); seg(g, [[cx + 190, ty + 20], [cx + 190, GY]], 8, shade(M.wall, -0.5));
    drawFigure(g, { x: cx - 10, y: ty, s: 1.1, facing: 1, outfit: BABY, pose: breathe(POSES.sit, t), expr: 'happy', rim: { color: '#ffd59a', dir: [0, -1] }, shadow: false });
    const R = rng(3); for (let i = 0; i < 14; i++) { const st = R() * 1.6, p = ease.inOut(prog(t, st, st + 1.6)); if (p <= 0) continue; const sx = cx + (R() - 0.5) * 1400, sy = R() * E.H * 0.4; microbe(g, lerp(sx, cx + 10, p), lerp(sy, ty - 70, p), 12 * (1 - 0.6 * p), KINDS[i % 4], t + i, { a: 1 - p * 0.6 }); }
    glow(g, cx + 10, ty - 70, 90, '#7fe0b0', 0.5 * ease.out(prog(t, 1.4, 3.0)));
  });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s059 — so maybe they're not invaders at all (friendly wave)
registerShot('s059', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) }; gut(g, t, cam);
  layer(g, cam, 1, (g) => { for (let i = 0; i < 4; i++) { const x = E.W * (0.16 + i * 0.23), y = E.H * 0.55 + Math.sin(t * 2 + i) * 14; microbe(g, x, y, 100, KINDS[i], t + i, { face: true, expr: 'joy', rot: Math.sin(t * 4 + i) * 0.12 }); } });
} });
// s060 — maybe they're more like an organ
registerShot('s060', { draw(g, t, info) {
  UI.blueprint(g); const bp = UI.bpStroke(), gold = S().ui.gold, s = V(1.25, 1.3), cx = E.W / 2 - V(160, 0), top = V(80, 300), tO = wt(info, 'organ', 1.0);
  bodyOutline(g, cx, top, s, alpha(bp, 0.85));
  const on = ease.out(prog(t, 0.1, 0.5)); g.save(); g.globalAlpha *= on;
  brainShape(g, ...organAt(cx, top, s, 'brain'), s * 0.9, bp); heartShape(g, ...organAt(cx, top, s, 'heart'), s * 0.9, bp);
  lungShape(g, ...organAt(cx, top, s, 'lungL'), s * 0.9, bp, 1); lungShape(g, ...organAt(cx, top, s, 'lungR'), s * 0.9, bp, -1); stomachShape(g, ...organAt(cx, top, s, 'stomach'), s, bp); g.restore();
  const [gx, gy] = organAt(cx, top, s, 'gut'), k = ease.outBack(prog(t, tO - 0.2, tO + 0.4));
  if (k > 0) { glow(g, gx, gy + 30, 150 * k, gold, 0.55); swarm(g, t, { seed: 4, count: 22, area: [gx - 70, gy - 10, 140, 90], r: [5, 9], a: k }); }
  UI.callout(g, t, { at: [gx + 60, gy + 30], to: [gx + V(420, 280), gy - 60], str: 'মাইক্রোবায়োম', color: gold, start: tO, size: V(44, 46) });
} });
// s061 — trillions of tiny roommates (microbe apartment block)
registerShot('s061', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.08, 1.0), y: -20 * t }; gut(g, t, cam);
  layer(g, cam, 1, (g) => { const bw = V(1100, 860), bh = V(780, 1100), bx = E.W / 2 - bw / 2, by = E.H * 0.1;
    rr(g, bx, by, bw, bh + 400, 40); g.fillStyle = '#2a1430'; g.fill(); rr(g, bx + 20, by + 20, bw - 40, 30, 15); g.fillStyle = '#3a1e44'; g.fill();
    const cols = 6, rows = 4, cw = (bw - 120) / cols, rh = (bh - 100) / rows, R = rng(7);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = bx + 60 + i * cw, y = by + 80 + j * rh, on = t > 0.2 + (i * 7 + j * 3) % 10 * 0.12; rr(g, x + 10, y + 10, cw - 20, rh - 30, 14);
      g.fillStyle = on ? '#ffd59a' : '#1a0c20'; g.fill(); if (on) { glow(g, x + cw / 2, y + rh / 2, cw * 0.8, '#ffd59a', 0.25); microbe(g, x + cw / 2, y + rh / 2, Math.min(cw, rh) * 0.22, KINDS[Math.floor(R() * 4)], t + i + j, { face: true, expr: 'happy', glowA: 0 }); } } });
} });
// s062 — would you give up your bacteria? (thinking face, orbiting microbes)
registerShot('s062', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.2 }, { mood: 'golden' }), cam, 0.4); veil(g, '#100810', 0.35);
  const M = mood('golden'), cx = E.W / 2 + V(120, 0), cy = E.H * 0.6;
  layer(g, cam, 1, (g) => { for (let i = 0; i < 6; i++) { const an = t * 0.8 + i * 1.047, x = cx + Math.cos(an) * 470, y = cy - 80 + Math.sin(an) * 140; if (Math.sin(an) < 0) microbe(g, x, y, 30, KINDS[i % 4], t + i, { face: true, expr: 'smile' }); }
    bigFace(g, cx, cy, V(320, 340), { outfit: YOU, expr: 'thinking', look: [-0.5, -0.4], rimColor: M.rim, rimSide: 1 });
    for (let i = 0; i < 6; i++) { const an = t * 0.8 + i * 1.047, x = cx + Math.cos(an) * 470, y = cy - 80 + Math.sin(an) * 140; if (Math.sin(an) >= 0) microbe(g, x, y, 38, KINDS[i % 4], t + i, { face: true, expr: 'smile' }); } });
} });
// s063 — end screen
registerShot('s063', { draw(g, t, info) { UI.endScreen(g, t, { question: 'আপনি কি ব্যাকটেরিয়া ছেড়ে দিতেন?', cast: [YOU, DOC, PEER] }); swarm(g, t, { seed: 9, count: 14, area: [0, E.H * 0.35, E.W, E.H * 0.25], r: [10, 18], speed: 20, a: 0.6 }); } });

// s006 — 3D establishing: night lab, DOC beside the glowing sterile isolator
registerShot('s006', { kind: '3d',
  init(T) {
    const M = mood('interiorCool'); const { THREE } = T;
    const st = T.stage({ mood: 'interiorCool', fov: V(34, 52), fog: [12, 40], keyPos: [-4, 7, 5], keyIntensity: 2.2, ambient: 1.6 });
    st.add(T.ground(40, 40, M.floor, T.tiles(M.floor, 10, [10, 10])));
    st.add(T.box(30, 6, 0.3, M.wall, 0, 3, -4));
    for (const x of [-5, 5]) { const w = T.windowPane(3, 2.2, { glowColor: '#9fb8ff', cols: 3, rows: 2, power: 0.5 }); w.position.set(x, 3, -3.84); st.add(w); }
    st.add(T.box(5, 0.9, 1.4, shade(M.wall, -0.4), 0.6, 0.45, -1.2), T.box(5.2, 0.08, 1.5, shade(M.wall, -0.1), 0.6, 0.94, -1.2));
    const glass = new THREE.MeshStandardMaterial({ color: new THREE.Color(M.practical), transparent: true, opacity: 0.22, emissive: new THREE.Color(M.practical), emissiveIntensity: 0.35, roughness: 0.1 });
    const iso = T.box(2.2, 1.0, 1.0, glass, 0.9, 1.48, -1.2); iso.castShadow = false; st.add(iso);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.2, 1.0, 1.0)), new THREE.LineBasicMaterial({ color: new THREE.Color(M.practical) })); edge.position.set(0.9, 1.48, -1.2); st.add(edge);
    const mice = []; for (let i = 0; i < 3; i++) { const m = T.sphere(0.07, '#0a0d14', 0.3 + i * 0.55, 1.05, -1.2 + (i - 1) * 0.15); m.scale.set(1.6, 1, 1); st.add(m); mice.push(m); }
    const lamp = new THREE.PointLight(new THREE.Color(M.practical), 4, 6); lamp.position.set(0.9, 1.6, -1.2); st.add(lamp);
    const doc = T.figure3D(DOC, { rim: M.rim, pose: POSES.think }); doc.position.set(-1.0, 0, -0.5); doc.rotation.y = -0.2; st.add(doc);
    return { stage: st, mice };
  },
  draw(s, t, info, T) { s.mice.forEach((m, i) => { m.position.x = 0.3 + i * 0.55 + Math.sin(t * 1.5 + i * 2) * 0.12; });
    T.orbit(s.stage.camera, t, { target: [0.2, 1.1, -1.0], radius: V(4.6, 6.4), height: [2.2, 1.7], from: -0.25, to: 0.25, dur: info.dur }); },
  overlay(g, t, info) { const tZ = wt(info, 'zero', 4.0); UI.badge(g, { str: '০ ব্যাকটেরিয়া', a: ease.out(prog(t, tZ, tZ + 0.3)), size: V(48, 50) }); } });
