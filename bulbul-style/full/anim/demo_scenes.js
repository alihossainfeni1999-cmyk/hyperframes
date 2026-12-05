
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
scene(65.23, T0(0), (g) => {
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
    set(fade, { opacity: 0 });
  };
});
