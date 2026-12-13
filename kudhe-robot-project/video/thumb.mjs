import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const tl = JSON.parse(fs.readFileSync('timeline.json', 'utf8'));
const n = Math.round((tl.scenes[6].start + 1.3) * 24);
const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('file://' + path.resolve('index.html'));
await p.evaluate(n => { window.renderFrame(n); document.getElementById('ui').innerHTML = `
<rect width="1920" height="1080" fill="url(#gVig)"/>
<g font-family="FreeSans,'Noto Sans Bengali',sans-serif" font-weight="700" text-anchor="middle" paint-order="stroke" stroke-linejoin="round">
<text x="960" y="175" font-size="165" fill="#FFE27A" stroke="#2B231D" stroke-width="22">ক্ষুদে রোবট</text>
<text x="960" y="335" font-size="165" fill="#FFFFFF" stroke="#2B231D" stroke-width="22">ও বুড়ো দাদু</text></g>
<rect x="560" y="930" width="800" height="104" rx="52" fill="#E8433F" stroke="#2B231D" stroke-width="8"/>
<text x="960" y="1002" text-anchor="middle" font-family="FreeSans,'Noto Sans Bengali',sans-serif" font-weight="700" font-size="68" fill="#fff">টুকটুক ফিরে এল!</text>`; }, n);
await p.screenshot({ path: '../out/thumbnail.jpg', type: 'jpeg', quality: 92 });
await br.close();
