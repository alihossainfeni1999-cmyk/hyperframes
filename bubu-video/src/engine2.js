// Engine v2: matches the user's own "Bangla Cartoon Character Sheet" style:
// big rounded-square head, narrow body, thin black stick legs, tiny round hands, minimal face.
// Local coords: x=0 is body centre, y=0 is the floor, character grows upward (negative y).
const O2 = '#2a1810', LW = 3.6;
let _clip = 0;
const LEG = 170, TH = 118, NECK = 6;
function limb2(P, Q, w, col) {
  return `<line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="${O2}" stroke-width="${w + 2 * LW}" stroke-linecap="round"/><line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}
function head2(c) {
  const V = c.view || 'F', skin = c.skin || '#f6d2ad', sm = c.smile == null ? 0.4 : c.smile, op = c.open || 0, br = c.brow || 0, sad = c.sad || 0;
  const id = 'hc' + (++_clip);
  let o = '';
  const dx = V === 'F' ? 0 : V === 'T' ? 14 : 0; // feature shift
  // back hair / hood / braid drawn first
  if (c.hair === 'scarf') {
    if (V === 'S') o += `<path d="M14,-72 Q-84,-74 -70,26 L-86,150 L-34,150 L-32,14 Q-4,-26 44,-52 Z" fill="${c.hairCol}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    else { const k = V === 'T' ? 4 : 0; o += `<path d="M${-86 + k},30 Q${-96 + k},-84 ${k},-88 Q${96 + k},-84 ${86 + k},30 L${92 + k},140 L${70 + k},140 L${68 + k},-4 L${-68 + k},-4 L${-70 + k},140 L${-92 + k},140 Z" fill="${c.hairCol}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`; }
  }
  if (c.hair === 'braid') {
    if (V === 'S') o += `<path d="M-46,10 Q-86,70 -70,150" fill="none" stroke="${O2}" stroke-width="${24 + 2 * LW}" stroke-linecap="round"/><path d="M-46,10 Q-86,70 -70,150" fill="none" stroke="${c.hairCol}" stroke-width="24" stroke-linecap="round"/>`;
    else { const sx = V === 'T' ? -1 : 0; o += `<path d="M${-70 + sx},14 Q${-100 + sx},80 ${-84 + sx},160" fill="none" stroke="${O2}" stroke-width="${24 + 2 * LW}" stroke-linecap="round"/><path d="M${-70 + sx},14 Q${-100 + sx},80 ${-84 + sx},160" fill="none" stroke="${c.hairCol}" stroke-width="24" stroke-linecap="round"/><circle cx="${-84 + sx}" cy="162" r="9" fill="#d94a3a" stroke="${O2}" stroke-width="3"/>`; }
  }
  // ears
  if (V === 'F') o += `<ellipse cx="-76" cy="6" rx="10" ry="17" fill="${skin}" stroke="${O2}" stroke-width="${LW}"/><ellipse cx="76" cy="6" rx="10" ry="17" fill="${skin}" stroke="${O2}" stroke-width="${LW}"/>`;
  if (V === 'T') o += `<ellipse cx="-72" cy="6" rx="10" ry="17" fill="${skin}" stroke="${O2}" stroke-width="${LW}"/>`;
  // head shape
  let shape;
  if (V === 'F') shape = `<rect x="-75" y="-68" width="150" height="136" rx="62" ry="58"/>`;
  else if (V === 'T') shape = `<rect x="-72" y="-68" width="148" height="136" rx="62" ry="58"/>`;
  else { o += `<path d="M56,-2 Q92,12 62,26 Z" fill="${skin}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`; shape = `<ellipse cx="0" cy="0" rx="64" ry="68"/>`; }
  o += `<defs><clipPath id="${id}">${shape}</clipPath></defs>`;
  o += shape.replace('/>', ` fill="${skin}" stroke="${O2}" stroke-width="${LW}"/>`);
  o += `<g clip-path="url(#${id})"><rect x="-100" y="34" width="200" height="40" fill="#c99a6e" opacity=".22"/></g>`;
  if (V === 'S') o += `<ellipse cx="-10" cy="6" rx="11" ry="17" fill="${skin}" stroke="${O2}" stroke-width="${LW}"/>`;
  // hair on top
  const hc = c.hairCol || '#2b1811';
  const style = c.hair || 'short';
  if (style === 'short' || style === 'braid' || style === 'cap') {
    const hh = style === 'braid' ? hc : hc;
    if (V === 'F') o += `<path d="M-76,-4 Q-86,-78 0,-82 Q86,-78 76,-4 Q64,-42 36,-48 Q0,-54 -36,-48 Q-64,-42 -76,-4 Z" fill="${hh}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    if (V === 'T') o += `<path d="M-72,-4 Q-82,-78 6,-82 Q86,-78 78,-2 Q68,-40 42,-46 Q8,-52 -38,-42 Q-64,-36 -72,-4 Z" fill="${hh}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    if (V === 'S') o += `<path d="M-64,6 Q-72,-72 6,-74 Q66,-70 64,-26 Q34,-54 8,-36 Q-18,-14 -22,28 Q-48,32 -64,6 Z" fill="${hh}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  }
  if (style === 'curly') {
    const pts = [[-66, -40], [-48, -66], [-20, -78], [14, -80], [44, -68], [66, -42], [-74, -10], [74, -10], [-34, -52], [0, -56], [34, -50]];
    pts.forEach(p => o += `<circle cx="${p[0] + (V === 'T' ? 6 : 0)}" cy="${p[1]}" r="24" fill="${hc}" stroke="${O2}" stroke-width="3"/>`);
    pts.slice(6).forEach(p => o += `<circle cx="${p[0] + (V === 'T' ? 6 : 0)}" cy="${p[1]}" r="21" fill="${hc}"/>`);
  }
  if (style === 'scarf') {
    // face opening edge on top (scarf front rim)
    const k = V === 'T' ? 4 : V === 'S' ? 14 : 0;
    o += `<path d="M${-78 + k},-6 Q${-84 + k},-78 ${k},-82 Q${84 + k},-78 ${78 + k},-6 Q${64 + k},-48 ${k},-50 Q${-64 + k},-48 ${-78 + k},-6 Z" fill="${hc}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  }
  if (c.cap) {
    const k = V === 'T' ? 8 : V === 'S' ? 4 : 0;
    o += `<path d="M${-66 + k},-26 Q${k},-110 ${66 + k},-26 Q${k},-44 ${-66 + k},-26 Z" fill="${c.cap}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/><path d="M${-48 + k},-46 Q${k},-70 ${48 + k},-46" fill="none" stroke="${O2}" stroke-width="2" opacity=".45"/>`;
  }
  // face features
  const E = c.eye || [0, 0]; // gaze offset
  const ep = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .78}" fill="#fff" stroke="${O2}" stroke-width="2.6"/><circle cx="${cx + E[0] * 4}" cy="${cy + E[1] * 3}" r="${rx * .46}" fill="#1a0f0a"/>`;
  const blink = c.blink || 0;
  const eyeSvg = (cx, cy, rx) => blink > .6 ? `<path d="M${cx - rx},${cy} Q${cx},${cy + 5} ${cx + rx},${cy}" stroke="${O2}" stroke-width="3" fill="none"/>` : ep(cx, cy, rx);
  const browSvg = (x1, x2, y, tilt) => `<path d="M${x1},${y + tilt} L${x2},${y - tilt}" stroke="${O2}" stroke-width="4" stroke-linecap="round"/>`;
  if (V === 'F') {
    o += eyeSvg(-34, -2, 11) + eyeSvg(34, -2, 11);
    o += browSvg(-50, -20, -24 - br * 5, 1 + sad * 4) + browSvg(20, 50, -24 - br * 5, -1 - sad * 4 + 0);
    o += `<path d="M2,-14 L-3,22 Q5,27 10,20" fill="none" stroke="${O2}" stroke-width="3" stroke-linecap="round"/>`;
  } else if (V === 'T') {
    o += eyeSvg(-16, -2, 10) + eyeSvg(46, -2, 11);
    o += browSvg(-30, -4, -24 - br * 5, 1 + sad * 4) + browSvg(32, 60, -24 - br * 5, -1 - sad * 4);
    o += `<path d="M16,-14 L11,22 Q19,27 25,20" fill="none" stroke="${O2}" stroke-width="3" stroke-linecap="round"/>`;
  } else {
    o += eyeSvg(38, -4, 10);
    o += browSvg(26, 52, -26 - br * 5, -1 - sad * 4);
  }
  if (c.glasses) {
    const ge = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="${V === 'S' ? 15 : 17}" fill="none" stroke="${O2}" stroke-width="2.6"/>`;
    if (V === 'F') o += ge(-34, -2) + ge(34, -2) + `<line x1="-17" y1="-2" x2="17" y2="-2" stroke="${O2}" stroke-width="2.6"/>`;
    if (V === 'T') o += ge(-16, -2) + ge(46, -2) + `<line x1="1" y1="-2" x2="29" y2="-2" stroke="${O2}" stroke-width="2.6"/>`;
    if (V === 'S') o += ge(38, -4) + `<line x1="23" y1="-4" x2="-6" y2="-2" stroke="${O2}" stroke-width="2.6"/>`;
  }
  const mx = V === 'F' ? 0 : V === 'T' ? 14 : 44;
  const my = 44;
  if (c.mustache) o += `<path d="M${mx - 28},${my - 6} Q${mx},${my - 20} ${mx + 28},${my - 6} Q${mx},${my - 2} ${mx - 28},${my - 6} Z" fill="${c.mustache}" stroke="${O2}" stroke-width="2.6"/>`;
  if (op > .08) o += `<ellipse cx="${mx}" cy="${my + 8}" rx="${V === 'S' ? 7 : 12}" ry="${6 + op * 10}" fill="#6b1d1d" stroke="${O2}" stroke-width="3"/>`;
  else {
    const w = V === 'S' ? 10 : 18;
    o += `<path d="M${mx - w},${my + 2 - sm * -0} Q${mx},${my + 4 + sm * 12} ${mx + w},${my + 2 - (sm < 0 ? -sm * 0 : 0)}" fill="none" stroke="${O2}" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  if (c.beard) {
    const k = V === 'S' ? 18 : V === 'T' ? 8 : 0;
    o += `<path d="M${-64 + k},20 Q${-62 + k},96 ${k},104 Q${62 + k},96 ${64 + k},20 Q${44 + k},62 ${k},60 Q${-44 + k},62 ${-64 + k},20 Z" fill="${c.beard}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  }
  if (c.wrinkles) o += `<path d="M-30,-44 Q0,-50 30,-44 M-26,-36 Q0,-42 26,-36" fill="none" stroke="${O2}" stroke-width="1.6" opacity=".5" transform="translate(${dx},0)"/>`;
  return o;
}
function char2(c) {
  const V = c.view || 'F', skin = c.skin || '#f6d2ad', top = c.top || '#e5492e', bot = c.bottom || '#37302f';
  const sit = !!c.sit;
  const hipY = sit ? -95 : -LEG;
  const shY = hipY - TH;
  const headCY = shY - NECK - 68;
  const hx = V === 'F' ? 0 : V === 'T' ? 4 : 6;
  let o = '';
  // --- legs / lower garment ---
  const kind = c.bottomType || 'shorts';
  const legCol = kind === 'trousers' ? bot : '#2a1810';
  const legW = kind === 'trousers' ? 17 : 7;
  const fx = V === 'S' ? 0 : V === 'T' ? 13 : 17;
  if (!sit) {
    if (kind !== 'long') {
      if (V === 'S') { o += limb2([0, hipY], [0, -8], legW, legCol); o += `<ellipse cx="14" cy="-5" rx="22" ry="7" fill="${legCol === '#2a1810' ? '#2a1810' : '#2a1810'}" stroke="${O2}" stroke-width="2"/>`; }
      else { for (const sx of [-1, 1]) { o += limb2([sx * fx, hipY], [sx * (fx + 2), -8], legW, legCol); o += `<ellipse cx="${sx * (fx + 4)}" cy="-5" rx="17" ry="6.5" fill="#2a1810" stroke="${O2}" stroke-width="2"/>`; } }
    }
  } else {
    // seated: shins down, thighs hidden by garment
    if (V === 'S') { o += limb2([0, hipY], [52, hipY + 4], legW + 8, legCol); o += limb2([52, hipY + 4], [54, -8], legW + 4, legCol); o += `<ellipse cx="68" cy="-5" rx="20" ry="7" fill="#2a1810"/>`; }
    else for (const sx of [-1, 1]) { o += limb2([sx * 20, hipY + 4], [sx * 24, -8], legW + 2, legCol); o += `<ellipse cx="${sx * 26}" cy="-5" rx="16" ry="6.5" fill="#2a1810"/>`; }
  }
  const tw = V === 'F' ? 38 : V === 'T' ? 34 : 24;
  const tx = V === 'T' ? 3 : 0;
  if (kind === 'shorts') o += `<path d="M${-tw - 4 + tx},${hipY - 12} L${tw + 4 + tx},${hipY - 12} L${tw + 8 + tx},${hipY + 36} L${-tw - 8 + tx},${hipY + 36} Z" fill="${bot}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  if (kind === 'trousers') o += `<path d="M${-tw - 4 + tx},${hipY - 12} L${tw + 4 + tx},${hipY - 12} L${tw + 6 + tx},${hipY + 22} L${-tw - 6 + tx},${hipY + 22} Z" fill="${bot}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  if (kind === 'long') {
    const bw = V === 'S' ? 34 : 54, bh = sit ? -6 : -16;
    o += `<path d="M${-tw - 4 + tx},${hipY - 12} L${tw + 4 + tx},${hipY - 12} L${bw + tx},${bh} L${-bw + tx},${bh} Z" fill="${bot}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    if (c.hem) o += `<path d="M${-bw + 2 + tx},${bh - 7} L${bw - 2 + tx},${bh - 7}" stroke="${c.hem}" stroke-width="7"/>`;
    if (c.check) for (let k = -3; k <= 3; k++) o += `<line x1="${k * 14 + tx}" y1="${hipY}" x2="${k * 16 + tx}" y2="${bh}" stroke="#fff" stroke-width="2" opacity=".5"/>`;
    // shoes peeking
    if (!sit) { if (V === 'S') o += `<ellipse cx="14" cy="-5" rx="22" ry="7" fill="#2a1810"/>`; else for (const sx of [-1, 1]) o += `<ellipse cx="${sx * 18 + tx}" cy="-5" rx="15" ry="6.5" fill="#2a1810"/>`; }
  }
  // --- torso ---
  o += `<path d="M${-tw + tx},${shY} L${tw + tx},${shY} L${tw + 4 + tx},${hipY} L${-tw - 4 + tx},${hipY} Z" fill="${top}" stroke="${O2}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  if (c.sash) o += `<path d="M${-tw + 4 + tx},${shY + 2} L${tw - 2 + tx},${hipY - 14} M${-tw + 14 + tx},${shY + 2} L${tw + 6 + tx},${hipY - 24}" stroke="${O2}" stroke-width="2.4" fill="none"/>`;
  if (c.collar) o += `<path d="M${-14 + tx},${shY} L${tx},${shY + 14} L${14 + tx},${shY}" fill="none" stroke="${O2}" stroke-width="2.6"/>`;
  o += `<rect x="${-9 + hx}" y="${shY - NECK - 2}" width="18" height="${NECK + 6}" fill="${skin}" stroke="${O2}" stroke-width="2.6"/>`;
  // --- arms (hanging, 2 segments) ---
  const sl = c.sleeve || top, aw = 15;
  const arm = (S, Hd) => { const E = [(S[0] + Hd[0]) / 2 + (c.elbow || 0), (S[1] + Hd[1]) / 2]; return limb2(S, E, aw, sl) + limb2(E, Hd, aw, sl) + `<circle cx="${Hd[0]}" cy="${Hd[1]}" r="9.5" fill="${skin}" stroke="${O2}" stroke-width="3"/>`; };
  const hY = sit ? hipY - 30 : hipY + 6;
  const H = c.hands || null;
  if (V === 'F') { o += arm([-tw - 2, shY + 10], H ? H[0] : [-tw - 8, hY]) + arm([tw + 2, shY + 10], H ? H[1] : [tw + 8, hY]); }
  if (V === 'T') { o += arm([-tw - 2 + tx, shY + 10], H ? H[0] : [-tw - 6 + tx, hY]) + arm([tw - 2 + tx, shY + 10], H ? H[1] : [tw + 4 + tx, hY]); }
  if (V === 'S') { o += arm([0, shY + 10], H ? H[0] : [8, hY]); }
  // --- head ---
  o += `<g transform="translate(${hx},${headCY}) scale(0.88)">${head2(c)}</g>`;
  return o;
}
