import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs';
const root = new URL('./characters/', import.meta.url).pathname;
const dirs = [root, root + 'walk/', root + 'sit/'].filter(d => fs.existsSync(d));
const b = await chromium.launch(); const p = await b.newPage();
for (const dir of dirs) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg'))) {
  const svg = fs.readFileSync(dir + f, 'utf8');
  const m = svg.match(/width="(\d+)" height="(\d+)"/);
  await p.setViewportSize({ width: +m[1], height: +m[2] });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.screenshot({ path: dir + f.replace('.svg', '.png'), omitBackground: true });
}
await b.close();
