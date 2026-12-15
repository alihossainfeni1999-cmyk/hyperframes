// Shared 2D character + IK engine. Pure functions returning SVG markup. Used in browser (Chromium) for rendering.
const W = 1920, H = 1080, FLOOR = 880;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
// keyframe track: [[t, value], ...] value may be number or [x,y]
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      const k = ease((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? [lerp(v0[0], v1[0], k), lerp(v0[1], v1[1], k)] : lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}
// two-link IK: returns elbow point. bend = +1 / -1 chooses elbow side
function ik(S, T, L1, L2, bend, cx) {
  let dx = T[0] - S[0], dy = T[1] - S[1];
  const full = Math.hypot(dx, dy) || 1e-3;
  const d = clamp(full, 1e-3, L1 + L2 - 1);
  const a = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const pts = [1, -1].map(sg => { const ang = a + sg * Math.acos(cosA); return [S[0] + L1 * Math.cos(ang), S[1] + L1 * Math.sin(ang)]; });
  // natural elbow: prefer lower and outward (away from body centre cx)
  const score = E => E[1] + 0.8 * (Math.abs(E[0] - cx) - Math.abs(S[0] - cx));
  const E = score(pts[0]) >= score(pts[1]) ? pts[0] : pts[1];
  return { E, T: [S[0] + dx / full * d, S[1] + dy / full * d] };
}
const OUT = '#2b1a12';
function limb(P, Q, w, col) {
  return `<line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="${OUT}" stroke-width="${w + 8}" stroke-linecap="round"/>` +
         `<line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}
/* c: {x, s, headK, skin, hair, top, bottom, face(+1 right,-1 left), eye:[tx,ty] world look target, blink 0..1,
       smile -1..1, open 0..1, handL:[x,y], handR:[x,y] (L/R = screen left/right), bob, headDip, braid:boolean, sleeve}
*/
function character(c) {
  const s = c.s, x = c.x, f = c.face;
  const bob = c.bob || 0;
  const hipY = FLOOR - 250 * s;
  const shY = hipY - 190 * s + bob;
  const headR = 74 * s * (c.headK || 1);
  const hx = x + f * 4 * s, hy = shY - 28 * s - headR + (c.headDip || 0);
  let o = '';
  // shadow
  o += `<ellipse cx="${x}" cy="${FLOOR + 6}" rx="${110 * s}" ry="${16 * s}" fill="#000" opacity=".18"/>`;
  // legs
  const legW = 34 * s;
  o += limb([x - 26 * s, hipY], [x - 28 * s, FLOOR - 16], legW, c.legs || c.skin);
  o += limb([x + 26 * s, hipY], [x + 28 * s, FLOOR - 16], legW, c.legs || c.skin);
  o += `<ellipse cx="${x - 28 * s + f * 10 * s}" cy="${FLOOR - 4}" rx="${30 * s}" ry="${12 * s}" fill="#3a2a22" stroke="${OUT}" stroke-width="5"/>`;
  o += `<ellipse cx="${x + 28 * s + f * 10 * s}" cy="${FLOOR - 4}" rx="${30 * s}" ry="${12 * s}" fill="#3a2a22" stroke="${OUT}" stroke-width="5"/>`;
  // lower garment
  if (c.long) {
    o += `<path d="M${x - 62 * s},${hipY - 20 * s} L${x + 62 * s},${hipY - 20 * s} L${x + 74 * s},${FLOOR - 40 * s} L${x - 74 * s},${FLOOR - 40 * s} Z" fill="${c.bottom}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  } else {
    o += `<path d="M${x - 60 * s},${hipY - 24 * s} L${x + 60 * s},${hipY - 24 * s} L${x + 66 * s},${hipY + 70 * s} L${x - 66 * s},${hipY + 70 * s} Z" fill="${c.bottom}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  // braid behind (drawn before head/torso so it falls behind)
  if (c.braid) {
    const bx = x - f * 70 * s;
    o += `<path d="M${hx - f * 40 * s},${hy + 10 * s} Q${bx - f * 26 * s},${hy + 120 * s} ${bx - f * 6 * s},${shY + 150 * s}" stroke="${OUT}" stroke-width="${36 * s}" fill="none" stroke-linecap="round"/>` +
         `<path d="M${hx - f * 40 * s},${hy + 10 * s} Q${bx - f * 26 * s},${hy + 120 * s} ${bx - f * 6 * s},${shY + 150 * s}" stroke="${c.hair}" stroke-width="${26 * s}" fill="none" stroke-linecap="round"/>`;
  }
  // torso
  o += `<path d="M${x - 58 * s},${shY} Q${x},${shY - 14 * s} ${x + 58 * s},${shY} L${x + 66 * s},${hipY - 10 * s} L${x - 66 * s},${hipY - 10 * s} Z" fill="${c.top}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  if (c.dupatta) o += `<path d="M${x - 58 * s},${shY + 4} Q${x},${shY + 70 * s} ${x + 58 * s},${shY + 4} L${x + 50 * s},${shY + 20 * s} Q${x},${shY + 92 * s} ${x - 52 * s},${shY + 20 * s} Z" fill="${c.dupatta}" stroke="${OUT}" stroke-width="4"/>`;
  // neck
  o += `<rect x="${x - 17 * s}" y="${shY - 36 * s}" width="${34 * s}" height="${40 * s}" fill="${c.skin}" stroke="${OUT}" stroke-width="5"/>`;
  // head
  o += `<circle cx="${hx}" cy="${hy}" r="${headR}" fill="${c.skin}" stroke="${OUT}" stroke-width="6"/>`;
  // ear
  o += `<ellipse cx="${hx - f * headR * 0.92}" cy="${hy + 6 * s}" rx="${9 * s}" ry="${15 * s}" fill="${c.skin}" stroke="${OUT}" stroke-width="5"/>`;
  // hair cap
  o += `<path d="M${hx - headR - 1},${hy + 2} A${headR + 1},${headR + 1} 0 0 1 ${hx + headR + 1},${hy + 2} Q${hx + f * headR * 0.1},${hy - headR * 0.52} ${hx - f * headR * 0.55},${hy - headR * 0.2} Z" fill="${c.hair}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  // accessories
  if (c.cap) o += `<path d="M${hx - headR * 0.82},${hy - headR * 0.35} Q${hx},${hy - headR * 1.32} ${hx + headR * 0.82},${hy - headR * 0.35} Z" fill="${c.cap}" stroke="${OUT}" stroke-width="5"/>` + `<path d="M${hx - headR * 0.8},${hy - headR * 0.5} L${hx + headR * 0.8},${hy - headR * 0.5}" stroke="${OUT}" stroke-width="3" opacity=".5"/>`;
  if (c.beard) o += `<path d="M${hx - headR * 0.82},${hy + headR * 0.2} Q${hx - headR * 0.7},${hy + headR * 1.18} ${hx},${hy + headR * 1.28} Q${hx + headR * 0.7},${hy + headR * 1.18} ${hx + headR * 0.82},${hy + headR * 0.2} Q${hx + headR * 0.5},${hy + headR * 0.72} ${hx},${hy + headR * 0.66} Q${hx - headR * 0.5},${hy + headR * 0.72} ${hx - headR * 0.82},${hy + headR * 0.2} Z" fill="${c.beard}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  // eyes
  const ex = [hx - headR * 0.36 + f * headR * 0.12, hx + headR * 0.36 + f * headR * 0.12];
  const ey = hy + headR * 0.1;
  const er = headR * 0.2;
  for (const exx of ex) {
    const dx = (c.eye[0] - exx), dy = (c.eye[1] - ey), dd = Math.hypot(dx, dy) || 1;
    const px = exx + dx / dd * er * 0.42 * Math.min(1, dd / 80), py = ey + dy / dd * er * 0.42 * Math.min(1, dd / 80);
    const bl = c.blink || 0;
    o += `<ellipse cx="${exx}" cy="${ey}" rx="${er}" ry="${er * (1 - bl * .92)}" fill="#fff" stroke="${OUT}" stroke-width="4"/>`;
    if (bl < .7) o += `<circle cx="${px}" cy="${py}" r="${er * 0.5}" fill="#1a0f0a"/><circle cx="${px + er * .16}" cy="${py - er * .18}" r="${er * .14}" fill="#fff"/>`;
  }
  if (c.glasses) o += `<circle cx="${ex[0]}" cy="${ey}" r="${er * 1.7}" fill="none" stroke="${OUT}" stroke-width="5"/><circle cx="${ex[1]}" cy="${ey}" r="${er * 1.7}" fill="none" stroke="${OUT}" stroke-width="5"/><line x1="${ex[0] + er * 1.7}" y1="${ey}" x2="${ex[1] - er * 1.7}" y2="${ey}" stroke="${OUT}" stroke-width="5"/>`;
  if (c.mustache) o += `<path d="M${hx + f * headR * 0.12 - headR * 0.34},${hy + headR * 0.47} Q${hx + f * headR * 0.12},${hy + headR * 0.36} ${hx + f * headR * 0.12 + headR * 0.34},${hy + headR * 0.47} Q${hx + f * headR * 0.12},${hy + headR * 0.55} ${hx + f * headR * 0.12 - headR * 0.34},${hy + headR * 0.47} Z" fill="${c.mustache}" stroke="${OUT}" stroke-width="3"/>`;
  // brows
  const br = c.brow || 0; // -1 sad, +1 raised
  for (let i = 0; i < 2; i++) {
    const exx = ex[i], sgn = i === 0 ? -1 : 1;
    o += `<path d="M${exx - er * 1.1},${ey - er * 1.6 - br * 6 + sgn * (-br) * 0} Q${exx},${ey - er * 2.2 - br * 8} ${exx + er * 1.1},${ey - er * 1.6 - br * 6 + sgn * (c.sad || 0) * 6}" stroke="${OUT}" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;
  }
  // nose
  o += `<path d="M${hx + f * headR * 0.28},${hy + headR * 0.22} q${f * 9 * s},${14 * s} ${f * -2 * s},${18 * s}" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // mouth
  const mx = hx + f * headR * 0.12, my = hy + headR * 0.55, mw = headR * 0.3;
  const sm = c.smile || 0, op = c.open || 0;
  if (op > 0.08) o += `<ellipse cx="${mx}" cy="${my + 4}" rx="${mw * .55}" ry="${mw * .5 * op + 2}" fill="#6b1d1d" stroke="${OUT}" stroke-width="4"/>`;
  else o += `<path d="M${mx - mw},${my} Q${mx},${my + sm * 18 * s + 2} ${mx + mw},${my - sm * 3}" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // arms (drawn last, over torso); screen-left and screen-right
  const L1 = 118 * s, L2 = 112 * s, aw = 30 * s;
  const sL = [x - 58 * s, shY + 14 * s], sR = [x + 58 * s, shY + 14 * s];
  const aL = ik(sL, c.handL, L1, L2, -1, x), aR = ik(sR, c.handR, L1, L2, 1, x);
  const sleeve = c.sleeve || c.top;
  for (const [S, A] of [[sL, aL], [sR, aR]]) {
    o += limb(S, A.E, aw, sleeve);
    o += limb(A.E, A.T, aw * 0.8, c.skin);
    o += `<circle cx="${A.T[0]}" cy="${A.T[1]}" r="${19 * s}" fill="${c.skin}" stroke="${OUT}" stroke-width="5"/>`;
  }
  return o;
}
