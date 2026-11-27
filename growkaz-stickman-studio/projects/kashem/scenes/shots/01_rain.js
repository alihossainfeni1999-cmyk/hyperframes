// shots/01_rain.js — k01–k12: rainy Dhaka, worries, the passenger, the forgotten bag.
import { E, S, registerShot, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, seg, circle, rr, poly, glow, alpha, shade, mix, text, FONTS, talkAmount } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street, rainFX, village, teaCorner } from '../sets/sets.js';
import { KASHEM, RAHIM, RAJU, BABA, CROWD } from '../cast.js';
import { rickshaw, pedalPose, bag, card, push, wt, label } from '../_lib.js';

export const SC = 1.35;
export const fig = (g, o) => drawFigure(g, { ...o, s: (o.s ?? 1) * SC });
export const rimOf = (M, d = [0.6, -0.7]) => ({ color: M.rim, dir: d });
// rickshaw + driver (+ optional passenger / bag on seat). f = facing
export function rideRig(g, t, x, y, s, M, o = {}) {
  s *= SC; const f = o.facing || 1, still = o.still;
  rickshaw(g, x, y, s, still ? 0 : t, { facing: f, hood: '#c8302a', spin: still ? 0 : 7 });
  if (o.passenger) drawFigure(g, { x: x - 72 * s * f, y: y - 74 * s, s, facing: f, outfit: o.passenger, pose: breathe(o.passPose || POSES.sit, t, 1, 4), expr: o.passExpr || 'neutral', prop: o.passProp, talk: o.passTalk || 0, rim: rimOf(M) });
  if (o.bag) bag(g, x - 80 * s * f, y - 150 * s, s * 0.8);
  if (o.driver !== false) drawFigure(g, { x: x + 72 * s * f, y: y + 4 * s, s, facing: f, outfit: KASHEM, pose: still ? { ...pedalPose(0), hF: [40, -150], hB: [36, -152] } : pedalPose(t, 6), expr: o.expr || 'neutral', look: o.look, blink: (t % 3.3) > 3.18, rim: rimOf(M) });
}

// k01 — "ঢাকায় ঝুম বৃষ্টি।" establishing: rainy Dhaka lane, rickshaws, umbrellas
registerShot('k01', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.08), y: lerp(-40, 0, ease.inOut(t / info.dur)) };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 0.9, (g) => { rideRig(g, t, ((t * 90) % (E.W + 600)) - 300, GY + 40, 0.9, M, { driver: true }); rideRig(g, t + 2, E.W + 200 - ((t * 60) % (E.W + 600)), GY + 140, 1.0, M, { facing: -1 }); });
  rainFX(g, t, { count: 380 });
  label(g, t, 'ঢাকা', CX, E.H * 0.16, { size: 84, start: 0.3, color: S().ui.cream });
} });

// k02 — "রিকশাচালক কাশেমের মন ভালো নেই।" Kashem on his rickshaw in the rain, sad
registerShot('k02', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.35, 1.45), x: 60, y: 80 };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => rideRig(g, t, CX - 120, GY + 60, 1.3, M, { still: true, expr: 'sad', look: [0.2, 0.6] }));
  rainFX(g, t, { count: 300 });
} });

// k03 — "গ্রামে বাবার চোখের অপারেশন," memory: father in the village, rubbing a clouded eye
registerShot('k03', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.28), y: -40 };
  blurLayer(g, 6, (g) => village(g, t, cam));
  veil(g, '#f2d8a8', 0.18, 'soft-light');
  const cx = E.W / 2, cy = E.H * 0.45; bigFace(g, cx, cy, 240, { outfit: BABA, expr: 'worried', look: [-0.2, 0.3], blink: (t % 2.5) > 2.35 });
  g.save(); g.globalAlpha *= 0.55 * ease.out(prog(t, 0.3, 0.9)); glow(g, cx + 87, cy - 20, 60, '#e8f0ff', 0.8); g.restore();          // clouded eye
  fig(g, { x: cx + 230, y: cy + 380, s: 1.6, facing: -1, outfit: BABA, pose: { ...POSES.facepalm }, expr: 'worried', rim: false, alpha: 0 });
  label(g, t, 'চোখের অপারেশন', cx, E.H * 0.13, { size: 60, start: 0.4, color: S().ui.gold });
  FX.dust(g, t, { count: 30, a: 0.35 });
} });

// k04 — "আর ছেলে রাজুর স্কুলের বেতন বাকি।" Raju holding the unpaid-fees slip
registerShot('k04', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.25, 1.32) };
  const { GY, CX, M } = street(g, t, cam, { mood: 'day', rain: false });
  veil(g, '#203048', 0.2);
  layer(g, cam, 1, (g) => fig(g, { x: CX, y: GY + 20, s: 2.2, facing: -1, outfit: RAJU, pose: breathe(POSES.holdFront, t, 1, 2), expr: 'sad', prop: 'paper', look: [0.3, 0.6], rim: rimOf(M, [-0.6, -0.7]) }));
  label(g, t, 'বেতন বাকি: ৩ মাস', CX, E.H * 0.2, { size: 62, start: wt(info, 'বেতন', 0.5) - 0.1, color: S().ui.accent });
} });

// k05 — "আকাশের দিকে তাকিয়ে সে বলল, 'আল্লাহ, একটা পথ দেখাও।'" close-up looking up, rain on face
registerShot('k05', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.06) };
  blurLayer(g, 12, (g) => street(g, t, cam)); veil(g, '#0a1426', 0.35);
  const cx = E.W / 2, cy = E.H * 0.5 + Math.sin(t) * 4, sayT = wt(info, 'আল্লাহ', 1.2);
  bigFace(g, cx, cy, 280, { outfit: KASHEM, expr: t < sayT ? 'sad' : 'worried', look: [0, -1], tilt: -0.06, talk: talkAmount(info.globalT, info.shot.start + sayT, info.shot.end - 0.2), rimColor: '#cfe0ff', rimSide: -1 });
  FX.drops(g, t, { count: 40, color: '#cfe0ff', rMax: 9, drift: 8 });
  rainFX(g, t, { count: 260, a: 0.25 });
  glow(g, cx, -100, 600, '#fff6e0', 0.12 * ease.out(prog(t, sayT, sayT + 1)));
} });

// k06 — "হঠাৎ এক ভদ্রলোক রিকশায় উঠলেন, কানে মোবাইল।" Rahim hurries in, phone at ear, climbs on
registerShot('k06', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.2, 1.26), x: lerp(-40, 40, t / info.dur) };
  const { GY, CX, M } = street(g, t, cam);
  const upT = wt(info, 'উঠলেন', 1.2), p = ease.inOut(prog(t, 0, upT));
  layer(g, cam, 1, (g) => {
    if (t < upT) { const ph = t * Math.PI * 2 * 1.6; fig(g, { x: lerp(-150, CX - 230, p), y: GY + 60, s: 1.25, facing: 1, outfit: RAHIM, pose: { ...walkPose(ph, { run: true }), hF: [26, -168], eF: [22, -140] }, expr: 'worried', prop: 'phone', rim: rimOf(M) });
      rideRig(g, t, CX + 80, GY + 60, 1.25, M, { still: true, expr: 'surprised', look: [-1, 0] }); }
    else rideRig(g, t, CX + 80, GY + 60, 1.25, M, { still: true, passenger: RAHIM, passPose: { ...POSES.sit, hF: [26, -138], eF: [22, -112] }, passProp: 'phone', passTalk: 0.3 + 0.3 * Math.sin(t * 12), expr: 'smile' });
  });
  rainFX(g, t);
} });

// k07 — "ফার্মগেটে নেমে কথা বলতে বলতেই..." riding through rain, passenger still on the phone
registerShot('k07', { draw(g, t, info) {
  const cam = { z: 1.15, x: t * 140 };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => rideRig(g, t, CX + t * 140, GY + 60, 1.15, M, { passenger: RAHIM, passPose: { ...POSES.sit, hF: [26, -138], eF: [22, -112] }, passProp: 'phone', passTalk: 0.3 + 0.3 * Math.sin(t * 11), expr: 'determined' }));
  FX.speedLines(g, t, { cx: E.W * 0.9, cy: E.H * 0.6, count: 20, a: 0.06 });
  rainFX(g, t, { count: 340 });
  label(g, t, 'ফার্মগেট', E.W - 200, E.H * 0.15, { size: 56, start: 0.2, color: S().ui.gold });
} });

// k08 — "...ভিড়ে হারিয়ে গেলেন।" Rahim steps off still talking, swallowed by the umbrella crowd
registerShot('k08', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.1, 1.16) };
  const { GY, CX, M } = street(g, t, cam);
  const p = ease.inOut(prog(t, 0.2, info.dur));
  layer(g, cam, 0.95, (g) => { for (let i = 0; i < 5; i++) { const ph = t * 5 + i; fig(g, { x: 80 + i * 210 + ((t * (40 + i * 10)) % 120) * (i % 2 ? 1 : -1), y: GY + 10 + (i % 2) * 30, s: 0.95, facing: i % 2 ? 1 : -1, outfit: CROWD[i], pose: walkPose(ph), expr: 'neutral', rim: rimOf(M), alpha: 0.95 }); umbrella(g, 80 + i * 210 + ((t * (40 + i * 10)) % 120) * (i % 2 ? 1 : -1) + 10, GY - 230 + (i % 2) * 30, ['#2a2a34', '#3a6ea5', '#8a3a3a', '#2a5a3a', '#4a3a6a'][i]); } });
  layer(g, cam, 1, (g) => { fig(g, { x: lerp(CX - 60, CX + 360, p), y: GY + 70, s: 1.2, facing: 1, outfit: RAHIM, pose: { ...walkPose(t * 6), hF: [26, -168], eF: [22, -140] }, expr: 'neutral', prop: 'phone', rim: rimOf(M), alpha: 1 - ease.inOut(prog(t, info.dur - 0.8, info.dur)) * 0.8 });
    rideRig(g, t, CX - 330, GY + 90, 1.2, M, { still: true, expr: 'neutral' }); });
  rainFX(g, t);
} });
function umbrella(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 80, Math.PI, 0); g.closePath(); g.fill(); seg(g, [[x, y], [x, y + 90]], 4, '#1a1a20'); g.strokeStyle = alpha('#fff', 0.15); g.lineWidth = 2; for (const d of [-40, 0, 40]) { g.beginPath(); g.moveTo(x, y - 80); g.quadraticCurveTo(x + d * 0.6, y - 40, x + d, y); g.stroke(); } }

// k09 — "কাশেম দেখল, সিটের ওপর পড়ে আছে একটা কালো ব্যাগ।" insert: the bag on the seat, push in
registerShot('k09', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.6, 2.1), x: -15, y: 150 };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => rideRig(g, t, CX + 120, GY + 60, 1.25, M, { still: true, bag: true, driver: false }));
  const bT = wt(info, 'ব্যাগ', 1.8); glow(g, E.W / 2 - 60, E.H * 0.52, 300, '#fff2c8', 0.25 * ease.out(prog(t, bT - 0.3, bT + 0.4)));
  rainFX(g, t, { count: 240 });
} });

// k10 — Kashem turns and sees it (reaction close-up, rain)
registerShot('k10', { draw(g, t, info) {
  const cam = { z: push(t, info.dur, 1.0, 1.05) };
  blurLayer(g, 10, (g) => street(g, t, cam)); veil(g, '#0a1426', 0.3);
  bigFace(g, E.W / 2 + Math.sin(t * 30) * (t < 0.3 ? 4 : 0), E.H * 0.48, 290, { outfit: KASHEM, expr: t < 0.35 ? 'neutral' : 'surprised', look: [0.7, 0.5], rimColor: '#cfe0ff', rimSide: -1 });
  rainFX(g, t, { count: 220, a: 0.25 });
} });
