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

// How many frames one beat of music lasts. It is not a whole number,
// so we only round at the very end. Then the picture never drifts away from the music.
export const beatLength = (bpm: number) => (60 / bpm) * VIDEO.fps;

// The start and length of every scene, in frames.
export const planScenes = (script: StoryScript, timings: SceneTiming[]) => {
  let start = 0;
  let beats = 0; // how many beats of music have passed
  return script.scenes.map((scene, i) => {
    const seconds = timings[i].duration + (scene.pauseAfter ?? script.normalPause);
    let end = start + Math.ceil(seconds * VIDEO.fps);
    if (script.bpm) {
      // With music, a scene lasts a whole number of beats, so every cut is on a beat.
      beats += Math.ceil((seconds * script.bpm) / 60);
      end = Math.round(beats * beatLength(script.bpm));
    }
    const plan = { scene, timing: timings[i], start, length: end - start };
    start = end;
    return plan;
  });
};

// The length of the whole video, in frames.
export const totalLength = (script: StoryScript, timings: SceneTiming[]) => {
  const last = planScenes(script, timings).at(-1);
  return last ? last.start + last.length : 1;
};
