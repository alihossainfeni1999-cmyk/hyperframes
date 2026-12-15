// Usage (run from remotion-3d/): node ../production/dive-reflex/tools/stills.mjs <outDir> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { audioFile: "" };
const composition = await selectComposition({ serveUrl, id: "DiveReflex", inputProps, chromiumOptions: { gl: "swangle" } });
for (const f of frames.map(Number)) {
  const t0 = Date.now();
  await renderStill({ serveUrl, composition, frame: f, output: path.join(outDir, `f${String(f).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 85, inputProps, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000, onBrowserLog: (l) => { if (!/Clock|memory/i.test(l.text)) console.log("[browser]", l.type, l.text.slice(0, 400)); } });
  console.log("frame", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
