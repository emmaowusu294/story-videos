// This describes what a story script file must contain.

export type SceneScript = {
  id: number; // the scene number, starting at 1
  voice: string; // the exact words the voice says
  pauseAfter?: number; // seconds of quiet after the voice (if it is not the normal pause)
};

export type StoryScript = {
  slug: string; // short name, used for file and folder names
  voice: string; // the Kokoro voice name
  speed: number; // 1 is normal, smaller is slower
  normalPause: number; // seconds of quiet after most scenes
  scenes: SceneScript[];
};
