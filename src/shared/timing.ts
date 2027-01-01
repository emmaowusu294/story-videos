// Works out how long each scene is. The voice decides; nothing is typed by hand.
import { staticFile } from "remotion";
import type { SceneTiming, StoryScript } from "./storyTypes";
import { VIDEO } from "./theme";

// Read the file that the Python voice code made.
export const loadTimings = async (slug: string): Promise<SceneTiming[]> => {
  const answer = await fetch(staticFile(`audio/${slug}/timings.json`));
  if (!answer.ok) {
    throw new Error(`No voice found. Run: python voice/make_voice.py ${slug}`);
  }
  return answer.json();
};

// The start and length of every scene, in frames.
export const planScenes = (script: StoryScript, timings: SceneTiming[]) => {
  let start = 0;
  return script.scenes.map((scene, i) => {
    const pause = scene.pauseAfter ?? script.normalPause;
    const length = Math.ceil((timings[i].duration + pause) * VIDEO.fps);
    const plan = { scene, timing: timings[i], start, length };
    start += length;
    return plan;
  });
};

// The length of the whole video, in frames.
export const totalLength = (script: StoryScript, timings: SceneTiming[]) => {
  const last = planScenes(script, timings).at(-1);
  return last ? last.start + last.length : 1;
};
