// Renders a whole video, and then raises the finished sound to the right loudness.
// All videos use this last step. The target is in tools/sound-settings.mjs.
// The whole video:         node tools/render.mjs spotlight
// Only a part (frames):    node tools/render.mjs spotlight 0-393 spotlight-part
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdir, rm } from "node:fs/promises";
import { makeLoud } from "./loud.mjs";

const [id, frames, name = id] = process.argv.slice(2);
if (!id) {
  console.log("Please write the name of a video, for example: node tools/render.mjs spotlight");
  process.exit(1);
}

await mkdir("out/raw", { recursive: true });
const raw = `out/raw/${name}.mkv`;
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const composition = await selectComposition({ serveUrl, id });
let shown = 0;
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  colorSpace: "bt709",
  // Perfect sound without compression, because the last step still changes it.
  audioCodec: "pcm-16",
  concurrency: "75%", // use most of the computer, but leave some of it free
  outputLocation: raw,
  frameRange: frames ? frames.split("-").map(Number) : null,
  onProgress: ({ progress }) => {
    if (progress * 100 >= shown + 20) console.log(`${(shown = Math.floor(progress * 5) * 20)}%`);
  },
});
await makeLoud(raw, `out/${name}.mp4`);
await rm(raw);
