// shots/thumb.js — Law 9 thumbnail (9:16): Arjun wins the argument, Meera wins the project.
// Key content stays inside the centre 3:4 band (y ≈ 240–1680) so the Instagram grid crop still reads.
import { E, V, S, registerShot, mood, blurLayer, veil, seg, circle, ring, rr, poly, glow, alpha, shade, mix, text, FONTS } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { meeting, folder, speech, checkMark, crossMark } from '../sets/office.js';
import { ARJUN, MEERA } from '../cast.js';

const T = (g, str, x, y, size, color, o = {}) => text(g, str, x, y, { size, color, weight: 700, stroke: size * 0.16, strokeColor: '#120a06', glow: o.glow ?? 0, glowColor: o.glowColor });

registerShot('thumb', { draw(g) {
  const ui = S().ui, M = mood('dusk');
  blurLayer(g, 12, (g) => meeting(g, 0, { z: 1.0, x: -120, y: 0 }, { planP: 1, planCross: 1, chars: [] }));
  veil(g, '#0a0608', 0.5);
  // split: cold red left (the argument), warm gold right (the result)
  g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, E.W * 0.22, E.H * 0.6, 620, ui.accent, 0.22); glow(g, E.W * 0.8, E.H * 0.6, 620, ui.gold, 0.22); g.restore();
  // headline
  T(g, 'তর্কে জিতে', E.W / 2, E.H * 0.2, 132, '#f4efe6');
  T(g, 'হেরে গেল!', E.W / 2, E.H * 0.3, 176, '#ff5a3a', { glow: 30, glowColor: 'rgba(255,80,40,.6)' });
  // Arjun (left, angry, mid-argument)
  const ay = E.H * 0.62, r = 172;
  bigFace(g, E.W * 0.25, ay, r, { outfit: ARJUN, expr: 'smirk', look: [0.4, 0], rimColor: '#ff8a6a', rimSide: -1, blink: false });
  speech(g, E.W * 0.16, E.H * 0.44, 230, 140, ui.accent, { jag: true, str: '!!', ink: '#fff', size: 76, tail: [E.W * 0.22, E.H * 0.5] });
  crossMark(g, E.W * 0.25, ay + r * 1.42, 58, '#ff4a2a', 1);
  // Meera (right, calm, holding the win)
  bigFace(g, E.W * 0.75, ay, r, { outfit: MEERA, expr: 'smile', look: [-0.4, 0], rimColor: M.rim, rimSide: 1, blink: false });
  folder(g, E.W * 0.87, E.H * 0.45, 170, 0.12, { glowA: 0.5 });
  checkMark(g, E.W * 0.75, ay + r * 1.42, 64, '#7ad36a', 1);
  // VS divider
  circle(g, E.W / 2, ay, 64, '#120a06'); ring(g, E.W / 2, ay, 64, 6, ui.gold);
  text(g, 'VS', E.W / 2, ay + 4, { size: 58, color: ui.gold, font: FONTS.title, weight: 700 });
  // name labels
  T(g, 'অর্জুন', E.W * 0.25, ay + r * 2.0, 58, mix(ARJUN.color, '#ffffff', 0.3));
  T(g, 'মীরা', E.W * 0.75, ay + r * 2.0, 58, mix(MEERA.color, '#ffffff', 0.45));
  // LAW 9 tag
  rr(g, E.W / 2 - 120, E.H * 0.885 - 42, 240, 84, 42); g.fillStyle = '#120a06'; g.fill(); g.strokeStyle = ui.gold; g.lineWidth = 5; g.stroke();
  text(g, 'LAW 9', E.W / 2, E.H * 0.885 + 3, { size: 50, color: ui.gold, font: FONTS.title, weight: 700, spacing: 3 });
  FX.sparkle(g, E.W * 0.93, E.H * 0.41, 40, ui.gold, 0.9);
} });
