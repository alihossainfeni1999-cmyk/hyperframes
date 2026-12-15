// 5-second static-camera test: first salary envelope handover (Bubu -> brother). Depends on engine.js
const BUBU = { x: 700, s: 1.0, headK: 1, skin: '#d9a273', hair: '#1b1210', top: '#3f8f86', bottom: '#2f5d9b', dupatta: '#f1e6cf', face: 1, braid: true, long: true, legs: '#d9a273' };
const BRO  = { x: 1230, s: 0.74, headK: 1.18, skin: '#e0ab7c', hair: '#1b1210', top: '#d9432f', bottom: '#27457a', face: -1, braid: false, long: false, legs: '#e0ab7c' };
const pos = (c) => { const hipY = FLOOR - 250 * c.s, shY = hipY - 190 * c.s; return { shY, headY: shY - 28 * c.s - 74 * c.s * (c.headK || 1) }; };
const bP = pos(BUBU), kP = pos(BRO);
const FACE_BUBU = [BUBU.x + 6, bP.headY], FACE_BRO = [BRO.x - 6, kP.headY];

function envelope(cx, cy, open, rot) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot || 0})">
    <rect x="-52" y="-34" width="104" height="68" rx="4" fill="#fbf8ef" stroke="${OUT}" stroke-width="5"/>
    ${open ? `<path d="M-52,-34 L0,-6 L52,-34" fill="#efe9d8" stroke="${OUT}" stroke-width="4"/>` : `<path d="M-52,-34 L0,8 L52,-34 Z" fill="#efe9d8" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`}
  </g>`;
}
function note(cx, cy, rot, col) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})"><rect x="-38" y="-17" width="76" height="34" rx="3" fill="${col || '#9ec2a2'}" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="0" r="8" fill="none" stroke="${OUT}" stroke-width="3" opacity=".6"/></g>`;
}
function background(t) {
  let o = `<defs><radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd37a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient></defs>`;
  o += `<rect width="${W}" height="${H}" fill="#6d5a4b"/>`;
  // corrugated tin wall
  for (let i = 0; i < 40; i++) o += `<rect x="${i * 50}" y="0" width="25" height="${FLOOR}" fill="${i % 2 ? '#7a6757' : '#665444'}"/>`;
  o += `<rect y="0" width="${W}" height="160" fill="#3d2f27" opacity=".55"/>`;
  // floor
  o += `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#4a3a2f"/>`;
  for (let i = 0; i < 12; i++) o += `<line x1="0" y1="${FLOOR + 14 + i * 20}" x2="${W}" y2="${FLOOR + 14 + i * 20}" stroke="#3a2c23" stroke-width="3"/>`;
  // window with night rain
  o += `<rect x="1500" y="230" width="230" height="260" fill="#1f2c3d" stroke="#2b1a12" stroke-width="10"/><line x1="1615" y1="230" x2="1615" y2="490" stroke="#2b1a12" stroke-width="8"/><line x1="1500" y1="360" x2="1730" y2="360" stroke="#2b1a12" stroke-width="8"/>`;
  for (let i = 0; i < 18; i++) { const rx = 1510 + (i * 37) % 210, ry = 240 + ((i * 53 + t * 420) % 240); o += `<line x1="${rx}" y1="${ry}" x2="${rx - 4}" y2="${ry + 22}" stroke="#9fb9d6" stroke-width="3" opacity=".7"/>`; }
  // wooden khat (bed) at back
  o += `<rect x="140" y="600" width="340" height="30" fill="#7b4a2a" stroke="${OUT}" stroke-width="6"/><rect x="156" y="630" width="20" height="${FLOOR - 630}" fill="#6a3f23" stroke="${OUT}" stroke-width="5"/><rect x="444" y="630" width="20" height="${FLOOR - 630}" fill="#6a3f23" stroke="${OUT}" stroke-width="5"/>`;
  // hurricane lamp on shelf + glow (gentle flicker)
  const fl = 1 + Math.sin(t * 13) * 0.03 + Math.sin(t * 7.3) * 0.02;
  o += `<rect x="900" y="300" width="260" height="16" fill="#6a3f23" stroke="${OUT}" stroke-width="5"/>`;
  o += `<ellipse cx="1030" cy="250" rx="${330 * fl}" ry="${300 * fl}" fill="url(#glow)"/>`;
  o += `<rect x="1005" y="240" width="50" height="60" rx="14" fill="#ffe7a6" stroke="${OUT}" stroke-width="5"/><rect x="1000" y="290" width="60" height="14" fill="#3a2a22" stroke="${OUT}" stroke-width="4"/>`;
  return o;
}
function sceneAt(t) {
  const blink = (t0) => { const d = Math.abs(t - t0); return d < 0.09 ? 1 - d / 0.09 : 0; };
  // --- hand tracks ---
  const bubuR = track([[0, [790, 560]], [0.7, [788, 520]], [1.6, [930, 512]], [2.25, [934, 514]], [3.0, [760, 600]], [4.0, [760, 670]]], t);
  const bubuL = track([[0, [640, 670]], [5, [642, 672]]], t);
  const broL  = track([[0, [1200, 640]], [0.9, [1196, 560]], [1.7, [1020, 520]], [2.2, [1018, 520]], [2.9, [1120, 625]], [5, [1120, 625]]], t);
  const stackPos = [1150, 612];
  // notes counting cycles: R hand goes stack -> pile 4 times between 3.2 and 4.3
  const pileX = 1262, pileY = 650;
  let broR;
  const cyc = 0.26;
  if (t < 2.7) broR = [1262, 640];
  else if (t < 3.1) broR = track([[2.7, [1262, 640]], [3.1, [1165, 612]]], t);
  else if (t < 3.1 + 4 * cyc) {
    const k = (t - 3.1) / cyc, i = Math.floor(k), ph = k - i;
    broR = ph < 0.5 ? track([[0, [1165, 612]], [0.5, [pileX - 10, pileY - 12]]], ph) : track([[0.5, [pileX - 10, pileY - 12]], [1, [1165, 612]]], ph);
  } else broR = track([[3.1 + 4 * cyc, [1165, 612]], [3.1 + 4 * cyc + 0.5, [1262, 640]]], t);
  const counted = t < 3.1 ? 0 : clamp(Math.floor(((t - 3.1) / cyc) + 0.5), 0, 4);
  // --- look targets ---
  const bubuEye = t < 2.3 ? track([[0, [900, 520]], [2.3, [970, 515]]], t) : FACE_BRO;
  const broEye = t < 0.5 ? [800, 520] : t < 2.7 ? track([[0.5, [820, 515]], [1.5, [975, 515]]], t) : t < 4.55 ? [1190, 640] : track([[4.55, [1190, 640]], [4.75, [FACE_BUBU[0], FACE_BUBU[1]]]], t);
  const breathe = Math.sin(t * 2.2) * 2.2;
  const bubu = Object.assign({}, BUBU, { handL: bubuL, handR: bubuR, eye: bubuEye, blink: blink(1.3) + blink(3.6), smile: t < 2.3 ? 0.25 : ease((t - 2.3) / 1.2) * 0.9 + 0.25, bob: breathe, headDip: t < 2.3 ? 0 : -2 * ease((t - 2.3)), brow: 0 });
  const bro = Object.assign({}, BRO, { handL: broL, handR: broR, eye: broEye, blink: blink(2.05) + blink(4.4), smile: t > 4.55 ? 0.1 : 0, bob: breathe * 0.8, headDip: t > 2.9 && t < 4.5 ? 10 * ease((t - 2.9) / 0.4) : (t >= 4.5 ? 10 * (1 - ease((t - 4.5) / 0.25)) : 0), open: 0 });
  let o = background(t);
  o += character(bubu) + character(bro);
  // --- props ---
  if (t < 2.2) {
    // envelope held between Bubu's hand and brother's hand
    const ex = t < 1.7 ? bubuR[0] + 38 : (bubuR[0] + broL[0]) / 2;
    const ey = t < 1.7 ? bubuR[1] - 6 : (bubuR[1] + broL[1]) / 2;
    o += envelope(ex, ey, false, -3);
    // fingers over envelope edges
    o += `<circle cx="${bubuR[0] + 4}" cy="${bubuR[1] - 2}" r="19" fill="${BUBU.skin}" stroke="${OUT}" stroke-width="5"/>`;
    if (t > 1.4) o += `<circle cx="${broL[0] - 4}" cy="${broL[1] - 2}" r="15" fill="${BRO.skin}" stroke="${OUT}" stroke-width="5"/>`;
  } else {
    const open = t > 2.7;
    o += envelope(broL[0] + 4, broL[1] + 8, open, -4);
    o += `<circle cx="${broL[0]}" cy="${broL[1]}" r="15" fill="${BRO.skin}" stroke="${OUT}" stroke-width="5"/>`;
    if (t > 2.9) { // stack of notes held in left hand above envelope
      const remain = 5 - counted;
      for (let i = 0; i < remain; i++) o += note(stackPos[0] + 2 - i * 2, stackPos[1] - i * 4, -4 + i, i % 2 ? '#a8c9ab' : '#9ec2a2');
    }
    for (let i = 0; i < counted; i++) o += note(pileX + i * 3, pileY - i * 6, 3 - i * 2, i % 2 ? '#c8b6d6' : '#bfa9cf');
    if (t > 2.9) o += `<circle cx="${broR[0]}" cy="${broR[1]}" r="15" fill="${BRO.skin}" stroke="${OUT}" stroke-width="5"/>`;
  }
  // vignette
  o += `<rect width="${W}" height="${H}" fill="url(#vig)" opacity="0"/>`;
  return o;
}
