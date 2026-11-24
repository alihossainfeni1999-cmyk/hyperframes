// zz_enhance.js — v2 retention layer, loaded after every other shot file (alphabetical order).
// Wraps existing shots with: an on-screen hook question from frame 0, punch-in zooms on slow
// shots, and animated keyword cards that name and explain each scientific term as it is spoken.
import { E, S, allShots, wordTime, ease, prog, clamp, lerp, rr, glow, alpha, text, measure, FONTS } from '/engine/core.js';

const SHOTS = allShots();
const W = () => E.W, H = () => E.H;

// ---------- 1. keyword cards: [shot, spoken word to sync on, TERM, plain-English explanation] ----------
const CARDS = [
  ['s016', 'short', 'SHORT-CHAIN FATTY ACIDS', 'Tiny fuel molecules bacteria make from fibre'],
  ['s017', 'butyrate', 'BUTYRATE', 'The main fuel for the cells lining your colon', { endWord: 'colon' }],
  ['s023', 'cecum', 'CECUM', 'A pouch where the large intestine begins'],
  ['s026', 'vitamin', 'VITAMIN K', 'Your blood needs it to clot'],
  ['s031', 'immune', 'GUT IMMUNE TISSUE', 'Where your defenders learn to fight'],
  ['s054', 'c-diff', 'C. DIFFICILE (C. DIFF)', 'A gut infection that can follow strong antibiotics'],
  ['s056', 'transplant', 'MICROBIOTA TRANSPLANT', "Healthy bacteria from a donor's gut", { top: true }],
];
function keywordCard(g, t, info, word, term, sub, o = {}) {
  const at = (wordTime(word, info.shot.start - 0.1) ?? info.shot.start + 0.4) - info.shot.start - 0.1;
  let end = Math.min(info.dur - 0.15, at + 3.2);
  if (o.endWord) { const ew = wordTime(o.endWord, info.shot.start + at + 0.3); if (ew != null) end = Math.min(end, ew - info.shot.start - 0.15); }
  const a = clamp(Math.min(prog(t, at, at + 0.25), (end - t) / 0.25)); if (a <= 0) return;
  const k = ease.outBack(prog(t, at, at + 0.35)), gold = S().ui.gold;
  const ts = 54, ss = 32, tw = measure(g, term, ts, FONTS.ui, 900), sw = measure(g, sub, ss, FONTS.ui, 800);
  const w = Math.max(tw, sw) + 110, h = 150, x = W() / 2 - w / 2, y = o.top ? 60 - (1 - k) * 40 : H() - h - 60 + (1 - k) * 40;
  g.save(); g.globalAlpha *= a;
  rr(g, x, y, w, h, 26); g.fillStyle = 'rgba(8,14,26,.86)'; g.fill(); g.strokeStyle = alpha(gold, 0.55); g.lineWidth = 3; g.stroke();
  rr(g, x, y, 14, h, 7); g.fillStyle = gold; g.fill(); glow(g, x + 7, y + h / 2, 90, gold, 0.35);
  // type-on for the term, then the explanation fades in
  const n = Math.round(term.length * clamp((t - at) / 0.45));
  text(g, term.slice(0, n), x + 50, y + 52, { size: ts, color: gold, font: FONTS.ui, weight: 900, align: 'left', glow: 14, glowColor: alpha(gold, 0.5) });
  text(g, sub, x + 52, y + 108, { size: ss, color: alpha(S().ui.cream, clamp((t - at - 0.35) / 0.3)), font: FONTS.ui, weight: 800, align: 'left' });
  g.restore();
}

// ---------- 2. punch-in zooms on shots that felt static ----------
const PUNCH = new Set(['s016', 's017', 's019', 's022', 's023', 's024', 's025', 's026', 's027', 's031', 's036', 's037', 's038', 's039', 's040', 's047', 's049', 's051', 's056']);
function punchZoom(t) { const step = 2.2, n = Math.floor(t / step), f = ease.out(clamp((t - n * step) / 0.18)); return 1 + 0.055 * Math.min(4, n + (n < 4 ? f : 0)) * (n > 0 || f > 0 ? 1 : 0); }

// ---------- 3. hook: the core question on screen from the very first frame ----------
function hook(g, t, info) {
  const a = clamp(Math.min(t / 0.15, (info.dur - t) / 0.3)); if (a <= 0) return;
  const k = ease.outBack(prog(t, 0, 0.4)), red = '#ff5a4a';
  g.save(); g.globalAlpha *= a; g.translate(W() / 2, H() * 0.16); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  text(g, 'WHAT IF ALL YOUR BACTERIA', 0, -46, { size: 62, color: '#ffffff', font: FONTS.ui, weight: 900, stroke: 10, strokeColor: 'rgba(0,0,0,.85)', glow: 20, glowColor: 'rgba(255,255,255,.35)' });
  text(g, 'DISAPPEARED?', 0, 40, { size: 96, color: red, font: FONTS.ui, weight: 900, stroke: 14, strokeColor: 'rgba(0,0,0,.85)', glow: 30, glowColor: alpha(red, 0.6) });
  g.restore();
}

// ---------- wire it up ----------
for (const [id, def] of Object.entries(SHOTS)) {
  const card = CARDS.find((c) => c[0] === id), punch = PUNCH.has(id) && def.kind !== '3d', isHook = id === 's001';
  if (!card && !punch && !isHook) continue;
  if (def.kind === '3d') {
    const ov = def.overlay; def.overlay = (g, t, info, s) => { ov?.(g, t, info, s); if (card) keywordCard(g, t, info, card[1], card[2], card[3], card[4]); if (isHook) hook(g, t, info); };
    continue;
  }
  const draw = def.draw;
  def.draw = (g, t, info) => {
    if (punch) { const z = punchZoom(t); g.save(); g.translate(W() / 2, H() / 2); g.scale(z, z); g.translate(-W() / 2, -H() / 2); draw(g, t, info); g.restore(); }
    else draw(g, t, info);
    if (card) keywordCard(g, t, info, card[1], card[2], card[3], card[4]);
    if (isHook) hook(g, t, info);
  };
}
