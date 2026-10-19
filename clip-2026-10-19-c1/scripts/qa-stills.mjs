// Renders QA stills: first frame of every scene (+ a late frame) into out/qa/.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const shell = "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell";
const browserExecutable = fs.existsSync(shell) ? shell : null;
const envVariables = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith("REMOTION_")));
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Clip", browserExecutable, envVariables });
const { sceneStarts, durationInFrames } = comp.props.timeline;
const extra = (process.env.FRAMES ?? "").split(",").filter(Boolean).map(Number);
const frames = [];
sceneStarts.forEach((f, i) => {
  const end = sceneStarts[i + 1] ?? durationInFrames;
  frames.push([`s${String(i + 1).padStart(2, "0")}_first`, f]);
  frames.push([`s${String(i + 1).padStart(2, "0")}_settled`, Math.min(f + 15, end - 1)]);
  frames.push([`s${String(i + 1).padStart(2, "0")}_late`, end - 1]);
});
extra.forEach((f) => frames.push([`f${f}`, f]));
frames.push(["last", durationInFrames - 1]);
fs.mkdirSync(path.join(root, "out/qa"), { recursive: true });
for (const [name, frame] of frames) {
  await renderStill({ composition: comp, serveUrl, frame, output: path.join(root, `out/qa/${name}.png`), browserExecutable, envVariables, imageFormat: "png" });
  console.log(name, frame);
}
const cover = await selectComposition({ serveUrl, id: "Cover", browserExecutable, envVariables });
await renderStill({ composition: cover, serveUrl, frame: 0, output: path.join(root, "out/qa/cover.png"), browserExecutable, envVariables, imageFormat: "png" });
