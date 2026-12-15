// sets/room.js — YOU's room at night: big window with a lit city skyline + moon, sofa, warm desk lamp.
import { E, V, mood, layer, rr, linGrad, glow, alpha, shade, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export function room(g, t, cam, o = {}) {
  const M = mood(o.mood || 'night'), GY = E.H * V(0.8, 0.68), CX = E.W / 2, shakeA = o.shake || 0;
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const wx = CX - V(420, 330), wy = GY - V(640, 900), ww = V(840, 660), wh = V(440, 520);
    FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 3, frame: shade(M.wall, -0.55), bar: 12 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky); g.fillRect(x, y, w, h);
      FX.stars(g, t, { area: [x, y, w, h * 0.5], count: 50, seed: 3 });
      FX.moon(g, x + w * 0.78, y + h * 0.22, 34);
      FX.skyline(g, { x: x - 40, y: y + h, w: w + 80, minH: h * 0.2, maxH: h * 0.62, color: alpha(shade(M.wall, -0.35), 0.95), windowColor: alpha(M.practical, 0.8), lit: 0.4, seed: 12 });
    });
    glow(g, CX + V(300, 200), GY - V(520, 760), 220, M.rim, 0.12);
  });
  layer(g, cam, 0.75, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 500, [shade(M.floor, 0.12), M.dark]); g.fillRect(-E.W, GY - 30, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 30, GY + 500, 'rgba(0,0,0,.25)', 0.07);
    FX.pool(g, CX, GY + 20, 520, 70, M.rim, 0.14);
    // desk + lamp on the right (warm practical)
    const lx = CX + V(640, 360); rr(g, lx - 140, GY - 150, 280, 18, 5); g.fillStyle = shade(M.wall, -0.5); g.fill();
    g.fillStyle = shade(M.wall, -0.55); g.fillRect(lx - 128, GY - 132, 14, 132); g.fillRect(lx + 114, GY - 132, 14, 132);
    g.strokeStyle = shade(M.wall, -0.6); g.lineWidth = 6; g.beginPath(); g.moveTo(lx + 60, GY - 150); g.lineTo(lx + 40, GY - 260); g.lineTo(lx + 90, GY - 300); g.stroke();
    glow(g, lx + 95, GY - 290, 160, M.practical, 0.55 + 0.03 * Math.sin(t * 7));
    FX.lightCone(g, lx + 95, GY - 290, { angle: Math.PI * 0.62, spread: 0.6, len: 420, color: M.practical, a: 0.16 });
    // a glass of water on the desk (ripples when the world shakes)
    rr(g, lx - 70, GY - 200, 34, 50, 4); g.fillStyle = alpha('#cfe0ff', 0.25); g.fill();
    if (shakeA) circle(g, lx - 53, GY - 186, 4 + shakeA * 6, alpha('#ffffff', 0.4));
  });
  return { GY, CX, M };
}
