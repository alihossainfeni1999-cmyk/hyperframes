// Bundles once, then renders stills / preview / final through the Remotion Node API.
//   node scripts/render.mjs stills <outDir> <scale> <frame> [frame...]
//   node scripts/render.mjs preview      -> output/preview.mp4 (540x960, fast)
//   node scripts/render.mjs final        -> output/final.mp4   (1080x1920, H.264/AAC)
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition, openBrowser} from '@remotion/renderer';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [mode, ...rest] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER_EXECUTABLE ||
  ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].find((p) => fs.existsSync(p)) || null;

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'assets'),
  webpackOverride: (c) => c});
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'angle'}});
const comp = await selectComposition({serveUrl, id: 'Film', puppeteerInstance: browser});

if (mode === 'stills') {
  const [outDir, scale, ...frames] = rest;
  fs.mkdirSync(outDir, {recursive: true});
  for (const f of frames) {
    await renderStill({composition: comp, serveUrl, frame: Number(f), scale: Number(scale), output: path.join(outDir, `f${String(f).padStart(4, '0')}.png`), puppeteerInstance: browser});
  }
} else {
  const preview = mode === 'preview';
  fs.mkdirSync(path.join(root, 'output'), {recursive: true});
  await renderMedia({
    composition: comp, serveUrl, codec: 'h264', audioCodec: 'aac', puppeteerInstance: browser,
    outputLocation: path.join(root, 'output', preview ? 'preview.mp4' : 'final.mp4'),
    scale: preview ? 0.5 : 1, crf: preview ? 30 : 17, concurrency: Number(process.env.CONCURRENCY || 3),
    pixelFormat: 'yuv420p', x264Preset: preview ? 'veryfast' : 'slow',
    onProgress: ({progress}) => process.stdout.write(`\rrender ${(progress * 100).toFixed(1)}%`),
  });
  console.log('\ndone');
}
await browser.close({silent: true});
