// node render.mjs <outDir> <startFrame> <endFrame> [step]
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const [out, a, b, step = 1] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + path.resolve('index.html'));
const total = await p.evaluate(() => window.TOTAL_FRAMES);
const end = b === 'end' ? total : +b;
for (let n = +a; n < end; n += +step) {
  await p.evaluate(n => window.renderFrame(n), n);
  await p.screenshot({ path: `${out}/f${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
}
if (errs.length) console.error('ERRORS', [...new Set(errs)].slice(0, 5));
console.log('total frames', total);
await br.close();
