const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, '..');
  const eng = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
  const sc = fs.readFileSync(path.join(__dirname, 'test_scene.js'), 'utf8');
  const html = `<html><body style="margin:0"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"></svg><script>${eng}\n${sc}</script></body></html>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(html);
  const FPS = 24, DUR = 5;
  for (let i = 0; i < FPS * DUR; i++) {
    await page.evaluate(t => { document.getElementById('s').innerHTML = sceneAt(t); }, i / FPS);
    await page.screenshot({ path: path.join(dir, 'frames_test', `f${String(i).padStart(4, '0')}.png`) });
  }
  await browser.close();
})();
