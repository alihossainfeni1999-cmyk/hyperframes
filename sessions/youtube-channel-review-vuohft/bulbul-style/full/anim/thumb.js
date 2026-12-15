// YouTube thumbnail: crying Shirin + "23 missed calls" + busy Rafiq inset.
async function drawThumb() {
  await document.fonts.load('700 40px Bn'); await document.fonts.ready;
  const g = el('g', {}, svg);
  const bg = el('linearGradient', { id: 'tb', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#3A1E2E' }, bg); el('stop', { offset: 1, 'stop-color': '#120E1C' }, bg);
  el('rect', { width: 1920, height: 1080, fill: 'url(#tb)' }, g);
  el('circle', { cx: 560, cy: 520, r: 700, fill: G.lamp, opacity: 0.95 }, g);
  // Shirin close-up, crying, phone at ear
  const S = person('shirin', g); phoneProp(S.arms[1].prop, true);
  pose(S, { x: 560, y: 1480, s: 2.55, hands: { R: [74, -392], L: [-50, -170] }, look: [6, 2], tilt: 6, blink: 0, smile: -1, brow: 1, tears: 1, tt: 0.6 });
  // right panel text
  const stroke = (t, w) => { t.setAttribute('stroke', '#120E1C'); t.setAttribute('stroke-width', w); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); return t; };
  stroke(txt(g, 1420, 250, '২৩টা', 230, '#FF4D4D'), 22);
  stroke(txt(g, 1420, 450, 'মিসড কল', 150, '#FFF7E8'), 20);
  // missed-call chip
  const chip = el('g', { transform: 'translate(1420,610)' }, g);
  el('rect', { x: -250, y: -55, width: 500, height: 110, rx: 55, fill: '#C0392B' }, chip);
  el('circle', { cx: -190, cy: 0, r: 34, fill: '#FFF7E8' }, chip);
  el('path', { d: 'M-206,-12 L-190,-26 L-174,-12 L-174,14 L-206,14 Z', fill: '#C0392B' }, chip);
  txt(chip, 30, 2, 'ঘর  (২৩)', 64, '#FFF7E8');
  stroke(txt(g, 1420, 790, 'আর আমি তখন ব্যস্ত...', 76, '#F2C14E'), 14);
  // inset: Rafiq smiling on phone (the "other number")
  const ins = el('g', { transform: 'translate(1610,960)' }, g);
  const cid = 'tc'; const cp = el('clipPath', { id: cid }, defs); el('circle', { cx: 0, cy: 0, r: 105 }, cp);
  el('circle', { r: 112, fill: '#F2C14E' }, ins);
  const inner = el('g', { 'clip-path': `url(#${cid})` }, ins); el('circle', { r: 105, fill: '#2B3352' }, inner);
  const R = person('rafiq', inner); phoneProp(R.arms[1].prop, true);
  pose(R, { x: 0, y: 330, s: 0.95, hands: { R: [74, -392], L: [-50, -170] }, look: [4, 0], blink: 0, smile: 1, open: 0.3, blush: 0.4 });
  stroke(txt(g, 1250, 960, 'মিতুর লগে →', 44, '#FFF7E8', 700), 10);
  
  window.ready = true;
}
drawThumb();
