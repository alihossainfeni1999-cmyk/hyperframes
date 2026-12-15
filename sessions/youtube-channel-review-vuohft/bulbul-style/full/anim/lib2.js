// Extra sets, props and helpers for the full story.
const TAU = Math.PI * 2;
function layer(g) { return el('g', {}, g); }
function tint(g, color = '#141B33', op = 0.28) { return el('rect', { width: 1920, height: 1080, fill: color, opacity: op }, g); }
function fadeRect(g) { return el('rect', { width: 1920, height: 1080, fill: '#000', opacity: 0 }, g); }

// lower-third / top caption card
function caption(parent, text, y = 120, size = 54) {
  const g = el('g', { opacity: 0 }, parent);
  const t = txt(g, 960, y, text, size, '#FFF3DC');
  const bb = t.getBBox(); const r = el('rect', { x: 960 - bb.width / 2 - 40, y: y - bb.height / 2 - 18, width: bb.width + 80, height: bb.height + 36, rx: 28, fill: 'rgba(30,22,40,0.62)' }, g);
  g.insertBefore(r, t);
  return { show(a, b, lt) { set(g, { opacity: ramp(lt, a, a + 0.3) * (1 - ramp(lt, b - 0.3, b)) }); } };
}
function thought(parent, x, y, text, size = 44) {
  const g = el('g', { transform: `translate(${x},${y})` }, parent); const inner = el('g', {}, g);
  const t = el('text', { 'font-size': size, 'font-weight': 700, fill: '#3B302A', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, inner); t.textContent = text;
  const bb = t.getBBox(); const w = bb.width + 70, h = bb.height + 44;
  const cl = el('g', {}, inner);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; el('ellipse', { cx: Math.cos(a) * w * 0.42, cy: Math.sin(a) * h * 0.38, rx: w * 0.26, ry: h * 0.42, fill: '#FFFDF6', stroke: '#3B302A', 'stroke-width': 4 }, cl); }
  el('ellipse', { cx: 0, cy: 0, rx: w * 0.5, ry: h * 0.5, fill: '#FFFDF6' }, cl);
  [[-w * 0.3, h * 0.75, 14], [-w * 0.38, h * 1.05, 9]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r, fill: '#FFFDF6', stroke: '#3B302A', 'stroke-width': 4 }, inner));
  inner.appendChild(t);
  return { show(t0, lt) { const p = pop(lt, t0); set(inner, { transform: `scale(${Math.max(0.001, p)})`, opacity: clamp((lt - t0) / 0.15, 0, 1) }); } };
}
function counter(parent, x, y, label, color = '#C0392B') {
  const g = el('g', { transform: `translate(${x},${y})`, opacity: 0 }, parent);
  el('rect', { x: -190, y: -70, width: 380, height: 140, rx: 30, fill: 'rgba(20,16,28,0.75)' }, g);
  txt(g, 0, -28, label, 34, '#E9DCC4', 400); const n = txt(g, 0, 26, '', 62, color);
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return { update(lt, a, b, from, to) { set(g, { opacity: ramp(lt, a - 0.2, a) }); const v = Math.round(lerp(from, to, ramp(lt, a, b))); n.textContent = String(v).split('').map(d => bn[+d]).join(''); } };
}
const bnNum = v => String(v).split('').map(d => '০১২৩৪৫৬৭৮৯'[+d] || d).join('');

// ---- generic big phone with custom screen ----
function bigPhone(g, opts = {}) {
  const bg = el('rect', { width: 1920, height: 1080, fill: opts.bg || '#1C2236' }, g);
  const bok = el('g', {}, g);
  [[300, 300, 90, '#E8C46A'], [1600, 250, 120, '#6E8FBF'], [1450, 820, 80, '#E8C46A'], [380, 860, 110, '#8E6FA8']].forEach(([x, y, r, c]) => el('circle', { cx: x, cy: y, r, fill: c, opacity: 0.2 }, bok));
  const ph = el('g', {}, g);
  el('ellipse', { cx: 40, cy: 520, rx: 230, ry: 260, fill: C.skin }, ph);
  el('rect', { x: -180, y: -330, width: 360, height: 660, rx: 46, fill: '#18181C' }, ph);
  const scr = el('rect', { x: -162, y: -305, width: 324, height: 610, rx: 30, fill: opts.screen || G.screen }, ph);
  const content = el('g', {}, ph);
  [-1, 1, 3].forEach(i => el('rect', { x: -214, y: 20 + i * 70, width: 70, height: 56, rx: 26, fill: C.skin, stroke: C.skinD, 'stroke-width': 3 }, ph));
  return { ph, content, scr, update(lt) { set(ph, { transform: `translate(960,${560 + (1 - ramp(lt, 0, 0.5)) * 80}) rotate(-3) scale(${0.92 + lt * 0.008})` }); set(bok, { transform: `translate(${lt * 6},0)` }); } };
}
function smsBubble(parent, y, lines, mine = false) {
  const g = el('g', { opacity: 0 }, parent); const h = 30 + lines.length * 40;
  el('rect', { x: mine ? -120 : -146, y, width: 266, height: h, rx: 18, fill: mine ? '#DCF2C6' : '#F3EFE6' }, g);
  lines.forEach((l, i) => { const t = el('text', { x: mine ? -104 : -130, y: y + 34 + i * 40, 'font-size': 26, 'font-weight': 400, fill: '#2B2A26', 'dominant-baseline': 'central' }, g); t.textContent = l; });
  return g;
}
function screenHeader(parent, name, sub) { el('rect', { x: -162, y: -305, width: 324, height: 90, rx: 30, fill: 'rgba(0,0,0,0.25)' }, parent); el('circle', { cx: -110, cy: -260, r: 26, fill: '#E9DCC4' }, parent); el('path', { d: 'M-124,-258 L-110,-272 L-96,-258 Z', fill: '#9E4A3C' }, parent); el('rect', { x: -120, y: -258, width: 20, height: 14, fill: '#9E4A3C' }, parent); const t = el('text', { x: -72, y: -268, 'font-size': 30, 'font-weight': 700, fill: '#fff', 'dominant-baseline': 'central' }, parent); t.textContent = name; if (sub) { const s2 = el('text', { x: -72, y: -236, 'font-size': 20, fill: '#C9D6E8', 'dominant-baseline': 'central' }, parent); s2.textContent = sub; } }

// ---- streets / places ----
function dhakaStreet(g, mode = 'day') {
  const sky = { day: '#CFDCE0', eve: '#E8B98A', night: '#2B3352' }[mode];
  el('rect', { width: 1920, height: 1080, fill: sky }, g);
  const bc = mode === 'night' ? '#1E2440' : '#B9AE9C', bc2 = mode === 'night' ? '#252C4A' : '#A79B88';
  const wins = [];
  [[0, 180, 260], [240, 120, 200], [430, 220, 240], [650, 90, 220], [860, 200, 260], [1110, 140, 210], [1320, 60, 250], [1560, 170, 200], [1750, 110, 200]].forEach(([x, y, w], i) => {
    el('rect', { x, y, width: w, height: 760 - y, fill: i % 2 ? bc : bc2 }, g);
    for (let yy = y + 30; yy < 700; yy += 60) for (let xx = x + 24; xx < x + w - 30; xx += 52) wins.push(el('rect', { x: xx, y: yy, width: 26, height: 32, fill: mode === 'night' ? '#E8C46A' : '#8FA7AE', opacity: mode === 'night' ? 0.8 : 0.7 }, g));
  });
  [[120, 560, '#C0392B'], [700, 600, '#2E7D5B'], [1400, 580, '#D68A1E']].forEach(([x, y, c]) => el('rect', { x, y, width: 220, height: 56, rx: 6, fill: c }, g));
  for (let x = 200; x < 1920; x += 600) { el('rect', { x, y: 300, width: 10, height: 480, fill: '#4A4A4A' }, g); el('path', { d: `M${x},320 Q${x + 300},380 ${x + 600},320`, stroke: '#3A3A3A', 'stroke-width': 3, fill: 'none' }, g); }
  el('rect', { y: 760, width: 1920, height: 60, fill: mode === 'night' ? '#3A3A4A' : '#9C9284' }, g);
  el('rect', { y: 820, width: 1920, height: 260, fill: mode === 'night' ? '#2A2A36' : '#6E6A66' }, g);
  for (let x = 0; x < 1920; x += 240) el('rect', { x, y: 940, width: 120, height: 10, fill: '#D8D2C2', opacity: 0.6 }, g);
  return { wins };
}
function rickshaw(parent) {
  const g = el('g', {}, parent);
  const wheels = [[-120, 0, 70], [150, 0, 70]].map(([x, y, r]) => { const w = el('g', { transform: `translate(${x},${y})` }, g); el('circle', { r, fill: 'none', stroke: '#2B2522', 'stroke-width': 8 }, w); const sp = el('g', {}, w); for (let i = 0; i < 8; i++) el('line', { x1: 0, y1: 0, x2: r * Math.cos(i * TAU / 8), y2: r * Math.sin(i * TAU / 8), stroke: '#6B6A68', 'stroke-width': 3 }, sp); return sp; });
  el('path', { d: 'M-200,-60 L120,-60 L170,-10 L-190,-10 Z', fill: '#2E7D5B' }, g);
  el('path', { d: 'M-210,-60 Q-200,-260 -10,-280 L40,-280 Q30,-150 60,-60 Z', fill: '#C0392B' }, g);
  for (let i = 0; i < 4; i++) el('path', { d: `M${-190 + i * 50},-80 Q${-170 + i * 50},-240 ${-120 + i * 50},-268`, stroke: '#E2B648', 'stroke-width': 6, fill: 'none' }, g);
  el('rect', { x: -170, y: -110, width: 220, height: 50, rx: 12, fill: '#3E5C8A' }, g);
  el('line', { x1: 120, y1: -60, x2: 260, y2: -120, stroke: '#2B2522', 'stroke-width': 8 }, g);
  return { g, update(t) { wheels.forEach(w => set(w, { transform: `rotate(${t * 220})` })); } };
}
function restaurant(g) {
  el('rect', { width: 1920, height: 1080, fill: '#7A4E3A' }, g);
  for (let x = 0; x < 1920; x += 120) el('rect', { x, y: 0, width: 60, height: 700, fill: '#83563F' }, g);
  el('rect', { y: 700, width: 1920, height: 380, fill: '#4E3226' }, g);
  const lamps = [460, 960, 1460].map(x => { el('line', { x1: x, y1: 0, x2: x, y2: 150, stroke: '#2B2522', 'stroke-width': 4 }, g); el('path', { d: `M${x - 60},200 Q${x},120 ${x + 60},200 Z`, fill: '#E2B648' }, g); return el('circle', { cx: x, cy: 230, r: 260, fill: G.lamp, opacity: 0.7 }, g); });
  el('rect', { x: 1250, y: 260, width: 360, height: 260, fill: '#2B3352' }, g); for (let i = 0; i < 6; i++) el('rect', { x: 1280 + i * 55, y: 300 + (i % 3) * 50, width: 30, height: 40, fill: '#E8C46A', opacity: 0.7 }, g);
  return { lamps };
}
function table(g, x, y, w = 560, food = 'plates') {
  el('rect', { x: x - w / 2, y, width: w, height: 30, rx: 6, fill: '#E9DCC4' }, g);
  el('rect', { x: x - w / 2 + 20, y: y + 30, width: w - 40, height: 200, fill: '#C9B89A' }, g);
  if (food === 'plates') { [[-140, '#E07A3A'], [140, '#C9A55A']].forEach(([dx, c]) => { el('ellipse', { cx: x + dx, cy: y + 4, rx: 80, ry: 18, fill: '#FFFFFF' }, g); el('ellipse', { cx: x + dx, cy: y - 2, rx: 50, ry: 12, fill: c }, g); }); el('rect', { x: x - 20, y: y - 60, width: 40, height: 60, rx: 8, fill: '#9FC6E0', opacity: 0.8 }, g); }
}
function busInterior(g, sky = '#CFE0D8') {
  const view = el('g', {}, g);
  el('rect', { width: 1920, height: 1080, fill: sky }, view);
  const scen = el('g', {}, view);
  for (let k = 0; k < 3; k++) {
    const o = el('g', { transform: `translate(${k * 1920},0)` }, scen);
    el('rect', { y: 560, width: 1920, height: 520, fill: '#9FB062' }, o);
    for (let i = 0; i < 8; i++) { const x = i * 250 + 60; el('rect', { x: x - 6, y: 380, width: 12, height: 190, fill: '#6E5A3A' }, o); el('circle', { cx: x, cy: 380, r: 70 + (i % 3) * 14, fill: i % 2 ? '#6E8A4A' : '#5E7A3E' }, o); }
    el('path', { d: 'M0,640 Q480,600 960,650 Q1440,690 1920,640 L1920,700 L0,700 Z', fill: '#B9C97A' }, o);
  }
  el('rect', { width: 1920, height: 180, fill: '#5A6A7A' }, g); el('rect', { y: 760, width: 1920, height: 320, fill: '#5A6A7A' }, g);
  [0, 640, 1280].forEach(x => { el('rect', { x, y: 180, width: 30, height: 580, fill: '#4A5A6A' }, g); });
  el('rect', { x: 0, y: 170, width: 1920, height: 20, fill: '#3E4A56' }, g); el('rect', { x: 0, y: 750, width: 1920, height: 20, fill: '#3E4A56' }, g);
  return { update(lt) { set(scen, { transform: `translate(${-((lt * 260) % 1920)},0)` }); } };
}
function busSeat(g, x) { el('rect', { x: x - 170, y: 640, width: 340, height: 300, rx: 30, fill: '#2E6E8E' }, g); el('rect', { x: x - 170, y: 860, width: 340, height: 220, fill: '#25597A' }, g); }
function busExterior(parent) {
  const g = el('g', {}, parent);
  el('rect', { x: -360, y: -300, width: 720, height: 260, rx: 30, fill: '#2E7D5B' }, g); el('rect', { x: -360, y: -120, width: 720, height: 40, fill: '#C0392B' }, g);
  for (let i = 0; i < 6; i++) el('rect', { x: -330 + i * 110, y: -270, width: 90, height: 100, rx: 8, fill: '#BFD9E6' }, g);
  [-220, 230].forEach(x => { el('circle', { cx: x, cy: -30, r: 52, fill: '#2B2522' }, g); el('circle', { cx: x, cy: -30, r: 22, fill: '#9A958E' }, g); });
  return g;
}
function messGate(g) {
  el('rect', { width: 1920, height: 1080, fill: '#CFC3AA' }, g);
  el('rect', { x: 300, y: 80, width: 1320, height: 780, fill: '#B9A586' }, g);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { el('rect', { x: 360 + c * 250, y: 120 + r * 170, width: 150, height: 120, fill: '#6E7E86' }, g); for (let i = 0; i < 5; i++) el('rect', { x: 368 + c * 250 + i * 30, y: 120 + r * 170, width: 6, height: 120, fill: '#4A4A4A' }, g); }
  el('rect', { x: 760, y: 470, width: 400, height: 400, fill: '#5A4A3C' }, g);
  for (let i = 0; i < 6; i++) el('rect', { x: 760 + i * 60, y: 800 - i * 60, width: 400 - i * 60, height: 24, fill: '#8A7A66' }, g);
  const gate = el('g', {}, g); for (let i = 0; i < 9; i++) el('rect', { x: 740 + i * 52, y: 470, width: 10, height: 400, fill: '#2B2B2B' }, gate); el('rect', { x: 740, y: 470, width: 440, height: 14, fill: '#2B2B2B' }, gate); el('rect', { x: 740, y: 660, width: 440, height: 10, fill: '#2B2B2B' }, gate);
  const sign = el('g', {}, g); el('rect', { x: 820, y: 400, width: 280, height: 56, rx: 6, fill: '#2E6E8E' }, sign); txt(sign, 960, 428, 'রহমান ভিলা', 32, '#fff');
  el('rect', { y: 870, width: 1920, height: 210, fill: '#8C8476' }, g);
  return { gate };
}
function cinema(g) {
  el('rect', { width: 1920, height: 1080, fill: '#141018' }, g);
  const scr = el('rect', { x: 260, y: 60, width: 1400, height: 520, fill: '#9FB8D8' }, g);
  const beam = el('path', { d: 'M960,1080 L260,580 L1660,580 Z', fill: '#BFD3EE', opacity: 0.08 }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = 120 + c * 210 + (r % 2) * 100, y = 760 + r * 120; el('circle', { cx: x, cy: y - 80, r: 38, fill: '#0A080E' }, g); el('rect', { x: x - 60, y: y - 50, width: 120, height: 200, rx: 30, fill: '#0A080E' }, g); }
  return { scr, beam };
}
function hospital(g) {
  el('rect', { width: 1920, height: 1080, fill: '#A9C4B8' }, g); el('rect', { y: 520, width: 1920, height: 360, fill: '#93B0A3' }, g);
  el('rect', { y: 880, width: 1920, height: 200, fill: '#C9C3B4' }, g);
  el('rect', { x: 1300, y: 140, width: 360, height: 280, fill: '#2B3352' }, g); el('line', { x1: 1480, y1: 140, x2: 1480, y2: 420, stroke: '#E9E4D8', 'stroke-width': 10 }, g);
  el('rect', { x: 1280, y: 130, width: 400, height: 300, fill: 'none', stroke: '#E9E4D8', 'stroke-width': 16 }, g);
  const st = el('g', { transform: 'translate(560,300)' }, g); el('rect', { x: -4, y: 0, width: 8, height: 560, fill: '#9A9A9A' }, st); el('rect', { x: -28, y: 20, width: 56, height: 90, rx: 10, fill: '#E3F1F8', stroke: '#9A9A9A', 'stroke-width': 3 }, st);
  el('rect', { x: 700, y: 640, width: 820, height: 40, fill: '#E9E4D8' }, g); el('rect', { x: 700, y: 680, width: 820, height: 20, fill: '#9A9A9A' }, g);
  el('rect', { x: 720, y: 700, width: 16, height: 180, fill: '#9A9A9A' }, g); el('rect', { x: 1484, y: 700, width: 16, height: 180, fill: '#9A9A9A' }, g);
  const oxy = el('g', { transform: 'translate(1640,620)' }, g); el('rect', { x: -40, y: 0, width: 80, height: 260, rx: 36, fill: '#3E7A5A' }, oxy);
}
function graveyard(g) {
  el('rect', { width: 1920, height: 1080, fill: G.duskSky }, g);
  el('path', { d: 'M0,560 Q300,480 640,540 Q1000,470 1400,540 Q1700,500 1920,540 L1920,700 L0,700 Z', fill: '#4E5A3A' }, g);
  el('rect', { y: 640, width: 1920, height: 440, fill: '#8A7A56' }, g);
  [[500, 760, 1.0], [980, 720, 0.8], [1420, 780, 1.1]].forEach(([x, y, s]) => { el('ellipse', { cx: x, cy: y, rx: 150 * s, ry: 40 * s, fill: '#6E5A3E' }, g); for (let i = -3; i <= 3; i++) el('rect', { x: x + i * 45 * s - 4, y: y - 70 * s, width: 8, height: 70 * s, fill: '#B8A27E' }, g); el('line', { x1: x - 140 * s, y1: y - 50 * s, x2: x + 140 * s, y2: y - 50 * s, stroke: '#B8A27E', 'stroke-width': 6 }, g); });
}
function chula(g, x, y) {
  const c = el('g', { transform: `translate(${x},${y})` }, g);
  el('path', { d: 'M-120,0 Q-120,-110 0,-120 Q120,-110 120,0 Z', fill: '#9A6A44' }, c); el('path', { d: 'M-50,0 Q-50,-60 0,-62 Q50,-60 50,0 Z', fill: '#2B1E16' }, c);
  const fire = el('path', { fill: '#FF9A3A' }, c);
  el('ellipse', { cx: 0, cy: -126, rx: 130, ry: 20, fill: '#2B2522' }, c);
  return { update(lt) { const h = 40 + 10 * Math.sin(lt * 17) * Math.sin(lt * 5); set(fire, { d: `M-34,0 Q-30,${-h} 0,${-h - 14} Q30,${-h} 34,0 Z` }); } };
}
function sewingMachine(parent) {
  const g = el('g', {}, parent);
  el('rect', { x: -150, y: -20, width: 300, height: 26, rx: 6, fill: '#6E5038' }, g);
  el('path', { d: 'M-120,-20 L-120,-130 Q-120,-160 -80,-160 L100,-160 Q120,-160 120,-130 L120,-110 L60,-110 L60,-20 Z', fill: '#2B2522' }, g);
  el('rect', { x: 40, y: -110, width: 12, height: 70, fill: '#9A958E' }, g);
  el('text', { x: -60, y: -128, 'font-size': 22, fill: '#E2B648', 'font-weight': 700 }, g).textContent = 'সিঙ্গার';
  const wh = el('g', { transform: 'translate(-130,-100)' }, g); el('circle', { r: 36, fill: 'none', stroke: '#9A958E', 'stroke-width': 7 }, wh); el('line', { x1: -36, y1: 0, x2: 36, y2: 0, stroke: '#9A958E', 'stroke-width': 5 }, wh);
  el('rect', { x: -110, y: -40, width: 200, height: 20, fill: '#D9808A' }, g);
  return { g, update(lt, on = true) { set(wh, { transform: `translate(-130,-100) rotate(${on ? lt * 400 : 0})` }); } };
}
function schoolBag(parent, color = '#B5432F', stitched = false) {
  const g = el('g', {}, parent);
  el('path', { d: 'M-30,-120 Q0,-160 30,-120', stroke: '#3B302A', 'stroke-width': 10, fill: 'none' }, g);
  el('rect', { x: -110, y: -120, width: 220, height: 240, rx: 40, fill: color }, g);
  el('rect', { x: -80, y: 10, width: 160, height: 90, rx: 20, fill: '#00000022' }, g);
  el('path', { d: 'M-100,-80 Q0,-100 100,-80', stroke: '#2B2522', 'stroke-width': 6, fill: 'none', 'stroke-dasharray': stitched ? '' : '10 6' }, g);
  if (stitched) for (let i = -4; i <= 4; i++) el('path', { d: `M${i * 22 - 8},${-96 + Math.abs(i)} l16,16 M${i * 22 + 8},${-96 + Math.abs(i)} l-16,16`, stroke: '#F3EAD6', 'stroke-width': 3 }, g);
  return g;
}
function tiffin(parent) { const g = el('g', {}, parent); [0, 1, 2].forEach(i => el('rect', { x: -34, y: -i * 34 - 30, width: 68, height: 32, rx: 8, fill: '#C9CED3', stroke: '#8A9096', 'stroke-width': 3 }, g)); el('path', { d: 'M-34,-100 Q0,-150 34,-100', stroke: '#8A9096', 'stroke-width': 6, fill: 'none' }, g); return g; }
function glassesProp(parent, s = 1, thread = true) {
  const g = el('g', { transform: `scale(${s})` }, parent);
  el('circle', { cx: -60, cy: 0, r: 48, fill: '#DDE6EE', opacity: 0.35, stroke: '#3A2E28', 'stroke-width': 9 }, g); el('circle', { cx: 60, cy: 0, r: 48, fill: '#DDE6EE', opacity: 0.35, stroke: '#3A2E28', 'stroke-width': 9 }, g);
  el('path', { d: 'M-12,-4 Q0,-16 12,-4', stroke: '#3A2E28', 'stroke-width': 8, fill: 'none' }, g);
  el('path', { d: 'M-108,-6 L-190,-30', stroke: '#3A2E28', 'stroke-width': 8 }, g); el('path', { d: 'M108,-6 L150,-18', stroke: '#3A2E28', 'stroke-width': 8 }, g); el('path', { d: 'M158,-12 L200,10', stroke: '#3A2E28', 'stroke-width': 8 }, g);
  if (thread) for (let i = 0; i < 4; i++) el('ellipse', { cx: 152 + i * 3, cy: -14 + i * 4, rx: 8, ry: 12, fill: 'none', stroke: '#F3EAD6', 'stroke-width': 3 }, g);
  return g;
}
function earrings(parent) { const g = el('g', {}, parent); [-40, 40].forEach(x => { el('circle', { cx: x, cy: 0, r: 22, fill: 'none', stroke: '#E2B648', 'stroke-width': 7 }, g); el('path', { d: `M${x - 14},14 Q${x},60 ${x + 14},14 Z`, fill: '#E2B648' }, g); el('circle', { cx: x, cy: 44, r: 7, fill: '#C0392B' }, g); }); return g; }
function taka(parent, n = 3) { const g = el('g', {}, parent); for (let i = 0; i < n; i++) { const r = el('g', { transform: `translate(${i * 14},${-i * 10}) rotate(${-8 + i * 6})` }, g); el('rect', { x: -70, y: -34, width: 140, height: 68, rx: 6, fill: '#9BB67A', stroke: '#6E8A4A', 'stroke-width': 3 }, r); txt(r, 0, 0, '৳', 40, '#3E5A2A'); } return g; }
function prayerMat(g, x, y) { const m = el('g', { transform: `translate(${x},${y})` }, g); el('rect', { x: -200, y: -40, width: 400, height: 80, rx: 6, fill: '#2E6B4A' }, m); el('path', { d: 'M-170,30 L-170,-10 Q-140,-36 -110,-10 L-110,30', stroke: '#E2B648', 'stroke-width': 4, fill: 'none' }, m); el('rect', { x: -190, y: -30, width: 380, height: 60, fill: 'none', stroke: '#E2B648', 'stroke-width': 3 }, m); return m; }
function almirah(g, x, y, open = false) { const a = el('g', { transform: `translate(${x},${y})` }, g); el('rect', { x: -130, y: -380, width: 260, height: 380, fill: '#7A563C' }, a); if (open) { el('rect', { x: -120, y: -370, width: 240, height: 360, fill: '#3E2A1E' }, a); el('rect', { x: -120, y: -200, width: 240, height: 10, fill: '#7A563C' }, a); } else { el('line', { x1: 0, y1: -380, x2: 0, y2: 0, stroke: '#5A3E2A', 'stroke-width': 6 }, a); el('circle', { cx: -14, cy: -190, r: 7, fill: '#E2B648' }, a); el('circle', { cx: 14, cy: -190, r: 7, fill: '#E2B648' }, a); } return a; }
function semaiBowl(parent, spoiled = false) { const g = el('g', {}, parent); el('path', { d: 'M-70,0 Q-70,60 0,64 Q70,60 70,0 Z', fill: '#EDE6D6' }, g); el('ellipse', { cx: 0, cy: 0, rx: 70, ry: 16, fill: spoiled ? '#9A9A6A' : '#F1DCA0' }, g); for (let i = 0; i < 6; i++) el('path', { d: `M${-50 + i * 18},-2 q6,-6 12,0`, stroke: spoiled ? '#6E6E4A' : '#C99B30', 'stroke-width': 3, fill: 'none' }, g); return g; }
function festoon(g, y = 120) { const cols = ['#C0392B', '#E2B648', '#2E7D5B', '#3E5C8A', '#D9808A']; el('path', { d: `M0,${y} Q960,${y + 80} 1920,${y}`, stroke: '#3B302A', 'stroke-width': 3, fill: 'none' }, g); for (let i = 0; i < 24; i++) { const x = i * 82 + 20, yy = y + 80 * (1 - Math.pow((x - 960) / 960, 2)) * 0.98; el('path', { d: `M${x},${yy} L${x + 50},${yy} L${x + 25},${yy + 50} Z`, fill: cols[i % 5] }, g); } }
function moon(g, x, y, r = 50) { el('circle', { cx: x, cy: y, r, fill: '#F6E6B0' }, g); }
function crescent(g, x, y, r = 60, bg = '#2B3352') { el('circle', { cx: x, cy: y, r, fill: '#F6E6B0' }, g); el('circle', { cx: x + r * 0.4, cy: y - r * 0.15, r: r * 0.9, fill: bg }, g); }
function van(parent) { const g = el('g', {}, parent); el('rect', { x: -460, y: -80, width: 560, height: 24, fill: '#7A563C' }, g); el('rect', { x: -460, y: -60, width: 560, height: 10, fill: '#5A402C' }, g); const w = [-200, 60].map(x => { const wg = el('g', { transform: `translate(${x},0)` }, g); el('circle', { r: 56, fill: 'none', stroke: '#2B2522', 'stroke-width': 8 }, wg); const sp = el('g', {}, wg); for (let i = 0; i < 6; i++) el('line', { x1: 0, y1: 0, x2: 56 * Math.cos(i * TAU / 6), y2: 56 * Math.sin(i * TAU / 6), stroke: '#6B6A68', 'stroke-width': 3 }, sp); return sp; }); el('line', { x1: 100, y1: -70, x2: 220, y2: -150, stroke: '#2B2522', 'stroke-width': 8 }, g); el('circle', { cx: 240, cy: 0, r: 56, fill: 'none', stroke: '#2B2522', 'stroke-width': 8 }, g);
  el('line', { x1: 160, y1: -40, x2: 160, y2: -168, stroke: '#2B2522', 'stroke-width': 8 }, g); el('path', { d: 'M128,-176 Q160,-186 196,-174 L190,-164 L132,-164 Z', fill: '#3A2E28' }, g);
  el('line', { x1: 240, y1: 0, x2: 232, y2: -214, stroke: '#2B2522', 'stroke-width': 8 }, g); el('line', { x1: 214, y1: -214, x2: 254, y2: -210, stroke: '#2B2522', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  el('line', { x1: 160, y1: -40, x2: 240, y2: 0, stroke: '#2B2522', 'stroke-width': 6 }, g);
  const crank = el('g', { transform: 'translate(175,-30)' }, g); el('circle', { r: 12, fill: '#6B6A68' }, crank); const arm = el('line', { x1: -22, y1: 0, x2: 22, y2: 0, stroke: '#4A4A4A', 'stroke-width': 6 }, crank);
  return { g, update(t) { set(arm, { transform: `rotate(${t * 340})` }); w.forEach(s => set(s, { transform: `rotate(${t * 200})` })); } }; }
function lantern(parent) { const g = el('g', {}, parent); el('rect', { x: -14, y: -8, width: 28, height: 10, fill: '#5A4A3A' }, g); el('ellipse', { cx: 0, cy: -30, rx: 16, ry: 22, fill: '#F3E3B5', opacity: 0.6 }, g); el('ellipse', { cx: 0, cy: -30, rx: 5, ry: 10, fill: '#FFC45A' }, g); return g; }
function kidDrawing(g) {
  const p = el('g', { transform: 'translate(960,540) rotate(-2)' }, g);
  el('rect', { x: -620, y: -400, width: 1240, height: 800, fill: '#FBF8EE' }, p);
  for (let y = -340; y < 380; y += 46) el('line', { x1: -600, y1: y, x2: 600, y2: y, stroke: '#C8D8E8', 'stroke-width': 2 }, p);
  const crayon = (d, c, w = 8) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
  crayon('M-460,120 L-460,-60 L-320,-180 L-180,-60 L-180,120 Z', '#B5432F'); crayon('M-350,120 L-350,30 L-290,30 L-290,120', '#7A563C');
  crayon('M-500,-300 m-50,0 a50,50 0 1,0 100,0 a50,50 0 1,0 -100,0', '#E2B648', 10);
  const stick = (x, h, c) => { crayon(`M${x},${200 - h} m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0`, c, 6); crayon(`M${x},${222 - h} L${x},${300 - h * 0.3} M${x - 34},${250 - h * 0.6} L${x + 34},${250 - h * 0.6} M${x},${300 - h * 0.3} L${x - 26},${340 - h * 0.1} M${x},${300 - h * 0.3} L${x + 26},${340 - h * 0.1}`, c, 6); };
  stick(-110, 120, '#9E4A3C'); stick(-20, 70, '#3F6E99'); stick(70, 110, '#5E7A44');
  stick(430, 130, '#3B302A'); crayon('M470,90 l20,0 l0,36 l-20,0 Z', '#3B302A', 5);
  crayon('M-600,360 Q0,330 600,360', '#7D9A4F', 10);
  const lab = el('text', { x: 430, y: 300, 'font-size': 56, 'font-weight': 700, fill: '#3B302A', 'text-anchor': 'middle', transform: 'rotate(-4 430 300)' }, p); lab.textContent = 'আমার আব্বা';
  el('path', { d: 'M330,320 L380,230', stroke: '#3B302A', 'stroke-width': 4, 'marker-end': '' }, p);
  return p;
}
