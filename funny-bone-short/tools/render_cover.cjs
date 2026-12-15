// node tools/render_cover.cjs  -> cover/cover-en.png, cover/cover-bn.png (1080x1920)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const dir = path.resolve(__dirname, "..", "cover");
  const browser = await chromium.launch();
  for (const lang of ["en", "bn"]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto("file://" + path.join(dir, "cover.html") + "#" + lang);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(dir, `cover-${lang}.png`) });
    console.log("wrote", `cover-${lang}.png`);
    await page.close();
  }
  await browser.close();
})();
