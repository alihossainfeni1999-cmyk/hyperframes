import * as THREE from "three";

/**
 * Draws the "birthday memory" picture in code (no image files):
 * warm party light, balloons, a cake with candles, bokeh. Deterministic.
 */
export const makeMemoryTexture = () => {
  const W = 512;
  const H = 640;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#3b1d4f");
  bg.addColorStop(0.55, "#b8573a");
  bg.addColorStop(1, "#f4b25a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // bokeh party lights
  for (let i = 0; i < 40; i++) {
    const x = ((Math.sin(i * 91.7) + 1) / 2) * W;
    const y = ((Math.sin(i * 47.3) + 1) / 2) * H * 0.6;
    const r = 6 + ((Math.sin(i * 13.1) + 1) / 2) * 18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,230,170,0.55)");
    g.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // balloons
  const balloons: [number, number, string][] = [
    [110, 150, "#ffcf4a"],
    [170, 110, "#ff6b6b"],
    [370, 130, "#4fd1e8"],
    [430, 175, "#ffcf4a"],
  ];
  for (const [x, y, c] of balloons) {
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 48);
    ctx.quadraticCurveTo(x + 12, y + 120, x, y + 190);
    ctx.stroke();
    const g = ctx.createRadialGradient(x - 14, y - 16, 4, x, y, 52);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.25, c);
    g.addColorStop(1, "#5a2a1a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, 40, 50, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // table
  ctx.fillStyle = "#6b3420";
  ctx.fillRect(0, 520, W, 120);

  // cake: two tiers
  const tier = (x: number, y: number, w: number, h: number) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#fff4df");
    g.addColorStop(1, "#e8c9a0");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ff7fa0";
    for (let i = 0; i < w; i += 22) {
      ctx.beginPath();
      ctx.arc(x + i + 11, y, 11, 0, Math.PI);
      ctx.fill();
    }
  };
  tier(146, 430, 220, 95);
  tier(186, 360, 140, 72);

  // candles with flames
  for (let i = 0; i < 5; i++) {
    const x = 204 + i * 26;
    ctx.fillStyle = i % 2 ? "#4fd1e8" : "#ffcf4a";
    ctx.fillRect(x, 318, 9, 42);
    const f = ctx.createRadialGradient(x + 4, 306, 1, x + 4, 306, 22);
    f.addColorStop(0, "rgba(255,255,220,1)");
    f.addColorStop(0.3, "rgba(255,190,60,0.9)");
    f.addColorStop(1, "rgba(255,120,20,0)");
    ctx.fillStyle = f;
    ctx.beginPath();
    ctx.arc(x + 4, 306, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
