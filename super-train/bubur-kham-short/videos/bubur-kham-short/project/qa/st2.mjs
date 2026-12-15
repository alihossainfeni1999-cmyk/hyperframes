import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const BE='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: process.env.COMP || 'Main', browserExecutable: BE });
for (const t of times) {
  const frame = Math.round(t * 24);
  await renderStill({ composition: comp, serveUrl, frame, output: `qa/st/t${t.toFixed(1)}.png`, browserExecutable: BE, scale: Number(process.env.SC || 0.5) });
  console.log('ok', t);
}
