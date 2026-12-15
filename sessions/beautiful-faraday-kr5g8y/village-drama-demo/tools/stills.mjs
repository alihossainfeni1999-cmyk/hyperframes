// Usage: node tools/stills.mjs out/qa 0.4 1.0 3.5 ...  (seconds) -> PNG stills + contact sheet
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import path from "node:path";
const [outDir, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "VillageDemo" });
const files = [];
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(Number(s) * 30));
  const out = path.resolve(outDir, `t${String(s).padStart(5, "0")}.png`);
  await renderStill({ serveUrl, composition: comp, frame, output: out, scale: 0.4 });
  files.push(out);
}
const cols = Math.min(6, files.length);
const rows = Math.ceil(files.length / cols);
const inputs = files.flatMap((f) => ["-i", f]);
const layout = files.map((_, i) => `${(i % cols) * 432}_${Math.floor(i / cols) * 768}`).join("|");
const labels = files.map((f, i) => `[${i}]drawtext=text='${secs[i]}s':x=10:y=10:fontsize=32:fontcolor=yellow:box=1:boxcolor=black[v${i}]`).join(";");
execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex",
  `${labels};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:layout=${layout}:fill=gray`, path.resolve(outDir, "sheet.png")]);
console.log("sheet", path.resolve(outDir, "sheet.png"), cols, rows);
