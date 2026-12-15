import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const BE='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const id = process.argv[2] || 'Sheet', out = process.argv[3] || 'qa/sheet.png', sc = Number(process.argv[4] || 1);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id, browserExecutable: BE });
await renderStill({ composition: comp, serveUrl, frame: 10, output: out, browserExecutable: BE, scale: sc });
console.log('ok');
