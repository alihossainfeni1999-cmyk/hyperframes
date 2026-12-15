const DURATION = TIMING.voiceEnd + 7;
async function init() {
  await document.fonts.load('700 40px Bn'); await document.fonts.load('400 40px Bn'); await document.fonts.ready;
  scenes.sort((a, b) => a.start - b.start);
  scenes.forEach(s => { s.g = el('g', {}, svg); try { s.update = s.build(s.g, s.end - s.start); } catch (e) { console.error('build', s.start, e.message); s.update = () => {}; } });
  el('rect', { width: 1920, height: 1080, fill: G.vignette, 'pointer-events': 'none' }, svg);
  window.seek(0); window.ready = true;
}
window.DURATION = DURATION;
window.seek = (t) => {
  scenes.forEach((s, i) => {
    const vis = t >= s.start && t < s.end + XF;
    s.g.style.display = vis ? '' : 'none';
    if (!vis) return;
    s.g.setAttribute('opacity', i === 0 ? 1 : ramp(t, s.start, s.start + XF));
    try { s.update(t - s.start); } catch (e) { console.error('upd', s.start, e.message); }
  });
};
init();
