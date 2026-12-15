// "ব্যস্ত নম্বর" — 1-minute demo. Pure SVG 2D animation; window.seek(t) draws frame at time t (seconds).
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('s');
function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function set(e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
const backOut = t => { t = clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const pop = (t, a, d = 0.45) => backOut((t - a) / d);
const wob = (t, f, p = 0) => Math.sin(t * f + p);
const talk = t => clamp(0.15 + 0.85 * Math.abs(Math.sin(t * 13.1) * Math.sin(t * 5.3 + 1)), 0, 1);
function blinkAmt(t, seed = 0) { const per = 3.1 + (seed % 3) * 0.6; const ph = (t + seed * 1.37) % per; return ph < 0.13 ? 1 - Math.abs(ph - 0.065) / 0.065 : 0; }

const C = {
  skin: '#C98E62', skinD: '#A8704A', skinL: '#D29A70', hair: '#2B2522',
  ink: '#2B2522', cream: '#F3EAD6',
};

// ---------- defs ----------
const defs = el('defs', {}, svg);
function grad(id, stops, radial = false, attrs = {}) {
  const g = el(radial ? 'radialGradient' : 'linearGradient', Object.assign({ id }, radial ? {} : { x1: 0, y1: 0, x2: 0, y2: 1 }, attrs), defs);
  stops.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
  return `url(#${id})`;
}
const G = {
  glow: grad('glow', [[0, '#DDEBFF', 0.75], [0.5, '#9FC0F0', 0.25], [1, '#9FC0F0', 0]], true),
  lamp: grad('lamp', [[0, '#FFD98A', 0.6], [0.45, '#F0A848', 0.22], [1, '#F0A848', 0]], true),
  daySky: grad('daySky', [[0, '#BFD9D6'], [1, '#EFE6CF']]),
  goldSky: grad('goldSky', [[0, '#EBB879'], [1, '#F5E3BE']]),
  duskSky: grad('duskSky', [[0, '#5E4F7E'], [0.55, '#C9786A'], [1, '#EDB07A']]),
  screen: grad('screen', [[0, '#35557A'], [1, '#1A2A42']]),
  vignette: grad('vig', [[0.6, '#000', 0], [1, '#000', 0.32]], true),
};

// ---------- characters ----------
const KINDS = {
  rafiq: { scale: 1, outfit: 'shirt', shirt: '#8FB0CF', shirtD: '#7697B6', pants: '#6B6A68', upper: '#8FB0CF', fore: '#8FB0CF', hair: 'man', mustache: true, foot: '#2A2522' },
  shirin: { scale: 0.95, outfit: 'saree', saree: '#9E4A3C', sareeD: '#7A3427', upper: '#7A3427', fore: C.skin, hair: 'ghomta', ghomta: '#9E4A3C', band: '#B65B46', foot: '#6B4A32' },
  amma: { scale: 0.92, outfit: 'saree', saree: '#ECE4D2', sareeD: '#7C9A5B', upper: '#DCD2BE', fore: C.skin, hair: 'ghomtaOld', ghomta: '#ECE4D2', band: '#7C9A5B', glasses: true, foot: '#6B4A32', skin: '#C49270' },
  rafi: { scale: 0.58, headScale: 1.35, outfit: 'tshirt', shirt: '#E2B648', shirtD: '#C99B30', pants: '#3F6E99', upper: '#E2B648', fore: C.skin, hair: 'kid', shorts: true, foot: '#5A4030' },
  mitu: { scale: 0.95, outfit: 'kameez', shirt: '#D9808A', shirtD: '#BF6772', pants: '#B35F6B', upper: '#D9808A', fore: '#D9808A', hair: 'long', dupatta: '#C46A76', lanyard: true, foot: '#2A2522', skin: C.skinL },
  clerk: { scale: 0.9, outfit: 'shirt', shirt: '#9FA38C', shirtD: '#868A74', pants: '#55534F', upper: '#9FA38C', fore: '#9FA38C', hair: 'man', foot: '#2A2522' },
  clerk2: { scale: 0.9, outfit: 'shirt', shirt: '#C7B89A', shirtD: '#AFA082', pants: '#55534F', upper: '#C7B89A', fore: '#C7B89A', hair: 'man', mustache: true, foot: '#2A2522' },
};

function person(kind, parent) {
  const k = KINDS[kind]; const P = { k, kind }; const skin = k.skin || C.skin;
  P.root = el('g', {}, parent); P.inner = el('g', {}, P.root);
  const g = P.inner;
  P.shadow = el('ellipse', { cx: 0, cy: 2, rx: 72, ry: 12, fill: 'rgba(0,0,0,0.16)' }, g);
  if (k.hair === 'long') P.backHair = el('path', { d: 'M-64,-430 Q-92,-320 -70,-238 Q0,-226 70,-238 Q92,-320 64,-430 Z', fill: C.hair }, g);
  if (k.hair === 'ghomta' || k.hair === 'ghomtaOld') P.backDrape = el('path', { d: 'M-66,-420 Q-96,-330 -62,-300 L62,-300 Q96,-330 66,-420 Z', fill: k.ghomta }, g);
  // legs
  P.legs = [-1, 1].map(side => {
    const lg = el('g', {}, g);
    return {
      side,
      th: el('line', { stroke: k.outfit === 'saree' ? skin : k.pants, 'stroke-width': 34, 'stroke-linecap': 'round' }, lg),
      sh: el('line', { stroke: (k.shorts || k.outfit === 'saree') ? skin : k.pants, 'stroke-width': 28, 'stroke-linecap': 'round' }, lg),
      foot: el('ellipse', { rx: 21, ry: 9, fill: k.foot }, lg),
    };
  });
  // torso
  const tor = el('g', {}, g); P.torso = tor;
  const shoulders = 'M-50,-326 Q-56,-338 -38,-345 L38,-345 Q56,-338 50,-326';
  if (k.outfit === 'shirt' || k.outfit === 'tshirt') {
    el('rect', { x: -45, y: -222, width: 90, height: 34, rx: 12, fill: k.pants }, tor);
    el('path', { d: shoulders + ' L46,-206 L-46,-206 Z', fill: k.shirt }, tor);
    if (k.outfit === 'shirt') {
      el('path', { d: 'M-18,-345 L0,-318 L18,-345 Z', fill: k.shirtD }, tor);
      el('line', { x1: 0, y1: -318, x2: 0, y2: -210, stroke: k.shirtD, 'stroke-width': 3 }, tor);
      el('rect', { x: 18, y: -300, width: 22, height: 20, rx: 3, fill: 'none', stroke: k.shirtD, 'stroke-width': 3 }, tor);
      el('rect', { x: -46, y: -214, width: 92, height: 12, fill: '#2F2A26' }, tor);
    } else {
      el('path', { d: 'M-16,-345 Q0,-330 16,-345', fill: 'none', stroke: k.shirtD, 'stroke-width': 5 }, tor);
    }
  } else if (k.outfit === 'saree') {
    P.skirt = el('path', { fill: k.saree }, tor);
    P.skirtBorder = el('path', { fill: 'none', stroke: k.sareeD, 'stroke-width': 8 }, tor);
    P.pleats = el('path', { fill: 'none', stroke: k.sareeD, 'stroke-width': 3, opacity: 0.5 }, tor);
    el('path', { d: shoulders + ' L44,-214 L-44,-214 Z', fill: k.upper }, tor);
    el('path', { d: 'M50,-236 L22,-206 L-52,-318 L-26,-346 Z', fill: k.saree }, tor);
    el('path', { d: 'M50,-236 L22,-206', stroke: k.sareeD, 'stroke-width': 7 }, tor);
    el('path', { d: 'M-52,-318 L22,-206', stroke: k.sareeD, 'stroke-width': 5, fill: 'none' }, tor);
  } else if (k.outfit === 'kameez') {
    el('path', { d: shoulders + ' L60,-112 L-60,-112 Z', fill: k.shirt }, tor);
    el('path', { d: 'M-12,-345 Q0,-326 12,-345', fill: 'none', stroke: k.shirtD, 'stroke-width': 5 }, tor);
    el('path', { d: 'M-52,-330 Q0,-262 52,-330 L54,-306 Q0,-240 -54,-306 Z', fill: k.dupatta }, tor);
    if (k.lanyard) { el('path', { d: 'M-14,-340 L0,-268 L14,-340', fill: 'none', stroke: '#3E5C8A', 'stroke-width': 4 }, tor); el('rect', { x: -14, y: -270, width: 28, height: 36, rx: 4, fill: '#F2EFE6', stroke: '#3E5C8A', 'stroke-width': 3 }, tor); }
  }
  // arms
  P.arms = [-1, 1].map(side => {
    const ag = el('g', {}, g);
    return {
      side, S: [side * 50, -326],
      up: el('line', { stroke: k.upper, 'stroke-width': 28, 'stroke-linecap': 'round' }, ag),
      fo: el('line', { stroke: k.fore, 'stroke-width': 24, 'stroke-linecap': 'round' }, ag),
      hand: el('circle', { r: 15, fill: skin }, ag),
      prop: el('g', {}, ag), H: [0, 0],
    };
  });
  // neck + head
  el('rect', { x: -14, y: -366, width: 28, height: 34, fill: k.skin || C.skinD }, g);
  P.headWrap = el('g', {}, g);
  P.head = el('g', {}, P.headWrap);
  const h = P.head;
  if (k.hair === 'ghomta' || k.hair === 'ghomtaOld') el('path', { d: 'M-70,14 Q-84,-80 0,-84 Q84,-80 70,14 L82,64 L-82,64 Z', fill: k.ghomta }, h);
  el('circle', { cx: -52, cy: 2, r: 11, fill: skin }, h); el('circle', { cx: 52, cy: 2, r: 11, fill: skin }, h);
  el('circle', { cx: 0, cy: 0, r: 53, fill: skin }, h);
  P.face = el('g', {}, h);
  const f = P.face;
  P.blush = el('g', { opacity: 0 }, f);
  el('ellipse', { cx: -30, cy: 16, rx: 11, ry: 6, fill: '#E07A6A' }, P.blush); el('ellipse', { cx: 30, cy: 16, rx: 11, ry: 6, fill: '#E07A6A' }, P.blush);
  P.eyes = [-1, 1].map(s => el('ellipse', { cx: s * 19, cy: -2, rx: 6.5, ry: 8, fill: C.ink }, f));
  P.brows = [-1, 1].map(s => el('line', { stroke: C.hair, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, f));
  el('path', { d: 'M-4,12 Q0,17 5,12', fill: 'none', stroke: C.skinD, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, f);
  P.mouth = el('path', { fill: 'none', stroke: '#6B2E2A', 'stroke-width': 4, 'stroke-linecap': 'round' }, f);
  if (k.mustache) el('path', { d: 'M-22,24 Q-10,15 0,19 Q10,15 22,24 Q10,21 0,24 Q-10,21 -22,24 Z', fill: C.hair }, f);
  if (k.glasses) { el('circle', { cx: -19, cy: -2, r: 15, fill: 'none', stroke: '#3A2E28', 'stroke-width': 3.5 }, f); el('circle', { cx: 19, cy: -2, r: 15, fill: 'none', stroke: '#3A2E28', 'stroke-width': 3.5 }, f); el('line', { x1: -4, y1: -3, x2: 4, y2: -3, stroke: '#3A2E28', 'stroke-width': 3 }, f); }
  // hair
  if (k.hair === 'man') el('path', { d: 'M-55,-4 Q-60,-64 0,-66 Q60,-64 55,-4 Q50,-34 30,-40 Q0,-30 -36,-40 Q-50,-32 -55,-4 Z', fill: C.hair }, h);
  if (k.hair === 'kid') el('path', { d: 'M-56,0 Q-62,-66 0,-68 Q62,-66 56,0 Q48,-30 26,-34 L14,-24 L4,-36 Q-20,-28 -40,-36 Q-52,-26 -56,0 Z M-6,-66 Q4,-86 18,-80 Q6,-76 6,-66 Z', fill: C.hair }, h);
  if (k.hair === 'long') el('path', { d: 'M-56,10 Q-64,-66 0,-68 Q64,-66 56,10 Q52,-36 30,-42 Q-6,-30 -44,-24 Q-54,-10 -56,10 Z', fill: C.hair }, h);
  if (k.hair === 'ghomta') { el('path', { d: 'M-50,-14 Q0,-62 50,-14 Q30,-36 0,-38 Q-30,-36 -50,-14 Z', fill: C.hair }, h); el('path', { d: 'M-60,-6 Q0,-82 60,-6', fill: 'none', stroke: k.band, 'stroke-width': 16, 'stroke-linecap': 'round' }, h); }
  if (k.hair === 'ghomtaOld') { el('path', { d: 'M-50,-14 Q0,-62 50,-14 Q30,-36 0,-38 Q-30,-36 -50,-14 Z', fill: '#B9B4AE' }, h); el('path', { d: 'M-60,-6 Q0,-82 60,-6', fill: 'none', stroke: k.ghomta, 'stroke-width': 16, 'stroke-linecap': 'round' }, h); el('path', { d: 'M-66,0 Q0,-90 66,0', fill: 'none', stroke: k.band, 'stroke-width': 5 }, h); }
  P.headProp = el('g', {}, h);
  return P;
}

function ik(S, T, a, b, side) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 0.01;
  const max = a + b - 0.5; let tx = T[0], ty = T[1];
  if (d > max) { tx = S[0] + dx / d * max; ty = S[1] + dy / d * max; d = max; }
  d = Math.max(d, Math.abs(a - b) + 1);
  const phi = Math.atan2(ty - S[1], tx - S[0]);
  const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const e1 = [S[0] + a * Math.cos(phi + al), S[1] + a * Math.sin(phi + al)];
  const e2 = [S[0] + a * Math.cos(phi - al), S[1] + a * Math.sin(phi - al)];
  const E = (e1[0] * side > e2[0] * side) ? e1 : e2;
  return [E, [tx, ty]];
}
const line = (l, A, B) => set(l, { x1: A[0], y1: A[1], x2: B[0], y2: B[1] });

// o: x,y,s,rot, mode('stand'|'sit'|'walk'), floor (sit: local px hip->floor), phase, hands {L,R}, tilt, look [fx,fy], blink, open, smile, brow, lean, bob, blush
function pose(P, o) {
  const k = P.k;
  set(P.root, { transform: `translate(${o.x},${o.y}) rotate(${o.rot || 0}) scale(${(o.s || 1) * k.scale})` });
  set(P.inner, { transform: `translate(0,${-(o.bob || 0)}) rotate(${o.lean || 0} 0 -200)` });
  const mode = o.mode || 'stand';
  let footY = 0;
  P.legs.forEach(L => {
    const hip = [L.side * 22, -200]; let knee, foot;
    if (mode === 'sit') { const fl = o.floor || 200; knee = [L.side * 34, -188]; foot = [L.side * 36, -200 + fl]; footY = -200 + fl; }
    else if (mode === 'walk') { const ph = (o.phase || 0) + (L.side > 0 ? Math.PI : 0); const lift = Math.max(0, Math.sin(ph)) * 26; foot = [L.side * 24 + Math.cos(ph) * 10, -lift]; knee = [L.side * 25, -100 - lift * 0.6]; }
    else { foot = [L.side * 26, 0]; knee = [L.side * 25, -100]; }
    line(L.th, hip, knee); line(L.sh, knee, foot); set(L.foot, { cx: foot[0] + L.side * 6, cy: foot[1] + 2 });
  });
  set(P.shadow, { cy: footY + 3, opacity: o.rot ? 0 : 1 });
  if (P.skirt) {
    const by = mode === 'sit' ? -200 + (o.floor || 200) - 10 : -8; const w = mode === 'sit' ? 78 : 68;
    const d = `M-46,-222 L46,-222 Q${w - 6},${(by - 222) / 2} ${w},${by} L${-w},${by} Q${-w + 6},${(by - 222) / 2} -46,-222 Z`;
    set(P.skirt, { d }); set(P.skirtBorder, { d: `M${-w + 2},${by - 6} L${w - 2},${by - 6}` });
    set(P.pleats, { d: `M-10,-200 L-16,${by} M6,-200 L4,${by} M20,-200 L26,${by}` });
  }
  const hands = o.hands || {};
  P.arms.forEach(A => {
    const T = (A.side < 0 ? hands.L : hands.R) || [A.side * 62, -168];
    const [E, H] = ik(A.S, T, 88, 84, A.side);
    line(A.up, A.S, E); line(A.fo, E, H); set(A.hand, { cx: H[0], cy: H[1] }); A.H = H;
    set(A.prop, { transform: `translate(${H[0]},${H[1]})` });
  });
  const hs = k.headScale || 1;
  set(P.headWrap, { transform: `rotate(${o.tilt || 0} 0 -350)` });
  set(P.head, { transform: `translate(0,${-400 - (hs - 1) * 40}) scale(${hs})` });
  const fx = (o.look || [0, 0])[0], fy = (o.look || [0, 0])[1];
  set(P.face, { transform: `translate(${fx},${fy})` });
  const bl = o.closed ? 1 : (o.blink || 0);
  P.eyes.forEach(e => set(e, { ry: o.closed ? 1.5 : lerp(8, 1, bl) }));
  if (o.closed) P.eyes.forEach(e => set(e, { rx: 9 }));
  const br = o.brow || 0;
  P.brows.forEach((b, i) => { const s = i ? 1 : -1; set(b, { x1: s * 10, y1: -20 - br * 4, x2: s * 29, y2: -20 + br * 6 }); });
  const op = o.open || 0, sm = o.smile == null ? 0.3 : o.smile;
  if (op > 0.05) set(P.mouth, { d: `M-13,30 Q0,${30 + 4 + 18 * op} 13,30 Q0,${28 - 2 * sm} -13,30 Z`, fill: '#6B2E2A' });
  else set(P.mouth, { d: `M-14,${31 - sm * 3} Q0,${31 + sm * 12} 14,${31 - sm * 3}`, fill: 'none' });
  set(P.blush, { opacity: o.blush || 0 });
}

// ---------- props ----------
function phoneProp(parent, glow = true) {
  const g = el('g', {}, parent);
  el('rect', { x: -12, y: -24, width: 24, height: 44, rx: 5, fill: '#1E1E22' }, g);
  el('rect', { x: -9, y: -20, width: 18, height: 34, rx: 3, fill: glow ? '#9FC6F0' : '#3A4A5E' }, g);
  return g;
}
function pillStrip(parent) {
  const g = el('g', { transform: 'rotate(-20)' }, parent);
  el('rect', { x: -30, y: -46, width: 60, height: 70, rx: 6, fill: '#D7DCE0', stroke: '#9AA3AA', 'stroke-width': 2 }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) el('ellipse', { cx: -13 + c * 26, cy: -32 + r * 21, rx: 9, ry: 7, fill: '#F1F3F5', stroke: '#B0B8BE' }, g);
  return g;
}
function bubble(parent, x, y, text, size = 44, tail = 'bl', fill = '#FFFDF6') {
  const g = el('g', { transform: `translate(${x},${y})` }, parent);
  const inner = el('g', {}, g);
  const r = el('rect', { rx: 26, fill, stroke: '#3B302A', 'stroke-width': 4 }, inner);
  const tl = el('path', { fill, stroke: '#3B302A', 'stroke-width': 4, 'stroke-linejoin': 'round' }, inner);
  const t = el('text', { x: 0, y: 0, 'font-size': size, 'font-weight': 700, fill: '#3B302A', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, inner);
  t.textContent = text;
  const bb = t.getBBox(); const w = bb.width + 56, h = bb.height + 30;
  set(r, { x: -w / 2, y: -h / 2, width: w, height: h });
  const tx = tail === 'br' ? w / 2 - 50 : -w / 2 + 50;
  set(tl, { d: `M${tx - 16},${h / 2 - 3} L${tx + (tail === 'br' ? 30 : -30)},${h / 2 + 34} L${tx + 18},${h / 2 - 3}` });
  el('rect', { x: tx - 14, y: h / 2 - 8, width: 30, height: 9, fill }, inner);
  inner.appendChild(t);
  return { g, inner, show(t0, t) { const p = pop(t, t0); set(inner, { transform: `scale(${Math.max(0.001, p)})`, opacity: clamp((t - t0) / 0.15, 0, 1) }); } };
}
function tag(parent, x, y, text, color = '#3B302A') {
  const g = el('g', { transform: `translate(${x},${y})` }, parent); const inner = el('g', {}, g);
  const t = el('text', { 'font-size': 40, 'font-weight': 700, fill: '#FFF7E8', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, inner); t.textContent = text;
  const bb = t.getBBox(); const r = el('rect', { x: -bb.width / 2 - 24, y: -bb.height / 2 - 10, width: bb.width + 48, height: bb.height + 20, rx: 22, fill: color }, inner);
  inner.insertBefore(r, t);
  return { show(t0, t) { const p = pop(t, t0); set(inner, { transform: `scale(${Math.max(0.001, p)})`, opacity: clamp((t - t0) / 0.15, 0, 1) }); } };
}
function txt(parent, x, y, s, size, fill = '#FFF7E8', weight = 700) { const t = el('text', { x, y, 'font-size': size, 'font-weight': weight, fill, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, parent); t.textContent = s; return t; }

function hen(parent, x, y, s = 1) {
  const g = el('g', {}, parent); const b = el('g', {}, g);
  el('line', { x1: -8, y1: 20, x2: -10, y2: 44, stroke: '#C98A3A', 'stroke-width': 4 }, b); el('line', { x1: 8, y1: 20, x2: 10, y2: 44, stroke: '#C98A3A', 'stroke-width': 4 }, b);
  el('path', { d: 'M-40,0 Q-46,-34 -20,-30 Q10,-40 30,-12 Q34,22 0,26 Q-34,26 -40,0 Z', fill: '#F1E7D2' }, b);
  el('path', { d: 'M-40,0 Q-62,-24 -48,-40 Q-40,-20 -30,-14 Z', fill: '#B5532F' }, b);
  const head = el('g', {}, b);
  el('circle', { cx: 32, cy: -24, r: 13, fill: '#F1E7D2' }, head); el('path', { d: 'M26,-36 Q30,-48 34,-38 Q38,-48 42,-34 Z', fill: '#C8402E' }, head);
  el('path', { d: 'M44,-26 L56,-22 L44,-18 Z', fill: '#E0A030' }, head); el('circle', { cx: 35, cy: -27, r: 2.5, fill: C.ink }, head);
  return { update(t, path) { const px = path(t); const peck = Math.max(0, Math.sin(t * 3.2)) ** 6; set(g, { transform: `translate(${px[0]},${px[1]}) scale(${s * px[2]},${s})` }); set(head, { transform: `rotate(${peck * 55} 20 -10)` }); } };
}

// ---------- backgrounds ----------
function nightRoom(g) {
  el('rect', { width: 1920, height: 1080, fill: '#343D5A' }, g);
  el('path', { d: 'M140,120 q70,20 50,100 q-60,30 -90,-20z M1700,640 q60,10 40,80 q-50,10 -60,-30z', fill: '#2D3550' }, g);
  el('rect', { y: 880, width: 1920, height: 200, fill: '#262B40' }, g);
  const w = el('g', { transform: 'translate(1290,190)' }, g);
  el('rect', { x: -16, y: -16, width: 392, height: 332, fill: '#4E3F33' }, w);
  el('rect', { width: 360, height: 300, fill: '#18203A' }, w);
  el('circle', { cx: 280, cy: 70, r: 28, fill: '#F1E6C8' }, w);
  const lights = [];
  [[10, 150, 70, 150], [90, 110, 60, 190], [160, 170, 80, 130], [250, 130, 100, 170]].forEach(([x, y, ww, hh]) => {
    el('rect', { x, y, width: ww, height: hh, fill: '#0F1428' }, w);
    for (let yy = y + 14; yy < 290; yy += 26) for (let xx = x + 10; xx < x + ww - 10; xx += 20) lights.push(el('rect', { x: xx, y: yy, width: 9, height: 12, fill: '#E8C46A' }, w));
  });
  el('line', { x1: 120, y1: 0, x2: 120, y2: 300, stroke: '#4E3F33', 'stroke-width': 8 }, w); el('line', { x1: 240, y1: 0, x2: 240, y2: 300, stroke: '#4E3F33', 'stroke-width': 8 }, w);
  el('path', { d: 'M-30,-30 L60,-30 Q40,150 70,330 L-30,330 Z', fill: '#6B4C44' }, w);
  return { lights, update(t) { lights.forEach((l, i) => set(l, { opacity: (Math.sin(i * 12.9898 + Math.floor(t * 0.7 + i * 0.3) * 78.233) * 43758.5453 % 1 + 1) % 1 > 0.35 ? 0.9 : 0.15 })); } };
}
function bed(g, x0, x1, top, cover = '#6D7392') {
  el('rect', { x: x0 - 10, y: top + 50, width: x1 - x0 + 20, height: 40, fill: '#4E3A2C' }, g);
  el('rect', { x: x0, y: top + 90, width: 22, height: 880 - top - 90, fill: '#43321F' }, g); el('rect', { x: x1 - 22, y: top + 90, width: 22, height: 880 - top - 90, fill: '#43321F' }, g);
  el('rect', { x: x0 - 30, y: top - 120, width: 30, height: 1000 - top, fill: '#4E3A2C' }, g);
  el('rect', { x: x0, y: top, width: x1 - x0, height: 60, rx: 14, fill: cover }, g);
}
function office(g) {
  el('rect', { width: 1920, height: 1080, fill: '#DCCDB0' }, g);
  el('rect', { y: 120, width: 1920, height: 300, fill: '#CDBE9E' }, g);
  for (let x = 140; x < 1920; x += 420) { el('rect', { x, y: 160, width: 300, height: 210, fill: '#A9C2B8' }, g); for (let y = 175; y < 370; y += 22) el('line', { x1: x, y1: y, x2: x + 300, y2: y, stroke: '#8FA79D', 'stroke-width': 6 }, g); }
  el('rect', { y: 860, width: 1920, height: 220, fill: '#A88F6C' }, g);
  el('rect', { y: 0, width: 1920, height: 40, fill: '#C2B08E' }, g);
  const fan = el('g', { transform: 'translate(960,80)' }, g);
  el('rect', { x: -5, y: -40, width: 10, height: 40, fill: '#6B5A48' }, fan);
  const blades = el('g', {}, el('g', { transform: 'scale(1,0.22)' }, fan));
  [0, 120, 240].forEach(a => el('ellipse', { cx: 120, cy: 0, rx: 120, ry: 22, fill: '#8C7B66', transform: `rotate(${a})` }, blades));
  el('circle', { cx: 0, cy: 0, r: 16, fill: '#6B5A48' }, fan);
  return { update(t) { set(blades, { transform: `rotate(${t * 520})` }); } };
}
function backDesk(g, x, y, w = 360) { el('rect', { x, y, width: w, height: 18, fill: '#8A6448' }, g); el('rect', { x: x + 10, y: y + 18, width: w - 20, height: 90, fill: '#7A563C' }, g); el('rect', { x: x + w * 0.6, y: y - 90, width: 110, height: 86, rx: 6, fill: '#D8D2C2' }, g); el('rect', { x: x + w * 0.6 + 12, y: y - 80, width: 86, height: 62, fill: '#6E8A93' }, g); }
function frontDesk(g, x, w = 700) {
  el('rect', { x, y: 712, width: w, height: 28, fill: '#8A6448' }, g); el('rect', { x: x + 16, y: 740, width: w - 32, height: 200, fill: '#7A563C' }, g);
  el('rect', { x: x + 30, y: 760, width: w - 60, height: 6, fill: '#6A4A33' }, g);
  el('rect', { x: x + 80, y: 560, width: 210, height: 156, rx: 10, fill: '#D8D2C2' }, g); el('rect', { x: x + 96, y: 574, width: 178, height: 116, fill: '#5D7B86' }, g); el('rect', { x: x + 160, y: 700, width: 80, height: 14, fill: '#BDB5A2' }, g);
  [['#C9A86A', 0], ['#B88B5A', 14], ['#D7C59A', 28]].forEach(([c, d]) => el('rect', { x: x + w - 170, y: 690 - d, width: 120, height: 14, fill: c }, g));
}
function village(g, sky) {
  el('rect', { width: 1920, height: 1080, fill: sky }, g);
  const sun = el('circle', { cx: 380, cy: 300, r: 60, fill: '#F6D98E', opacity: 0 }, g);
  el('path', { d: 'M0,560 Q120,470 240,520 Q360,440 480,510 Q620,450 760,520 Q900,460 1040,515 Q1200,440 1360,510 Q1520,450 1680,515 Q1800,470 1920,520 L1920,700 L0,700 Z', fill: '#6E7A4A' }, g);
  el('rect', { y: 640, width: 1920, height: 440, fill: '#D6BB8C' }, g);
  el('path', { d: 'M0,640 L1920,640 L1920,660 L0,660 Z', fill: '#C4A878' }, g);
  const banana = (x, s) => { const b = el('g', { transform: `translate(${x},640) scale(${s})` }, g); el('path', { d: 'M-10,0 L-6,-260 L6,-260 L10,0 Z', fill: '#8A7A4A' }, b); [[-60, -250, -30], [60, -250, 30], [-40, -300, -60], [40, -300, 60], [0, -320, 0]].forEach(([dx, dy, a]) => el('ellipse', { cx: dx, cy: dy, rx: 90, ry: 26, fill: '#7D9A4F', transform: `rotate(${a} ${dx} ${dy})` }, b)); return b; };
  const bananas = [banana(160, 1.1), banana(330, 0.85)];
  el('path', { d: 'M480,650 Q560,520 640,650 Z', fill: '#C9A55A' }, g);
  const hs = el('g', { transform: 'translate(1080,380)' }, g);
  el('rect', { width: 680, height: 300, fill: '#B8875A' }, hs); el('rect', { y: 260, width: 680, height: 40, fill: '#A2744C' }, hs);
  el('path', { d: 'M-50,10 L340,-120 L730,10 Z', fill: '#8E9AA0' }, hs);
  for (let i = -30; i < 720; i += 34) el('line', { x1: i, y1: 10, x2: 340 + (i - 340) * 0.2, y2: -110, stroke: '#7A868C', 'stroke-width': 3 }, hs);
  el('rect', { x: 120, y: 90, width: 150, height: 210, fill: '#5C4433' }, hs); el('rect', { x: 130, y: 100, width: 62, height: 200, fill: '#6C5240' }, hs);
  el('rect', { x: 430, y: 100, width: 140, height: 110, fill: '#5C4433' }, hs); for (let i = 0; i < 5; i++) el('rect', { x: 444 + i * 26, y: 100, width: 7, height: 110, fill: '#8A6448' }, hs);
  return { sun, bananas, update(t) { bananas.forEach((b, i) => { const x = i ? 330 : 160, s = i ? 0.85 : 1.1; set(b, { transform: `translate(${x},640) scale(${s}) skewX(${wob(t, 1.3, i) * 1.5})` }); }); } };
}
function mudRoom(g) {
  el('rect', { width: 1920, height: 1080, fill: '#5E4838' }, g);
  for (let i = 0; i < 14; i++) el('path', { d: `M${(i * 151) % 1920},${100 + (i * 97) % 600} q30,8 60,0`, stroke: '#523E30', 'stroke-width': 6, fill: 'none' }, g);
  el('rect', { y: 880, width: 1920, height: 200, fill: '#3E2F25' }, g);
  const w = el('g', { transform: 'translate(260,220)' }, g);
  el('rect', { x: -12, y: -12, width: 244, height: 214, fill: '#3E2F25' }, w); el('rect', { width: 220, height: 190, fill: '#1E2540' }, w);
  el('circle', { cx: 150, cy: 60, r: 24, fill: '#EFE3C0' }, w); for (let i = 1; i < 5; i++) el('rect', { x: i * 44 - 4, width: 8, height: 190, fill: '#3E2F25' }, w);
  const lamp = el('g', { transform: 'translate(1560,700)' }, g);
  el('rect', { x: -70, y: 20, width: 140, height: 180, fill: '#4A3828' }, lamp);
  el('rect', { x: -32, y: -10, width: 64, height: 30, rx: 6, fill: '#7A5A3A' }, lamp);
  el('ellipse', { cx: 0, cy: -50, rx: 30, ry: 44, fill: '#F3E3B5', opacity: 0.45 }, lamp);
  const flame = el('ellipse', { cx: 0, cy: -50, rx: 8, ry: 18, fill: '#FFC45A' }, lamp);
  el('path', { d: 'M-34,-96 Q0,-120 34,-96', stroke: '#5A4A3A', 'stroke-width': 5, fill: 'none' }, lamp);
  return { flame };
}
function lampGlow(g) { return el('circle', { cx: 1560, cy: 650, r: 900, fill: G.lamp }, g); }
function chouki(g, x0, x1, top) {
  el('rect', { x: x0, y: top, width: x1 - x0, height: 30, fill: '#6E5038' }, g);
  el('rect', { x: x0 + 10, y: top + 30, width: 24, height: 880 - top - 30, fill: '#5A402C' }, g); el('rect', { x: x1 - 34, y: top + 30, width: 24, height: 880 - top - 30, fill: '#5A402C' }, g);
  el('rect', { x: x0, y: top - 18, width: x1 - x0, height: 22, rx: 8, fill: '#B8A27E' }, g);
}

// ---------- phone close-up ----------
function phoneCloseUp(g, o) {
  el('rect', { width: 1920, height: 1080, fill: '#1C2236' }, g);
  const bok = el('g', {}, g);
  [[300, 300, 90, '#E8C46A'], [1600, 250, 120, '#6E8FBF'], [1450, 820, 80, '#E8C46A'], [380, 860, 110, '#8E6FA8'], [1720, 560, 60, '#E8C46A']].forEach(([x, y, r, c]) => el('circle', { cx: x, cy: y, r, fill: c, opacity: 0.22 }, bok));
  const ph = el('g', {}, g);
  el('ellipse', { cx: 40, cy: 520, rx: 230, ry: 260, fill: C.skin }, ph);
  el('rect', { x: -180, y: -330, width: 360, height: 660, rx: 46, fill: '#18181C' }, ph);
  el('rect', { x: -162, y: -305, width: 324, height: 610, rx: 30, fill: G.screen }, ph);
  const live = el('g', {}, ph);
  txt(live, 0, -230, 'ইনকামিং কল...', 30, '#C9D6E8', 400);
  el('circle', { cx: 0, cy: -100, r: 72, fill: '#E9DCC4' }, live);
  el('path', { d: 'M-40,-96 L0,-136 L40,-96 Z', fill: '#9E4A3C' }, live); el('rect', { x: -30, y: -96, width: 60, height: 44, fill: '#9E4A3C' }, live); el('rect', { x: -9, y: -78, width: 18, height: 26, fill: '#E9DCC4' }, live);
  txt(live, 0, 20, 'ঘর', 78, '#FFFFFF', 700);
  const red = el('g', { transform: 'translate(-90,210)' }, live); el('circle', { r: 48, fill: '#D9534F' }, red); el('rect', { x: -22, y: -7, width: 44, height: 14, rx: 7, fill: '#fff', transform: 'rotate(135)' }, red);
  const grn = el('g', { transform: 'translate(90,210)' }, live); el('circle', { r: 48, fill: '#5CB85C' }, grn); el('rect', { x: -22, y: -7, width: 44, height: 14, rx: 7, fill: '#fff', transform: 'rotate(45)' }, grn);
  const ended = el('g', { opacity: 0 }, ph);
  el('circle', { cx: 0, cy: -100, r: 72, fill: '#5A6476' }, ended);
  txt(ended, 0, 20, 'ঘর', 78, '#8C97A8', 700); txt(ended, 0, 100, 'কল কেটে দেওয়া হলো', 32, '#AAB4C4', 400);
  let sms = null;
  if (o.sms) { sms = el('g', { opacity: 0 }, ph); el('rect', { x: -140, y: 150, width: 280, height: 120, rx: 22, fill: '#DCF2C6' }, sms); txt(sms, 0, 186, 'ব্যস্ত আছি,', 34, '#2B3A22'); txt(sms, 0, 234, 'পরে দিমু।', 34, '#2B3A22'); }
  [-1, 1, 3].forEach(i => el('rect', { x: -214, y: 20 + i * 70, width: 70, height: 56, rx: 26, fill: C.skin, stroke: C.skinD, 'stroke-width': 3 }, ph));
  const thumb = el('g', {}, ph); el('rect', { x: -40, y: -30, width: 190, height: 70, rx: 34, fill: C.skin, stroke: C.skinD, 'stroke-width': 3 }, thumb); el('ellipse', { cx: -18, cy: 4, rx: 18, ry: 22, fill: '#E3B293' }, thumb);
  const rings = el('g', {}, g); const arcs = [0, 1, 2].map(i => el('path', { fill: 'none', stroke: '#DDEBFF', 'stroke-width': 8, 'stroke-linecap': 'round' }, rings));
  return {
    update(lt) {
      const declined = lt >= o.decline;
      const ringing = !declined && lt > 0.15;
      const shake = ringing && (lt % 1.1) < 0.7 ? wob(lt, 70) * 2.2 : 0;
      set(ph, { transform: `translate(960,${560 + (1 - ramp(lt, 0, 0.5)) * 80}) rotate(${shake - 4}) scale(${0.92 + lt * 0.012})` });
      set(bok, { transform: `translate(${lt * 8},0)` });
      arcs.forEach((a, i) => { const r = 380 + i * 40 + ((lt * 2) % 1) * 30; const on = ringing && (lt % 1.1) < 0.7; set(a, { d: `M${960 + r * Math.cos(-0.5)},${540 + r * Math.sin(-0.5)} A${r},${r} 0 0 1 ${960 + r * Math.cos(0.5)},${540 + r * Math.sin(0.5)} M${960 - r * Math.cos(-0.5)},${540 + r * Math.sin(-0.5)} A${r},${r} 0 0 0 ${960 - r * Math.cos(0.5)},${540 + r * Math.sin(0.5)}`, opacity: on ? 0.5 - i * 0.12 : 0 }); });
      const reach = ramp(lt, o.decline - 0.9, o.decline - 0.1), back = ramp(lt, o.decline + 0.15, o.decline + 0.6);
      const p = [lerp(250, -40, reach * (1 - back)), lerp(300, 214, reach * (1 - back))];
      set(thumb, { transform: `translate(${p[0]},${p[1]}) rotate(${lerp(-30, -10, reach)})` });
      set(red, { transform: `translate(-90,210) scale(${lt > o.decline - 0.15 && lt < o.decline + 0.1 ? 0.88 : 1})` });
      set(live, { opacity: declined ? 0 : 1 }); set(ended, { opacity: declined ? 1 : 0 });
      if (sms) set(sms, { opacity: ramp(lt, o.sms, o.sms + 0.3), transform: `translate(0,${(1 - ramp(lt, o.sms, o.sms + 0.4)) * 40})` });
    }
  };
}

// ---------- scenes ----------
const XF = 0.35;
const scenes = [];
function scene(start, end, build) { scenes.push({ start, end, build }); }
function cam(g, lt, dur, z0, z1, fx, fy, dx = 0) { const z = lerp(z0, z1, ease(lt / dur)); set(g, { transform: `translate(${fx + dx * ease(lt / dur)},${fy}) scale(${z}) translate(${-fx},${-fy})` }); }

// 1. Rafiq sitting on bed at night, phone buzzing
scene(0, 6.92, (g) => {
  const c = el('g', {}, g); const room = nightRoom(c); bed(c, 430, 1180, 650);
  el('ellipse', { cx: 520, cy: 655, rx: 80, ry: 30, fill: '#9EA2B8' }, c);
  const R = person('rafiq', c); const ph = phoneProp(R.arms[1].prop);
  el('rect', { x: 430, y: 652, width: 750, height: 58, rx: 14, fill: '#6D7392' }, c);
  const tint = el('rect', { width: 1920, height: 1080, fill: '#141B33', opacity: 0.28 }, c);
  const glow = el('circle', { cx: 820, cy: 520, r: 260, fill: G.glow }, c);
  const buzz = el('g', {}, c); const bz = [0, 1].map(() => el('path', { fill: 'none', stroke: '#DDEBFF', 'stroke-width': 5, 'stroke-linecap': 'round' }, buzz));
  return (lt) => {
    room.update(lt); cam(c, lt, 6.92, 1.0, 1.14, 820, 560);
    const ring = (lt > 1.0 && lt < 3.0) || (lt > 4.2 && lt < 6.2);
    const sh = ring ? wob(lt, 80) * 3 : 0;
    pose(R, { x: 820, y: 865, mode: 'sit', floor: 235, hands: { R: [24 + sh, -262], L: [-12, -250] }, tilt: 5, look: [2, 7], blink: blinkAmt(lt, 1), smile: lt > 3.2 && lt < 4.4 ? 0.5 : -0.1, brow: lt > 4.4 ? 0.6 : 0 });
    set(ph, { transform: `rotate(${-10 + sh * 2})` });
    set(glow, { opacity: 0.6 + (ring ? 0.25 * Math.abs(wob(lt, 9)) : 0) });
    const H = R.arms[1].H; const cx = 820 + H[0], cy = 865 + H[1];
    bz.forEach((b, i) => { const r = 40 + i * 18 + (lt * 40) % 14; set(b, { d: `M${cx + r * 0.7},${cy - r * 0.7} A${r},${r} 0 0 1 ${cx + r * 0.7},${cy + r * 0.7}`, opacity: ring ? 0.7 - i * 0.25 : 0 }); });
  };
});
// 2. Phone close-up: "ঘর" calling -> declined -> "ব্যস্ত আছি, পরে দিমু"
scene(6.92, 10.75, (g) => { const p = phoneCloseUp(g, { decline: 2.1, sms: 2.7 }); return (lt) => p.update(lt); });
// 3. Lying on bed talking till 2am
scene(10.75, 14.32, (g) => {
  const c = el('g', {}, g); const room = nightRoom(c); bed(c, 430, 1180, 650, '#6D7392');
  const clock = el('g', { transform: 'translate(820,250)' }, c);
  el('circle', { r: 86, fill: '#E9DCC4', stroke: '#4E3F33', 'stroke-width': 10 }, clock);
  for (let i = 0; i < 12; i++) el('rect', { x: -3, y: -74, width: 6, height: i % 3 ? 8 : 16, fill: '#4E3F33', transform: `rotate(${i * 30})` }, clock);
  const hh = el('rect', { x: -5, y: -44, width: 10, height: 50, rx: 5, fill: '#2B2522' }, clock); const mh = el('rect', { x: -3, y: -66, width: 6, height: 72, rx: 3, fill: '#2B2522' }, clock);
  el('circle', { r: 7, fill: '#9E4A3C' }, clock);
  el('ellipse', { cx: 600, cy: 648, rx: 96, ry: 34, fill: '#9EA2B8' }, c);
  const R = person('rafiq', c); phoneProp(R.arms[1].prop);
  const blanket = el('path', { d: 'M760,600 Q960,560 1150,610 L1160,700 L750,700 Z', fill: '#8C6E8E' }, c);
  for (let i = 0; i < 6; i++) el('line', { x1: 790 + i * 62, y1: 600, x2: 780 + i * 62, y2: 700, stroke: '#7A5C7C', 'stroke-width': 8 }, c);
  const tint = el('rect', { width: 1920, height: 1080, fill: '#141B33', opacity: 0.25 }, c);
  const label = tag(c, 820, 400, 'রাইত ২টা', '#9E4A3C');
  return (lt) => {
    room.update(lt); cam(c, lt, 3.57, 1.04, 1.1, 820, 560);
    pose(R, { x: 1000, y: 628, rot: -90, hands: { R: [74, -392], L: [-24, -285] }, look: [0, 0], blink: blinkAmt(lt, 2), open: talk(lt) * (Math.sin(lt * 2) > -0.3 ? 1 : 0), smile: 0.8 });
    const hours = lerp(11, 14, ease(lt / 3.3)); set(hh, { transform: `rotate(${hours * 30})` }); set(mh, { transform: `rotate(${hours * 360})` });
    label.show(2.4, lt);
  };
});
// 4. Office: "আমার নাম রফিক"
scene(14.32, 17.95, (g) => {
  const c = el('g', {}, g); const of = office(c);
  backDesk(c, 160, 560); backDesk(c, 1400, 560);
  const K1 = person('clerk', c), K2 = person('clerk2', c);
  el('rect', { x: 120, y: 640, width: 440, height: 300, fill: '#7A563C' }, c); el('rect', { x: 1360, y: 640, width: 440, height: 300, fill: '#7A563C' }, c);
  const R = person('rafiq', c); frontDesk(c, 640, 700);
  const kb = el('rect', { x: 900, y: 700, width: 200, height: 16, rx: 4, fill: '#BDB5A2' }, c);
  const t1 = tag(c, 1020, 440, 'রফিক');
  return (lt) => {
    of.update(lt); cam(c, lt, 3.63, 1.0, 1.06, 960, 560);
    pose(K1, { x: 300, y: 820, s: 0.8, mode: 'sit', hands: { L: [-30, -250], R: [40, -250] }, look: [6, 2], blink: blinkAmt(lt, 4) });
    pose(K2, { x: 1560, y: 820, s: 0.8, mode: 'sit', hands: { L: [-30, -250], R: [40, -250] }, look: [-6, 2], blink: blinkAmt(lt, 5) });
    const ty = (s) => Math.abs(wob(lt, 18, s)) * 8;
    pose(R, { x: 1000, y: 960, mode: 'sit', hands: { L: [-40, -255 - ty(0)], R: [40, -255 - ty(1.7)] }, look: [-7, 4], tilt: -3, blink: blinkAmt(lt, 3), smile: 0.2 });
    t1.show(0.5, lt);
  };
});
// 5. Village family intro
scene(17.95, 21.63, (g) => {
  const c = el('g', {}, g); const v = village(c, G.daySky);
  const h = hen(c, 0, 0, 0.9);
  const S = person('shirin', c), A = person('amma', c), K = person('rafi', c);
  const ts = tag(c, 720, 420, 'শিরিন', '#9E4A3C'), tr = tag(c, 960, 590, 'রাফি', '#3F6E99'), ta = tag(c, 1200, 430, 'আম্মা', '#5E7A44');
  return (lt) => {
    v.update(lt); cam(c, lt, 3.68, 1.0, 1.05, 960, 640);
    h.update(lt, t => [300 + t * 40, 900, 1]);
    pose(S, { x: 720, y: 920, hands: { L: [-30, -215], R: [30, -215] }, look: [3, 0], blink: blinkAmt(lt, 1), smile: 0.5 });
    pose(A, { x: 1200, y: 920, hands: { L: [-22, -225], R: [22, -225] }, look: [-3, 0], blink: blinkAmt(lt, 7), smile: 0.4 });
    pose(K, { x: 960, y: 950, bob: Math.abs(wob(lt, 6)) * 10, hands: { L: [-90, -260 - Math.abs(wob(lt, 6)) * 20], R: [90, -260] }, blink: blinkAmt(lt, 3), smile: 0.9 });
    ts.show(0.5, lt); tr.show(1.25, lt); ta.show(1.95, lt);
  };
});
// 6. Friday afternoon call, Rafi shouting
scene(21.63, 28.94, (g) => {
  const c = el('g', {}, g); const v = village(c, G.goldSky); set(v.sun, { opacity: 1, cy: 420 });
  const h = hen(c, 0, 0, 0.9);
  const S = person('shirin', c); phoneProp(S.arms[1].prop, false); const K = person('rafi', c);
  const lab = tag(c, 300, 120, 'শুক্রবার বিকাল', '#7A5A2E');
  const b = bubble(c, 1330, 470, 'আব্বা, আব্বা, কবে আইবা?', 46, 'bl');
  const rays = el('path', { d: 'M380,420 L1200,1080 L1500,1080 Z M380,420 L700,1080 L900,1080 Z', fill: '#FFF3C8', opacity: 0.12 }, c);
  return (lt) => {
    v.update(lt); cam(c, lt, 7.31, 1.02, 1.1, 960, 620);
    h.update(lt, t => [1500 - t * 35, 960, -1]);
    const shout = lt > 2.8;
    pose(S, { x: 860, y: 930, hands: { R: [74, -392], L: [-60, -200] }, tilt: -4, look: [4, 0], blink: blinkAmt(lt, 2), open: !shout ? talk(lt) * 0.7 : (lt > 5.6 ? talk(lt) * 0.6 : 0), smile: shout ? 0.9 : 0.6 });
    const jump = shout ? Math.abs(wob(lt, 7)) * 30 : Math.abs(wob(lt, 4)) * 6;
    pose(K, { x: 1060, y: 950, bob: jump, lean: shout ? -10 : 0, hands: shout ? { L: [-110, -330], R: [100, -350 - jump * 0.5] } : { L: [-50, -200], R: [-10, -300] }, look: [-8, -4], blink: blinkAmt(lt, 4), open: shout && lt < 5.5 ? 0.4 + 0.6 * talk(lt) : 0, smile: 1 });
    lab.show(0.3, lt); b.show(2.9, lt);
  };
});
// 7. Dusk doorstep: "সামনের মাসে আব্বা" / months pass
scene(28.94, 34.43, (g) => {
  const c = el('g', {}, g); const v = village(c, G.duskSky);
  const K = person('rafi', c);
  const months = ['অক্টোবর', 'নভেম্বর', 'ডিসেম্বর', 'জানুয়ারি'];
  const cal = el('g', { transform: 'translate(1620,520)' }, c);
  el('line', { x1: 0, y1: -130, x2: 0, y2: -110, stroke: '#3E2F25', 'stroke-width': 4 }, cal);
  el('rect', { x: -95, y: -110, width: 190, height: 230, fill: '#F3EAD6', stroke: '#8A6448', 'stroke-width': 4 }, cal);
  const pg = el('g', {}, cal); el('rect', { x: -95, y: -110, width: 190, height: 60, fill: '#B5432F' }, pg);
  const mt = txt(pg, 0, -80, months[0], 32, '#fff');
  for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) el('rect', { x: -75 + q * 31, y: -30 + r * 34, width: 20, height: 16, fill: '#CDBE9E' }, pg);
  const q = el('g', { opacity: 0 }, c);
  el('rect', { x: 560, y: 70, width: 800, height: 110, rx: 30, fill: 'rgba(30,22,40,0.55)' }, q);
  txt(q, 960, 125, '"সামনের মাসে, আব্বা।"', 56, '#FFF3DC');
  const dark = el('rect', { width: 1920, height: 1080, fill: '#2A1E3A', opacity: 0 }, c);
  el('path', { d: 'M1250,1080 Q1150,860 1300,700 Q1380,650 1500,640 L1560,640 Q1420,680 1400,760 Q1360,900 1520,1080 Z', fill: '#E3CFA4', opacity: 0.6 }, c);
  return (lt) => {
    v.update(lt); cam(c, lt, 5.49, 1.0, 1.08, 900, 700);
    set(v.sun, { opacity: 1, cx: 1500, cy: lerp(540, 640, lt / 5.5), r: 70, fill: '#F2A65E' });
    pose(K, { x: 1280, y: 860, mode: 'sit', floor: 120, hands: { L: [-30, -150], R: [30, -150] }, tilt: lerp(0, 8, ramp(lt, 2, 5)), look: [10, 4], blink: blinkAmt(lt, 6), smile: -0.7, brow: 0.8 });
    set(q, { opacity: ramp(lt, 0.15, 0.4) * (1 - ramp(lt, 2.2, 2.6)) });
    const steps = [2.5, 3.4, 4.3]; let idx = 0; steps.forEach(s => { if (lt >= s) idx++; });
    mt.textContent = months[idx];
    const flip = steps.map(s => clamp(1 - Math.abs(lt - s) / 0.15, 0, 1)).reduce((a, b) => Math.max(a, b), 0);
    set(pg, { transform: `scale(1,${1 - flip * 0.9})` });
    set(dark, { opacity: ramp(lt, 1, 5.5) * 0.35 });
  };
});
// 8. Office: Mitu arrives
scene(34.43, 40.23, (g) => {
  const c = el('g', {}, g); const of = office(c);
  backDesk(c, 160, 560); const K1 = person('clerk', c); el('rect', { x: 120, y: 640, width: 440, height: 300, fill: '#7A563C' }, c);
  const R = person('rafiq', c); frontDesk(c, 450, 700);
  const M = person('mitu', c);
  const tm = tag(c, 1040, 420, 'মিতু', '#B35F6B');
  return (lt) => {
    of.update(lt); cam(c, lt, 5.8, 1.0, 1.07, 900, 600);
    pose(K1, { x: 300, y: 820, s: 0.8, mode: 'sit', hands: { L: [-30, -250], R: [40, -250] }, look: [6, 2], blink: blinkAmt(lt, 4) });
    const walkT = ramp(lt, 0, 1.4); const mx = lerp(1750, 1040, walkT); const walking = lt < 1.4;
    const laugh = lt > 1.6 && lt < 3.6; const point = lt > 2.4;
    pose(M, { x: mx, y: 930, mode: walking ? 'walk' : 'stand', phase: lt * 9, bob: walking ? Math.abs(wob(lt, 9)) * 7 : (laugh ? Math.abs(wob(lt, 14)) * 5 : 0), lean: laugh ? wob(lt, 7) * 2 : 0,
      hands: point ? { L: [-180, -290], R: [40, -260] } : { L: [-60, -170], R: [60, -170] }, look: [-8, 0], tilt: laugh ? -6 : 0, blink: blinkAmt(lt, 2), open: laugh ? 0.5 + 0.4 * Math.abs(wob(lt, 16)) : 0, smile: 0.9 });
    const shy = ramp(lt, 2.4, 3.2);
    pose(R, { x: 820, y: 960, mode: 'sit', hands: { L: [-40, -255], R: shy > 0.5 ? [10, -300] : [40, -255] }, look: [8 * ramp(lt, 1, 1.6), 0], tilt: 6 * shy, blink: blinkAmt(lt, 3), smile: lerp(0.2, 1, shy), blush: shy * 0.7 });
    tm.show(1.5, lt);
  };
});
// 9. Night village: Shirin asks about food, medicine, glasses
scene(40.23, 48.59, (g) => {
  const c = el('g', {}, g); const r = mudRoom(c); chouki(c, 1000, 1420, 700);
  const A = person('amma', c); el('rect', { x: 1000, y: 682, width: 420, height: 22, rx: 8, fill: '#B8A27E' }, c); el('rect', { x: 1000, y: 700, width: 420, height: 30, fill: '#6E5038' }, c);
  const S = person('shirin', c); phoneProp(S.arms[1].prop, false);
  const tint = el('rect', { width: 1920, height: 1080, fill: '#1E1A2A', opacity: 0.3 }, c); const lg = lampGlow(c);
  const b1 = bubble(c, 520, 300, 'খাইছেন?', 50, 'br'), b2 = bubble(c, 600, 170, 'ওষুধ আনছেন?', 50, 'br'), b3 = bubble(c, 960, 70, 'আম্মার চশমাটা বদলাইতে হইবো।', 48, 'bl');
  return (lt) => {
    cam(c, lt, 8.36, 1.0, 1.08, 900, 600);
    const fl = 1 + 0.08 * wob(lt, 23) * wob(lt, 7); set(r.flame, { ry: 18 * fl }); set(lg, { opacity: 0.85 + 0.15 * wob(lt, 19) });
    const speaking = (lt > 2.1 && lt < 2.9) || (lt > 3.6 && lt < 4.6) || (lt > 5.1 && lt < 7.6);
    pose(S, { x: 760, y: 930, hands: { R: [74, -392], L: [-50, -260] }, tilt: -3, look: [4, 0], blink: blinkAmt(lt, 1), open: speaking ? talk(lt) * 0.8 : 0, smile: -0.1, brow: 0.6 });
    const adj = ramp(lt, 5.1, 5.6) * (1 - ramp(lt, 7.0, 7.5));
    pose(A, { x: 1210, y: 900, mode: 'sit', floor: 180, hands: { L: [-30, -215], R: adj > 0 ? [lerp(30, 24, adj), lerp(-215, -402, adj)] : [30, -215] }, look: [-5, 0], blink: blinkAmt(lt, 5), smile: 0.2 });
    [b1, b2, b3].forEach((b, i) => { b.show([2.1, 3.6, 5.1][i], lt); });
  };
});
// 10. Comparison: shirt colour vs medicine
scene(48.59, 57.1, (g) => {
  const c = el('g', {}, g);
  const L = el('g', {}, c), Rr = el('g', {}, c);
  el('rect', { width: 960, height: 1080, fill: '#E7BDB6' }, L); el('rect', { x: 960, width: 960, height: 1080, fill: '#E3C99A' }, Rr);
  el('rect', { y: 900, width: 1920, height: 180, fill: '#00000010' }, c);
  const M = person('mitu', L); const shirt = el('g', { transform: 'translate(250,360)' }, L);
  el('path', { d: 'M-60,-50 L-20,-62 Q0,-44 20,-62 L60,-50 L84,-6 L52,6 L50,70 L-50,70 L-52,6 L-84,-6 Z', fill: '#8FB0CF' }, shirt); el('path', { d: 'M-20,-62 L0,-36 L20,-62', fill: '#7697B6' }, shirt);
  [[-90, -70], [80, -80], [96, 50]].forEach(([x, y]) => el('path', { d: `M${x},${y - 14} L${x + 4},${y - 4} L${x + 14},${y} L${x + 4},${y + 4} L${x},${y + 14} L${x - 4},${y + 4} L${x - 14},${y} L${x - 4},${y - 4} Z`, fill: '#FFF7D6' }, shirt));
  const S = person('shirin', Rr); pillStrip(S.arms[1].prop);
  const lt1 = el('g', {}, L); txt(lt1, 480, 120, 'শার্টের রঙ', 60, '#5A2E34');
  const lt2 = el('g', {}, Rr); txt(lt2, 1440, 120, 'ওষুধের খবর', 60, '#5A3A1E');
  const R = person('rafiq', c);
  const qm = el('g', { transform: 'translate(960,430)' }, c); const qmi = el('g', {}, qm); el('circle', { r: 70, fill: '#FFF7E8', stroke: '#3B302A', 'stroke-width': 5 }, qmi); txt(qmi, 0, 4, '?', 96, '#9E4A3C');
  return (lt) => {
    cam(c, lt, 8.51, 1.0, 1.04, 960, 600);
    const lA = ramp(lt, 0.9, 1.4), rA = ramp(lt, 3.1, 3.6);
    set(L, { opacity: 0.25 + 0.75 * lA }); set(Rr, { opacity: 0.25 + 0.75 * rA });
    set(lt1, { opacity: lA }); set(lt2, { opacity: rA });
    set(shirt, { transform: `translate(250,${360 + wob(lt, 2) * 10}) scale(${backOut((lt - 1.1) / 0.5)})` });
    pose(M, { x: 520, y: 980, hands: { L: [-120, -330], R: [50, -200] }, look: [-6, 0], tilt: -4, blink: blinkAmt(lt, 2), smile: 0.9 });
    pose(S, { x: 1420, y: 980, hands: { R: [80, -300], L: [-40, -220] }, look: [-4, 0], blink: blinkAmt(lt, 1), smile: 0.2, brow: 0.4 });
    const lookX = lt < 1 ? 0 : lt < 3.0 ? -10 * ramp(lt, 1, 1.4) : lt < 5.4 ? lerp(-10, 10, ramp(lt, 3.0, 3.5)) : lerp(10, 0, ramp(lt, 5.4, 5.8));
    pose(R, { x: 960, y: 1300, s: 1.1, hands: { L: [-60, -180], R: [60, -180] }, look: [lookX, 0], tilt: lookX * 0.4, blink: blinkAmt(lt, 3), smile: -0.2, brow: lt > 5.5 ? 0.7 : 0.2 });
    set(qmi, { transform: `scale(${Math.max(0.001, pop(lt, 5.6))}) rotate(${wob(lt, 3) * 6})` });
  };
});
// 11. Rafiq at window talking to Mitu
scene(57.1, 61.4, (g) => {
  const c = el('g', {}, g); const room = nightRoom(c); bed(c, 200, 800, 650);
  const R = person('rafiq', c); phoneProp(R.arms[1].prop);
  const tint = el('rect', { width: 1920, height: 1080, fill: '#141B33', opacity: 0.25 }, c);
  const moonL = el('path', { d: 'M1290,190 L1650,190 L1500,900 L1000,900 Z', fill: '#DDE6FF', opacity: 0.08 }, c);
  return (lt) => {
    room.update(lt); cam(c, lt, 4.3, 1.02, 1.12, 1180, 520);
    pose(R, { x: 1180, y: 920, hands: { R: [74, -392], L: [-40, -215] }, lean: wob(lt, 1.6) * 2, tilt: 5 + wob(lt, 1.6) * 3, look: [-4, 0], blink: blinkAmt(lt, 2), open: talk(lt) * (lt % 2 < 1.4 ? 1 : 0.2), smile: 1 });
  };
});
// 12. Phone close-up: "ঘর" -> declined
scene(61.4, 65.23, (g) => { const p = phoneCloseUp(g, { decline: 2.7 }); return (lt) => p.update(lt); });
// 13. Amma with fever
scene(65.23, 70.9, (g) => {
  const c = el('g', {}, g); const r = mudRoom(c); chouki(c, 640, 1340, 700);
  el('ellipse', { cx: 860, cy: 676, rx: 90, ry: 30, fill: '#D8CBB0' }, c);
  const A = person('amma', c);
  el('rect', { x: -30, y: -46, width: 60, height: 20, rx: 6, fill: '#F7F3EA' }, A.headProp);
  const kantha = el('path', { d: 'M915,610 Q1100,570 1300,620 L1310,702 L910,702 Z', fill: '#9E4A3C' }, c);
  for (let i = 0; i < 6; i++) el('path', { d: `M${950 + i * 58},645 l20,20 l20,-20`, stroke: '#E2B648', 'stroke-width': 5, fill: 'none' }, c);
  const S = person('shirin', c); phoneProp(S.arms[1].prop);
  const tint = el('rect', { width: 1920, height: 1080, fill: '#1E1A2A', opacity: 0.32 }, c); const lg = lampGlow(c);
  const th = el('g', { transform: 'translate(1640,260)' }, c); const thi = el('g', {}, th);
  el('rect', { x: -110, y: -70, width: 220, height: 140, rx: 30, fill: '#FFF7E8', stroke: '#3B302A', 'stroke-width': 5 }, thi);
  el('rect', { x: -86, y: -10, width: 70, height: 20, rx: 10, fill: '#D0D6DA' }, thi); el('circle', { cx: -86, cy: 0, r: 16, fill: '#D9534F' }, thi); el('rect', { x: -86, y: -5, width: 56, height: 10, fill: '#D9534F' }, thi);
  txt(thi, 40, 2, '১০৩°', 54, '#C0392B');
  const fade = el('rect', { width: 1920, height: 1080, fill: '#000', opacity: 0 }, g);
  return (lt) => {
    cam(c, lt, 5.67, 1.0, 1.12, 900, 620);
    const fl = 1 + 0.08 * wob(lt, 23) * wob(lt, 7); set(r.flame, { ry: 18 * fl }); set(lg, { opacity: 0.85 + 0.15 * wob(lt, 19) });
    const shiver = wob(lt, 55) * 1.2;
    pose(A, { x: 1240 + shiver, y: 664, rot: -90, hands: { R: [16, -232], L: [-16, -232] }, closed: true, smile: -0.6, brow: 0.9 });
    pose(S, { x: 1460, y: 930, hands: { R: [30, -270], L: [-20, -250] }, tilt: 8, look: [-3, 6], blink: blinkAmt(lt, 1), smile: -0.6, brow: 1 });
    set(thi, { transform: `scale(${Math.max(0.001, pop(lt, 1.4))})` });
    set(fade, { opacity: ramp(lt, 4.6, 5.6) });
  };
});
// 14. End card
scene(70.9, 74.0, (g) => {
  el('rect', { width: 1920, height: 1080, fill: '#1E1A17' }, g);
  const t = el('g', {}, g); txt(t, 960, 480, 'ব্যস্ত নম্বর', 130, '#F3EAD6'); txt(t, 960, 620, '(পুরা গল্প আসতেছে...)', 48, '#C9A86A', 400);
  el('rect', { x: 760, y: 548, width: 400, height: 4, fill: '#9E4A3C' }, t);
  return (lt) => { set(t, { opacity: ramp(lt, 0.2, 0.9) * (1 - ramp(lt, 2.6, 3.1)), transform: `translate(0,${(1 - ramp(lt, 0.2, 1)) * 20})` }); };
});

const DURATION = 74.0;
const vig = { el: null };
async function init() {
  await document.fonts.load('700 40px Bn'); await document.fonts.load('400 40px Bn'); await document.fonts.ready;
  scenes.forEach(s => { s.g = el('g', {}, svg); s.update = s.build(s.g); });
  vig.el = el('rect', { width: 1920, height: 1080, fill: G.vignette, 'pointer-events': 'none' }, svg);
  window.seek(0); window.ready = true;
}
window.DURATION = DURATION;
window.seek = (t) => {
  scenes.forEach((s, i) => {
    const vis = t >= s.start && t < s.end + XF;
    s.g.style.display = vis ? '' : 'none';
    if (!vis) return;
    s.g.setAttribute('opacity', i === 0 ? 1 : ramp(t, s.start, s.start + XF));
    s.update(t - s.start);
  });
};
init();
