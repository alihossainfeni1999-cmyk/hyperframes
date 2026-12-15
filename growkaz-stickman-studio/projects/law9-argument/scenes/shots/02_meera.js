// shots/02_meera.js — Meera's quiet route: the silent colleague, the night prototype, the morning demo, the twist (s17–s29).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, FONTS, backdrop } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { meeting, meetCam, deskArea, workDesk, cabin, bossDesk, planDiagram, folder, sleeveHand, tablet, speech, lw, GYf, CXf } from '../sets/office.js';
import { POS, room } from './01_meeting.js';
import { ARJUN, MEERA, BOSS } from '../cast.js';

// project a world point drawn at depth 1 to the screen
const toScreen = (cam, x, y) => [E.W / 2 + (x - E.W / 2 - (cam.x || 0)) * (cam.z ?? 1), E.H / 2 + (y - E.H / 2 - (cam.y || 0)) * (cam.z ?? 1)];
const sz = () => V(1.5, 2.4);

// ---------- s17 — "একই মিটিংয়ে ছিল মীরা।"  slide along the table to Meera
registerShot('s17', { draw(g, t, info) {
  const P = POS(), k = ease.inOut(prog(t, 0, 1.2)), CX = CXf();
  const cam = { z: 1.2, x: lerp(P.arjun - CX, P.meera - CX - 60, k), y: -40 };
  const { GY, s } = meeting(g, t, cam, { cups: [P.c2 + 60, P.meera - 120], laptops: [P.c3 - 90], chars: room({
    arjun: { pose: POSES.sitBack, expr: 'smirk' }, meera: { pose: POSES.holdFront, prop: 'paper', expr: 'neutral', look: [0.2, 0.6] }, boss: { hide: true } }) });
  const hp = toScreen(meetCam(cam), P.meera, GY - 190 * s);
  UI.callout(g, t, { at: [hp[0], hp[1] - 80], to: [hp[0] + 60, hp[1] - 360], str: 'মীরা', color: mix(MEERA.color, '#ffffff', 0.35), size: V(48, 60), start: lw(info, 74) - 0.15 });
} });

// ---------- s18 — "পরিকল্পনাটা তারও পছন্দ হয়নি।"  big face Meera, doubtful, the plan floats above
registerShot('s18', { draw(g, t, info) {
  const M = mood('dusk'), ui = S().ui;
  blurLayer(g, 14, (g) => meeting(g, t, { z: 1.6, x: 700, y: -100 }, { chars: [] })); veil(g, '#120a14', 0.4);
  const r = V(290, 320) * (1 + 0.04 * t), cx = E.W / 2, cy = E.H * V(0.62, 0.56);
  bigFace(g, cx, cy, r, { outfit: MEERA, expr: t > lw(info, 77) ? 'confused' : 'thinking', look: [0.3, -0.6], rimColor: M.rim, rimSide: -1, blink: (t % 2.7) > 2.6 });
  const a = ease.out(prog(t, 0.2, 0.7));
  g.save(); g.globalAlpha *= a * 0.9; const w = V(600, 700); planDiagram(g, E.W / 2 - w / 2, E.H * 0.13, w, w * 0.4, { color: alpha(ui.cream, 0.8) }); g.restore();
  const q = ease.outBack(prog(t, lw(info, 77) - 0.1, lw(info, 77) + 0.3));
  if (q > 0) { g.save(); g.translate(E.W * 0.82, E.H * 0.13); g.scale(q, q); text(g, '?', 0, 0, { size: 130, color: ui.gold, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(ui.gold, 0.6) }); g.restore(); }
} });

// ---------- s19 — "কিন্তু সে একটা কথাও বলেনি।"  Meera writes silently; Arjun blurred, still talking, in the foreground
registerShot('s19', { draw(g, t, info) {
  const P = POS(), CX = CXf(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.45 + 0.05 * k, x: P.meera - CX - 120, y: -150 };
  const { GY, M, s } = meeting(g, t, cam, { cups: [P.meera - 120], laptops: [], chars: room({ meera: { pose: posesAt(t, [[0, 'holdFront'], [1.0, 'think'], [1.5, 'holdFront']]), prop: 'paper', expr: 'neutral', look: [0.3, 0.7] }, c3: { expr: 'neutral' }, boss: { hide: true }, c1: { hide: true }, arjun: { hide: true }, c2: { hide: true } }) });
  blurLayer(g, 9, (g) => {
    drawFigure(g, { x: E.W * 0.12, y: E.H * 1.18, s: s * 1.9, facing: 1, outfit: ARJUN, pose: posesAt(t, [[0, 'explain'], [0.8, 'point'], [1.4, 'explain']]), expr: 'determined', talk: 0.6 + 0.4 * Math.sin(t * 14), rim: { color: M.rim, dir: [1, -0.4] }, shadow: false });
  });
  FX.rings(g, E.W * 0.2, E.H * 0.42, t, { count: 3, r0: 40, r1: 260, color: ARJUN.color, a: 0.35 });
  const a = ease.out(prog(t, lw(info, 82) - 0.2, lw(info, 82) + 0.2)) * (1 - prog(t, 1.7, 1.95));
  const hp = toScreen(meetCam(cam), P.meera, GY - 190 * s);
  if (a > 0) { g.save(); g.globalAlpha *= a; circle(g, hp[0] + 90, hp[1] - 170, 46, alpha(S().ui.cream, 0.9)); seg(g, [[hp[0] + 66, hp[1] - 170], [hp[0] + 114, hp[1] - 170]], 8, S().ink); g.restore(); }
} });

// ---------- s20 — "সেই রাতে সে বসের পরিকল্পনা থেকেই ছোট একটা নমুনা বানাল।"  night office, Meera alone in monitor glow
registerShot('s20', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.0 + 0.22 * k, x: 40 * k, y: 40 + 60 * k };
  const { GY, CX, M } = deskArea(g, t, cam, { mood: 'night' });
  const s = sz(), mx = CX - 120;
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(mx, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: mx, y: GY, s, facing: 1, outfit: MEERA, pose: breathe(posesAt(t, [[0, 'sit'], [1.6, { ...POSES.sit, hF: [44, -150], hB: [40, -146] }]]), t, 1, 5), expr: 'determined', look: [1, 0.1], rim: { color: M.practical, dir: [1, -0.2] }, shadow: false, blink: (t % 3.1) > 3.0 });
    const { mons } = workDesk(g, CX + 170, GY, s * 0.9, M, { monitors: 1, glowC: '#9fe0ff', glowA: 0.5, t, content: (g, x, y, w, h) => planDiagram(g, x + w * 0.06, y + h * 0.2, w * 0.88, h * 0.6, { p: ease.out(prog(t, lw(info, 88) - 0.5, lw(info, 92))), color: '#d8f4ff', lw: 3 }) });
    FX.pool(g, CX + 120, GY + 10, 380, 40, '#9fe0ff', 0.25);
    FX.lightCone(g, CX + 130, GY - 290 * s * 0.9, { angle: Math.PI * 0.95, spread: 0.55, len: 520, color: '#9fe0ff', a: 0.12 });
  });
  FX.dust(g, t, { count: 30, color: '#9fe0ff', a: 0.3 });
  // clock readout: late night
  const a = ease.out(prog(t, lw(info, 85) - 0.2, lw(info, 85) + 0.3)) * (1 - prog(t, info.dur - 0.4, info.dur));
  UI.readout(g, { value: 'রাত ১১:৪০', x: E.W / 2, y: E.H * 0.12, align: 'center', a, size: V(52, 64), color: '#bfe8ff' });
} });

// ---------- s21 — "শুধু ভেতরে কয়েকটা জিনিস বদলে দিল।"  insert: the plan on her monitor, two boxes swap and turn gold
registerShot('s21', { draw(g, t, info) {
  const M = mood('night');
  blurLayer(g, 14, (g) => deskArea(g, t, { z: 1.7, x: 120, y: 160 }, { mood: 'night' })); veil(g, '#050812', 0.5);
  const z = 1 + 0.05 * t, w = E.W * 0.86 * z, h = w * 0.62, x = E.W / 2 - w / 2, y = E.H * 0.36 - h / 2;
  FX.screen(g, { x, y, w, h, bg: '#0c1622', glowC: '#9fe0ff', a: 0.35 }, (g, X, Y, W, H) => {
    g.fillStyle = linGrad(g, 0, Y, 0, Y + H, ['#13243a', '#0a1420']); g.fillRect(X, Y, W, H);
    planDiagram(g, X + W * 0.06, Y + H * 0.2, W * 0.88, H * 0.6, { changed: ease.inOut(prog(t, lw(info, 96) - 0.1, lw(info, 98) + 0.3)), color: '#d8f4ff', lw: 6 });
  });
  // her hand on the mouse
  sleeveHand(g, E.W * 0.62, E.H * 0.74, V(1.3, 1.1), MEERA.color, 1, '#9fe0ff');
  rr(g, E.W * 0.5, E.H * 0.7, 120, 70, 35); g.fillStyle = '#1a1e2a'; g.fill();
  FX.dust(g, t, { count: 20, color: '#9fe0ff', a: 0.3 });
} });

// ---------- s22 — "পরদিন বসকে আলাদা করে দেখাল,"  morning cabin, Meera walks in with a tablet
registerShot('s22', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.08 + 0.06 * k, x: 60, y: 40 };
  const { GY, CX, M } = cabin(g, t, cam, {});
  const s = sz(), bx = CX - 250, wk = clamp(t / 1.6), mx = lerp(CX + 760, CX + 260, ease.out(wk));
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(bx, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: bx, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(POSES.sit, t, 1, 1), expr: t > 1.2 ? 'neutral' : 'determined', look: [1, 0], rim: { color: M.rim, dir: [0.3, -1] }, shadow: false });
    bossDesk(g, bx + 130 * s * 0.6, GY, s * 0.75, M);
    const walking = wk < 1;
    drawFigure(g, { x: mx, y: GY, s, facing: -1, outfit: MEERA, pose: walking ? walkPose(t * Math.PI * 2 * 0.9) : breathe(POSES.holdFront, t, 1, 5), prop: 'tablet', expr: 'smile', rim: { color: M.rim, dir: [-0.6, -0.8] } });
  });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.35 });
  const a = ease.out(prog(t, lw(info, 100) - 0.2, lw(info, 100) + 0.3)) * (1 - prog(t, 1.8, 2.1));
  UI.readout(g, { value: 'পরদিন সকাল', x: E.W / 2, y: E.H * 0.1, align: 'center', a, size: V(52, 64) });
} });

// ---------- s23 — "স্যার, আপনার আইডিয়াটা একটু অন্যভাবে চালিয়ে দেখলাম।"  two-shot, Meera shows the tablet, boss leans in
registerShot('s23', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), CX = CXf(), cam = { z: 1.3 + 0.06 * k, x: 10, y: 120 };
  const { GY, M } = cabin(g, t, cam, {});
  const s = sz(), bx = CX - 250, mx = CX + 200;
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(bx, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: bx, y: GY, s, facing: 1, outfit: BOSS, pose: breathe(posesAt(t, [[0, 'sit'], [1.2, { ...POSES.sit, head: [16, -176], sh: [8, -144] }]]), t, 1, 1), expr: t > 2.2 ? 'smile' : 'thinking', look: [1, 0.3], rim: { color: M.rim, dir: [0.3, -1] }, shadow: false });
    bossDesk(g, bx + 80, GY, s * 0.75, M);
    drawFigure(g, { x: mx, y: GY, s, facing: -1, outfit: MEERA, pose: breathe(POSES.holdFront, t, 1, 5), prop: 'tablet', expr: 'smile', talk: talkAmount(info.globalT, 46.6, 49.6), rim: { color: M.rim, dir: [-0.6, -0.8] }, blink: (t % 2.9) > 2.8 });
  });
  const tp = toScreen(cam, mx - 70, GY - 150 * s);
  glow(g, tp[0], tp[1], 160, '#9fe0ff', 0.25);
  // the tablet's content pops up as a small floating card
  const a = ease.outBack(prog(t, 0.4, 0.8));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(a, a); tablet(g, 0, 0, V(420, 500), M, (g, x, y, w, h) => planDiagram(g, x + w * 0.06, y + h * 0.22, w * 0.88, h * 0.56, { changed: 1, color: '#d8f4ff', lw: 4 })); g.restore(); }
} });

// ---------- s24 — "বস খুশি।"  big face boss, happy
registerShot('s24', { draw(g, t, info) {
  const M = mood('golden');
  blurLayer(g, 14, (g) => cabin(g, t, { z: 1.6, x: -200, y: -100 }, {})); veil(g, '#140c08', 0.3);
  const r = V(300, 330) * (1 + 0.05 * t), cx = E.W / 2, cy = E.H * V(0.6, 0.53);
  bigFace(g, cx, cy, r, { outfit: BOSS, expr: t > 0.3 ? 'happy' : 'smile', look: [0.5, 0], rimColor: M.rim, rimSide: 1 });
  for (let i = 0; i < 4; i++) FX.sparkle(g, cx + Math.cos(i * 1.6 + t) * r * 1.25, cy - r * 0.4 + Math.sin(i * 2.1 + t) * r * 0.9, 26, S().ui.gold, 0.7 * ease.out(prog(t, 0.2, 0.6)));
} });

// ---------- s25 — "প্রজেক্ট গেল মীরার হাতে।"  the gold folder lands in Meera's hand
registerShot('s25', { draw(g, t, info) {
  const M = mood('golden');
  blurLayer(g, 14, (g) => cabin(g, t, { z: 1.7, x: 100, y: 150 }, {})); veil(g, '#100a06', 0.35);
  const go = ease.inOut(prog(t, 0.1, 0.9)), fx = lerp(E.W * 0.32, E.W * 0.6, go), fy = E.H * 0.48 - Math.sin(go * Math.PI) * 60;
  sleeveHand(g, lerp(fx - V(150, 150), E.W * 0.05, ease.in(prog(t, 0.9, 1.5))), fy + 30, V(1.2, 1.0), BOSS.color, -1, M.rim);
  const land = ease.out(prog(t, 0.6, 1.0));
  sleeveHand(g, lerp(E.W * 1.2, fx + V(150, 150), land), fy + 50, V(1.2, 1.0), MEERA.color, 1, M.rim);
  folder(g, fx, fy, V(360, 380), lerp(-0.1, 0.06, go), { glowA: 0.2 + 0.4 * land });
  if (t > 0.95) { FX.rings(g, fx, fy, t - 0.95, { count: 3, r0: 80, r1: 520, color: S().ui.gold, a: 0.5 * (1 - prog(t, 0.95, 1.7)) }); for (let i = 0; i < 5; i++) FX.sparkle(g, fx + Math.cos(i * 1.3) * 240, fy + Math.sin(i * 1.9) * 200, 22, S().ui.gold, 0.8 * (1 - prog(t, 1.1, 1.65))); }
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.3 });
} });

// ---------- blueprint helpers for the twist
function twistBoard(g, t, o) {
  const ui = S().ui; UI.blueprint(g, { a: 0.08 });
  const w = E.W * 0.8, h = w * 0.42, x = E.W / 2 - w / 2;
  const yM = E.H * 0.17, yA = E.H * 0.57;
  if (o.meera) { const a = o.meera.a ?? 1; g.save(); g.globalAlpha *= a; text(g, 'মীরা', E.W / 2, yM - 40, { size: V(50, 60), color: mix(MEERA.color, '#ffffff', 0.45), weight: 700 }); planDiagram(g, x, yM, w, h, { p: o.meera.p ?? 1, changed: o.meera.changed ?? 1, color: ui.blueprint, lw: 5 }); g.restore(); }
  if (o.arjun) { const a = o.arjun.a ?? 1; g.save(); g.globalAlpha *= a; text(g, 'অর্জুন', E.W / 2, yA - 40, { size: V(50, 60), color: mix(ARJUN.color, '#ffffff', 0.3), weight: 700 }); planDiagram(g, x, yA, w, h, { p: o.arjun.p ?? 1, changed: o.arjun.changed ?? 1, color: ui.blueprint, lw: 5 }); g.restore(); }
  return { x, w, h, yM, yA };
}

// ---------- s26 — "আর মজার কথা হলো, মীরা যা বদলেছিল,"  Meera's version draws on
registerShot('s26', { draw(g, t, info) {
  const z = 1 + 0.03 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  twistBoard(g, t, { meera: { p: ease.out(prog(t, 0.2, 1.6)), changed: ease.inOut(prog(t, lw(info, 124) - 0.2, lw(info, 124) + 0.6)) } });
  g.restore();
} });

// ---------- s27 — "অর্জুনও মিটিংয়ে ঠিক সেটাই বলেছিল।"  Arjun's whiteboard version appears, and makes the same change
registerShot('s27', { draw(g, t, info) {
  const z = 1.03 + 0.03 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  const { x, w, h, yA } = twistBoard(g, t, { meera: {}, arjun: { p: ease.out(prog(t, 0, 1.0)), changed: ease.inOut(prog(t, lw(info, 127) - 0.2, lw(info, 128) + 0.3)) } });
  const m = prog(t, lw(info, 128), lw(info, 129) + 0.3); if (m > 0) glow(g, E.W / 2, yA + h / 2, w * 0.6, S().ui.gold, 0.25 * m);
  g.restore();
} });

// ---------- s28 — "একই কথা।"  freeze: the two diagrams, a glowing '='
registerShot('s28', { draw(g, t, info) {
  const ui = S().ui; const { h, yM, yA } = twistBoard(g, t, { meera: {}, arjun: {} });
  veil(g, '#a0c8ff', 0.06, 'lighter');
  FX.drops(g, t * 0.05, { count: 60 });
  const a = ease.outBack(prog(t, 0.05, 0.35)), y = (yM + h + yA) / 2 - 20;
  if (a > 0) { g.save(); g.translate(E.W / 2, y); g.scale(a, a); glow(g, 0, 0, 200, ui.gold, 0.4); rr(g, -110, -40, 220, 26, 13); g.fillStyle = ui.gold; g.fill(); rr(g, -110, 14, 220, 26, 13); g.fill(); g.restore(); }
} });

// ---------- s29 — "শুধু বলার ধরন আলাদা।"  split screen: loud argument vs quiet demo
registerShot('s29', { draw(g, t, info) {
  const ui = S().ui, Md = mood('dusk'), Mg = mood('golden'), half = E.H / 2, s = V(1.3, 1.8);
  // top: the meeting, Arjun arguing
  g.save(); g.beginPath(); g.rect(0, 0, E.W, half); g.clip();
  g.fillStyle = linGrad(g, 0, 0, 0, half, [shade(Md.wall, -0.35), shade(Md.dark, -0.2)]); g.fillRect(0, 0, E.W, half);
  glow(g, E.W * 0.3, half * 0.4, 500, ui.accent, 0.12);
  const gy1 = half - 60, ax = E.W * 0.36 - 20 * t;
  drawFigure(g, { x: ax, y: gy1, s, facing: 1, outfit: ARJUN, pose: posesAt(t, [[0, 'point'], [0.5, 'explain'], [1.0, 'point']], 0.2), expr: 'angry', talk: 0.5 + 0.5 * Math.abs(Math.sin(t * 13)), rim: { color: Md.rim, dir: [-1, -0.4] } });
  drawFigure(g, { x: E.W * 0.8, y: gy1, s, facing: -1, outfit: BOSS, pose: POSES.crossArms, expr: 'angry', rim: { color: Md.rim, dir: [1, -0.4] } });
  speech(g, E.W * 0.56, half * 0.24, 280, 150, ui.accent, { jag: true, str: '!!', ink: '#fff', tail: [E.W * 0.45, half * 0.38] });
  g.restore();
  // bottom: the cabin, Meera showing
  g.save(); g.beginPath(); g.rect(0, half, E.W, half); g.clip();
  g.fillStyle = linGrad(g, 0, half, 0, E.H, [shade(Mg.wall, -0.15), shade(Mg.dark, -0.2)]); g.fillRect(0, half, E.W, half);
  glow(g, E.W * 0.6, half * 1.35, 520, Mg.key, 0.2);
  const gy2 = E.H - 460;
  drawFigure(g, { x: E.W * 0.6, y: gy2, s, facing: -1, outfit: MEERA, pose: breathe(POSES.holdFront, t, 1, 5), prop: 'tablet', expr: 'smile', rim: { color: Mg.rim, dir: [1, -0.6] } });
  drawFigure(g, { x: E.W * 0.28, y: gy2, s, facing: 1, outfit: BOSS, pose: breathe(POSES.relaxed, t, 1, 1), expr: 'happy', rim: { color: Mg.rim, dir: [-1, -0.6] } });
  glow(g, E.W * 0.6 - 60, gy2 - 150 * s, 120, '#9fe0ff', 0.3);
  g.restore();
  g.fillStyle = S().ink; g.fillRect(0, half - 6, E.W, 12); g.fillStyle = alpha(ui.gold, 0.6); g.fillRect(0, half - 1, E.W * ease.out(prog(t, 0, 0.5)), 2);
} });
