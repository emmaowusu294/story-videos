// Saves still pictures from a video, to check the scenes without a full render.
// One picture per scene:        node tools/stills.mjs the-bucket bucket
// Any other moments you want:   node tools/stills.mjs the-bucket bucket 1:0.5 4:0.9
//   ("4:0.9" means scene 4, at 90% of that scene)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { readFile } from "node:fs/promises";

const [video, story, ...wanted] = process.argv.slice(2);
const { script } = await import(`../src/stories/${story}/script.ts`);
const timings = JSON.parse(await readFile(`public/audio/${story}/timings.json`, "utf8"));

// The start and length of every scene, the same way the video does it.
// (This must stay equal to planScenes in src/shared/timing.ts.)
let next = 0;
let beats = 0;
const plans = script.scenes.map((scene, i) => {
  const seconds = timings[i].duration + (scene.pauseAfter ?? script.normalPause);
  let end = next + Math.ceil(seconds * 30);
  if (script.bpm) {
    // A story with music: every scene lasts a whole number of beats.
    beats += Math.ceil((seconds * script.bpm) / 60);
    end = Math.round((beats * 60 * 30) / script.bpm);
  }
  const plan = { id: scene.id, start: next, length: end - next, still: scene.still ?? 0.7 };
  next = end;
  return plan;
});

const moments = wanted.length > 0 ? wanted.map((w) => w.split(":").map(Number)) : plans.map((p) => [p.id, p.still]);

// Prepare the project once, then use it for every picture.
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: video, puppeteerInstance: browser });
console.log(`The video is ${(composition.durationInFrames / 30).toFixed(1)} seconds long.`);

const queue = [...moments];
const worker = async () => {
  while (queue.length > 0) {
    const [id, part] = queue.shift();
    const plan = plans[id - 1];
    const frame = plan.start + Math.min(plan.length - 1, Math.round(plan.length * part));
    const name = `scene-${String(id).padStart(2, "0")}${wanted.length > 0 ? `-${String(Math.round(part * 100)).padStart(3, "0")}` : ""}`;
    await renderStill({
      serveUrl, composition, frame, puppeteerInstance: browser,
      output: `out/stills/${name}.png`,
      scale: wanted.length > 0 ? 0.35 : 1, // small pictures for quick checks
      onBrowserLog: (log) => log.type === "error" && console.log(name, log.text),
    });
  }
};
// Three pictures at the same time.
await Promise.all([worker(), worker(), worker()]);
await browser.close({ silent: true });
