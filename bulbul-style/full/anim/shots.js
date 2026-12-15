// Shots for lines 0..49 of the main story (after the demo opening).
const EAR = [74, -392];
const B = (lt, s) => blinkAmt(lt, s);
function clip(g, x, w) { const id = 'c' + Math.random().toString(36).slice(2, 9); const cp = el('clipPath', { id }, defs); el('rect', { x, y: 0, width: w, height: 1080 }, cp); return el('g', { 'clip-path': `url(#${id})` }, g); }
function split(g) { const L = clip(g, 0, 958), R = clip(g, 962, 958); el('rect', { x: 956, width: 8, height: 1080, fill: '#1E1A17' }, g); return [el('g', { transform: 'translate(-480,0)' }, L), el('g', { transform: 'translate(480,0)' }, R)]; }
function roomNight(c) { const r = nightRoom(c); return r; }
function villageDay(c, sky = G.daySky) { return village(c, sky); }

// ---------- line 0: SMS, 500 taka, restaurant bill ----------
shot(0, 0, 0.42, (g, D) => {
  const p = bigPhone(g); screenHeader(p.content, 'ঘর', 'মেসেজ');
  const m1 = smsBubble(p.content, -190, ['আম্মার জ্বর কমে না।', 'ডাক্তার দেখাইতে', 'টাকা লাগবো। পারলে', 'কিছু পাঠাইয়েন।']);
  return (lt) => { p.update(lt); set(m1, { opacity: ramp(lt, 0.6, 1) }); };
});
shot(0, 0.42, 0.6, (g, D) => {
  const p = bigPhone(g, { screen: '#EAF4EA' });
  el('circle', { cx: 0, cy: -80, r: 80, fill: '#5CB85C' }, p.content); el('path', { d: 'M-36,-80 L-8,-50 L40,-110', stroke: '#fff', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, p.content);
  txt(p.content, 0, 60, '৳৫০০', 76, '#2B3A22'); txt(p.content, 0, 130, 'টাকা পাঠানো হয়েছে', 30, '#4A5A44', 400);
  return (lt) => p.update(lt);
});
shot(0, 0.6, 1, (g, D) => {
  const c = layer(g); restaurant(c);
  const R = person('rafiq', c), M = person('mitu', c); table(c, 960, 700);
  const bill = el('g', { transform: 'translate(960,560)' }, c); const bi = el('g', {}, bill); el('rect', { x: -110, y: -70, width: 220, height: 140, rx: 10, fill: '#FBF8EE', stroke: '#3B302A', 'stroke-width': 4 }, bi); txt(bi, 0, -30, 'বিল', 30, '#3B302A', 400); txt(bi, 0, 20, '৳১২০০', 52, '#C0392B');
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 560);
    pose(R, { x: 560, y: 1000, mode: 'sit', chair: true, hands: { L: [-20, -250], R: [60, -260] }, look: [8, 0], blink: B(lt, 1), open: say(lt, 0.5, 2.5) * 0.6, smile: 0.8 });
    pose(M, { x: 1360, y: 1000, mode: 'sit', chair: true, hands: { L: [-60, -260], R: [20, -250] }, look: [-8, 0], tilt: -4, blink: B(lt, 2), open: say(lt, 2.0, 3.5) * 0.7, smile: 1 });
    set(bi, { transform: `scale(${Math.max(0.001, pop(lt, D - 3.2))})` }); };
});
// ---------- line 1: tea, rickshaw, empty desk ----------
shot(1, 0, 0.34, (g, D) => {
  const c = layer(g); dhakaStreet(c, 'eve');
  const stall = el('g', { transform: 'translate(1350,760)' }, c); el('rect', { x: -200, y: -300, width: 400, height: 300, fill: '#7A563C' }, stall); el('path', { d: 'M-240,-300 L240,-300 L200,-360 L-200,-360 Z', fill: '#C0392B' }, stall); el('rect', { x: -180, y: -160, width: 360, height: 30, fill: '#E9DCC4' }, stall); el('ellipse', { cx: -60, cy: -190, rx: 40, ry: 30, fill: '#9A958E' }, stall);
  const R = person('rafiq', c), M = person('mitu', c);
  const cup = (P) => { const g2 = el('g', {}, P.arms[1].prop); el('path', { d: 'M-14,-24 L14,-24 L10,8 L-10,8 Z', fill: '#F3EAD6' }, g2); };
  cup(R); cup(M);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 900, 600);
    pose(R, { x: 700, y: 950, hands: { R: [60, -300 - Math.max(0, Math.sin(lt * 1.3)) * 60], L: [-60, -170] }, look: [8, 0], blink: B(lt, 1), open: say(lt, 0.3, 2) * 0.6, smile: 0.7 });
    pose(M, { x: 980, y: 950, hands: { R: [40, -300], L: [-60, -170] }, look: [-8, 0], tilt: -3, blink: B(lt, 2), open: say(lt, 2.2, 4) * 0.7, smile: 1 }); };
});
shot(1, 0.34, 0.62, (g, D) => {
  const c = layer(g); const st = dhakaStreet(c, 'eve'); const bgc = c.children;
  const scroll = el('g', {}, c);
  const rk = rickshaw(c); const R = person('rafiq', c), M = person('mitu', c); const front = el('g', {}, c);
  el('rect', { x: 780, y: 760, width: 260, height: 70, rx: 14, fill: '#3E5C8A' }, front);
  return (lt) => { cam(c, lt, D, 1.0, 1.04, 960, 600);
    set(rk.g, { transform: `translate(${900 + Math.sin(lt * 0.8) * 10},880) scale(1.4)` }); rk.update(lt);
    const bob = Math.abs(Math.sin(lt * 6)) * 4;
    pose(R, { x: 820, y: 1000, s: 0.9, mode: 'sit', bob, hands: { L: [-40, -220], R: [40, -220] }, look: [6, 0], blink: B(lt, 3), open: say(lt, 0.4, 2.0) * 0.6, smile: 0.9 });
    pose(M, { x: 960, y: 1000, s: 0.9, mode: 'sit', bob, hands: { L: [-40, -220], R: [40, -220] }, look: [-6, 0], tilt: -6, blink: B(lt, 2), open: say(lt, 2.2, 3.5) * 0.7, smile: 1 }); };
});
shot(1, 0.62, 1, (g, D) => {
  const c = layer(g); const of = office(c); backDesk(c, 1300, 560);
  const chair = el('g', {}, c); el('rect', { x: 1420, y: 520, width: 120, height: 160, rx: 14, fill: '#5A4A3C' }, chair);
  el('rect', { x: 1260, y: 640, width: 440, height: 300, fill: '#7A563C' }, c);
  const R = person('rafiq', c); frontDesk(c, 450, 700); const ph = el('g', { transform: 'translate(1000,700)' }, c); el('rect', { x: -40, y: -14, width: 80, height: 22, rx: 6, fill: '#1E1E22' }, ph);
  const clock = el('g', { transform: 'translate(960,190)' }, c); el('circle', { r: 50, fill: '#E9DCC4', stroke: '#4E3F33', 'stroke-width': 7 }, clock); const hh = el('rect', { x: -4, y: -30, width: 8, height: 34, fill: '#2B2522' }, clock); const mh = el('rect', { x: -3, y: -42, width: 6, height: 46, fill: '#2B2522' }, clock);
  const q = caption(c, 'মিতু না আইলে দিনটা খালি খালি লাগতো', 960, 46);
  return (lt) => { of.update(lt); cam(c, lt, D, 1.0, 1.05, 960, 560);
    set(hh, { transform: `rotate(${lt * 30})` }); set(mh, { transform: `rotate(${lt * 360})` });
    pose(R, { x: 820, y: 960, mode: 'sit', hands: { L: [-40, -260], R: [30, -300] }, look: [10, 0], tilt: 5, blink: B(lt, 4), smile: -0.4, brow: 0.5 });
    q.show(0.6, D - 0.3, lt); };
});
// ---------- line 2: "তুমি এত ভালো কেন?" ----------
shot(2, 0, 1, (g, D) => {
  const c = layer(g); dhakaStreet(c, 'night');
  const bench = el('g', {}, c); el('rect', { x: 620, y: 760, width: 680, height: 30, fill: '#7A563C' }, bench); el('rect', { x: 640, y: 790, width: 20, height: 100, fill: '#5A402C' }, bench); el('rect', { x: 1260, y: 790, width: 20, height: 100, fill: '#5A402C' }, bench);
  const R = person('rafiq', c), M = person('mitu', c);
  const b = bubble(c, 1260, 300, 'তুমি এত ভালো কেন?', 48, 'bl'); const th = thought(c, 520, 260, 'আমি আসলেই ভালো!', 44);
  const lamp = el('circle', { cx: 960, cy: 300, r: 700, fill: G.lamp, opacity: 0.6 }, c);
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 560);
    pose(M, { x: 1100, y: 872, mode: 'sit', chair: 'none', hands: { L: [-60, -250], R: [30, -230] }, look: [-8, 0], tilt: -5, blink: B(lt, 2), open: say(lt, 0.3, 2.0) * 0.7, smile: 1 });
    pose(R, { x: 820, y: 872, mode: 'sit', chair: 'none', hands: { L: [-40, -220], R: [40, -220] }, look: [6, -2], tilt: 4, blink: B(lt, 1), smile: lt > 2.2 ? 1 : 0.5, blush: ramp(lt, 2, 3) * 0.6 });
    b.show(0.4, lt); th.show(4.2, lt); };
});
// ---------- line 3: salary lie + birthday phone ----------
shot(3, 0, 0.5, (g, D) => {
  const [Lg, Rg] = split(g);
  const vl = village(Lg, G.goldSky); const S = person('shirin', Lg); phoneProp(S.arms[1].prop, false);
  const of = office(Rg); const R = person('rafiq', Rg); phoneProp(R.arms[1].prop);
  const b = bubble(g, 1440, 200, 'এই মাসে বেতন দেরিতে হইবো...', 40, 'br');
  return (lt) => { of.update(lt);
    pose(S, { x: 960, y: 960, hands: { R: EAR, L: [-40, -220] }, look: [4, 0], blink: B(lt, 1), open: say(lt, 0.2, 1.6) * 0.6, smile: 0.2, brow: 0.3 });
    pose(R, { x: 960, y: 940, hands: { R: EAR, L: [-50, -210] }, look: [-4, 0], blink: B(lt, 3), open: say(lt, 1.8, D) * 0.8, smile: 0 });
    b.show(1.8, lt); };
});
shot(3, 0.5, 1, (g, D) => {
  const c = layer(g); restaurant(c); const M = person('mitu', c), R = person('rafiq', c);
  const cake = el('g', { transform: 'translate(960,690)' }, c); el('rect', { x: -260, y: 0, width: 520, height: 30, fill: '#E9DCC4' }, cake); el('rect', { x: -90, y: -80, width: 180, height: 80, rx: 12, fill: '#F1B5C0' }, cake); el('rect', { x: -90, y: -50, width: 180, height: 14, fill: '#FFFFFF' }, cake); const flames = [-40, 0, 40].map(x => { el('rect', { x: x - 4, y: -116, width: 8, height: 36, fill: '#3E5C8A' }, cake); return el('ellipse', { cx: x, cy: -126, rx: 6, ry: 11, fill: '#FFB43A' }, cake); });
  const box = el('g', {}, M.arms[0].prop); el('rect', { x: -40, y: -60, width: 80, height: 70, rx: 6, fill: '#3E5C8A' }, box); el('rect', { x: -6, y: -60, width: 12, height: 70, fill: '#E2B648' }, box);
  const balloons = el('g', {}, c); [[300, '#C0392B'], [380, '#E2B648'], [1560, '#3E5C8A']].forEach(([x, col]) => { el('line', { x1: x, y1: 380, x2: x + 20, y2: 700, stroke: '#3B302A', 'stroke-width': 2 }, balloons); el('ellipse', { cx: x, cy: 330, rx: 46, ry: 58, fill: col }, balloons); });
  const t1 = tag(c, 960, 140, 'মিতুর জন্মদিন', '#B35F6B'); const t2 = caption(c, 'নতুন মোবাইল = বেতনের অর্ধেক', 960, 44);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 560); flames.forEach((f, i) => set(f, { ry: 11 + Math.sin(lt * 20 + i) * 2 }));
    pose(R, { x: 640, y: 940, hands: { R: [90, -260], L: [-50, -200] }, look: [8, 0], blink: B(lt, 1), smile: 0.9 });
    pose(M, { x: 1280, y: 940, hands: { L: [-40, -280], R: [50, -280] }, look: [-6, 0], tilt: -5, blink: B(lt, 2), open: say(lt, 1, 2.5) * 0.6, smile: 1, blush: 0.5 });
    t1.show(0.3, lt); t2.show(D * 0.45, D - 0.2, lt); };
});
// ---------- line 4: earrings sold; wedding flashback ----------
shot(4, 0, 0.52, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#5E4838' }, c); el('circle', { cx: 960, cy: 540, r: 700, fill: G.lamp, opacity: 0.7 }, c);
  el('ellipse', { cx: 760, cy: 640, rx: 300, ry: 200, fill: C.skin }, c); el('path', { d: 'M520,640 Q560,520 700,500', stroke: C.skinD, 'stroke-width': 6, fill: 'none' }, c);
  const er = el('g', { transform: 'translate(760,600)' }, c); earrings(er);
  const tk = el('g', {}, c); taka(tk, 3);
  const q = caption(c, 'আম্মার ওষুধ, কানের দুল বেইচা', 960, 46);
  return (lt) => { cam(c, lt, D, 1.0, 1.1, 900, 600); const out = ramp(lt, 2.4, 3.4);
    set(er, { transform: `translate(${760 + out * 500},${600 - out * 60}) scale(${2.2 - out * 0.6})`, opacity: 1 - ramp(lt, 3.6, 4.2) });
    set(tk, { transform: `translate(${1300 - out * 500},${620}) scale(1.6)`, opacity: out });
    q.show(0.5, D - 0.2, lt); };
});
shot(4, 0.52, 1, (g, D) => {
  const c = layer(g); const v = villageDay(c, G.goldSky); festoon(c, 140);
  const A = person('amma', c), S = person('bride', c); const er = el('g', { transform: 'scale(0.4)' }, A.arms[1].prop); earrings(er);
  const sep = el('rect', { width: 1920, height: 1080, fill: '#C9A06A', opacity: 0.28 }, g); const t = tag(g, 960, 120, 'বিয়ার দিন', '#7A5A2E');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.08, 960, 560);
    pose(S, { x: 860, y: 940, hands: { L: [-30, -215], R: [30, -215] }, tilt: 5, look: [4, 4], blink: B(lt, 1), smile: 0.6, blush: 0.6 });
    pose(A, { x: 1120, y: 940, hands: { R: [-140 + Math.sin(lt * 2) * 6, -400], L: [-50, -220] }, look: [-8, 0], blink: B(lt, 2), smile: 0.9 });
    t.show(0.3, lt); };
});
// ---------- line 5: Amma notices ----------
shot(5, 0, 0.6, (g, D) => {
  const c = layer(g); const v = villageDay(c); const A = person('amma', c), S = person('shirin', c);
  const b1 = bubble(c, 1260, 230, 'বউ, তোর কানে দুল নাই ক্যান?', 44, 'bl'); const b2 = bubble(c, 620, 380, 'গরমে কান চুলকায়, খুইলা রাখছি।', 40, 'br');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(A, { x: 1120, y: 930, mode: 'sit', floor: 120, hands: { L: [-40, -220], R: [40, -220] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 0.6, 3.6) * 0.6, smile: 0, brow: 0.4 });
    pose(S, { x: 760, y: 940, hands: { R: [60, -380 + Math.sin(lt * 3) * 6], L: [-40, -220] }, look: [8, 0], tilt: -4, blink: B(lt, 1), open: say(lt, 4.4, 7.6) * 0.6, smile: lt > 4.2 ? 0.7 : 0.2 });
    b1.show(0.6, lt); b2.show(4.3, lt); };
});
shot(5, 0.6, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#B8875A' }, c); el('rect', { y: 700, width: 1920, height: 380, fill: '#A2744C' }, c);
  const A = person('amma', c); const q = caption(c, 'মায়েরা সব বুঝে, খালি সব কথা মুখে কয় না', 960, 44);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 400);
    pose(A, { x: 960, y: 1420, s: 2.4, hands: { L: [-60, -170], R: [60, -170] }, look: [4, 0], blink: B(lt, 2) * 0.6, smile: -0.1, brow: 0.6, tears: lt > 2 ? 0.5 : 0, tt: lt });
    q.show(D * 0.35, D - 0.2, lt); };
});
// ---------- line 6: Rafi's broken bag ----------
shot(6, 0, 0.55, (g, D) => {
  const c = layer(g); const v = villageDay(c); const K = person('rafi', c), S = person('shirin', c); phoneProp(K.arms[1].prop, false);
  const bag = el('g', {}, c); schoolBag(bag, '#B5432F');
  const books = [0, 1, 2].map(i => el('rect', { width: 50, height: 66, rx: 4, fill: ['#3E5C8A', '#2E7D5B', '#E2B648'][i] }, c));
  const b = bubble(c, 1340, 300, 'আব্বা, আমার ব্যাগের চেইন নষ্ট!', 42, 'bl');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.02, 1.08, 1000, 640);
    pose(S, { x: 740, y: 930, hands: { L: [-40, -220], R: [30, -230] }, look: [8, 2], blink: B(lt, 1), smile: 0.2 });
    pose(K, { x: 1060, y: 950, hands: { R: EAR, L: [-90, -200] }, look: [-4, 0], blink: B(lt, 3), open: say(lt, 0.6, 4) * 0.8, smile: -0.3, brow: 0.6, bob: Math.abs(Math.sin(lt * 4)) * 4 });
    set(bag, { transform: `translate(1000,800) scale(0.5) rotate(-10)` });
    books.forEach((bk, i) => { const f = ramp(lt, 1.4 + i * 0.3, 1.9 + i * 0.3); set(bk, { x: 960 + i * 40, y: 790 + f * 110, transform: `rotate(${f * (20 + i * 15)} ${985 + i * 40} ${823 + f * 110})` }); });
    b.show(0.6, lt); };
});
shot(6, 0.55, 1, (g, D) => {
  const c = layer(g); const room = roomNight(c); bed(c, 430, 1180, 650); el('ellipse', { cx: 520, cy: 655, rx: 80, ry: 30, fill: '#9EA2B8' }, c);
  const R = person('rafiq', c); phoneProp(R.arms[1].prop); el('rect', { x: 430, y: 652, width: 750, height: 58, rx: 14, fill: '#6D7392' }, c); tint(c, '#141B33', 0.22);
  const b = bubble(c, 1260, 300, 'ঈদে আইসা নতুন ব্যাগ কিনা দিমু।', 42, 'bl');
  return (lt) => { room.update(lt); cam(c, lt, D, 1.0, 1.08, 820, 560);
    pose(R, { x: 820, y: 865, mode: 'sit', floor: 235, hands: { R: EAR, L: [-30, -230] }, look: [4, 0], blink: B(lt, 1), open: say(lt, 0.2, D - 0.5) * 0.7, smile: 0.5 });
    b.show(0.3, lt); };
});
// ---------- line 7: Eid, didn't go ----------
shot(7, 0, 0.42, (g, D) => {
  const c = layer(g); const st = dhakaStreet(c, 'night'); crescent(c, 1500, 180, 70, '#2B3352'); festoon(c, 90);
  const R = person('rafiq', c); phoneProp(R.arms[1].prop); const t = tag(c, 960, 160, 'ঈদ মোবারক', '#2E7D5B');
  const b = bubble(c, 1260, 330, 'অফিসে ছুটি দেয় নাই।', 44, 'bl');
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 560);
    pose(R, { x: 960, y: 960, hands: { R: EAR, L: [-50, -210] }, look: [6, 0], blink: B(lt, 1), open: say(lt, 1.6, 3.4) * 0.8, smile: 0.3 });
    t.show(0.2, lt); b.show(1.6, lt); };
});
shot(7, 0.42, 1, (g, D) => {
  const c = layer(g); dhakaStreet(c, 'night'); festoon(c, 90); const R = person('rafiq', c), M = person('mitu', c);
  const sel = el('g', {}, c); el('line', { x1: 1600, y1: 500, x2: 1600, y2: 900, stroke: '#3B302A', 'stroke-width': 4 }, sel); [['#C0392B', -40, 0], ['#E2B648', 30, -30], ['#3E5C8A', 0, -70], ['#D9808A', 50, -100]].forEach(([col, dx, dy]) => el('ellipse', { cx: 1600 + dx, cy: 440 + dy, rx: 36, ry: 46, fill: col }, sel));
  const cp = caption(c, 'তিন দিনের ছুটি... মিতুর লগে', 960, 46);
  return (lt) => { cam(c, lt, D, 1.0, 1.04, 960, 560); const x = lerp(200, 1250, lt / D);
    pose(R, { x, y: 960, mode: 'walk', phase: lt * 8, bob: Math.abs(Math.sin(lt * 8)) * 6, hands: { R: [70, -210], L: [-60, -180] }, look: [8, 0], blink: B(lt, 1), smile: 0.9, open: say(lt, 1, 2.5) * 0.5 });
    pose(M, { x: x + 170, y: 960, mode: 'walk', phase: lt * 8 + 1, bob: Math.abs(Math.sin(lt * 8 + 1)) * 6, hands: { L: [-70, -210], R: [60, -180] }, look: [-6, 0], blink: B(lt, 2), smile: 1, open: say(lt, 3, 5) * 0.6 });
    cp.show(0.4, D - 0.2, lt); };
});
// ---------- line 8: Eid video call ignored; the photo ----------
shot(8, 0, 0.32, (g, D) => { const p = phoneCloseUp(g, { decline: 999 }); return (lt) => p.update(lt); });
shot(8, 0.32, 1, (g, D) => {
  el('rect', { width: 1920, height: 1080, fill: '#2A2522' }, g);
  const ph = el('g', { transform: 'translate(960,540) rotate(-2)' }, g); el('rect', { x: -720, y: -440, width: 1440, height: 880, fill: '#FBF8EE' }, ph);
  const inner = clip(ph, -0, 0); // placeholder
  const pic = el('g', {}, ph); const cpid = 'pic' + Math.random().toString(36).slice(2, 7); const cp = el('clipPath', { id: cpid }, defs); el('rect', { x: -690, y: -410, width: 1380, height: 760 }, cp);
  const pg = el('g', { 'clip-path': `url(#${cpid})` }, ph); const sc = el('g', { transform: 'translate(-960,-560)' }, pg);
  const v = village(sc, G.daySky); festoon(sc, 100); const A = person('amma', sc), K = person('rafi', sc); const bowl = el('g', { transform: 'scale(0.9)' }, K.arms[1].prop); semaiBowl(bowl);
  txt(ph, 0, 395, 'ঈদ মোবারক', 40, '#7A5A2E');
  return (lt) => { v.update(lt); set(ph, { transform: `translate(960,540) rotate(-2) scale(${0.8 + lt * 0.012})` });
    pose(A, { x: 1250, y: 900, s: 0.9, lean: -6, hands: { L: [-30, -220], R: [80, -330] }, look: [10, 0], blink: B(lt, 2), smile: -0.2, brow: 0.5 });
    pose(K, { x: 860, y: 960, hands: { R: [40, -280], L: [-60, -200] }, look: [0, 0], blink: B(lt, 1), smile: 0.6 }); };
});
// ---------- line 9: rickshaw arrives, phone into pocket ----------
shot(9, 0, 1, (g, D) => {
  const c = layer(g); dhakaStreet(c, 'day'); festoon(c, 90);
  const rk = rickshaw(c); const R = person('rafiq', c), M = person('mitu', c); const ph = phoneProp(R.arms[1].prop);
  const b = bubble(c, 1440, 280, 'এই, রিকশা আসছে!', 46, 'bl'); const q = caption(c, 'বুকের ঐ এক সেকেন্ডও পকেটে ঢুইকা গেলো', 960, 44);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 560);
    const pocket = ramp(lt, 7.0, 7.8);
    pose(R, { x: 800, y: 960, hands: { R: lt < 7 ? [40, -300] : [lerp(40, 46, pocket), lerp(-300, -190, pocket)], L: [-50, -200] }, tilt: lt < 4 ? 8 : 2, look: lt < 4 ? [2, 8] : [8, 0], blink: B(lt, 1), smile: lt < 4.5 ? -0.5 : 0.4, brow: lt < 4.5 ? 0.6 : 0 });
    set(ph, { opacity: 1 - ramp(lt, 7.6, 7.8) });
    pose(M, { x: 1260, y: 960, hands: { L: [-120, -330], R: [50, -190] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 4.2, 5.6) * 0.8, smile: 0.9 });
    set(rk.g, { transform: `translate(${lerp(2300, 1550, ramp(lt, 3.6, 5.5))},880) scale(1.1)` }); rk.update(lt * (lt < 5.5 ? 1 : 0));
    b.show(4.2, lt); q.show(8.3, D - 0.2, lt); };
});
// ---------- line 10: Amma's semai ----------
shot(10, 0, 0.46, (g, D) => {
  const [Lg, Rg] = split(g);
  const r = mudRoom(Lg); almirah(Lg, 700, 880); const A = person('amma', Lg); phoneProp(A.arms[1].prop, false); tint(Lg, '#1E1A2A', 0.28); lampGlow(Lg);
  dhakaStreet(Rg, 'night'); const R = person('rafiq', Rg); phoneProp(R.arms[1].prop);
  const b1 = bubble(g, 480, 200, 'তোর লাইগা সেমাই রাইখা দিছি।', 36, 'br'); const b2 = bubble(g, 1440, 260, 'খাইছি আম্মা।', 44, 'bl');
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.08 * Math.sin(lt * 23)) });
    pose(A, { x: 1000, y: 930, hands: { R: EAR, L: [-40, -220] }, look: [4, 0], blink: B(lt, 2), open: say(lt, 0.5, 5.5) * 0.6, smile: 0.7 });
    pose(R, { x: 960, y: 960, hands: { R: EAR, L: [-50, -210] }, look: [-4, 0], blink: B(lt, 1), open: say(lt, 6.0, D) * 0.8, smile: 0.2 });
    b1.show(1, lt); b2.show(6.0, lt); };
});
shot(10, 0.46, 0.7, (g, D) => {
  const c = layer(g); restaurant(c); const R = person('rafiq', c), M = person('mitu', c); table(c, 960, 700, 560, 'none');
  [[-140], [140]].forEach(([dx]) => { el('ellipse', { cx: 960 + dx, cy: 704, rx: 90, ry: 20, fill: '#fff' }, c); el('ellipse', { cx: 960 + dx, cy: 694, rx: 66, ry: 18, fill: '#E7B04A' }, c); for (let i = 0; i < 5; i++) el('circle', { cx: 940 + dx + i * 10, cy: 690 - (i % 2) * 6, r: 6, fill: '#B5432F' }, c); });
  const t = tag(c, 960, 160, 'বিরিয়ানি', '#B5432F');
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(R, { x: 560, y: 1000, mode: 'sit', chair: true, hands: { R: [80, -250 - Math.max(0, Math.sin(lt * 3)) * 40], L: [-20, -250] }, look: [6, 2], blink: B(lt, 1), smile: 0.8, open: Math.max(0, Math.sin(lt * 3)) * 0.4 });
    pose(M, { x: 1360, y: 1000, mode: 'sit', chair: true, hands: { L: [-80, -250], R: [20, -250] }, look: [-8, 0], blink: B(lt, 2), smile: 1, open: say(lt, 0.5, 2.0) * 0.5 });
    t.show(0.3, lt); };
});
shot(10, 0.7, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#2E241C' }, c);
  const a = el('g', { transform: 'translate(960,980) scale(2.4)' }, c); el('rect', { x: -130, y: -380, width: 260, height: 380, fill: '#7A563C' }, a); el('rect', { x: -120, y: -370, width: 240, height: 360, fill: '#3E2A1E' }, a); el('rect', { x: -120, y: -200, width: 240, height: 10, fill: '#7A563C' }, a);
  const bowl = el('g', { transform: 'translate(0,-205) scale(0.9)' }, a); semaiBowl(bowl, true);
  const flies = [0, 1].map(() => el('circle', { r: 4, fill: '#1A1A1A' }, c));
  const q = caption(c, 'আম্মার রাখা সেই সেমাই, আলমারিতেই নষ্ট হইছিলো', 120, 42);
  return (lt) => { cam(c, lt, D, 1.0, 1.1, 960, 520); flies.forEach((f, i) => set(f, { cx: 960 + Math.sin(lt * 3 + i * 2) * 80, cy: 420 + Math.cos(lt * 4 + i) * 40 })); q.show(0.3, D - 0.2, lt); };
});
// ---------- line 11: Amma tells Shirin to go ----------
shot(11, 0, 1, (g, D) => {
  const c = layer(g); const v = villageDay(c); const A = person('amma', c), S = person('shirin', c), K = person('rafi', c);
  const b = bubble(c, 1280, 240, 'রাফিরে নিয়া একবার ঢাকায় যা।', 44, 'bl');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.07, 960, 600);
    pose(A, { x: 1140, y: 930, hands: { L: [-110, -300 + Math.sin(lt * 2) * 10], R: [40, -220] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 1.6, D - 0.5) * 0.6, smile: 0.6 });
    pose(S, { x: 760, y: 940, hands: { L: [-30, -215], R: [30, -215] }, look: [8, 0], tilt: 4, blink: B(lt, 1), smile: 0.4, blush: 0.3 });
    pose(K, { x: 950, y: 960, hands: { L: [-60, -200], R: [60, -200] }, look: [0, -2], blink: B(lt, 3), smile: 0.8, bob: Math.abs(Math.sin(lt * 5)) * 6 });
    b.show(1.6, lt); };
});
// ---------- line 12: pitha at night; dawn bus ----------
shot(12, 0, 0.56, (g, D) => {
  const c = layer(g); const r = mudRoom(c); const ch = chula(c, 1000, 880); const S = person('shirin', c);
  const pan = el('g', {}, S.arms[1].prop); el('ellipse', { cx: 0, cy: 0, rx: 40, ry: 10, fill: '#2B2522' }, pan);
  const plate = el('g', { transform: 'translate(600,860)' }, c); el('ellipse', { rx: 110, ry: 24, fill: '#EDE6D6' }, plate); const rolls = []; for (let i = 0; i < 6; i++) rolls.push(el('rect', { x: -80 + (i % 3) * 52, y: -30 - Math.floor(i / 3) * 22, width: 48, height: 22, rx: 11, fill: '#E7C27A' }, plate));
  tint(c, '#1E1A2A', 0.3); const glow = el('circle', { cx: 1000, cy: 800, r: 600, fill: G.lamp, opacity: 0.8 }, c);
  const t = tag(c, 960, 140, 'পাটিসাপটা', '#9E4A3C');
  return (lt) => { ch.update(lt); set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.08, 900, 640);
    pose(S, { x: 1180, y: 900, mode: 'sit', floor: 130, hands: { R: [-150, -170 + Math.sin(lt * 2) * 10], L: [-120, -150] }, look: [-8, 6], tilt: -6, blink: B(lt, 1), smile: 0.4 });
    rolls.forEach((rl, i) => set(rl, { opacity: lt > i * (D / 7) ? 1 : 0 })); t.show(1, lt); };
});
shot(12, 0.56, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: G.duskSky }, c); el('circle', { cx: 1500, cy: 640, r: 70, fill: '#F6C27A' }, c);
  el('rect', { y: 640, width: 1920, height: 440, fill: '#8A8476' }, c); el('rect', { y: 760, width: 1920, height: 120, fill: '#5A5A5E' }, c);
  const bus = busExterior(c); const S = person('shirin', c), K = person('rafi', c); tiffin(S.arms[1].prop);
  return (lt) => { cam(c, lt, D, 1.0, 1.05, 960, 600); set(bus, { transform: 'translate(1150,860)' });
    const w = ramp(lt, 0.3, D - 1); const x = lerp(300, 820, w);
    pose(S, { x, y: 960, mode: w < 1 ? 'walk' : 'stand', phase: lt * 7, bob: w < 1 ? Math.abs(Math.sin(lt * 7)) * 5 : 0, hands: { R: [60, -200], L: [-70, -230] }, look: [8, 0], blink: B(lt, 1), smile: 0.5 });
    pose(K, { x: x - 130, y: 970, mode: w < 1 ? 'walk' : 'stand', phase: lt * 9, bob: w < 1 ? Math.abs(Math.sin(lt * 9)) * 6 : 0, hands: { R: [90, -280], L: [-60, -200] }, look: [8, 0], blink: B(lt, 3), smile: 1 }); };
});
// ---------- line 13: bus, "will Abba recognise me?" ----------
shot(13, 0, 1, (g, D) => {
  const c = layer(g); const bi = busInterior(c); busSeat(c, 960); const K = person('rafi', c), S = person('shirin', c); tiffin(S.arms[0].prop);
  el('rect', { x: 760, y: 820, width: 400, height: 260, fill: '#2E6E8E' }, c);
  const b = bubble(c, 520, 300, 'আব্বা কি আমারে চিনবো? আমি তো লম্বা হইছি!', 40, 'br');
  return (lt) => { bi.update(lt); cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(K, { x: 860, y: 1000, mode: 'sit', bob: Math.abs(Math.sin(lt * 8)) * 3, hands: { L: [-90, -330], R: [60, -220] }, look: [8, -2], blink: B(lt, 3), open: say(lt, 0.4, 5.5) * 0.8, smile: 1 });
    pose(S, { x: 1080, y: 1000, mode: 'sit', bob: Math.abs(Math.sin(lt * 8 + 1)) * 3, hands: { L: [-40, -220], R: [30, -220] }, look: [-8, 0], tilt: -5, blink: B(lt, 1), smile: lt > 6 ? 1 : 0.4 });
    b.show(0.4, lt); };
});
// ---------- line 14: Rafi's drawing ----------
shot(14, 0, 0.3, (g, D) => {
  const c = layer(g); const bi = busInterior(c); busSeat(c, 960); const K = person('rafi', c); const pap = el('g', {}, K.arms[1].prop); el('rect', { x: -50, y: -70, width: 100, height: 80, fill: '#FBF8EE', stroke: '#C8D8E8', 'stroke-width': 3 }, pap);
  return (lt) => { bi.update(lt); cam(c, lt, D, 1.05, 1.15, 960, 640);
    pose(K, { x: 960, y: 1000, mode: 'sit', hands: { R: [40, lerp(-200, -330, ramp(lt, 0.5, 2))], L: [-40, -260] }, look: [0, -4], blink: B(lt, 3), smile: 0.9 }); };
});
shot(14, 0.3, 1, (g, D) => {
  el('rect', { width: 1920, height: 1080, fill: '#3E5A6A' }, g); const p = kidDrawing(g);
  const b = bubble(g, 640, 120, 'তোমার আব্বা এত দূরে ক্যান?', 40, 'br'); const b2 = bubble(g, 1300, 980, 'আব্বা ঢাকায় চাকরি করে।', 40, 'bl');
  return (lt) => { set(p, { transform: `translate(${960 - lt * 6},540) rotate(-2) scale(${0.82 + lt * 0.01})` }); b.show(D * 0.55, lt); b2.show(D * 0.78, lt); };
});
// ---------- line 15: mess gate, landlady ----------
shot(15, 0, 1, (g, D) => {
  const c = layer(g); const mg = messGate(c); const Kh = person('khala', c), S = person('shirin', c), K = person('rafi', c), Gi = person('girl', c); tiffin(S.arms[1].prop);
  const b1 = bubble(c, 1360, 200, 'উনার তো প্রতি শুক্কুরবার মেহমান আসে। এক আপা।', 36, 'bl'); const b2 = bubble(c, 560, 330, 'আমি... উনার গ্রামের লোক।', 40, 'br');
  const t = tag(c, 1180, 470, 'বাড়িওয়ালি খালা', '#5E4270');
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(Kh, { x: 1180, y: 960, hands: { L: [-90, -300], R: [40, -210] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 0.8, D * 0.68) * 0.7, smile: 0.1, brow: 0.2 });
    pose(Gi, { x: 1340, y: 960, hands: { L: [-40, -200], R: [40, -200] }, look: [-6, 0], blink: B(lt, 4), smile: 0.5 });
    pose(S, { x: 700, y: 960, hands: { R: [60, -200], L: [-30, -230] }, look: [8, 0], blink: B(lt, 1), open: say(lt, D * 0.72, D - 0.5) * 0.5, smile: lt < D * 0.3 ? 0.5 : -0.3, brow: lt > D * 0.3 ? 0.6 : 0 });
    pose(K, { x: 540, y: 970, hands: { R: [80, -230], L: [-60, -200] }, look: [8, -2], blink: B(lt, 3), smile: 0.6 });
    t.show(0.4, lt); b1.show(0.9, lt); b2.show(D * 0.7, lt); };
});
// ---------- line 16: on the stairs with Mitu ----------
shot(16, 0, 1, (g, D) => {
  const c = layer(g); messGate(c); const R = person('rafiq', c), M = person('mitu', c); const S = person('shirin', c); tiffin(S.arms[1].prop);
  return (lt) => { const w = ramp(lt, 0, D * 0.6); const stop = lt > D * 0.62; cam(c, lt, D, 1.0, 1.12, 960, 600);
    const bx = lerp(1060, 960, w), by = lerp(560, 860, w);
    pose(R, { x: bx - 60, y: by, s: lerp(0.7, 0.85, w), mode: stop ? 'stand' : 'walk', phase: lt * 7, hands: { R: [60, -190], L: [-60, -190] }, look: stop ? [-8, 0] : [8, 0], blink: B(lt, 1), open: stop ? 0 : say(lt, 0.4, 3) * 0.5, smile: stop ? -0.6 : 0.9, brow: stop ? 0.9 : 0 });
    pose(M, { x: bx + 70, y: by, s: lerp(0.7, 0.85, w), mode: stop ? 'stand' : 'walk', phase: lt * 7 + 1.5, hands: { L: [-70, -190], R: [60, -190] }, look: stop ? [-8, 0] : [-6, 0], blink: B(lt, 2), open: stop ? 0 : say(lt, 2, 4.5) * 0.6, smile: stop ? 0 : 1 });
    pose(S, { x: 360, y: 980, s: 1.05, hands: { R: [60, -200], L: [-30, -230] }, look: [10, 0], blink: 0, smile: -0.2 }); };
});
// ---------- line 17: Shirin stares, gives tiffin ----------
shot(17, 0, 0.45, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#B9A586' }, c); const S = person('shirin', c);
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 420); pose(S, { x: 960, y: 1440, s: 2.5, hands: { L: [-60, -170], R: [60, -170] }, look: [6, 0], blink: lt > 3.5 ? B(lt, 1) : 0, smile: -0.1, brow: 0.3 }); };
});
shot(17, 0.45, 1, (g, D) => {
  const c = layer(g); messGate(c); const S = person('shirin', c), Gi = person('girl', c), Kh = person('khala', c); const tf = el('g', {}, c); tiffin(tf);
  const b = bubble(c, 760, 280, 'পিঠাগুলা খাইয়ো মা। নষ্ট কইরো না।', 42, 'bl');
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 640); const give = ramp(lt, 0.4, 1.4);
    pose(S, { x: 760, y: 960, hands: { R: [lerp(60, 170, give), lerp(-200, -240, give)], L: [-30, -220] }, look: [8, 4], tilt: 4, blink: B(lt, 1), open: say(lt, 1.6, D - 0.5) * 0.5, smile: 0.1 });
    pose(Gi, { x: 1060, y: 960, hands: { L: [-90, -270], R: [40, -200] }, look: [-6, -4], blink: B(lt, 4), smile: 0.5 });
    pose(Kh, { x: 1320, y: 960, hands: { L: [-40, -220], R: [40, -220] }, look: [-8, 0], blink: B(lt, 2), smile: -0.2, brow: 0.6 });
    const H = S.arms[1].H; const hx = 760 + H[0] * 0.95, hy = 960 + H[1] * 0.95; set(tf, { transform: `translate(${hx},${hy + 30})` });
    b.show(1.6, lt); };
});
// ---------- line 18: Rafi pulled away ----------
shot(18, 0, 1, (g, D) => {
  const c = layer(g); messGate(c); const R = person('rafiq', c), M = person('mitu', c), S = person('shirin', c), K = person('rafi', c);
  const b = bubble(c, 520, 300, 'চল আব্বা, বাস ছাইড়া দিবো।', 42, 'br'); const q = caption(c, 'আমি একটা পাও আগাই নাই', 960, 46);
  return (lt) => { cam(c, lt, D, 1.0, 1.04, 960, 600); const go = ramp(lt, 4, D - 1);
    pose(R, { x: 1180, y: 940, hands: { L: [-60, -170], R: [60, -170] }, look: [-8, 0], blink: B(lt, 1), smile: -0.5, brow: 0.8 });
    pose(M, { x: 1360, y: 940, hands: { L: [-60, -190], R: [60, -170] }, look: [-6, 0], blink: B(lt, 2), smile: 0 });
    const sx = lerp(760, 200, go);
    pose(S, { x: sx, y: 960, mode: go > 0 && go < 1 ? 'walk' : 'stand', phase: lt * 7, hands: { L: [-60, -200], R: [110, -240] }, look: [-6, 0], blink: B(lt, 1), open: say(lt, 2, 4) * 0.6, smile: -0.3 });
    const reach = lt < 4 ? Math.abs(Math.sin(lt * 3)) : 0.5;
    pose(K, { x: sx + 200, y: 970, lean: 10, mode: go > 0 && go < 1 ? 'walk' : 'stand', phase: lt * 9, hands: { R: [150, -340 - reach * 20], L: [-90, -230] }, look: [10, 0], blink: B(lt, 3), open: lt < 3 ? 0.5 : 0, smile: -0.6, brow: 0.8, tears: lt > 2 ? 0.6 : 0, tt: lt });
    b.show(2, lt); q.show(D - 4, D - 0.2, lt); };
});
// ---------- line 19: "who were they?"; cinema ----------
shot(19, 0, 0.38, (g, D) => {
  const c = layer(g); messGate(c); const R = person('rafiq', c), M = person('mitu', c);
  const b1 = bubble(c, 1300, 260, 'কে উনারা?', 48, 'bl'); const b2 = bubble(c, 640, 300, 'গ্রামের পরিচিত।', 46, 'br');
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 560);
    pose(M, { x: 1120, y: 950, hands: { L: [-60, -200], R: [60, -180] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 0.8, 2.4) * 0.7, smile: 0.2 });
    pose(R, { x: 820, y: 950, hands: { L: [-60, -170], R: [60, -170] }, look: [6, 0], blink: B(lt, 1), open: say(lt, 3, 4.8) * 0.6, smile: 0 });
    b1.show(0.8, lt); b2.show(3, lt); };
});
shot(19, 0.38, 1, (g, D) => {
  const c = layer(g); const cn = cinema(c); const R = person('rafiq', c), M = person('mitu', c); const ph = el('g', {}, R.arms[0].prop); el('rect', { x: -12, y: -22, width: 24, height: 44, rx: 5, fill: '#1E1E22' }, ph);
  const pop2 = el('g', { transform: 'translate(1050,800)' }, c); el('path', { d: 'M-34,0 L34,0 L26,-80 L-26,-80 Z', fill: '#C0392B' }, pop2); for (let i = 0; i < 5; i++) el('circle', { cx: -22 + i * 11, cy: -86, r: 12, fill: '#FBF3DA' }, pop2);
  tint(c, '#000', 0.25); const q = caption(c, 'মোবাইলটা একবারও বাজে নাই', 960, 46);
  return (lt) => { set(cn.scr, { fill: ['#9FB8D8', '#D8B89F', '#B8D89F', '#D89FB8'][Math.floor(lt / 1.3) % 4] }); cam(c, lt, D, 1.0, 1.08, 960, 640);
    pose(R, { x: 860, y: 1040, mode: 'sit', chair: true, hands: { L: [-30, -230], R: [60, -230] }, look: [0, -6], blink: B(lt, 1), smile: 0.7, open: Math.abs(Math.sin(lt)) < 0.2 ? 0.5 : 0 });
    pose(M, { x: 1100, y: 1040, mode: 'sit', chair: true, hands: { L: [-80, -240], R: [40, -220] }, look: [0, -6], tilt: -6, blink: B(lt, 2), smile: 1, open: Math.abs(Math.sin(lt * 1.2 + 1)) < 0.2 ? 0.6 : 0 });
    q.show(D * 0.45, D - 0.2, lt); };
});
// ---------- line 20: return bus "your Abba is busy" ----------
shot(20, 0, 1, (g, D) => {
  const c = layer(g); const bi = busInterior(c, '#E3A27A'); busSeat(c, 960); const K = person('rafi', c), S = person('shirin', c); el('rect', { x: 760, y: 820, width: 400, height: 260, fill: '#2E6E8E' }, c);
  tint(c, '#3A2240', 0.22);
  const b1 = bubble(c, 520, 260, 'আব্বা কথা কইলো না ক্যান?', 42, 'br'); const b2 = bubble(c, 1400, 320, 'তোমার আব্বা ব্যস্ত, বাবা।', 44, 'bl');
  return (lt) => { bi.update(lt); cam(c, lt, D, 1.0, 1.08, 960, 600);
    pose(K, { x: 860, y: 1000, mode: 'sit', hands: { L: [-40, -220], R: [70, -260] }, look: [8, -2], blink: B(lt, 3), open: say(lt, 0.5, 4.5) * 0.7, smile: -0.4, brow: 0.6 });
    pose(S, { x: 1080, y: 1000, mode: 'sit', hands: { L: [-40, -220], R: [30, -220] }, look: lt < 4.8 ? [-6, 0] : [-12, 0], tilt: -8, blink: B(lt, 1), open: say(lt, 5, 7.5) * 0.5, smile: -0.3, tears: lt > 7 ? 0.6 : 0, tt: lt });
    b1.show(0.5, lt); b2.show(5, lt); };
});
// ---------- line 21: Shirin crying on prayer mat; Amma calls ----------
shot(21, 0, 0.42, (g, D) => {
  const c = layer(g); const r = mudRoom(c); prayerMat(c, 900, 880); const S = person('shirin', c); tint(c, '#1E1A2A', 0.35); const lg = lampGlow(c);
  const A = person('amma', c);
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.1, 900, 640);
    pose(S, { x: 900, y: 950, mode: 'sit', floor: 70, hands: { L: [-30, -360], R: [30, -360] }, tilt: 10, look: [0, 8], closed: true, smile: -0.7, brow: 0.9, tears: 1, tt: lt });
    pose(A, { x: 300, y: 920, s: 0.9, hands: { L: [40, -260], R: [60, -330] }, look: [10, 0], blink: B(lt, 2), smile: -0.5, brow: 0.8 }); };
});
shot(21, 0.42, 1, (g, D) => {
  const [Lg, Rg] = split(g);
  const r = mudRoom(Lg); const A = person('amma', Lg); phoneProp(A.arms[1].prop, false); tint(Lg, '#1E1A2A', 0.3); lampGlow(Lg);
  const room = nightRoom(Rg); bed(Rg, 430, 1180, 650); const R = person('rafiq', Rg); phoneProp(R.arms[1].prop); tint(Rg, '#141B33', 0.22);
  const b1 = bubble(g, 480, 180, 'বাপ, তুই কী করছস?', 42, 'br'); const b2 = bubble(g, 1440, 220, 'কিছু না আম্মা, ঘুমাও।', 42, 'bl');
  return (lt) => { room.update(lt);
    pose(A, { x: 960, y: 930, hands: { R: EAR, L: [-40, -220] }, look: [4, 0], blink: B(lt, 2), open: say(lt, 0.3, D * 0.6) * 0.6, smile: -0.5, brow: 0.8 });
    pose(R, { x: 1000, y: 628, rot: -90, hands: { R: EAR, L: [-24, -285] }, blink: B(lt, 1), open: say(lt, D * 0.62, D - 0.6) * 0.6, smile: -0.1 });
    b1.show(0.5, lt); b2.show(D * 0.62, lt); };
});
// ---------- line 22: Rafiq relaxed; Shirin silent ----------
shot(22, 0, 0.5, (g, D) => {
  const c = layer(g); const room = roomNight(c); bed(c, 430, 1180, 650); el('ellipse', { cx: 600, cy: 648, rx: 96, ry: 34, fill: '#9EA2B8' }, c);
  const R = person('rafiq', c); const cup = el('g', {}, R.arms[1].prop); el('path', { d: 'M-16,-24 L16,-24 L12,10 L-12,10 Z', fill: '#F3EAD6' }, cup);
  tint(c, '#141B33', 0.2); const q = caption(c, 'ভাবছিলাম, ঝামেলা শেষ', 960, 46);
  return (lt) => { room.update(lt); cam(c, lt, D, 1.0, 1.05, 820, 560);
    pose(R, { x: 1000, y: 628, rot: -90, hands: { R: [40, -300], L: [-24, -285] }, blink: B(lt, 1), smile: 0.6 }); q.show(0.4, D - 0.2, lt); };
});
shot(22, 0.5, 1, (g, D) => {
  const c = layer(g); const v = village(c, G.duskSky); const S = person('shirin', c); const dark = tint(c, '#2A1E3A', 0.2);
  const q = caption(c, 'যেই মানুষ চিল্লায় না, সে ভিতরে ভিতরে চুপ হইয়া যায়', 960, 42);
  return (lt) => { v.update(lt); set(v.sun, { opacity: 1, cx: 1500, cy: 600, fill: '#F2A65E' }); cam(c, lt, D, 1.0, 1.12, 1200, 700);
    pose(S, { x: 1280, y: 860, mode: 'sit', floor: 120, hands: { L: [-30, -150], R: [30, -150] }, tilt: 6, look: [6, 4], blink: B(lt, 1) * 0.5, smile: -0.4 }); q.show(0.4, D - 0.2, lt); };
});
// ---------- line 23: Mitu's wedding fixed ----------
shot(23, 0, 1, (g, D) => {
  const c = layer(g); const of = office(c); const R = person('rafiq', c); frontDesk(c, 450, 700); const M = person('mituBride', c);
  const mh = el('g', {}, M.arms[0].prop); for (let i = 0; i < 4; i++) el('circle', { cx: -6 + i * 4, cy: -4 + (i % 2) * 6, r: 3, fill: '#5A2A14' }, mh);
  const b1 = bubble(c, 1320, 220, 'আমার বিয়া ঠিক হইছে!', 46, 'bl'); const b2 = bubble(c, 620, 340, 'আর আমি?', 50, 'br');
  return (lt) => { of.update(lt); cam(c, lt, D, 1.0, 1.07, 900, 560);
    pose(M, { x: 1080, y: 930, hands: { L: [-90, -330], R: [90, -330] }, look: [-8, 0], blink: B(lt, 2), open: say(lt, 1.4, 6.4) * 0.7, smile: 1 });
    const shock = lt > 4;
    pose(R, { x: 760, y: 960, mode: 'sit', hands: { L: [-40, -255], R: [40, -255] }, look: [8, 0], blink: B(lt, 1), open: say(lt, D - 2.6, D - 0.6) * 0.5, smile: shock ? -0.4 : 0.6, brow: shock ? 0.8 : 0 });
    b1.show(1.4, lt); b2.show(D - 2.6, lt); };
});
// ---------- line 24: "Rafiq bhai" ----------
shot(24, 0, 0.62, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#DCCDB0' }, c); const M = person('mituBride', c);
  const b = bubble(c, 1320, 280, 'তুমি তো বিবাহিত, রফিক ভাই।', 44, 'bl');
  return (lt) => { cam(c, lt, D, 1.0, 1.05, 960, 420); pose(M, { x: 860, y: 1440, s: 2.4, hands: { L: [-60, -170], R: [60, -170] }, look: [8, 0], blink: B(lt, 2), open: say(lt, 0.3, D * 0.6) * 0.7, smile: 0.1, brow: 0.4 }); b.show(0.3, lt); };
});
shot(24, 0.62, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#1E1A17' }, c); const R = person('rafiqSad', c);
  const big = el('g', { opacity: 0 }, c); txt(big, 960, 220, '"রফিক ভাই"', 110, '#E9DCC4');
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 520); pose(R, { x: 960, y: 1460, s: 2.3, hands: { L: [-60, -170], R: [60, -170] }, look: [0, 0], blink: 0, smile: -0.5, brow: 1, open: 0.15 }); set(big, { opacity: ramp(lt, 0.3, 0.8), transform: `scale(${1 + lt * 0.01}) translate(${-lt * 9},${-lt * 2})` }); };
});
// ---------- line 25: first number / second number ----------
shot(25, 0, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#2A2633' }, c);
  const card = (x, name, num, col, icon) => { const k = el('g', { transform: `translate(${x},460)`, opacity: 0 }, c); el('rect', { x: -260, y: -200, width: 520, height: 400, rx: 36, fill: '#F3EAD6' }, k); el('circle', { cx: 0, cy: -60, r: 80, fill: col }, k); txt(k, 0, -60, icon, 70, '#fff'); txt(k, 0, 80, name, 56, '#3B302A'); const n = el('g', { transform: 'translate(200,-170)' }, k); el('circle', { r: 56, fill: '#C0392B' }, n); txt(n, 0, 2, num, 60, '#fff'); return k; };
  const k1 = card(560, 'মিতু', '২', '#D9808A', 'ম'), k2 = card(1360, 'ঘর', '১', '#9E4A3C', 'ঘ');
  const q = caption(c, 'যে আমারে প্রথম নম্বরে রাখছিলো, তারে আমি কোনোদিন প্রথম নম্বরে রাখি নাই', 900, 36);
  return (lt) => { set(k1, { opacity: ramp(lt, 0.3, 0.8) }); set(k2, { opacity: ramp(lt, D * 0.45, D * 0.45 + 0.5) }); q.show(D * 0.55, D - 0.2, lt); };
});
// ---------- line 26: calling Mitu, busy ----------
shot(26, 0, 0.72, (g, D) => {
  const p = bigPhone(g); screenHeader(p.content, 'মিতু', 'কল করা হচ্ছে...');
  const msg = el('g', { opacity: 0 }, p.content); el('rect', { x: -140, y: -60, width: 280, height: 190, rx: 20, fill: '#2B3A52' }, msg); txt(msg, 0, -20, 'আপনি যে নম্বরে', 26, '#E9DCC4', 400); txt(msg, 0, 16, 'কল করেছেন, তা এই', 26, '#E9DCC4', 400); txt(msg, 0, 52, 'মুহূর্তে', 26, '#E9DCC4', 400); txt(msg, 0, 96, 'ব্যস্ত আছে', 38, '#FF8A80');
  const cnt = counter(g, 1560, 200, 'কল', '#FF8A80');
  return (lt) => { p.update(lt); set(msg, { opacity: ramp(lt, 3.5, 4) }); cnt.update(lt, 1, 5.5, 1, 10); };
});
shot(26, 0.72, 1, (g, D) => {
  el('rect', { width: 1920, height: 1080, fill: '#141018' }, g); const t = el('g', {}, g); txt(t, 960, 540, 'ব্যস্ত', 220, '#FF8A80'); const t2 = txt(g, 960, 760, 'প্রথমবার অন্যের মুখ থেইকা শুনলাম', 48, '#E9DCC4', 400);
  return (lt) => { set(t, { opacity: ramp(lt, 0, 0.4), transform: `translate(960,540) scale(${1 + lt * 0.03}) translate(-960,-540)` }); set(t2, { opacity: ramp(lt, 1.2, 1.8) }); };
});
// ---------- line 27: phone off under pillow ----------
shot(27, 0, 1, (g, D) => {
  const c = layer(g); const room = roomNight(c); bed(c, 430, 1180, 650); const pil = el('ellipse', { cx: 600, cy: 648, rx: 96, ry: 34, fill: '#9EA2B8' }, c);
  const R = person('rafiq', c); const ph = el('g', {}, R.arms[1].prop); el('rect', { x: -12, y: -24, width: 24, height: 44, rx: 5, fill: '#1E1E22' }, ph); const scr = el('rect', { x: -9, y: -20, width: 18, height: 34, rx: 3, fill: '#9FC6F0' }, ph);
  el('ellipse', { cx: 600, cy: 640, rx: 96, ry: 30, fill: '#9EA2B8', opacity: 0 }, c);
  const dark = tint(c, '#05070F', 0.2); const q = caption(c, 'দুনিয়া একদিন আমারে ছাড়া চলুক', 960, 46);
  return (lt) => { room.update(lt); cam(c, lt, D, 1.0, 1.08, 820, 560);
    const hide = ramp(lt, 3.2, 4.4);
    set(scr, { fill: lt > 2.4 ? '#1E2A3A' : '#9FC6F0' });
    pose(R, { x: 1000, y: 628, rot: -90, hands: { R: [lerp(60, 30, hide), lerp(-330, -420, hide)], L: [-24, -285] }, blink: B(lt, 1), smile: -0.6, brow: 0.8 });
    set(ph, { opacity: 1 - ramp(lt, 4.2, 4.5) });
    set(dark, { opacity: 0.2 + ramp(lt, 5, 7) * 0.5 }); q.show(5, D - 0.2, lt); };
});
// ---------- line 28: Amma breathless; 23 calls ----------
shot(28, 0, 1, (g, D) => {
  const c = layer(g); const r = mudRoom(c); chouki(c, 640, 1340, 700); el('ellipse', { cx: 860, cy: 676, rx: 90, ry: 30, fill: '#D8CBB0' }, c);
  const A = person('amma', c); el('path', { d: 'M915,610 Q1100,570 1300,620 L1310,702 L910,702 Z', fill: '#9E4A3C' }, c);
  const S = person('shirin', c); phoneProp(S.arms[1].prop, true); tint(c, '#1E1A2A', 0.34); const lg = lampGlow(c);
  const inset = el('g', { transform: 'translate(1640,300)', opacity: 0 }, c); el('rect', { x: -170, y: -90, width: 340, height: 180, rx: 24, fill: '#1A2236' }, inset); txt(inset, 0, -30, 'রফিক', 36, '#fff'); txt(inset, 0, 30, 'মোবাইল বন্ধ', 34, '#FF8A80', 400);
  const cnt = counter(c, 300, 200, 'কল', '#FF8A80');
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.08, 1000, 600);
    const br = Math.sin(lt * 5) * 6;
    pose(A, { x: 1240, y: 664 + br * 0.2, rot: -90, hands: { R: [16, -232], L: [-16, -232] }, closed: true, open: 0.3 + 0.3 * Math.abs(Math.sin(lt * 5)), smile: -0.6, brow: 1 });
    pose(S, { x: 1460, y: 930, hands: { R: EAR, L: [-40, -240] }, look: [-4, 0], blink: B(lt, 1), smile: -0.6, brow: 1, open: 0 });
    set(inset, { opacity: ramp(lt, 4, 4.4) }); cnt.update(lt, 4.5, D - 1, 1, 23); };
});
// ---------- line 29: van to hospital ----------
shot(29, 0, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#1B2238' }, c); moon(c, 1500, 180, 44);
  const trees = el('g', {}, c); for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const x = k * 1920 + i * 230; el('rect', { x: x - 8, y: 420, width: 16, height: 220, fill: '#141A2A' }, trees); el('circle', { cx: x, cy: 420, r: 90, fill: '#141A2A' }, trees); }
  el('rect', { y: 640, width: 1920, height: 440, fill: '#2A2A36' }, c); el('rect', { y: 760, width: 1920, height: 160, fill: '#3A3A44' }, c);
  const vn = van(c); const S = person('shirin', vn.g), A = person('amma', vn.g), K = person('kashem', vn.g); const ln = el('g', { transform: 'translate(80,-84)' }, vn.g); lantern(ln);
  const glow = el('circle', { cx: 700, cy: 760, r: 500, fill: G.lamp, opacity: 0.5 }, c);
  const b = bubble(c, 520, 330, 'রফিক আইছে? রফিকরে খবর দিছস?', 40, 'br');
  return (lt) => { set(trees, { transform: `translate(${-((lt * 120) % 1920)},0)` }); vn.update(lt); cam(c, lt, D, 1.0, 1.06, 900, 640);
    set(vn.g, { transform: `translate(900,${880 - Math.abs(Math.sin(lt * 7)) * 4})` }); set(glow, { cx: 700 });
    pose(A, { x: 60, y: -96, rot: -90, s: 0.8, hands: { R: [16, -232], L: [-16, -232] }, closed: lt < D * 0.55, blink: 0.6, open: say(lt, D * 0.55, D - 0.5) * 0.4, smile: -0.6, brow: 1 });
    pose(S, { x: -400, y: -78, s: 0.8, mode: 'sit', floor: 30, hands: { L: [40, -180], R: [90, -200] }, look: [8, 4], tilt: 8, blink: B(lt, 1), smile: -0.6, brow: 1, tears: 0.7, tt: lt });
    const a = lt * 340 * Math.PI / 180, pc = [19, -25], pr = 27;
    pose(K, { x: 160, y: -10, s: 0.8, mode: 'sit', lean: 8, feet: { L: [pc[0] - pr * Math.cos(a), pc[1] - pr * Math.sin(a)], R: [pc[0] + pr * Math.cos(a), pc[1] + pr * Math.sin(a)] }, hands: { L: [84, -238], R: [96, -244] }, look: [8, 0], blink: B(lt, 2), smile: -0.3, brow: 0.6 });
    b.show(D * 0.55, lt); };
});
// ---------- line 30: hospital; 24th call ----------
shot(30, 0, 0.45, (g, D) => {
  const c = layer(g); hospital(c); const A = person('amma', c); const mask = el('g', {}, A.headProp); el('ellipse', { cx: 0, cy: 26, rx: 26, ry: 20, fill: '#CFE6F0', opacity: 0.85 }, mask);
  const Dr = person('doctor', c), K = person('kashem', c); const tk = el('g', { transform: 'scale(0.5)' }, K.arms[1].prop); taka(tk, 2);
  const b = bubble(c, 520, 260, 'টাকা জমা দেন, অক্সিজেন লাগবো।', 40, 'br'); const t = tag(c, 1220, 380, 'কাশেম চাচা', '#5E7A44');
  return (lt) => { cam(c, lt, D, 1.0, 1.05, 960, 600);
    pose(A, { x: 1500, y: 630, rot: -90, hands: { R: [16, -232], L: [-16, -232] }, closed: true, smile: -0.4 });
    pose(Dr, { x: 520, y: 940, hands: { L: [-60, -200], R: [90, -300] }, look: [8, 0], blink: B(lt, 4), open: say(lt, 0.4, 3.5) * 0.7, smile: -0.2 });
    pose(K, { x: 820, y: 940, hands: { R: [lerp(60, -120, ramp(lt, 4, 5.4)), -260], L: [-50, -200] }, look: [-8, 0], blink: B(lt, 2), smile: -0.3, brow: 0.5 });
    b.show(0.4, lt); t.show(3.8, lt); };
});
shot(30, 0.45, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#93B0A3' }, c); const S = person('shirin', c); const ph = phoneProp(S.arms[1].prop, true);
  const cnt = el('g', { transform: 'translate(1500,300)', opacity: 0 }, c); el('circle', { r: 110, fill: 'rgba(20,16,28,0.75)' }, cnt); txt(cnt, 0, -24, 'কল', 34, '#E9DCC4', 400); txt(cnt, 0, 30, '২৪?', 64, '#FF8A80');
  const b = bubble(c, 1400, 600, 'মা, রফিকরে আরেকবার কল দে।', 40, 'bl');
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 500); const down = ramp(lt, D * 0.6, D * 0.85);
    pose(S, { x: 860, y: 1340, s: 2.0, hands: { R: [lerp(60, 70, down), lerp(-300, -150, down)], L: [-40, -180] }, look: [6, lerp(6, 10, down)], tilt: 6, blink: B(lt, 1), smile: -0.7, brow: 1, tears: lt > 2 ? 1 : 0, tt: lt });
    set(ph, { opacity: 1 - ramp(lt, D * 0.82, D * 0.9) }); set(cnt, { opacity: ramp(lt, 1.6, 2) * (1 - ramp(lt, D * 0.7, D * 0.8)) }); b.show(0.3, lt); };
});
// ---------- line 31: 23 missed calls; message ----------
shot(31, 0, 0.55, (g, D) => {
  const p = bigPhone(g, { screen: '#F3EFE6' }); txt(p.content, 0, -260, 'মিসড কল', 34, '#3B302A');
  const rows = []; for (let i = 0; i < 6; i++) { const r = el('g', { opacity: 0 }, p.content); el('rect', { x: -150, y: -220 + i * 80, width: 300, height: 70, rx: 12, fill: '#FFFFFF' }, r); el('circle', { cx: -110, cy: -185 + i * 80, r: 22, fill: '#9E4A3C' }, r); const t = el('text', { x: -76, y: -185 + i * 80, 'font-size': 30, 'font-weight': 700, fill: '#C0392B', 'dominant-baseline': 'central' }, r); t.textContent = 'ঘর'; const t2 = el('text', { x: 120, y: -185 + i * 80, 'font-size': 22, fill: '#8A8A8A', 'text-anchor': 'end', 'dominant-baseline': 'central' }, r); t2.textContent = `রাত ${bnNum(3 - Math.floor(i / 2))}:${bnNum(10 + i * 7)}`; rows.push(r); }
  const badge = el('g', { transform: 'translate(0,290)', opacity: 0 }, p.content); el('rect', { x: -130, y: -36, width: 260, height: 72, rx: 36, fill: '#C0392B' }, badge); txt(badge, 0, 0, 'ঘর (২৩)', 38, '#fff');
  return (lt) => { p.update(lt); rows.forEach((r, i) => set(r, { opacity: ramp(lt, 0.4 + i * 0.25, 0.6 + i * 0.25) })); set(badge, { opacity: ramp(lt, 2.6, 3) }); };
});
shot(31, 0.55, 1, (g, D) => {
  const p = bigPhone(g); screenHeader(p.content, 'ঘর', 'মেসেজ');
  const m = smsBubble(p.content, -150, ['আম্মা আপনারে', 'শেষবার দেখতে', 'চাইছিলো।']);
  return (lt) => { p.update(lt); set(m, { opacity: ramp(lt, 0.6, 1.2) }); };
});
// ---------- line 32: bus, phone in hand ----------
shot(32, 0, 1, (g, D) => {
  const c = layer(g); const bi = busInterior(c, '#C9D3D8'); busSeat(c, 960); const R = person('rafiqSad', c); const ph = phoneProp(R.arms[1].prop, false); el('rect', { x: 760, y: 820, width: 400, height: 260, fill: '#2E6E8E' }, c);
  const q = caption(c, 'নম্বরটা আর ব্যস্ত আছিলো না', 960, 46);
  return (lt) => { bi.update(lt); cam(c, lt, D, 1.0, 1.08, 960, 600);
    pose(R, { x: 960, y: 1000, mode: 'sit', bob: Math.abs(Math.sin(lt * 7)) * 3, hands: { R: [40, -270], L: [-30, -250] }, look: [2, 8], tilt: 6, blink: B(lt, 1) * 0.5, smile: -0.7, brow: 1, tears: lt > 3 ? 0.6 : 0, tt: lt });
    q.show(D * 0.55, D - 0.2, lt); };
});
// ---------- line 33: arrival; graveyard ----------
shot(33, 0, 0.5, (g, D) => {
  const c = layer(g); const v = village(c, G.duskSky); const crowd = []; for (let i = 0; i < 6; i++) { const P = person(i % 2 ? 'kashem' : 'clerk', c); crowd.push(P); }
  const R = person('rafiqSad', c); const bag = el('g', {}, R.arms[1].prop); el('rect', { x: -30, y: 0, width: 60, height: 70, rx: 10, fill: '#3E4A5A' }, bag);
  tint(c, '#2A1E3A', 0.22);
  return (lt) => { v.update(lt); set(v.sun, { opacity: 1, cx: 1500, cy: 610, fill: '#F2A65E' }); cam(c, lt, D, 1.0, 1.06, 960, 600);
    crowd.forEach((P, i) => pose(P, { x: 1050 + i * 130, y: 900 + (i % 2) * 20, s: 0.75, lean: 0, hands: { L: [-40, -200], R: [40, -200] }, look: [6, 2], blink: B(lt, i), smile: -0.4 }));
    const w = ramp(lt, 0, D * 0.8); pose(R, { x: lerp(200, 700, w), y: 960, mode: w < 1 ? 'walk' : 'stand', phase: lt * 7, hands: { R: [60, -170], L: [-60, -180] }, look: [8, 0], blink: B(lt, 1), smile: -0.5, brow: 0.8 }); };
});
shot(33, 0.5, 1, (g, D) => {
  const c = layer(g); graveyard(c); const people = []; for (let i = 0; i < 4; i++) people.push(person(i % 2 ? 'kashem' : 'clerk2', c));
  const q = caption(c, 'আমার লাইগা আর অপেক্ষা করে নাই', 960, 46);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 640); people.forEach((P, i) => { const x = lerp(1100 + i * 150, 300 + i * 150, lt / D); pose(P, { x, y: 960 + (i % 2) * 20, s: 0.7, mode: 'walk', phase: lt * 6 + i, hands: { L: [-40, -190], R: [40, -190] }, look: [-6, 2], blink: B(lt, i), smile: -0.5 }); }); q.show(D * 0.4, D - 0.2, lt); };
});
// ---------- line 34: Kashem's hand on shoulder ----------
shot(34, 0, 1, (g, D) => {
  const c = layer(g); const v = village(c, G.duskSky); const R = person('rafiqSad', c), K = person('kashem', c); tint(c, '#2A1E3A', 0.22);
  const b = bubble(c, 1380, 220, 'রফিক ব্যস্ত, কিন্তু আইবো।', 44, 'bl');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.1, 960, 560);
    pose(R, { x: 800, y: 950, hands: { L: [-50, -170], R: [50, -170] }, tilt: 8, look: [2, 8], blink: B(lt, 1) * 0.5, smile: -0.7, brow: 1, tears: lt > D * 0.55 ? 1 : 0, tt: lt });
    pose(K, { x: 1080, y: 950, hands: { L: [-230, -330], R: [40, -200] }, look: [-8, 2], blink: B(lt, 2), open: say(lt, 1.2, D * 0.7) * 0.6, smile: -0.4, brow: 0.6 });
    b.show(D * 0.45, lt); };
});
// ---------- line 35: the glasses ----------
shot(35, 0, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#6E5038' }, c); for (let i = 0; i < 8; i++) el('line', { x1: 0, y1: 140 * i, x2: 1920, y2: 140 * i + 30, stroke: '#5A402C', 'stroke-width': 6 }, c);
  el('rect', { x: 300, y: 620, width: 1300, height: 300, fill: '#B8A27E' }, c);
  const gl = el('g', { transform: 'translate(960,640)' }, c); glassesProp(gl, 1.6);
  const q = caption(c, '"আম্মার চশমাটা বদলাইতে হইবো।"', 160, 50); const q2 = caption(c, 'ভাবছিলাম, সামনের মাসে...', 960, 46);
  const lg = el('circle', { cx: 960, cy: 600, r: 700, fill: G.lamp, opacity: 0.6 }, c);
  return (lt) => { cam(c, lt, D, 1.0, 1.14, 1150, 620); q.show(D * 0.35, D * 0.7, lt); q2.show(D * 0.75, D - 0.2, lt); };
});
// ---------- line 36: crying with glasses ----------
shot(36, 0, 1, (g, D) => {
  const c = layer(g); const r = mudRoom(c); chouki(c, 900, 1500, 700); const R = person('rafiqSad', c); const gl = el('g', { transform: 'scale(0.35)' }, R.arms[1].prop); glassesProp(gl, 1);
  tint(c, '#1E1A2A', 0.3); lampGlow(c); const q = caption(c, 'উত্তর দেওয়ার মানুষটা আর কোনো নম্বরেই নাই', 960, 44);
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.15, 860, 520);
    const sob = Math.abs(Math.sin(lt * 4)) * 6;
    pose(R, { x: 820, y: 900, mode: 'sit', floor: 70, bob: sob, hands: { R: [30, -330], L: [-30, -320] }, tilt: 12, look: [0, 8], closed: lt % 3 < 2.2, blink: 0, open: 0.4 + 0.3 * Math.abs(Math.sin(lt * 4)), smile: -1, brow: 1, tears: 1, tt: lt });
    q.show(D * 0.55, D - 0.2, lt); };
});
// ---------- line 37: Shirin serves, doesn't look ----------
shot(37, 0, 0.55, (g, D) => {
  const c = layer(g); const r = mudRoom(c); const mat = el('rect', { x: 600, y: 860, width: 700, height: 60, fill: '#C9A55A' }, c);
  const R = person('rafiqSad', c), S = person('shirin', c); const plate = el('g', { transform: 'translate(900,880)' }, c); el('ellipse', { rx: 80, ry: 18, fill: '#EDE6D6' }, plate); el('ellipse', { cy: -6, rx: 50, ry: 12, fill: '#F7F3EA' }, plate);
  tint(c, '#1E1A2A', 0.15);
  return (lt) => { cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(R, { x: 760, y: 950, mode: 'sit', floor: 60, hands: { L: [-30, -240], R: [60, -220] }, look: [8, -4], blink: B(lt, 1), smile: -0.4, brow: 0.6 });
    pose(S, { x: 1120, y: 940, lean: -6, hands: { L: [-150, -170], R: [-40, -220] }, look: [10, 4], tilt: 6, blink: B(lt, 2), smile: -0.2 }); };
});
shot(37, 0.55, 1, (g, D) => {
  const c = layer(g); const v = villageDay(c); el('line', { x1: 200, y1: 560, x2: 1100, y2: 560, stroke: '#3B302A', 'stroke-width': 3 }, c);
  const clothes = []; ['#8FB0CF', '#E2B648', '#9E4A3C', '#3F6E99'].forEach((col, i) => clothes.push(el('rect', { x: 260 + i * 200, y: 560, width: 120, height: 150, fill: col }, c)));
  const S = person('shirin', c); const q = caption(c, 'মনে হয়, ঘরে একজন মেহমান আইছে', 960, 46);
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.05, 960, 600); clothes.forEach((cl, i) => set(cl, { opacity: lt > i * 0.9 ? 1 : 0, transform: `skewX(${Math.sin(lt * 2 + i) * 3})` }));
    const reach = (lt % 0.9) / 0.9; pose(S, { x: 300 + Math.min(3, Math.floor(lt / 0.9)) * 200, y: 940, hands: { R: [70, -330 - Math.sin(reach * Math.PI) * 30], L: [-60, -330] }, look: [4, -4], blink: B(lt, 1), smile: -0.3 }); q.show(D * 0.4, D - 0.2, lt); };
});
// ---------- line 38: sewing machine ----------
shot(38, 0, 1, (g, D) => {
  const c = layer(g); const r = mudRoom(c); const dresses = el('g', {}, c); el('line', { x1: 1250, y1: 200, x2: 1800, y2: 200, stroke: '#3B302A', 'stroke-width': 4 }, dresses); ['#D9808A', '#E2B648', '#7D9A4F', '#3F6E99'].forEach((col, i) => el('path', { d: `M${1290 + i * 130},210 l30,0 l30,40 l-10,8 l0,120 l-70,0 l0,-120 l-10,-8 Z`, fill: col }, dresses));
  const S = person('shirin', c); const sm = sewingMachine(c); el('rect', { x: 700, y: 760, width: 460, height: 30, fill: '#6E5038' }, c); el('rect', { x: 720, y: 790, width: 24, height: 100, fill: '#5A402C' }, c); el('rect', { x: 1116, y: 790, width: 24, height: 100, fill: '#5A402C' }, c);
  const t = tag(c, 1530, 470, 'জামা সেলাই: ৳১৫০', '#7A5A2E');
  return (lt) => { cam(c, lt, D, 1.0, 1.08, 960, 600); set(sm.g, { transform: 'translate(930,760)' }); sm.update(lt);
    pose(S, { x: 960, y: 955, mode: 'sit', hands: { L: [-120, -250 + Math.sin(lt * 10) * 6], R: [60, -250] }, look: [-4, 6], tilt: 4, blink: B(lt, 1), smile: 0 }); t.show(D * 0.45, lt); };
});
// ---------- line 39: Rafi hides ----------
shot(39, 0, 1, (g, D) => {
  const c = layer(g); const v = villageDay(c); const R = person('rafiqSad', c), K = person('rafi', c), S = person('shirin', c);
  const q = caption(c, 'যেন অচেনা কোনো লোক', 960, 46);
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.06, 960, 640); const hide = ramp(lt, 1.5, 3);
    pose(R, { x: 700, y: 950, mode: 'sit', floor: 70, hands: { L: [-60, -180], R: [lerp(172, 70, ramp(lt, 1.8, 2.6)), lerp(-200, -185, ramp(lt, 1.8, 2.6))] }, look: [8, 0], blink: B(lt, 1), smile: lt < 2 ? 0.5 : -0.4, brow: lt > 2 ? 0.7 : 0 });
    pose(K, { x: lerp(1000, 1260, hide), y: 960, hands: { L: [-60, -200], R: [60, -200] }, look: [-8, 0], blink: B(lt, 3), smile: -0.3, brow: 0.4 });
    pose(S, { x: 1150, y: 940, hands: { L: [-30, -215], R: [30, -215] }, look: [-2, 0], blink: B(lt, 2), smile: -0.2 });
    q.show(D * 0.4, D - 0.2, lt); };
});
// ---------- line 40: the stitched bag; new bag ----------
shot(40, 0, 0.45, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#3E2F25' }, c); const bg = el('g', { transform: 'translate(960,560) scale(2.4)' }, c); schoolBag(bg, '#B5432F', true);
  el('circle', { cx: 960, cy: 520, r: 700, fill: G.lamp, opacity: 0.6 }, c); const q = caption(c, 'শিরিনের হাতের সেলাই', 960, 46);
  return (lt) => { cam(c, lt, D, 1.0, 1.15, 960, 380); q.show(1.5, D - 0.2, lt); };
});
shot(40, 0.45, 1, (g, D) => {
  const c = layer(g); const v = villageDay(c); const R = person('rafiqSad', c), K = person('rafi', c); const nb = el('g', {}, c); schoolBag(nb, '#3E5C8A', false);
  const b = bubble(c, 1260, 380, 'থ্যাংক ইউ।', 44, 'bl');
  return (lt) => { v.update(lt); cam(c, lt, D, 1.0, 1.08, 960, 640); const give = ramp(lt, 0.4, 2.2);
    pose(R, { x: 760, y: 950, mode: 'sit', floor: 70, hands: { R: [lerp(80, 150, give), lerp(-200, -235, give)], L: [-50, -180] }, look: [8, 0], blink: B(lt, 1), smile: 0.4 });
    pose(K, { x: 1080, y: 960, hands: { L: [lerp(-60, -180, give), lerp(-200, -300, give)], R: [60, -200] }, look: [-6, 2], blink: B(lt, 3), open: say(lt, 3.2, 4.2) * 0.5, smile: 0 });
    const H = K.arms[0].H; set(nb, { transform: `translate(${lt < 2.2 ? 760 + lerp(80, 160, give) + 60 : 1080 + H[0] * 0.58},${lt < 2.2 ? 950 - 260 + 60 : 960 + H[1] * 0.58 + 40}) scale(0.4)` });
    b.show(3.2, lt); };
});
// ---------- line 41: asking forgiveness ----------
shot(41, 0, 1, (g, D) => {
  const c = layer(g); const r = mudRoom(c); chouki(c, 900, 1500, 700); const S = person('shirin', c); el('rect', { x: 900, y: 682, width: 600, height: 22, rx: 8, fill: '#B8A27E' }, c); el('rect', { x: 900, y: 700, width: 600, height: 30, fill: '#6E5038' }, c);
  const R = person('rafiqSad', c); tint(c, '#1E1A2A', 0.3); lampGlow(c);
  const b = bubble(c, 560, 300, 'আমারে মাফ কইরা দাও শিরিন...', 42, 'br');
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.1, 960, 600);
    pose(S, { x: 1200, y: 900, mode: 'sit', floor: 180, hands: { L: [-30, -215], R: [30, -215] }, look: [-2, 0], blink: B(lt, 2), smile: -0.1 });
    pose(R, { x: 1000, y: 920, mode: 'sit', floor: 50, lean: 16, hands: { L: [110, -160], R: [140, -150] }, tilt: -6, look: [8, -2], blink: B(lt, 1), open: say(lt, 1, D * 0.8) * 0.6, smile: -0.8, brow: 1, tears: 1, tt: lt });
    b.show(1, lt); };
});
// ---------- line 42: "your number is still in my phone" ----------
shot(42, 0, 0.55, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#4A3828' }, c); el('circle', { cx: 1300, cy: 500, r: 800, fill: G.lamp, opacity: 0.5 }, c); const S = person('shirin', c);
  const b = bubble(c, 1340, 240, 'খালি আর কল দেই না।', 46, 'bl');
  return (lt) => { cam(c, lt, D, 1.0, 1.05, 960, 420); pose(S, { x: 860, y: 1440, s: 2.4, hands: { L: [-60, -170], R: [60, -170] }, look: [4, 0], blink: B(lt, 1), open: say(lt, 0.3, D - 0.3) * 0.5, smile: 0, brow: 0.2 }); b.show(D * 0.55, lt); };
});
shot(42, 0.55, 1, (g, D) => {
  const p = bigPhone(g, { screen: '#F3EFE6' }); el('circle', { cx: 0, cy: -140, r: 80, fill: '#8FB0CF' }, p.content); txt(p.content, 0, -140, 'র', 70, '#fff'); txt(p.content, 0, -20, 'রাফির আব্বা', 46, '#3B302A'); txt(p.content, 0, 40, 'শেষ কল: অনেকদিন আগে', 24, '#8A8A8A', 400);
  const grn = el('g', { transform: 'translate(0,180)' }, p.content); el('circle', { r: 50, fill: '#5CB85C', opacity: 0.5 }, grn);
  const q = caption(g, 'যেই মানুষ ব্যস্ত থাকে, তারে বিরক্ত করতে নাই', 960, 44);
  return (lt) => { p.update(lt); q.show(1.0, D - 0.2, lt); };
});
// ---------- line 43: "my husband's place went to the grave" ----------
shot(43, 0, 0.55, (g, D) => {
  const c = layer(g); const r = mudRoom(c); chouki(c, 900, 1500, 700); const S = person('shirin', c); el('rect', { x: 900, y: 682, width: 600, height: 22, rx: 8, fill: '#B8A27E' }, c); el('rect', { x: 900, y: 700, width: 600, height: 30, fill: '#6E5038' }, c);
  const K = person('rafi', c); const R = person('rafiqSad', c); tint(c, '#1E1A2A', 0.3); lampGlow(c);
  const b = bubble(c, 1300, 230, 'রাফির আব্বা হিসাবে আপনার জায়গা আছে।', 38, 'bl');
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.06, 960, 600);
    pose(S, { x: 1200, y: 900, mode: 'sit', floor: 180, hands: { L: [-30, -215], R: [30, -215] }, look: [-4, 0], blink: B(lt, 2), open: say(lt, 0.3, D - 0.3) * 0.5, smile: -0.1 });
    pose(K, { x: 1400, y: 880, mode: 'sit', floor: 180, hands: { L: [-30, -200], R: [30, -200] }, closed: true, smile: 0 });
    pose(R, { x: 820, y: 920, mode: 'sit', floor: 50, hands: { L: [-30, -230], R: [30, -230] }, look: [8, 2], blink: B(lt, 1), smile: -0.7, brow: 1 }); b.show(0.4, lt); };
});
shot(43, 0.55, 1, (g, D) => {
  const c = layer(g); graveyard(c); const q = caption(c, 'আমার স্বামীর জায়গাটা আম্মার লগেই কবরে গেছে', 960, 44);
  return (lt) => { cam(c, lt, D, 1.0, 1.12, 500, 700); q.show(0.4, D - 0.2, lt); };
});
// ---------- line 44: dawn bus leaves ----------
shot(44, 0, 1, (g, D) => {
  const c = layer(g); const v = village(c, G.goldSky); const S = person('shirin', c), K = person('rafi', c); set(v.sun, { opacity: 1, cx: 300, cy: 520 });
  const frame = el('g', {}, g); el('rect', { width: 1920, height: 140, fill: '#5A6A7A' }, frame); el('rect', { y: 900, width: 1920, height: 180, fill: '#5A6A7A' }, frame); el('rect', { width: 120, height: 1080, fill: '#4A5A6A' }, frame); el('rect', { x: 1800, width: 120, height: 1080, fill: '#4A5A6A' }, frame);
  return (lt) => { v.update(lt); const z = lerp(1.0, 1.15, ramp(lt, 0, D)); set(c, { transform: `translate(${960 - lt * 3},620) scale(${z}) translate(-960,-620)` });
    pose(S, { x: 900, y: 930, hands: { L: [-30, -215], R: [80, -200] }, look: [0, 0], blink: B(lt, 1), smile: -0.2 });
    pose(K, { x: 1050, y: 950, hands: { L: [-80, -200], R: [60, -200] }, look: [0, 0], blink: B(lt, 3), smile: -0.2 }); };
});
// ---------- line 45: empty desk, Jamal bhai ----------
shot(45, 0, 1, (g, D) => {
  const c = layer(g); const of = office(c); backDesk(c, 1300, 560); el('rect', { x: 1420, y: 520, width: 120, height: 160, rx: 14, fill: '#5A4A3C' }, c); el('rect', { x: 1260, y: 640, width: 440, height: 300, fill: '#7A563C' }, c);
  backDesk(c, 160, 560); const J = person('clerk2', c); el('rect', { x: 120, y: 640, width: 440, height: 300, fill: '#7A563C' }, c);
  const R = person('rafiqSad', c); frontDesk(c, 640, 700);
  const tj = tag(c, 340, 330, 'জামাল ভাই', '#7A5A2E'); const b = bubble(c, 640, 240, 'রফিক, আর আগের মতো হাসো না ক্যান?', 38, 'bl'); const q = caption(c, 'যারা আমার লাইগা কানতো, তারা কান্দা ছাইড়া দিছে', 960, 42);
  return (lt) => { of.update(lt); cam(c, lt, D, 1.0, 1.06, 960, 560);
    pose(J, { x: 340, y: 820, s: 0.8, mode: 'sit', hands: { L: [-30, -250], R: [120, -290] }, look: [8, 0], blink: B(lt, 4), open: say(lt, D * 0.35, D * 0.6) * 0.6, smile: 0.2 });
    pose(R, { x: 1000, y: 960, mode: 'sit', hands: { L: [-40, -255], R: [40, -255] }, look: [lt < D * 0.3 ? 10 : 0, 6], tilt: 5, blink: B(lt, 3), smile: -0.6, brow: 0.8 });
    tj.show(D * 0.3, lt); b.show(D * 0.35, lt); q.show(D * 0.68, D - 0.2, lt); };
});
// ---------- line 46: Friday call; Rafi "hmm" ----------
shot(46, 0, 1, (g, D) => {
  const [Lg, Rg] = split(g);
  const room = nightRoom(Rg); const R = person('rafiqSad', Rg); phoneProp(R.arms[1].prop);
  const v = village(Lg, G.goldSky); const S = person('shirin', Lg), K = person('rafi', Lg); const sp = phoneProp(S.arms[1].prop, false), kp = phoneProp(K.arms[1].prop, false);
  const b = bubble(g, 480, 250, 'হুম। আচ্ছা। ভালো আছি।', 40, 'br'); const t = tag(g, 960, 80, 'শুক্রবার বিকাল', '#7A5A2E');
  return (lt) => { room.update(lt); v.update(lt); const hand = lt > D * 0.4;
    pose(S, { x: 860, y: 960, hands: { R: hand ? [140, -230] : EAR, L: [-40, -220] }, look: [4, 0], blink: B(lt, 1), open: say(lt, 0.6, D * 0.35) * 0.5, smile: 0 });
    set(sp, { opacity: hand ? 0 : 1 }); set(kp, { opacity: hand ? 1 : 0 });
    pose(K, { x: 1100, y: 970, hands: { R: hand ? EAR : [60, -200], L: [-60, -200] }, look: [-2, 0], blink: B(lt, 3), open: say(lt, D * 0.55, D * 0.75) * 0.4, smile: -0.2 });
    pose(R, { x: 960, y: 940, hands: { R: EAR, L: [-50, -210] }, look: [-4, 0], blink: B(lt, 2), open: say(lt, 0.3, 1.5) * 0.5, smile: 0.2 });
    t.show(0.2, lt); b.show(D * 0.55, lt); };
});
// ---------- line 47: waking at night ----------
shot(47, 0, 0.55, (g, D) => {
  const c = layer(g); const room = roomNight(c); bed(c, 430, 1180, 650); el('ellipse', { cx: 520, cy: 655, rx: 80, ry: 30, fill: '#9EA2B8' }, c);
  const R = person('rafiqSad', c); el('rect', { x: 430, y: 652, width: 750, height: 58, rx: 14, fill: '#6D7392' }, c); const ph = el('g', { transform: 'translate(1100,640)' }, c); el('rect', { x: -30, y: -10, width: 60, height: 20, rx: 5, fill: '#1E1E22' }, ph);
  tint(c, '#05070F', 0.4);
  return (lt) => { room.update(lt); cam(c, lt, D, 1.0, 1.1, 820, 560);
    pose(R, { x: 820, y: 865, mode: 'sit', floor: 235, hands: { R: [80, -230], L: [-40, -230] }, look: [10, 4], tilt: 4, blink: B(lt, 1), smile: -0.5, brow: 0.9 }); };
});
shot(47, 0.55, 1, (g, D) => {
  const p = phoneCloseUp(g, { decline: 999 }); const blk = el('rect', { width: 1920, height: 1080, fill: '#000', opacity: 0 }, g); const q = el('g', { opacity: 0 }, g); txt(q, 960, 540, 'কেউ কল দেয় নাই।', 64, '#E9DCC4');
  return (lt) => { p.update(lt); set(blk, { opacity: ramp(lt, D * 0.45, D * 0.6) }); set(q, { opacity: ramp(lt, D * 0.62, D * 0.72) }); };
});
// ---------- line 48: montage ----------
shot(48, 0, 0.5, (g, D) => {
  const c = layer(g); const r = mudRoom(c); const A = person('amma', c); const door = el('rect', { x: 1300, y: 380, width: 220, height: 500, fill: '#1E2540' }, c); tint(c, '#1E1A2A', 0.3); lampGlow(c);
  const q = caption(c, 'একজন মা শেষবারের মতো তার পোলারে খুঁজছিলো', 960, 44);
  return (lt) => { set(r.flame, { ry: 18 * (1 + 0.1 * Math.sin(lt * 23)) }); cam(c, lt, D, 1.0, 1.1, 1100, 600);
    pose(A, { x: 1000, y: 900, mode: 'sit', floor: 120, hands: { L: [-30, -215], R: [30, -215] }, look: [10, 0], blink: B(lt, 2) * 0.5, smile: -0.5, brow: 0.9 }); q.show(0.4, D - 0.2, lt); };
});
shot(48, 0.5, 1, (g, D) => {
  const c = layer(g); el('rect', { width: 1920, height: 1080, fill: '#93B0A3' }, c); const S = person('shirin', c);
  const n = el('g', { transform: 'translate(1480,420)' }, c); const nt = txt(n, 0, 0, '২৩', 150, '#C0392B'); const st = el('line', { x1: -120, y1: 10, x2: 120, y2: -10, stroke: '#3B302A', 'stroke-width': 10, opacity: 0 }, n); const n2 = txt(c, 1480, 620, '২৪ নম্বরে হার', 54, '#3B302A');
  return (lt) => { cam(c, lt, D, 1.0, 1.05, 960, 500);
    pose(S, { x: 760, y: 1340, s: 2.0, hands: { R: [60, -170], L: [-40, -170] }, look: [6, 8], tilt: 8, blink: B(lt, 1), smile: -0.8, brow: 1, tears: 1, tt: lt });
    set(n, { opacity: ramp(lt, 0.4, 0.8) }); set(st, { opacity: ramp(lt, D * 0.5, D * 0.55) }); set(n2, { opacity: ramp(lt, D * 0.55, D * 0.65) }); };
});
// ---------- line 49: call to action ----------
shot(49, 0, 1, (g, D) => {
  const p = bigPhone(g, { screen: '#F3EFE6' }); txt(p.content, 0, -260, 'কন্টাক্ট', 34, '#3B302A');
  const rows = [['ঘর', '#9E4A3C'], ['আম্মা', '#5E7A44'], ['আব্বা', '#3E5C8A']].map(([nm, col], i) => { const r = el('g', { opacity: 0 }, p.content); el('rect', { x: -150, y: -200 + i * 120, width: 300, height: 100, rx: 16, fill: '#fff' }, r); el('circle', { cx: -100, cy: -150 + i * 120, r: 30, fill: col }, r); const t = el('text', { x: -56, y: -150 + i * 120, 'font-size': 36, 'font-weight': 700, fill: '#3B302A', 'dominant-baseline': 'central' }, r); t.textContent = nm; const btn = el('circle', { cx: 100, cy: -150 + i * 120, r: 30, fill: '#5CB85C' }, r); return { r, btn }; });
  const q = caption(g, 'শেষ কবে নিজে থেইকা কল দিছেন?', 140, 50); const q2 = caption(g, 'আইজকাই দিয়েন।', 960, 56);
  const fade = el('rect', { width: 1920, height: 1080, fill: '#000', opacity: 0 }, g);
  return (lt) => { p.update(lt); rows.forEach((o, i) => { set(o.r, { opacity: ramp(lt, 0.6 + i * 0.5, 1 + i * 0.5) }); set(o.btn, { r: 30 + 5 * Math.abs(Math.sin(lt * 3 + i)) }); });
    q.show(1.5, D * 0.6, lt); q2.show(D * 0.45, D - 0.3, lt); set(fade, { opacity: ramp(lt, D - 0.6, D) }); };
});
// ---------- end card ----------
scene(TIMING.voiceEnd, TIMING.voiceEnd + 7, (g, D) => {
  el('rect', { width: 1920, height: 1080, fill: '#1E1A17' }, g);
  const t = el('g', {}, g); txt(t, 960, 440, 'ব্যস্ত নম্বর', 130, '#F3EAD6'); el('rect', { x: 760, y: 520, width: 400, height: 4, fill: '#9E4A3C' }, t);
  txt(t, 960, 600, 'গল্পটা ভালো লাগলে শেয়ার করুন', 46, '#C9A86A', 400); txt(t, 960, 680, 'হয়তো কারো ঘরের নম্বরে আইজ একটা কল যাইবো', 38, '#9A8F80', 400);
  return (lt) => set(t, { opacity: ramp(lt, 0.2, 1.0) * (1 - ramp(lt, D - 1, D)) });
});
