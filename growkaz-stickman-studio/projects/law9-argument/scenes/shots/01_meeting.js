// shots/01_meeting.js — cold open + the meeting where Arjun proves the boss wrong (s01–s16).
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, talkAmount, seg, circle, ring, rr, poly, glow, alpha, shade, mix, linGrad, radGrad, text, FONTS, backdrop, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { meeting, deskArea, workDesk, codeLines, planDiagram, folder, sleeveHand, tablet, lw, GYf, CXf } from '../sets/office.js';
import { ARJUN, MEERA, BOSS, TEAM } from '../cast.js';

// fixed seating plan (world x): boss at the head of the table, Arjun mid, Meera at the far end
export const POS = () => { const CX = CXf(); const K = 1.5; return { boss: CX - 300 * K, bossStand: CX - 330 * K, c1: CX - 80 * K, arjun: CX + 140 * K, c2: CX + 350 * K, meera: CX + 620 * K, c3: CX + 860 * K }; };
// build the cast list with per-shot overrides: room({arjun:{standing:true,pose:POSES.point}})
export function room(o = {}) {
  const P = POS();
  const base = {
    boss: { of: BOSS, x: P.boss, facing: 1, seed: 1 },
    c1: { of: TEAM[0], x: P.c1, facing: -1, seed: 2 },
    arjun: { of: ARJUN, x: P.arjun, facing: -1, seed: 3 },
    c2: { of: TEAM[1], x: P.c2, facing: -1, seed: 4 },
    meera: { of: MEERA, x: P.meera, facing: -1, seed: 5 },
    c3: { of: TEAM[2], x: P.c3, facing: -1, seed: 6 },
  };
  for (const k in o) base[k] = { ...base[k], ...o[k] };
  return Object.entries(base).filter(([k, v]) => !v.hide).map(([k, v]) => v);
}
const roomProps = { cups: [], laptops: [] };
function setProps() { const P = POS(); roomProps.cups = [P.c1 - 70, P.c2 + 60, P.meera - 80]; roomProps.laptops = [P.arjun - 90, P.c3 - 90]; return roomProps; }

// ---------- s01 — "তর্কে সে জিতেছিল।"  cold open: Arjun standing, pointing, smug
registerShot('s01', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), P = POS();
  const cam = { z: 1.22 + 0.06 * k, x: lerp(-60, -20, k), y: -40 };
  meeting(g, t, cam, { ...setProps(), planCross: 1, chars: room({
    arjun: { standing: true, pose: posesAt(t, [[0, 'point'], [1.2, 'crossArms']]), expr: 'smirk' },
    boss: { expr: 'angry', look: [1, 0] }, c1: { expr: 'surprised', look: [1, -0.2] } }) });
  veil(g, '#0a0610', 0.12);
} });

// ---------- s02 — "মিটিংয়ের সবাই চুপ।"  wide, everybody frozen silent
registerShot('s02', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur);
  const cam = { z: 0.96 + 0.04 * k, x: 120, y: 20 };
  meeting(g, t, cam, { ...setProps(), planCross: 1, frozen: true, chars: room({
    arjun: { standing: true, pose: POSES.crossArms, expr: 'smirk' }, boss: { expr: 'worried' },
    c1: { expr: 'worried', look: [0, 0.4] }, c2: { expr: 'nervous', look: [-1, 0] }, meera: { expr: 'thinking' }, c3: { expr: 'worried', look: [0, 0.5] } }) });
  veil(g, '#1a2a50', 0.18, 'multiply');
  // silence: a muted "…" bubble above the table
  const a = ease.out(prog(t, 0.4, 0.8)) * (1 - prog(t, 1.6, 1.9));
  g.save(); g.globalAlpha *= a; UI.bubble(g, E.W / 2, E.H * 0.33, { w: 160, h: 86, color: alpha(S().ui.cream, 0.9) }); g.restore();
} });

// ---------- s03 — "কিন্তু পরের সপ্তাহে প্রজেক্টটা গেল অন্য কারো হাতে।"  folder slides away from red sleeve to purple sleeve
registerShot('s03', { draw(g, t, info) {
  const M = mood('dusk');
  blurLayer(g, 14, (g) => meeting(g, t, { z: 1.7, x: 200, y: 180 }, { ...setProps(), chars: [] })); veil(g, '#0c0810', 0.4);
  const GY = E.H * 0.62; g.fillStyle = linGrad(g, 0, GY, 0, E.H, [shade(M.wall, -0.1), shade(M.dark, -0.4)]); g.fillRect(0, GY, E.W, E.H);   // table top
  g.fillStyle = alpha(M.key, 0.3); g.fillRect(0, GY, E.W, 4);
  const go = ease.inOut(prog(t, lw(info, 9) - 0.2, lw(info, 13) + 0.1));
  const fx = lerp(E.W * 0.68, E.W * 0.28, go), fy = GY + 120 + Math.sin(go * Math.PI) * -40, rot = lerp(0.12, -0.08, go);
  // Arjun's red sleeve reaches but stays behind
  const rk = ease.out(prog(t, 0, 0.6)), rx = lerp(E.W * 1.05, E.W * 0.86, rk) + go * 60;
  sleeveHand(g, rx, GY + 220, V(1.2, 1.0), ARJUN.color, 1, M.rim);
  folder(g, fx, fy, V(360, 380), rot, { glowA: 0.2 + 0.25 * go });
  const pk = ease.out(prog(t, lw(info, 11) - 0.3, lw(info, 13)));
  if (pk > 0) sleeveHand(g, lerp(-E.W * 0.3, fx - V(160, 150), pk), fy + 40, V(1.2, 1.0), MEERA.color, -1, M.rim);
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.3 });
  const ca = ease.out(prog(t, lw(info, 7) - 0.1, lw(info, 7) + 0.3)) * (1 - prog(t, 2.4, 2.7));
  UI.readout(g, { value: 'পরের সপ্তাহ', x: E.W / 2, y: E.H * 0.28, align: 'center', a: ca, size: V(52, 60) });
} });

// ---------- s04 — "বেঙ্গালুরুর একটা সফটওয়্যার কোম্পানি।"  dusk tower
registerShot('s04', { draw(g, t, info) {
  const M = mood('dusk'), k = ease.inOut(t / info.dur), CX = E.W / 2, GY = E.H * 0.86;
  const cam = { z: 1 + 0.08 * k, y: -40 * k };
  layer(g, cam, 0.1, (g) => { backdrop(g, M.sky); FX.sun(g, CX + 260, E.H * 0.5, 70, '#fff3dc', M.key, 5); FX.clouds(g, { y: E.H * 0.12, h: 300, color: '#ffe0c0', a: 0.12, seed: 4 }); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W, y: GY - 520, w: E.W * 3, minH: 180, maxH: 520, color: mix(M.sky[1], M.dark, 0.7), windowColor: alpha(M.practical, 0.45), lit: 0.25, seed: 12 }));
  layer(g, cam, 0.6, (g) => {
    const tw = 520, top = E.H * 0.16, x0 = CX - tw / 2;
    g.fillStyle = linGrad(g, x0, 0, x0 + tw, 0, [shade(M.wall, -0.55), shade(M.wall, -0.3), shade(M.wall, -0.6)]); g.fillRect(x0, top, tw, GY - top);
    poly(g, [[x0, top], [x0 + tw, top], [x0 + tw * 0.8, top - 70], [x0 + tw * 0.2, top - 70]], shade(M.wall, -0.65));
    const r = rng(7);
    for (let row = 0; row < 26; row++) for (let col = 0; col < 7; col++) {
      const wx = x0 + 30 + col * 68, wy = top + 40 + row * 46, lit = r() < 0.55;
      g.fillStyle = lit ? alpha(mix(M.practical, '#ffffff', 0.2), 0.75 + 0.2 * Math.sin(t * 0.7 + row)) : alpha(M.dark, 0.9); g.fillRect(wx, wy, 44, 28);
    }
    g.fillStyle = linGrad(g, x0, 0, x0 + tw, 0, [alpha(M.key, 0), alpha(M.key, 0.12), alpha(M.key, 0)]); g.fillRect(x0, top, tw, GY - top);
    for (const dx of [-420, 400]) FX.facade(g, { x: CX + dx - 150, y: GY - 640, w: 300, h: 640, color: shade(M.wall, -0.5), win: M.practical, dark: M.dark, cols: 4, rows: 10, lit: 0.4, seed: dx > 0 ? 3 : 9 });
  });
  layer(g, cam, 0.9, (g) => { g.fillStyle = shade(M.dark, -0.4); g.fillRect(-E.W, GY, E.W * 3, E.H); for (let i = -4; i <= 4; i++) FX.tree(g, CX + i * 240 + 60, GY + 40, 1.2, shade(M.dark, -0.5)); for (let i = -3; i <= 3; i++) FX.lampPost(g, CX + i * 320, GY + 60, 260, { light: M.practical }); });
  FX.dust(g, t, { count: 30, color: M.practical, a: 0.25 });
  const a = ease.outBack(prog(t, 0.1, 0.5)) * (1 - prog(t, 1.8, 2.1));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.1); g.scale(a, a); text(g, 'বেঙ্গালুরু', 0, 0, { size: V(70, 84), color: S().ui.gold, glow: 22, glowColor: alpha(S().ui.gold, 0.6), weight: 700 }); g.restore(); }
} });

// ---------- s05 — "অর্জুন সেখানকার সবচেয়ে মেধাবী ইঞ্জিনিয়ার।"  Arjun at his desk
registerShot('s05', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), cam = { z: 1.1 + 0.07 * k, x: -10 + 30 * k, y: 60 };
  const { GY, CX, M } = deskArea(g, t, cam, { mood: 'interiorWarm' });
  const s = V(1.5, 2.4), ax = CX - 280;
  layer(g, cam, 1, (g) => {
    g.save(); g.translate(ax, 0); FX.chair(g, -16 * s, GY, s, shade(M.dark, -0.2)); g.restore();
    drawFigure(g, { x: ax, y: GY, s, facing: 1, outfit: ARJUN, pose: breathe(POSES.sit, t, 1, 3), expr: t > lw(info, 21) ? 'smirk' : 'neutral', look: [1, 0.1], rim: { color: M.rim, dir: [1, -0.4] }, shadow: false });
    workDesk(g, CX + 290, GY, s * 0.8, M, { t });
  });
  FX.dust(g, t, { count: 40, color: M.practical, a: 0.3 });
  const hp = [E.W / 2 + (ax - E.W / 2 - cam.x) * cam.z, E.H / 2 + (GY - 180 * s - E.H / 2 - cam.y) * cam.z];
  UI.callout(g, t, { at: [hp[0], hp[1] - 70], to: [hp[0] + 90, hp[1] - 330], str: 'অর্জুন', color: ARJUN.color, size: V(48, 56), start: lw(info, 18) - 0.1 });
  const sp = prog(t, lw(info, 21) - 0.1, lw(info, 22) + 0.4);
  if (sp > 0) for (let i = 0; i < 3; i++) FX.sparkle(g, hp[0] + 70 + i * 50, hp[1] - 90 - i * 40, Math.max(0.5, 26 * Math.sin(clamp(sp * 1.5 - i * 0.15) * Math.PI)), S().ui.gold, 0.9);
} });

// ---------- s06 — "নতুন একটা অ্যাপের কাজ শুরু হবে।"  insert: phone, wireframe draws on
registerShot('s06', { draw(g, t, info) {
  const M = mood('interiorWarm');
  blurLayer(g, 16, (g) => deskArea(g, t, { z: 1.6, x: 100, y: 100 }, { mood: 'interiorWarm' })); veil(g, '#100a0c', 0.45);
  const k = ease.out(prog(t, 0, 0.5)), cx = E.W / 2, cy = E.H * 0.47 + (1 - k) * 200, pw = V(420, 520), ph = pw * 1.9;
  g.save(); g.translate(cx, cy); g.rotate(-0.06 + 0.03 * t);
  rr(g, -pw / 2 - 18, -ph / 2 - 18, pw + 36, ph + 36, 60); g.fillStyle = '#0b0b10'; g.fill(); ring(g, 0, 0, 0, 0, '#000');
  g.save(); rr(g, -pw / 2, -ph / 2, pw, ph, 44); g.clip(); g.fillStyle = linGrad(g, 0, -ph / 2, 0, ph / 2, [shade(M.dark, 0.2), shade(M.dark, -0.2)]); g.fillRect(-pw / 2, -ph / 2, pw, ph);
  const bp = S().ui.blueprint, p = prog(t, lw(info, 25) - 0.6, info.dur - 0.2);
  const boxes = [[-0.4, -0.42, 0.8, 0.1], [-0.4, -0.27, 0.8, 0.28], [-0.4, 0.06, 0.37, 0.18], [0.03, 0.06, 0.37, 0.18], [-0.4, 0.29, 0.8, 0.07], [-0.4, 0.4, 0.8, 0.05]];
  boxes.forEach((b, i) => { const a = clamp(p * boxes.length - i); if (a <= 0) return; g.save(); g.globalAlpha *= a; rr(g, b[0] * pw, b[1] * ph, b[2] * pw * a, b[3] * ph, 14); g.strokeStyle = bp; g.lineWidth = 5; g.stroke(); g.restore(); });
  g.restore(); glow(g, 0, 0, pw, bp, 0.18); g.restore();
  // hand holding the phone from below
  sleeveHand(g, cx + V(40, 60), cy + ph / 2 - 40, V(1.3, 1.2), ARJUN.color, 1, M.rim);
  const a = ease.outBack(prog(t, lw(info, 25) - 0.1, lw(info, 25) + 0.3)) * (1 - prog(t, 1.6, 1.9));
  if (a > 0) { g.save(); g.translate(E.W / 2, E.H * 0.1); g.scale(a, a); text(g, 'নতুন অ্যাপ', 0, 0, { size: V(64, 76), color: S().ui.blueprint, glow: 18, glowColor: alpha(S().ui.blueprint, 0.6) }); g.restore(); }
} });

// ---------- s07 — "মিটিংয়ে বস নিজের পরিকল্পনা বোঝাচ্ছিলেন।"  boss presents the plan
registerShot('s07', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), P = POS();
  const cam = { z: 1.05 + 0.06 * k, x: -230 + 30 * k, y: -30 };
  meeting(g, t, cam, { ...setProps(), planP: ease.out(prog(t, 0.3, 2.0)), chars: room({
    boss: { x: P.bossStand, standing: true, facing: -1, pose: posesAt(t, [[0, 'explain'], [1.0, 'point'], [1.8, 'explain']]), expr: 'smile', talk: 0 },
    c1: { look: [-1, -0.3] }, arjun: { look: [-1, -0.3], expr: t > 1.6 ? 'thinking' : 'neutral' }, c2: { look: [-1, -0.3] } }) });
} });

// ---------- s08 — "হঠাৎ অর্জুন বলল,"  Arjun shoots up
registerShot('s08', { draw(g, t, info) {
  const P = POS(), up = 0.25, [sx, sy] = shake(t, 6 * (1 - prog(t, up, up + 0.4)), 24);
  const cam = { z: 1.22 + 0.04 * t, x: 20 + sx, y: -10 + sy };
  meeting(g, t, cam, { ...setProps(), planP: 1, chars: room({
    boss: { x: P.bossStand, standing: true, facing: 1, pose: POSES.explain, expr: t > 0.5 ? 'surprised' : 'smile' },
    arjun: { standing: t > up, pose: posesAt(t, [[0, 'sit'], [up, 'stand'], [0.8, 'point']], 0.2), expr: 'determined' },
    c1: { look: [1, -0.3], expr: t > 0.45 ? 'surprised' : 'neutral' }, c2: { look: [-1, -0.4], expr: t > 0.5 ? 'surprised' : 'neutral' } }) });
} });

// ---------- s09 — "স্যার, এই পরিকল্পনা কাজ করবে না।"  big face Arjun speaking
registerShot('s09', { draw(g, t, info) {
  const M = mood('dusk');
  blurLayer(g, 14, (g) => meeting(g, t, { z: 1.6, x: 260, y: -120 }, { ...setProps(), chars: [] })); veil(g, '#140a10', 0.35);
  const r = V(300, 330) * (1 + 0.04 * t), cx = E.W / 2 + Math.sin(t * 0.8) * 8, cy = E.H * V(0.6, 0.52);
  const talk = talkAmount(info.globalT, 17.0, 19.15);
  bigFace(g, cx, cy, r, { outfit: ARJUN, expr: 'smirk', talk, look: [-0.5, 0], rimColor: M.rim, rimSide: 1, blink: (t % 2.9) > 2.8 });
  FX.rings(g, cx - r * 0.6, cy + r * 0.3, t, { count: 3, r0: r * 0.3, r1: r * 1.4, color: S().ui.cream, a: 0.25 * (talk > 0 ? 1 : 0.3) });
} });

// ---------- s10 — "তারপর একে একে যুক্তি।"  Arjun at the screen, numbered points pop
registerShot('s10', { draw(g, t, info) {
  const P = POS(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.12 + 0.05 * k, x: -170, y: -20 };
  const { GY, s } = meeting(g, t, cam, { ...setProps(), planP: 1, chars: room({
    boss: { x: P.bossStand - 60, standing: true, facing: 1, pose: POSES.crossArms, expr: 'worried', alpha: 0.95 },
    arjun: { x: P.c1 + 40, standing: true, facing: -1, pose: posesAt(t, [[0, 'explain'], [0.7, 'point'], [1.3, 'explain'], [1.7, 'point']]), expr: 'determined', talk: talkAmount(info.globalT, 19.2, 21.2) * 0.6 },
    c1: { hide: true }, c2: { look: [-1, -0.3] } }) });
  ['১', '২', '৩'].forEach((n, i) => {
    const st = [lw(info, 44) - 0.2, lw(info, 45) + 0.4, lw(info, 46) - 0.05][i]; const a = ease.outBack(prog(t, st, st + 0.3)); if (a <= 0) return;
    const x = E.W * 0.5 + (i - 1) * V(150, 190), y = E.H * 0.2;
    g.save(); g.translate(x, y); g.scale(a, a); circle(g, 0, 0, 62, alpha(S().ui.gold, 0.95)); text(g, n, 0, 4, { size: 72, color: S().ink, font: FONTS.ui, weight: 900 }); g.restore();
  });
} });

// ---------- s11 — "হিসাব।"  numbers stamp in
registerShot('s11', { draw(g, t, info) {
  const ui = S().ui; UI.blueprint(g, { a: 0.08 }); const k = 1 + 0.06 * t;
  g.save(); g.translate(E.W / 2, E.H * 0.45); g.scale(k, k);
  const rows = ['৩২ × ১৫', '= ৪৮০', '৪৮০ − ১২০ = ৩৬০'];
  rows.forEach((r, i) => { const a = ease.outBack(prog(t, i * 0.18, i * 0.18 + 0.2)); if (a <= 0) return; g.save(); g.translate(0, (i - 1) * 150); g.scale(a, a); text(g, r, 0, 0, { size: i === 2 ? 70 : 96, color: i === 1 ? ui.gold : ui.blueprint, font: FONTS.ui, weight: 900, glow: 16, glowColor: alpha(ui.blueprint, 0.5) }); g.restore(); });
  g.restore(); FX.speedLines(g, t, { count: 30, a: 0.15, color: ui.blueprint });
} });

// ---------- s12 — "উদাহরণ।"  chart crashes
registerShot('s12', { draw(g, t, info) {
  const ui = S().ui; UI.blueprint(g, { a: 0.08 }); const x0 = E.W * 0.12, x1 = E.W * 0.88, yb = E.H * 0.62, yt = E.H * 0.3;
  seg(g, [[x0, yt - 40], [x0, yb], [x1 + 20, yb]], 5, alpha(ui.blueprint, 0.7));
  const pts = [[0, 0.3], [0.2, 0.45], [0.4, 0.62], [0.55, 0.75], [0.7, 0.4], [0.85, 0.15], [1, 0.05]];
  const p = ease.out(prog(t, 0, 0.75)), n = pts.length - 1, upto = p * n;
  const path = []; for (let i = 0; i <= Math.floor(upto); i++) path.push(pts[i]); if (upto < n) { const i = Math.floor(upto), f = upto - i; path.push([lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]); }
  const P = path.map(([u, v]) => [lerp(x0, x1, u), lerp(yb, yt, v)]);
  if (P.length > 1) seg(g, P, 10, upto > 4 ? ui.accent : ui.gold);
  const last = P[P.length - 1]; if (last) { circle(g, last[0], last[1], 14, upto > 4 ? ui.accent : ui.gold); glow(g, last[0], last[1], 90, upto > 4 ? ui.accent : ui.gold, 0.5); }
  const a = ease.outBack(prog(t, 0.55, 0.8)); if (a > 0) { g.save(); g.translate(E.W * 0.72, E.H * 0.24); g.scale(a, a); text(g, '↓', 0, 0, { size: 120, color: ui.accent, font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// ---------- s13 — "সবার সামনে সে প্রমাণ করে দিল, বস ভুল।"  OTS, plan crossed out in front of everyone
registerShot('s13', { draw(g, t, info) {
  const P = POS(), k = ease.inOut(t / info.dur), hit = lw(info, 56) - 0.15, [sx, sy] = shake(t - hit, t > hit ? 8 * (1 - prog(t, hit, hit + 0.5)) : 0, 26);
  const cam = { z: 1.08 + 0.08 * k, x: -210 + sx, y: -40 + sy };
  meeting(g, t, cam, { ...setProps(), planP: 1, planCross: ease.out(prog(t, hit - 0.25, hit + 0.35)), chars: room({
    boss: { x: P.bossStand - 40, standing: true, facing: 1, pose: t > hit ? POSES.shrug : POSES.crossArms, expr: t > hit ? 'shocked' : 'worried' },
    arjun: { x: P.c1 + 60, standing: true, facing: -1, pose: posesAt(t, [[0, 'explain'], [hit - 0.5, 'point']]), expr: 'determined', talk: talkAmount(info.globalT, 22.95, 25.9) * 0.5 },
    c1: { hide: true }, c2: { look: [-1, -0.2], expr: t > hit ? 'surprised' : 'neutral' }, meera: { look: [-1, -0.2] } }) });
  // OTS: blurred colleague head + shoulder in the foreground
  blurLayer(g, 8, (g) => { const M = mood('dusk'); g.fillStyle = S().ink; g.beginPath(); g.ellipse(E.W * 0.95, E.H * 1.04, 460, 300, 0, Math.PI, Math.PI * 2); g.fill(); circle(g, E.W * 0.92, E.H * 0.78, 200, S().ink);
    g.strokeStyle = alpha(M.rim, 0.55); g.lineWidth = 10; g.beginPath(); g.arc(E.W * 0.92, E.H * 0.78, 202, Math.PI * 1.05, Math.PI * 1.45); g.stroke(); });
  if (t > hit) FX.rings(g, E.W * 0.3, E.H * 0.3, t - hit, { count: 2, r0: 60, r1: 500, color: S().ui.accent, a: 0.4 * (1 - prog(t, hit, hit + 1)) });
} });

// ---------- s14 — "বসের মুখ লাল।"  big face boss, flushing red
registerShot('s14', { draw(g, t, info) {
  const M = mood('dusk'), ui = S().ui;
  blurLayer(g, 14, (g) => meeting(g, t, { z: 1.6, x: -500, y: -100 }, { ...setProps(), chars: [] })); veil(g, '#1a0808', 0.4);
  const beat = 1 + 0.03 * Math.max(0, Math.sin(t * 9)), r = V(300, 330) * (1.02 + 0.05 * t) * beat, cx = E.W / 2, cy = E.H * V(0.6, 0.52);
  bigFace(g, cx, cy, r, { outfit: BOSS, expr: 'angry', look: [0.4, 0], rimColor: M.rim, rimSide: -1, blink: false });
  const red = ease.inOut(prog(t, 0.1, 0.9));
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = radGrad(g, cx, cy + r * 0.25, 0, r * 1.1, [alpha(ui.accent, 0.9 * red), alpha(ui.accent, 0.4 * red), alpha(ui.accent, 0)]); g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.restore();
  for (let i = 0; i < 3; i++) { const yy = cy - r * 1.15 - i * 30 - (t * 60 % 30); g.save(); g.globalAlpha *= 0.5 * red; seg(g, [[cx - 90 + i * 90, yy], [cx - 70 + i * 90, yy - 50]], 10, ui.accent); g.restore(); }
} });

// ---------- s15 — "শুধু বললেন, "ঠিক আছে, দেখা যাক।""  boss, arms crossed, tight line, looks away
registerShot('s15', { draw(g, t, info) {
  const P = POS(), k = ease.inOut(t / info.dur);
  const cam = { z: 1.4 + 0.08 * k, x: -260 + 20 * k, y: -120 };
  meeting(g, t, cam, { ...setProps(), planP: 1, planCross: 1, chars: room({
    boss: { x: P.bossStand, standing: true, facing: 1, pose: POSES.crossArms, expr: t > lw(info, 62) ? 'determined' : 'angry', look: t > lw(info, 62) ? [-0.8, 0.2] : [1, 0], talk: talkAmount(info.globalT, 28.38, 29.8) },
    arjun: { x: P.c1 + 60, standing: true, facing: -1, pose: POSES.relaxed, expr: 'smirk' }, c1: { hide: true } }) });
  veil(g, '#0a0610', 0.12);
} });

// ---------- s16 — "অর্জুন ভাবল, সে জিতে গেছে।"  Arjun sits back smug, "1–0"
registerShot('s16', { draw(g, t, info) {
  const k = ease.inOut(t / info.dur), P = POS();
  const cam = { z: 1.32 + 0.06 * k, x: 120 - 20 * k, y: -60 };
  meeting(g, t, cam, { ...setProps(), chars: room({
    arjun: { standing: false, pose: posesAt(t, [[0, 'sit'], [0.35, 'sitBack']]), expr: 'smirk', look: [0.3, -0.3] },
    boss: { hide: true }, c2: { expr: 'neutral', look: [-1, 0] } }) });
  const wt = lw(info, 69) - 0.1, a = ease.outBack(prog(t, wt, wt + 0.35));
  if (a > 0) {
    g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(a, a);
    rr(g, -230, -80, 460, 160, 30); g.fillStyle = alpha('#0c0810', 0.75); g.fill(); g.strokeStyle = alpha(S().ui.gold, 0.8); g.lineWidth = 4; g.stroke();
    text(g, '১ – ০', 0, 6, { size: 110, color: S().ui.gold, font: FONTS.ui, weight: 900, glow: 22, glowColor: alpha(S().ui.gold, 0.6) }); g.restore();
    for (let i = 0; i < 4; i++) FX.sparkle(g, E.W / 2 + Math.cos(i * 1.7 + t) * 280, E.H * 0.2 + Math.sin(i * 2.3 + t) * 120, 22, S().ui.gold, 0.8 * clamp(a));
  }
} });
