// node render.mjs --stills 3,9,12            -> stills/*.png (quick check)
// node render.mjs --fps 24 --w 1280 --h 720   -> frames/*.jpg (full video)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]] : a), []));
const W = +(args.w || 1280), H = +(args.h || 720), FPS = +(args.fps || 24), WORKERS = +(args.workers || 4);
const url = pathToFileURL(path.join(DIR, 'index.html')).href;

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
async function open() {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message)); page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto(url); await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  return page;
}
if (args.mids) {
  fs.mkdirSync(path.join(DIR, 'stills'), { recursive: true });
  const page = await open();
  const mids = await page.evaluate(() => scenes.map(s => +(s.start + (s.end - s.start) * 0.7).toFixed(2)));
  for (const [i, t] of mids.entries()) { await page.evaluate(t => window.seek(t), t); await page.screenshot({ path: path.join(DIR, 'stills', `m${String(i).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); }
  console.log('mids', mids.length);
} else if (args.stills) {
  fs.mkdirSync(path.join(DIR, 'stills'), { recursive: true });
  const page = await open();
  for (const t of String(args.stills).split(',').map(Number)) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: path.join(DIR, 'stills', `t${String(t).padStart(5, '0')}.png`) });
  }
} else if (args.sitonly) {
  // re-render only frames belonging to scenes whose code poses someone sitting
  const out = path.join(DIR, 'frames'); const p0 = await open();
  const ranges = await p0.evaluate(() => scenes.filter(s => s.build.toString().includes("mode: 'sit'")).map(s => [s.start, s.end + XF])); await p0.close();
  const fr = new Set(); for (const [a, b] of ranges) for (let f = Math.floor(a * FPS); f <= Math.ceil(b * FPS); f++) fr.add(f);
  const list = [...fr].sort((a, b) => a - b); let done = 0; console.log('frames to redo', list.length);
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const page = await open();
    for (let k = w; k < list.length; k += WORKERS) { const f = list[k];
      await page.evaluate(t => window.seek(t), f / FPS);
      await page.screenshot({ path: path.join(out, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (++done % 200 === 0) console.log(`${done}/${list.length}`); }
  }));
  console.log('frames', list.length);
} else {
  const out = path.join(DIR, 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const p0 = await open(); const dur = await p0.evaluate(() => window.DURATION); await p0.close();
  const total = Math.ceil(dur * FPS); let done = 0;
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const page = await open();
    for (let f = w; f < total; f += WORKERS) {
      await page.evaluate(t => window.seek(t), f / FPS);
      await page.screenshot({ path: path.join(out, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (++done % 200 === 0) console.log(`${done}/${total}`);
    }
  }));
  console.log('frames', total);
}
await browser.close();
