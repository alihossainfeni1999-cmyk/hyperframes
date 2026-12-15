// sets/common.js — shared helpers: Bengali digits, a stylised 2D Earth globe, an eastward arrow.
import { E, V, S, mood, circle, ring, glow, alpha, shade, mix, radGrad, linGrad, poly, seg, rng, text, FONTS } from '/engine/core.js';

const BN = '০১২৩৪৫৬৭৮৯';
export const bn = (v) => String(v).replace(/[0-9]/g, (d) => BN[+d]);

// continents: [lon (0..1 around the globe), lat (-1..1), w, h, seed]
const LAND = [[0.05, -0.35, 0.16, 0.42, 1], [0.12, 0.35, 0.10, 0.38, 2], [0.30, -0.45, 0.14, 0.25, 3], [0.33, 0.05, 0.12, 0.5, 4],
  [0.52, -0.42, 0.30, 0.32, 5], [0.62, -0.12, 0.09, 0.16, 6], [0.78, 0.42, 0.12, 0.16, 7], [0.90, -0.2, 0.06, 0.1, 8]];

// o: { rot (0..1 turns), sunDir (-1 = sun at left), ocean, land, ice, bulge, oceanPoles (0..1 water flows to poles), glowC }
export function globe(g, x, y, r, o = {}) {
  const { rot = 0, sunDir = -1, night = 0.72, bulge = 0, oceanPoles = 0, glowC = '#7fb8ff', ocean = '#1f4f8a', land = '#3f7a4a', ice = '#e8f0ff' } = o;
  const rx = r * (1 + bulge * 0.12), ry = r * (1 - bulge * 0.05);
  glow(g, x, y, r * 1.5, glowC, 0.35);
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.clip();
  // base: ocean (or bare land where water left)
  const dry = mix(land, '#b08a5a', 0.55);
  g.fillStyle = oceanPoles > 0 ? dry : ocean; g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  if (oceanPoles > 0) { // water gathers at the poles, a land belt around the equator
    const cap = ry * (0.25 + 0.5 * (1 - oceanPoles));
    g.fillStyle = ocean; g.fillRect(x - rx, y - ry, rx * 2, Math.max(0, ry - cap)); g.fillRect(x - rx, y + cap, rx * 2, Math.max(0, ry - cap));
  }
  // continents (orthographic-ish: x = sin(lon), squashed near the limb)
  for (const [lon, lat, w, h, sd] of LAND) {
    const a = ((lon + rot) % 1) * Math.PI * 2; const cx = Math.sin(a), front = Math.cos(a); if (front < -0.05) continue;
    const r1 = rng(sd); g.fillStyle = oceanPoles > 0 ? shade(dry, -0.12) : land; g.beginPath();
    for (let k = 0; k <= 14; k++) { const th = (k / 14) * Math.PI * 2, rr = 0.75 + r1() * 0.4; const px = x + (cx + Math.cos(th) * w * rr * Math.max(0.15, front)) * rx, py = y + (lat + Math.sin(th) * h * rr * 0.5) * ry; k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
  }
  // ice caps
  g.fillStyle = alpha(ice, 0.9); g.beginPath(); g.ellipse(x, y - ry, rx * 0.5, ry * 0.12, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, y + ry, rx * 0.55, ry * 0.13, 0, 0, Math.PI * 2); g.fill();
  // day/night terminator + limb shading
  g.fillStyle = linGrad(g, x + sunDir * rx, y, x - sunDir * rx, y, ['rgba(0,0,0,0)', 'rgba(0,0,0,0)', alpha('#05060f', night * 0.6), alpha('#05060f', night)]); g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  g.fillStyle = radGrad(g, x, y, r * 0.6, r * 1.05, ['rgba(0,0,0,0)', 'rgba(0,0,10,.45)']); g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  g.restore();
  // atmosphere rim on the sun side
  g.save(); g.lineWidth = r * 0.04; g.strokeStyle = alpha(glowC, 0.7); g.beginPath(); g.ellipse(x, y, rx, ry, 0, sunDir < 0 ? Math.PI * 0.55 : -Math.PI * 0.45, sunDir < 0 ? Math.PI * 1.45 : Math.PI * 0.45); g.stroke(); g.restore();
}

// curved spin arrow around a globe (west→east). k = 0..1 drawn, color
export function spinArrow(g, x, y, r, k = 1, color = S().ui.gold, w = 6) {
  if (k <= 0) return; const a0 = Math.PI * 0.85, a1 = a0 - Math.PI * 0.7 * k; g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.ellipse(x, y, r * 1.25, r * 0.32, 0, a0, a1, true); g.stroke();
  const ex = x + Math.cos(a1) * r * 1.25, ey = y + Math.sin(a1) * r * 0.32, ang = Math.atan2(-Math.cos(a1) * r * 0.32, Math.sin(a1) * r * 1.25);
  poly(g, [[ex + Math.cos(ang) * 22, ey + Math.sin(ang) * 22], [ex + Math.cos(ang + 2.4) * 18, ey + Math.sin(ang + 2.4) * 18], [ex + Math.cos(ang - 2.4) * 18, ey + Math.sin(ang - 2.4) * 18]], color);
  g.restore();
}

// big glowing "→ পূর্ব" arrow
export function eastArrow(g, x, y, len, a = 1, color = S().ui.gold) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; seg(g, [[x, y], [x + len, y]], 10, color); poly(g, [[x + len + 34, y], [x + len - 6, y - 26], [x + len - 6, y + 26]], color); glow(g, x + len, y, 90, color, 0.4);
  text(g, 'পূর্ব', x + len / 2, y - V(52, 60), { size: V(52, 60), color, font: FONTS.ui, weight: 800, glow: 16, glowColor: alpha(color, 0.6) }); g.restore();
}
