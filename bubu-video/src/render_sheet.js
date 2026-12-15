const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2400, height: 2040 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'sheet.html')); await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(__dirname, '..', 'out', 'character_sheet.png') }); await b.close(); })();
