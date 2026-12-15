// Character model sheet in the bangla-cartoon-kit layout: name + notes | front · side · back | 3 expressions.
import { E, registerShot, text, FONTS, seg, alpha } from '/engine/core.js';
import { drawFigure, POSES } from '/engine/rig2d.js';
import { personFront, bigPerson } from '/engine/person2d.js';
import { RAHIM, KRISHOK, MAA, KHOKA, RICKSHAWALA, DOKANDAR } from '../cast.js';

const NOTES = new Map([
  [RAHIM, [['Early 30s, everyday look. Light-blue checked', 'shirt, navy trousers, sandals. The "you" (আপনি)', 'of the story.'], ['smile', 'shocked', 'sleepy']]],
  [KRISHOK, [['60s, sun-weathered, grey beard, bald crown.', 'Cream genji, green checked lungi, red', 'checked gamcha round the neck.'], ['happy', 'scared', 'determined']]],
  [MAA, [['Late 30s, warm and caring. Red saree with', 'gold border, green blouse, bun, bindi,', 'glass bangles.'], ['smile', 'surprised', 'worried']]],
  [KHOKA, [['9-11 years. White school shirt, green', 'shorts, blue backpack, white sneakers.', ''], ['joy', 'surprised', 'thinking']]],
  [RICKSHAWALA, [['Late 30s, lean and cheerful. Red checked', 'headband, olive shirt, blue checked lungi.', ''], ['happy', 'determined', 'shocked']]],
  [DOKANDAR, [['Late 30s, friendly tea-stall keeper.', 'Mustache, striped polo, green lungi, red', 'gamcha.'], ['smile', 'thinking', 'surprised']]],
]);
const LABEL = { smile: 'HAPPY', happy: 'HAPPY', joy: 'JOYFUL', shocked: 'SHOCKED', sleepy: 'RELAXED', scared: 'SCARED', determined: 'DETERMINED', surprised: 'SURPRISED', worried: 'WORRIED', thinking: 'THINKING' };

function page(g, list) {
  g.fillStyle = '#f7f5f0'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  const rowH = E.H / list.length;
  list.forEach((of, i) => {
    const y0 = i * rowH, base = y0 + rowH - 34, [notes, exprs] = NOTES.get(of);
    for (let k = 0; k < 7; k++) seg(g, [[700, y0 + 40 + k * (rowH - 60) / 6], [1360, y0 + 40 + k * (rowH - 60) / 6]], 1.2, 'rgba(0,0,0,.08)');
    if (i) seg(g, [[40, y0], [E.W - 40, y0]], 1.5, 'rgba(0,0,0,.12)');
    text(g, `${of.role} (${of.name})`, 60, y0 + 62, { size: 38, color: '#1a1410', font: FONTS.ui, weight: 900, align: 'left' });
    notes.forEach((ln, k) => text(g, ln, 60, y0 + 116 + k * 40, { size: 27, color: '#3a322a', font: FONTS.ui, weight: 800, align: 'left' }));
    const s = rowH / 330;
    personFront(g, 790, base, s, of, { expr: 'smile' });
    drawFigure(g, { x: 1030, y: base, s, facing: 1, outfit: of, pose: POSES.stand, expr: 'smile', rim: false, shadow: false });
    personFront(g, 1260, base, s, of, { view: 'back' });
    exprs.forEach((ex, k) => { const cx = 1490 + k * 158; bigPerson(g, cx, y0 + rowH * 0.38, 34 * s, of, { expr: ex });
      text(g, LABEL[ex] || ex.toUpperCase(), cx, base + 6, { size: 24, color: '#1a1410', font: FONTS.ui, weight: 900 }); });
  });
}
registerShot('p1', { draw(g) { page(g, [RAHIM, KRISHOK, MAA]); } });
registerShot('p2', { draw(g) { page(g, [KHOKA, RICKSHAWALA, DOKANDAR]); } });
