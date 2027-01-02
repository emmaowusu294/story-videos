// The last step for the sound. Voice, music and effects are already mixed.
// We raise the whole mix as one, so the balance between them stays the same.
// A gentle limiter holds the highest peaks, so nothing crackles.
// To only measure a file:  node tools/loud.mjs out/intro.mp4
import { execFile } from "node:child_process";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { sound } from "./sound-settings.mjs";

const run = (args) => promisify(execFile)("ffmpeg", ["-hide_banner", "-nostats", ...args], { maxBuffer: 1e8 });

// How loud is a file? (LUFS, and the true peak in dBTP)
export const measure = async (file) => {
  const { stderr } = await run(["-i", file, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const end = stderr.slice(stderr.lastIndexOf("Summary:"));
  return {
    loudness: Number(end.match(/I:\s+(-?[\d.]+) LUFS/)[1]),
    truePeak: Number(end.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]),
  };
};

export const makeLoud = async (from, to) => {
  const before = await measure(from);
  let gain = sound.loudness - before.loudness; // how much louder, in dB
  let top = sound.truePeak - 0.3; // MP4 sound changes the peaks a little, so we leave some space
  let after;
  // The limiter and the MP4 sound change the result a little. So we measure it and try again.
  for (let round = 0; round < 6; round++) {
    const filter = [
      "aresample=192000", // with more samples, the limiter also sees the peaks between the samples
      `volume=${gain.toFixed(3)}dB`,
      `alimiter=limit=${(10 ** (top / 20)).toFixed(4)}:attack=5:release=80:level=false`,
      "aresample=48000",
    ].join(",");
    // The picture is only copied. It does not change.
    await run(["-y", "-i", from, "-c:v", "copy", "-af", filter, "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", to]);
    after = await measure(to);
    const quiet = sound.loudness - after.loudness;
    const over = after.truePeak - sound.truePeak;
    if (Math.abs(quiet) <= 0.1 && over <= 0) break;
    gain += quiet;
    if (over > 0) top -= over + 0.1;
  }
  console.log(`Before: ${before.loudness} LUFS, peak ${before.truePeak} dBTP (raised by ${gain.toFixed(1)} dB)`);
  console.log(`After:  ${after.loudness} LUFS, peak ${after.truePeak} dBTP -> ${to}`);
  if (Math.abs(after.loudness - sound.loudness) > 0.5 || after.truePeak > sound.truePeak) {
    throw new Error("The sound did not reach the target. Please check the mix.");
  }
};

if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { loudness, truePeak } = await measure(process.argv[2]);
  console.log(`${process.argv[2]}: ${loudness} LUFS, peak ${truePeak} dBTP`);
}
