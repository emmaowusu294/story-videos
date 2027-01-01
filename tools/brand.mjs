// Saves the profile pictures, the banner and one preview image in out/brand/.
// Run it with:  npm run brand
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { readFile } from "node:fs/promises";

const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const browser = await openBrowser("chrome");

// Draw one picture and save it as a PNG file.
const save = async (id, inputProps = {}) => {
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
  await renderStill({ serveUrl, composition, inputProps, puppeteerInstance: browser, output: `out/brand/${id}.png` });
  console.log(`Saved out/brand/${id}.png`);
};

// Read a finished PNG file, so the preview shows the real file.
const open = async (id) => `data:image/png;base64,${await readFile(`out/brand/${id}.png`, "base64")}`;

const profiles = ["profile-front", "profile-thinking", "profile-question"];
await Promise.all([...profiles, "banner"].map((id) => save(id)));
await save("brand-preview", {
  avatar: await open("profile-question"), // the one we use for the channel
  banner: await open("banner"),
});
await browser.close({ silent: true });
