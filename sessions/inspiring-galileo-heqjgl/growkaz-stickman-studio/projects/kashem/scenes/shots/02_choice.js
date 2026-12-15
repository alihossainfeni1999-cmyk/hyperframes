// shots/02_choice.js — k11–k22: the money, Majid's whisper, father's words, the run, the return, the video.
import { E, S, registerShot, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, rr, poly, glow, alpha, shade, mix, text, FONTS, talkAmount } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street, rainFX, village, teaCorner, office } from '../sets/sets.js';
import { KASHEM, RAHIM, MAJID, BABA, STUDENT } from '../cast.js';
import { bag, money, card, smartphone, push, wt, label, bn } from '../_lib.js';
import { rimOf, rideRig, fig } from './01_rain.js';

const KID_KASHEM = { ...KASHEM, kid: true, head: null, top: 'genji', topColor: '#eee6d2', lower: 'shorts', lowerColor: '#3a5a8a', blush: true };

// k11 — "চায়ের দোকানের পাশে ব্যাগ খুলতেই তার হাত কাঁপতে লাগল।" tea corner, opening the bag, hands shaking
registerShot('k11', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.25, 1.32), x: -60 };
  const { GY, CX, M } = teaCorner(g, t, cam);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX + 230, y: GY + 10, s: 1.2, facing: -1, outfit: MAJID, pose: breathe(POSES.holdFront, t, 1, 3), expr: 'neutral', prop: 'cup', rim: rimOf(M, [-0.5, -0.7]) });
    const jit = Math.sin(t * 40) * 2.5 * ease.out(prog(t, 0.6, 1));
    fig(g, { x: CX - 200, y: GY + 60, s: 1.45, facing: 1, outfit: KASHEM, pose: { ...POSES.crouch, hF: [56 + jit, -64], hB: [46 - jit, -66] }, expr: 'nervous', look: [0.6, 0.8], rim: rimOf(M) });
    bag(g, CX - 100, GY + 60, 1.1, { open: t > 0.5 });
  });
  rainFX(g, t, { count: 220 });
} });

// k12 — "ভেতরে... পাঁচ লাখ টাকা!" insert: open bag, bundles glowing, counter to ৫,০০,০০০
registerShot('k12', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.1) };
  blurLayer(g, 14, (g) => teaCorner(g, t, cam)); veil(g, '#0a0e18', 0.45);
  const cx = E.W / 2, cy = E.H * 0.5, rev = wt(info, 'পাঁচ', 1.0);
  glow(g, cx, cy - 60, 520, '#ffe7a0', 0.4 * ease.out(prog(t, rev - 0.4, rev + 0.4)));
  bag(g, cx, cy + 120, 4.2, { open: true });
  for (let i = 0; i < 6; i++) { const p = ease.outBack(prog(t, rev + i * 0.08, rev + 0.4 + i * 0.08)); if (p > 0) money(g, cx - 260 + i * 104, cy - 240 - Math.sin(i * 1.3) * 40, 2.2 * p, (i - 2.5) * 0.12); }
  const n = Math.round(500000 * ease.out(prog(t, rev, rev + 0.8)));
  if (t > rev - 0.1) { const s = 1 + 0.06 * Math.sin(t * 6); g.save(); g.translate(cx, E.H * 0.2); g.scale(s, s); text(g, bn(n.toLocaleString('en-IN')) + ' টাকা', 0, 0, { size: 104, color: S().ui.gold, font: FONTS.ui, weight: 900, glow: 30, glowColor: alpha(S().ui.gold, 0.6), stroke: 10, strokeColor: 'rgba(0,0,0,.6)' }); g.restore(); }
  FX.sparkle(g, cx + 150, cy - 200, 26 * ease.out(prog(t, rev, rev + 0.5)));
} });

// k13 — "মজিদ চাচা ফিসফিস করে বললেন, 'কেউ দেখে নাই। রেখে দে।'" Majid leans in, whispering; Kashem in fg
registerShot('k13', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.55, 1.65), x: 90, y: 60 };
  const { GY, CX, M } = teaCorner(g, t, cam);
  const sayT = wt(info, 'কেউ', 1.2);
  layer(g, cam, 1, (g) => fig(g, { x: CX + 120, y: GY + 20, s: 1.35, facing: -1, outfit: MAJID, pose: breathe({ ...POSES.talk, head: [12, -200], sh: [6, -170] }, t, 1, 3), expr: 'smirk', look: [-0.6, 0.2], talk: talkAmount(info.globalT, info.shot.start + sayT, info.shot.end - 0.1), rim: rimOf(M, [-0.5, -0.7]) }));
  if (t > sayT) FX.rings(g, E.W / 2 + 200, E.H * 0.36, t - sayT, { count: 2, r0: 30, r1: 90, color: '#fff1e6', a: 0.35 });
  blurLayer(g, 10, (g) => drawFigure(g, { x: CX - 300, y: GY + 300, s: 2.6, facing: 1, outfit: KASHEM, pose: POSES.stand, expr: 'nervous', rim: rimOf(M) }), cam, 1.4);
  rainFX(g, t, { count: 200 });
} });

// k14 — "অনেকক্ষণ চুপ করে বসে রইল কাশেম।" long hold: Kashem sits on the stool, bag on lap, rain slows
registerShot('k14', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.32), x: lerp(0, -40, t / info.dur) };
  const { GY, CX, M } = teaCorner(g, t * 0.4, cam);
  layer(g, cam, 1, (g) => { FX.stool(g, CX - 120, GY + 40, 1.3, '#4a3424'); fig(g, { x: CX - 130, y: GY + 40, s: 1.4, facing: 1, outfit: KASHEM, pose: breathe({ ...POSES.sit, hF: [44, -96], hB: [36, -98] }, t, 0.6, 5), expr: 'thinking', look: [0.4, 0.6], blink: (t % 3.6) > 3.45, rim: rimOf(M) }); bag(g, CX - 70, GY - 50, 0.9); });
  veil(g, '#0a1020', 0.15 + 0.1 * Math.sin(t));
  rainFX(g, t * 0.4, { count: 160, a: 0.22 });
} });

// k15 — "তারপর মনে পড়ল বাবার কথা, 'পরের জিনিসে হাত দিলে পেট ভরে, কিন্তু মন ভরে না।'" golden flashback
registerShot('k15', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.15, 1.25), x: lerp(-30, 30, t / info.dur) };
  const { GY, CX, M } = village(g, t, cam);
  const sayT = wt(info, 'পরের', 1.0);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX + 140, y: GY, s: 1.55, facing: -1, outfit: BABA, pose: breathe(posesAt(t, [[0, POSES.stand], [sayT, POSES.explain]]), t, 1, 2), expr: 'smile', talk: talkAmount(info.globalT, info.shot.start + sayT, info.shot.end - 0.2), rim: rimOf(M, [-0.3, -0.8]) });
    fig(g, { x: CX - 150, y: GY, s: 1.55, facing: 1, outfit: KID_KASHEM, pose: breathe(POSES.stand, t, 1, 6), expr: 'thinking', look: [0.5, -0.6], rim: rimOf(M) });
  });
  veil(g, '#f2c890', 0.16, 'soft-light'); FX.dust(g, t, { count: 50, a: 0.45 });
  g.save(); g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.3, E.W / 2, E.H / 2, E.H * 0.7); v.addColorStop(0, 'rgba(255,230,180,0)'); v.addColorStop(1, 'rgba(60,40,20,.55)'); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H); g.restore();
  label(g, t, 'মন ভরে না', CX, E.H * 0.14, { size: 70, start: wt(info, 'মন', 3.0, 0.5), color: S().ui.gold });
} });

// k16 — "ব্যাগের ভিজিটিং কার্ড দেখে..." insert: the visiting card in his fingers
registerShot('k16', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  blurLayer(g, 14, (g) => teaCorner(g, t, cam)); veil(g, '#0a0e18', 0.35);
  const p = ease.outBack(prog(t, 0.1, 0.6)); card(g, E.W / 2, E.H * 0.48, 4.6 * p, -0.08);
  label(g, t, 'রহিম উদ্দিন · ফার্মগেট', E.W / 2, E.H * 0.68, { size: 52, start: 0.5, color: S().ui.cream });
} });

// k17 — "...সে বৃষ্টির মধ্যেই ছুটল।" Kashem runs with the bag through the rain, splashes
registerShot('k17', { draw(g, t, info) {
  const cam = { z: 1.15, x: t * 420, y: 30 };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => { const x = CX + t * 420, ph = t * Math.PI * 2 * 1.7; fig(g, { x, y: GY + 80, s: 1.35, facing: 1, outfit: KASHEM, pose: { ...walkPose(ph, { run: true }), hB: [-30, -130] }, expr: 'determined', rim: rimOf(M), trail: { count: 3, dx: -50, a: 0.15 } }); bag(g, x - 20, GY - 50, 0.7, { rot: Math.sin(ph) * 0.2 });
    for (let k = 0; k < 2; k++) { const u = ((t * 1.7 + k * 0.5) % 1); g.strokeStyle = alpha('#dfe8ff', 0.6 * (1 - u)); g.lineWidth = 3; g.beginPath(); g.ellipse(x - 40 - k * 60, GY + 84, 20 + u * 60, (20 + u * 60) * 0.25, 0, 0, 7); g.stroke(); } });
  FX.speedLines(g, t, { cx: E.W * 0.95, cy: E.H * 0.55, count: 26, a: 0.08 }); rainFX(g, t, { count: 380, a: 0.32 });
} });

// k18 — "অফিসের সামনে রহিম সাহেব দিশেহারা।" office front, Rahim pacing, hands on head
registerShot('k18', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.15, 1.22) };
  const { GY, CX, M } = office(g, t, cam);
  layer(g, cam, 1, (g) => { const x = CX + Math.sin(t * 2.2) * 120; fig(g, { x, y: GY + 60, s: 1.4, facing: Math.cos(t * 2.2) > 0 ? 1 : -1, outfit: RAHIM, pose: { ...walkPose(t * 7), ...(t > 0.8 ? { eF: POSES.handsOnHead.eF, hF: POSES.handsOnHead.hF, eB: POSES.handsOnHead.eB, hB: POSES.handsOnHead.hB } : {}) }, expr: 'scared', rim: rimOf(M) }); });
  rainFX(g, t, { count: 260 });
} });

// k19 — "ব্যাগ ফেরত পেয়ে..." Kashem holds out the bag; Rahim turns
registerShot('k19', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.4, 1.5), y: 40 };
  const { GY, CX, M } = office(g, t, cam);
  const giveT = Math.min(0.8, info.dur * 0.3);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX + 140, y: GY + 60, s: 1.45, facing: -1, outfit: RAHIM, pose: breathe(posesAt(t, [[0, POSES.handsOnHead], [giveT + 0.3, POSES.reach]]), t, 1, 2), expr: t < giveT + 0.3 ? 'scared' : 'surprised', look: [0.6, 0.4], rim: rimOf(M, [-0.5, -0.7]) });
    fig(g, { x: CX - 150, y: GY + 60, s: 1.45, facing: 1, outfit: KASHEM, pose: breathe(POSES.holdFront, t, 1, 4), expr: 'smile', rim: rimOf(M) });
    bag(g, CX - 75, GY - 150, 0.85);
  });
  rainFX(g, t, { count: 200, a: 0.22 });
} });

// k20 — "...তিনি কাশেমকে জড়িয়ে ধরে কেঁদে ফেললেন।" the hug, rain easing, warm light
registerShot('k20', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.6, 1.75), y: 20 };
  const { GY, CX, M } = office(g, t, cam);
  glow(g, E.W / 2, E.H * 0.4, 700, '#ffd8a0', 0.2);
  layer(g, cam, 1, (g) => {
    const hug = { ...POSES.reach, eF: [30, -170], hF: [44, -190], eB: [28, -168], hB: [40, -186] };
    fig(g, { x: CX - 48, y: GY + 60, s: 1.5, facing: 1, outfit: KASHEM, pose: breathe(hug, t, 1, 3), expr: 'sad', blink: true, rim: rimOf(M) });
    fig(g, { x: CX + 48, y: GY + 60, s: 1.5, facing: -1, outfit: RAHIM, pose: breathe({ ...hug, head: [12, -200] }, t, 1.4, 1), expr: 'cry', blink: true, rim: rimOf(M, [-0.5, -0.7]) });
    bag(g, CX + 140, GY + 60, 0.9);
    for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i * 0.33) % 1; circle(g, CX + 82, GY - 236 + u * 60, 4, alpha('#bfe4ff', 1 - u)); }
  });
  rainFX(g, t, { count: 120, a: 0.18 });
} });

// k21 — "এক কলেজছাত্র পুরো ঘটনাটা ভিডিও করল।" OTS: student holds up his phone, recording
registerShot('k21', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.28), x: 40 };
  const { GY, CX, M } = office(g, t, cam);
  layer(g, cam, 0.9, (g) => { fig(g, { x: CX + 120, y: GY + 20, s: 1.0, facing: -1, outfit: RAHIM, pose: POSES.reach, expr: 'cry', blink: true, rim: rimOf(M) }); fig(g, { x: CX + 40, y: GY + 20, s: 1.0, facing: 1, outfit: KASHEM, pose: POSES.reach, expr: 'sad', blink: true, rim: rimOf(M) }); });
  drawFigure(g, { x: E.W * 0.12, y: E.H * 1.05, s: 3.4, facing: 1, outfit: STUDENT, pose: { ...POSES.phone, eF: [24, -170], hF: [44, -186] }, expr: 'awe', rim: rimOf(M) });
  smartphone(g, E.W * 0.62, E.H * 0.5, 1.5, t, { rot: 0.05, rec: true, screen: '#24384a', content: (g, x, y, w, h) => { g.fillStyle = alpha(M.sky[1], 0.6); g.fillRect(x, y, w, h); circle(g, x + w * 0.4, y + h * 0.5, 12, '#7a8a4a'); circle(g, x + w * 0.6, y + h * 0.5, 12, '#f2f2f4'); text(g, bn('00:' + String(Math.floor(t + 12)).padStart(2, '0')), x + w - 14, y + 18, { size: 16, color: '#fff', font: FONTS.ui, weight: 900, align: 'right' }); } });
  rainFX(g, t, { count: 120, a: 0.18 });
} });
