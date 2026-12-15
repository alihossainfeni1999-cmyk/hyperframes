// shots/03_viral.js — k22–k36: going viral, the crowd, the empty pot, forgotten, the envelope, the ending.
import { E, S, registerShot, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, rr, poly, glow, alpha, shade, mix, text, FONTS, talkAmount, linGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street, rainFX, village, teaCorner, office, bosti, room } from '../sets/sets.js';
import { KASHEM, RAHIM, MAJID, BABA, SUMI, RAJU, STUDENT, CROWD } from '../cast.js';
import { bag, money, envelope, smartphone, postCard, tvCamera, mic, likeBurst, push, wt, label, bn } from '../_lib.js';
import { rimOf, rideRig, fig } from './01_rain.js';

const nightBg = (g, t) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a1430', '#1a2a5a', '#2a2050']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); FX.stars(g, t, { area: [0, 0, E.W, E.H], count: 120 }); };
const scene = (g, x, y, w, h, M) => { g.fillStyle = alpha(M?.sky?.[1] || '#5a6a8a', 1); g.fillRect(x, y, w, h); g.fillStyle = '#3a4050'; g.fillRect(x, y + h * 0.7, w, h * 0.3); };

// k22 — "রাতেই ভিডিও ভাইরাল। শিরোনাম, 'এই মানুষটাই আসল হিরো!'" the post: caption, hearts flying
registerShot('k22', { draw(g, t, info) {
  nightBg(g, t); const cx = E.W / 2, cy = E.H * 0.46, p = ease.outBack(prog(t, 0, 0.5)), capT = wt(info, 'এই', 1.8);
  g.save(); g.translate(cx, cy); g.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); g.globalAlpha *= clamp(p);
  postCard(g, 0, 0, 820, t, { frame: (g, x, y, w, h) => { scene(g, x, y, w, h); drawFigure(g, { x: x + w * 0.42, y: y + h * 0.95, s: 1.1, facing: 1, outfit: KASHEM, pose: POSES.reach, expr: 'sad', blink: true, rim: false }); drawFigure(g, { x: x + w * 0.6, y: y + h * 0.95, s: 1.1, facing: -1, outfit: RAHIM, pose: POSES.reach, expr: 'cry', blink: true, rim: false }); } });
  if (t > capT - 0.1) text(g, '"এই মানুষটাই আসল হিরো!"', 0, -410 + 70, { size: 50, color: '#1a1410', font: FONTS.ui, weight: 900, alpha: ease.out(prog(t, capT - 0.1, capT + 0.3)) });
  g.restore();
  likeBurst(g, t, cx, E.H * 0.95, { count: 30, span: info.dur, w: 900, h: 1300 });
} });

// k23 — "এক কোটি ভিউ!" the counter explodes to ১ কোটি
registerShot('k23', { draw(g, t, info) {
  nightBg(g, t); const cx = E.W / 2, cy = E.H * 0.45, p = ease.out(prog(t, 0, 0.9)), n = Math.round(10000000 * p);
  glow(g, cx, cy, 700, S().ui.gold, 0.25 * p); FX.speedLines(g, t, { cx, cy, count: 50, a: 0.12, inner: 260 });
  const s = 1 + 0.05 * Math.sin(t * 8); g.save(); g.translate(cx, cy); g.scale(s, s);
  text(g, bn(n.toLocaleString('en-IN')), 0, -40, { size: 140, color: S().ui.gold, font: FONTS.ui, weight: 900, glow: 34, glowColor: alpha(S().ui.gold, 0.7), stroke: 10, strokeColor: 'rgba(0,0,0,.6)' });
  text(g, 'ভিউ', 0, 110, { size: 90, color: S().ui.cream, font: FONTS.ui, weight: 900 }); g.restore();
  likeBurst(g, t, cx, E.H, { count: 40, span: 1.2, w: 1000, h: 1500, seed: 3 });
} });

// k24 — "সকালে কাশেমের বস্তির সামনে ক্যামেরা, মাইক আর সেলফির লাইন।" bosti, TV camera, mics, selfies
registerShot('k24', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.05, 1.14) };
  const { GY, CX, M } = bosti(g, t, cam);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX, y: GY + 20, s: 1.3, facing: 1, outfit: KASHEM, pose: breathe(POSES.stand, t, 1, 2), expr: 'confused', look: [Math.sin(t * 2), 0], rim: rimOf(M) });
    tvCamera(g, CX - 380, GY + 120, 1.0, { facing: 1 });
    for (let i = 0; i < 3; i++) mic(g, CX - 40 + i * 60 + Math.sin(t * 3 + i) * 6, GY - 190 + i * 14, 1.1, -0.4 + i * 0.3, ['#c8302a', '#2f5aa0', '#e8b030'][i]);
    for (let i = 0; i < 3; i++) { const x = CX + 240 + i * 120; fig(g, { x, y: GY + 60 + i * 20, s: 1.0, facing: -1, outfit: CROWD[i], pose: { ...POSES.phone, eF: [24, -176], hF: [42, -196] }, expr: 'joy', prop: 'phone', rim: rimOf(M) }); }
    if ((t % 0.9) < 0.08) glow(g, CX + 280, GY - 200, 200, '#ffffff', 0.5);
  });
  FX.dust(g, t, { count: 30, a: 0.3 });
} });

// k25 — "কিন্তু তিন দিন রিকশা চালাতে না পেরে..." the parked rickshaw gathers dust; day counter
registerShot('k25', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.25, 1.32), x: -40 };
  const { GY, CX, M } = bosti(g, t, cam, { mood: 'dusk' });
  layer(g, cam, 1, (g) => { rideRig(g, t, CX - 60, GY + 80, 1.3, M, { still: true, driver: false }); for (let i = 0; i < 2; i++) fig(g, { x: CX + 330 + i * 90, y: GY + 40, s: 0.9, facing: -1, outfit: CROWD[3 + i], pose: POSES.phone, expr: 'smile', prop: 'phone', rim: rimOf(M), alpha: 0.85 }); });
  const d = 1 + Math.min(2, Math.floor(t / (info.dur / 3))); FX.lightCone(g, E.W * 0.3, -50, { angle: Math.PI * 0.45, spread: 0.3, len: 1600, a: 0.08 });
  UI_badge(g, `দিন ${bn(d)}`);
} });
function UI_badge(g, str) { rr(g, E.W - 330, 120, 260, 96, 20); g.fillStyle = alpha('#000', 0.45); g.fill(); text(g, str, E.W - 200, 168, { size: 56, color: S().ui.gold, font: FONTS.ui, weight: 900 }); }

// k26 — "...ঘরে চাল ফুরিয়ে এলো।" insert: scooping an almost-empty rice pot
registerShot('k26', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  blurLayer(g, 12, (g) => room(g, t, cam)); veil(g, '#0a0a14', 0.3);
  const cx = E.W / 2, cy = E.H * 0.56; glow(g, cx, cy - 100, 500, '#ffd59a', 0.2);
  g.fillStyle = '#8a8f99'; g.beginPath(); g.ellipse(cx, cy - 220, 300, 70, 0, 0, 7); g.fill(); g.fillStyle = '#6a6e78'; g.beginPath(); g.moveTo(cx - 300, cy - 220); g.quadraticCurveTo(cx - 320, cy + 160, cx, cy + 180); g.quadraticCurveTo(cx + 320, cy + 160, cx + 300, cy - 220); g.fill();
  g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(cx, cy - 220, 270, 56, 0, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) circle(g, cx - 60 + (i * 37) % 120, cy - 200 + (i * 13) % 20, 5, '#f2efe6');
  const sc = ease.inOut(prog(t, 0.2, 1.2)); g.save(); g.translate(cx + 120 - sc * 80, cy - 360 + sc * 110); g.rotate(-0.5); rr(g, -14, -120, 28, 140, 10); g.fillStyle = '#c99064'; g.fill(); circle(g, 0, 30, 34, '#5a3a24'); g.restore();
  label(g, t, 'চাল শেষ', cx, E.H * 0.18, { size: 74, start: 0.4, color: S().ui.accent });
} });

// k27 — "স্ত্রী সুমি বলল, 'এত মানুষ আসে, কেউ কি বাজার করে দিয়ে যায়?'" room at night, Sumi speaks, Kashem silent
registerShot('k27', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.3, 1.38), x: 30 };
  const { GY, CX, M } = room(g, t, cam);
  const sayT = wt(info, 'এত', 0.8);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX - 230, y: GY + 30, s: 1.45, facing: 1, outfit: KASHEM, pose: breathe({ ...POSES.sit, head: [10, -170], sh: [5, -142] }, t, 0.7, 2), expr: 'sad', look: [0.2, 0.7], rim: rimOf(M) });
    fig(g, { x: CX + 150, y: GY + 40, s: 1.45, facing: -1, outfit: SUMI, pose: breathe(posesAt(t, [[0, POSES.stand], [sayT, POSES.shrug]]), t, 1, 5), expr: 'worried', talk: talkAmount(info.globalT, info.shot.start + sayT, info.shot.end - 0.2), rim: rimOf(M, [-0.5, -0.7]) });
    fig(g, { x: CX + 330, y: GY + 40, s: 1.45, facing: -1, outfit: RAJU, pose: breathe(POSES.sad, t, 1, 7), expr: 'sad', rim: rimOf(M, [-0.5, -0.7]) });
  });
} });

// k28 — "এক সপ্তাহ পর সবাই নতুন ভাইরাল ভিডিও নিয়ে ব্যস্ত।" everyone heads-down in their phones, scrolling
registerShot('k28', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.1, 1.16) };
  const { GY, CX, M } = street(g, t, cam, { mood: 'day', rain: false });
  layer(g, cam, 1, (g) => { for (let i = 0; i < 5; i++) { const x = 60 + i * 230; fig(g, { x, y: GY + 40 + (i % 2) * 40, s: 1.1, facing: i % 2 ? -1 : 1, outfit: CROWD[i], pose: breathe({ ...POSES.phone, head: [10, -198] }, t, 1, i), expr: i % 2 ? 'joy' : 'smile', look: [0.5, 0.9], prop: { type: 'phone', glow: '#bfe8ff' }, rim: rimOf(M) }); } });
  label(g, t, '১ সপ্তাহ পর', E.W / 2, E.H * 0.14, { size: 70, start: 0.1, color: S().ui.cream });
  likeBurst(g, t, E.W / 2, E.H * 0.6, { count: 10, span: info.dur, w: 1000, h: 400, seed: 11 });
} });

// k29 — "কেউ আর কাশেমকে চেনে না।" Kashem pedals past, nobody looks up
registerShot('k29', { draw(g, t, info) {
  const cam = { z: 1.12, x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'day', rain: false });
  layer(g, cam, 0.95, (g) => { for (let i = 0; i < 4; i++) fig(g, { x: 120 + i * 280, y: GY + 10, s: 0.95, facing: i % 2 ? -1 : 1, outfit: CROWD[i + 1], pose: breathe({ ...POSES.phone, head: [10, -198] }, t, 1, i), expr: 'smile', look: [0.5, 0.9], prop: 'phone', rim: rimOf(M) }); });
  layer(g, cam, 1, (g) => rideRig(g, t, lerp(-300, E.W + 200, t / info.dur), GY + 120, 1.15, M, { expr: 'neutral' }));
} });

// k30 — "একদিন বিকেলে, কোনো ক্যামেরা ছাড়াই, রহিম সাহেব এসে তার হাতে একটা খাম দিলেন।" golden afternoon at the tea stall
registerShot('k30', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.3), x: lerp(-30, 30, t / info.dur) };
  const { GY, CX, M } = teaCorner(g, t, cam, { mood: 'golden', rain: false });
  const giveT = wt(info, 'খাম', info.dur * 0.7), inT = wt(info, 'রহিম', info.dur * 0.4), p = ease.inOut(prog(t, inT - 0.3, inT + 0.9));
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX + 260, y: GY + 10, s: 1.15, facing: -1, outfit: MAJID, pose: breathe(POSES.holdFront, t, 1, 3), expr: 'surprised', prop: 'cup', rim: rimOf(M, [-0.5, -0.7]) });
    fig(g, { x: CX - 220, y: GY + 60, s: 1.4, facing: 1, outfit: KASHEM, pose: breathe(posesAt(t, [[0, POSES.stand], [giveT, POSES.holdFront]]), t, 1, 4), expr: t < giveT ? 'surprised' : 'thinking', rim: rimOf(M) });
    const rx = lerp(E.W + 150, CX + 20, p); fig(g, { x: rx, y: GY + 60, s: 1.4, facing: -1, outfit: RAHIM, pose: p < 1 ? walkPose(t * 6) : breathe(posesAt(t, [[0, POSES.stand], [giveT - 0.3, POSES.reach]]), t, 1, 2), expr: 'smile', rim: rimOf(M, [-0.5, -0.7]) });
    if (t > giveT - 0.2) envelope(g, lerp(rx - 80, CX - 140, ease.inOut(prog(t, giveT - 0.2, giveT + 0.5))), GY - 160, 0.7, -0.1);
  });
  FX.godRays(g, E.W * 0.2, E.H * 0.1, { count: 8, angle: Math.PI * 0.35, spread: 0.6, len: 1600, a: 0.05, t }); FX.dust(g, t, { count: 40, a: 0.4 });
} });

// k31 — "ভেতরে রাজুর পুরো বছরের বেতন," insert: envelope opens, fee receipt
registerShot('k31', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08) };
  blurLayer(g, 12, (g) => teaCorner(g, t, cam, { mood: 'golden', rain: false })); veil(g, '#1a1008', 0.3);
  const cx = E.W / 2, cy = E.H * 0.5, op = ease.out(prog(t, 0.2, 0.7));
  envelope(g, cx, cy + 120, 5.5, 0, op); glow(g, cx, cy - 80, 500, '#fff2c0', 0.3 * op);
  label(g, t, 'রাজুর ১ বছরের স্কুল বেতন ✓', cx, E.H * 0.2, { size: 54, start: 0.6, color: S().ui.gold });
} });

// k32 — "...আর বাবার অপারেশনের কাগজ।" father in the village, smiling with a clear eye
registerShot('k32', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.28) };
  blurLayer(g, 6, (g) => village(g, t, cam)); veil(g, '#f2d8a8', 0.12, 'soft-light');
  bigFace(g, E.W / 2, E.H * 0.46, 250, { outfit: BABA, expr: 'happy', look: [0, -0.2], blink: (t % 3) > 2.85 });
  label(g, t, 'বাবার চোখের অপারেশন ✓', E.W / 2, E.H * 0.14, { size: 54, start: 0.3, color: S().ui.gold }); FX.dust(g, t, { count: 40, a: 0.4 });
} });

// k33 — "তিনি বললেন, 'ভিডিও সবাই ভুলে যাবে।'" two-shot, Rahim speaks
registerShot('k33', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.5, 1.6), y: 30 };
  const { GY, CX, M } = teaCorner(g, t, cam, { mood: 'golden', rain: false });
  const sayT = wt(info, 'ভিডিও', 0.6);
  layer(g, cam, 1, (g) => {
    fig(g, { x: CX + 130, y: GY + 60, s: 1.5, facing: -1, outfit: RAHIM, pose: breathe(POSES.explain, t, 1, 2), expr: 'smile', talk: talkAmount(info.globalT, info.shot.start + sayT, info.shot.end - 0.1), rim: rimOf(M, [-0.5, -0.7]) });
    fig(g, { x: CX - 150, y: GY + 60, s: 1.5, facing: 1, outfit: KASHEM, pose: breathe(POSES.holdFront, t, 1, 5), expr: 'thinking', prop: 'paper', rim: rimOf(M) });
  });
  FX.dust(g, t, { count: 30, a: 0.35 });
} });

// k34 — "'কিন্তু আপনাকে আমি কোনোদিন ভুলব না।'" Kashem close-up: tears of joy
registerShot('k34', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) };
  blurLayer(g, 12, (g) => teaCorner(g, t, cam, { mood: 'golden', rain: false })); veil(g, '#2a1408', 0.2);
  const cx = E.W / 2, cy = E.H * 0.48; bigFace(g, cx, cy, 290, { outfit: KASHEM, expr: t < 0.8 ? 'sad' : 'smile', look: [0.3, 0], rimColor: '#ffd8a0', rimSide: 1 });
  for (let i = 0; i < 2; i++) { const u = (t * 0.6 + i * 0.5) % 1; circle(g, cx - 110 + i * 220, cy + 10 + u * 120, 9, alpha('#bfe4ff', 0.9 * (1 - u))); }
  glow(g, cx, cy - 300, 600, '#ffe2b0', 0.15);
} });

// k35 — "ভিডিও ভাইরাল হয় দুই দিনের জন্য।" the post shrinks and is swiped away; counter freezes
registerShot('k35', { draw(g, t, info) {
  nightBg(g, t); const cx = E.W / 2, p = ease.inOut(prog(t, 0.4, info.dur - 0.1));
  g.save(); g.translate(cx - p * 900, E.H * 0.46); g.rotate(-p * 0.25); g.globalAlpha *= 1 - p * 0.7; g.scale(0.85, 0.85);
  postCard(g, 0, 0, 820, t, { frame: (g, x, y, w, h) => scene(g, x, y, w, h) }); g.restore();
  label(g, t, '২ দিন', cx, E.H * 0.14, { size: 80, start: 0.1, color: S().ui.cream });
} });

// k36 — "কিন্তু সততা... থেকে যায় সারাজীবন।" sunset street; Kashem pedals home smiling; end title
registerShot('k36', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.05, 0.98), y: lerp(0, -40, t / info.dur) };
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk', rain: false });
  layer(g, cam, 1, (g) => rideRig(g, t, lerp(CX - 400, CX + 260, t / info.dur), GY + 90, 1.2, M, { expr: 'happy', passenger: RAJU, passPose: { ...POSES.sit, eF: [20, -200], hF: [30, -240] }, passExpr: 'joy' }));
  FX.godRays(g, E.W * 0.3, E.H * 0.2, { count: 10, angle: Math.PI * 0.4, spread: 0.7, len: 1800, a: 0.06, t }); FX.dust(g, t, { count: 40, a: 0.4 });
  const tt = wt(info, 'থেকে', 1.3);
  label(g, t, 'সততা', E.W / 2, E.H * 0.13, { size: 110, start: 0.2, color: S().ui.gold });
  label(g, t, 'থেকে যায় সারাজীবন', E.W / 2, E.H * 0.21, { size: 64, start: tt, color: S().ui.cream });
} });
