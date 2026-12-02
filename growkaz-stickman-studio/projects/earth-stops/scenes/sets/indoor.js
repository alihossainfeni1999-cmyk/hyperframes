// sets/indoor.js — bus interior (warm, city sliding past the windows) and the lab (DOC's science room with a globe model).
import { E, V, mood, layer, rr, linGrad, glow, alpha, shade, seg, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { globe } from './common.js';

const ground = () => E.H * V(0.8, 0.68);

// o.speed: how fast the city slides past (px/s); o.lurch: 0..1 braking tilt
export function bus(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = ground(), CX = E.W / 2, sp = o.speed ?? 900;
  layer(g, cam, 0.3, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wy = GY - V(560, 820), wh = V(260, 340);
    for (let i = -2; i < 6; i++) {
      const wx = i * 460 - 60;
      FX.windowFrame(g, { x: wx, y: wy, w: 400, h: wh, cols: 1, frame: shade(M.wall, -0.5), bar: 10 }, (g, x, y, w, h) => {
        const m2 = mood('golden'); g.fillStyle = linGrad(g, 0, y, 0, y + h, m2.sky); g.fillRect(x, y, w, h);
        g.save(); g.translate(-((t * sp) % 1400), 0); FX.skyline(g, { x: x - 200, y: y + h, w: w + 3000, minH: h * 0.25, maxH: h * 0.8, color: alpha(shade(m2.wall, -0.2), 0.9), windowColor: alpha(m2.practical, 0.7), seed: 61 }); g.restore();
      });
    }
    seg(g, [[-E.W, GY - V(600, 880)], [E.W * 2, GY - V(600, 880)]], 8, shade(M.wall, -0.4));   // grab rail
    for (let x = -400; x < E.W + 400; x += 380) seg(g, [[x, GY - V(600, 880)], [x, GY]], 7, alpha('#d8d0c8', 0.5)); // poles
  });
  layer(g, cam, 0.8, (g) => { g.fillStyle = linGrad(g, 0, GY - 20, 0, GY + 400, [shade(M.floor, 0.08), M.dark]); g.fillRect(-E.W, GY - 20, E.W * 3, E.H * 2); FX.pool(g, CX, GY + 10, 600, 60, M.key, 0.15); });
  return { GY, CX, M };
}

export function lab(g, t, cam, o = {}) {
  const M = mood(o.mood || 'interiorWarm'), GY = ground(), CX = E.W / 2;
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wx = CX - V(760, 420), wy = GY - V(600, 900), ww = V(560, 420), wh = V(360, 400);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, frame: shade(M.wall, -0.55), bar: 10, blinds: 5 }, (g, x, y, w, h) => { const m2 = mood('dusk'); g.fillStyle = linGrad(g, 0, y, 0, y + h, m2.sky); g.fillRect(x, y, w, h); FX.sun(g, x + w * 0.5, y + h * 0.7, 45, '#fff3dc', m2.key, 4); FX.skyline(g, { x, y: y + h, w, maxH: h * 0.5, color: alpha(shade(m2.wall, -0.2), 0.8), windowColor: alpha(m2.practical, 0.7), seed: 8 }); });
    // wall chart: a sine-like "day length" graph
    const bx = CX + V(380, 120), by = GY - V(600, 1050); rr(g, bx, by, 300, 170, 10); g.fillStyle = '#1b1828'; g.fill();
    g.strokeStyle = '#cfc7dd'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(bx + 20 + i * 6.5, by + 120 - i * 1.6 - Math.sin(i * 0.6) * 6); g.stroke();
  });
  layer(g, cam, 0.75, (g) => {
    FX.counter(g, { x: CX - V(600, 520), y: GY - 40, w: V(1200, 1040), h: 120, color: shade(M.wall, -0.45), top: shade(M.wall, -0.2), doors: 8 });
    // globe model on a stand on the bench
    const gx = CX - V(330, 200), gy = GY - 280; seg(g, [[gx, gy + 70], [gx, gy + 120]], 8, '#2a2030'); rr(g, gx - 50, gy + 112, 100, 14, 6); g.fillStyle = '#2a2030'; g.fill();
    globe(g, gx, gy, 66, { rot: t * 0.05, sunDir: -1, night: 0.5 });
    g.fillStyle = linGrad(g, 0, GY - 40, 0, GY + 600, [shade(M.floor, 0.1), M.dark]); g.fillRect(-E.W, GY - 40, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 40, GY + 600, 'rgba(0,0,0,.2)', 0.07); FX.pool(g, CX, GY + 10, 420, 70, M.key, 0.22);
  });
  return { GY, CX, M };
}

// split world: left = scorching day desert, right = frozen night. o.split (0..1) wipes in the divide.
export function splitworld(g, t, cam, o = {}) {
  const GY = ground(), CX = E.W / 2, H = mood('golden'), N = mood('night'), split = o.split ?? 1, dx = CX;
  layer(g, cam, 0.2, (g) => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#c9602a', '#f2a04a', '#ffe0a0']); g.fillRect(-E.W, -E.H, dx + E.W, GY + E.H);
    FX.sun(g, dx - V(520, 300), GY - V(560, 900), V(110, 120), '#fff8e6', '#ffb050', 6);
    g.save(); g.beginPath(); g.rect(dx, -E.H, E.W * 2, GY + E.H); g.clip(); g.fillStyle = linGrad(g, 0, 0, 0, GY, N.sky); g.fillRect(dx, -E.H, E.W * 2, GY + E.H); FX.stars(g, t, { count: 90, seed: 22, area: [dx, 0, E.W - dx, GY * 0.8] }); FX.moon(g, dx + V(480, 300), GY - V(560, 900), 36); g.restore();
  });
  layer(g, cam, 0.7, (g) => {
    // left: cracked hot sand dunes with heat shimmer
    g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 500, ['#b86a32', '#5a2a14']); g.fillRect(-E.W, GY - 60, dx + E.W, E.H * 2);
    g.strokeStyle = alpha('#3a1a0c', 0.5); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); let x = -200 + i * 120, y = GY; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += 30 + (i * 7 + k * 13) % 25; y += 20 + (k * 11 + i) % 30; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 6; i++) { g.strokeStyle = alpha('#fff0c8', 0.12); g.lineWidth = 2; g.beginPath(); for (let x = -100; x < dx; x += 20) g.lineTo(x, GY - 120 - i * 40 + Math.sin(x * 0.03 + t * 4 + i) * 6); g.stroke(); }
    // right: ice sheet with icicles and snow
    g.save(); g.beginPath(); g.rect(dx, -E.H, E.W * 2, E.H * 3); g.clip();
    g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 500, ['#9fc0e8', '#24345a']); g.fillRect(dx, GY - 60, E.W, E.H * 2);
    for (let x = dx + 40; x < E.W + 100; x += 90) { g.fillStyle = alpha('#e8f4ff', 0.7); g.beginPath(); g.moveTo(x, GY - 60); g.lineTo(x + 20, GY - 60); g.lineTo(x + 10, GY - 60 + 30 + (x % 40)); g.closePath(); g.fill(); }
    FX.snow ? FX.snow(g, t, { area: [dx, 0, E.W - dx, E.H] }) : null; g.restore();
  });
  // the divide line
  g.save(); g.globalAlpha *= split; glow(g, dx, GY * 0.6, 300, '#ffffff', 0.12); seg(g, [[dx, -E.H], [dx, E.H * 2]], 3, alpha('#ffffff', 0.35)); g.restore();
  return { GY, CX, H, N };
}
