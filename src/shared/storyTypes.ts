// This describes what a story needs.
import type { FC } from "react";

// One scene in a script file.
export type SceneScript = {
  id: number; // the scene number, starting at 1
  voice: string; // the exact words the voice says
  pauseAfter?: number; // seconds of quiet after the voice (if it is not the normal pause)
  orange?: string[]; // caption words about loss
  blue?: string[]; // caption words about water or "full"
  still?: number; // the best moment for a still picture (0 is the start, 1 is the end)
  hide?: string[]; // words we do not caption, because they are already big on screen
};

// A whole script file.
export type StoryScript = {
  slug: string; // short name, used for file and folder names
  voice: string; // the Kokoro voice name
  speed: number; // 1 is normal, smaller is slower
  normalPause: number; // seconds of quiet after most scenes
  // You can add quiet music. Put the file in public/music/ and write, for example:
  // music: { file: "calm.mp3", volume: 0.08 }
  music?: { file: string; volume: number };
  scenes: SceneScript[];
};

// The times that the Python voice code measured.
export type WordTime = { text: string; start: number; end: number };
export type SceneTiming = {
  id: number;
  file: string;
  duration: number;
  words: WordTime[];
};

// Every scene component receives these three things.
export type SceneProps = {
  frame: number; // frames since this scene started
  length: number; // how many frames this scene lasts
  at: (word: number) => number; // the frame where a word is spoken (0 is the first word)
};

// How we travel from one scene to the next one.
// "cut"  = an instant change
// "side" = the camera slides to the right
// "down" = the camera falls down, like a drop
export type Move = "cut" | "side" | "down";

// One small sound inside a scene.
export type SoundCue = {
  sound: "drip" | "step-1" | "step-2" | "thud" | "pour";
  frame: number; // when it starts, counted from the start of the scene
  volume: number; // the voice is 1, so these stay small
  length?: number; // only for long sounds, such as pouring: how many frames
};

// Lists the sounds of one scene.
export type SceneSounds = (info: Omit<SceneProps, "frame">) => SoundCue[];

// A scene, the movement that leads INTO it, and its sounds.
export type StoryScene = { draw: FC<SceneProps>; enter: Move; sounds?: SceneSounds };
