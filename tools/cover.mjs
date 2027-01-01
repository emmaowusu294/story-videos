// Saves covers as PNG files in out/covers/.
// One cover:                    npm run cover intro
// All covers and the preview:   npm run cover all
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { readFile } from "node:fs/promises";

const wanted = process.argv[2];
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const browser = await openBrowser("chrome");

// Draw one picture and save it.
const save = async (id, file, inputProps = {}) => {
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
  await renderStill({ serveUrl, composition, inputProps, puppeteerInstance: browser, output: `out/covers/${file}.png` });
  console.log(`Saved out/covers/${file}.png`);
};

// Every cover has an id such as "cover-intro".
const all = (await getCompositions(serveUrl, { puppeteerInstance: browser }))
  .map(({ id }) => id)
  .filter((id) => id.startsWith("cover-"))
  .map((id) => id.replace("cover-", ""));

if (wanted === "all") {
  await Promise.all(all.map((name) => save(`cover-${name}`, name)));
  // The preview uses the finished files, so we see the real result.
  const pictures = await Promise.all(
    all.map(async (name) => `data:image/png;base64,${await readFile(`out/covers/${name}.png`, "base64")}`),
  );
  await save("covers-preview", "preview", { pictures });
  await save("covers-preview-small", "preview-120px", { pictures, small: true });
} else if (all.includes(wanted)) {
  await save(`cover-${wanted}`, wanted);
} else {
  console.log(`Please write the name of a story: ${all.join(", ")}, or all.`);
  process.exitCode = 1;
}
await browser.close({ silent: true });
