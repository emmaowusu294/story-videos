// This describes what a story needs.
import type { FC } from "react";

// One scene in a script file.
export type SceneScript = {
  id: number; // the scene number, starting at 1
  voice: string; // the exact words the voice says
  pauseBefore?: number; // seconds of quiet before the voice starts
  pauseAfter?: number; // seconds of quiet after the voice (if it is not the normal pause)
  orange?: string[]; // caption words about loss
  blue?: string[]; // caption words about water or "full"
  still?: number; // the best moment for a still picture (0 is the start, 1 is the end)
  flat?: string[]; // words that sound flat and bored
  onBeat?: string[]; // words that must land on a beat of the music
  hide?: string[]; // words we do not caption, because they are already big on screen
};

// A whole script file.
export type StoryScript = {
  slug: string; // short name, used for file and folder names
  voice: string; // the Kokoro voice name
  speed: number; // 1 is normal, smaller is slower
  voiceVolume?: number; // 1 is normal. A little less leaves space for loud effects
  softVoice?: boolean; // true: a warmer voice with fewer sharp sounds
  say?: Record<string, string>; // how a word sounds (in phonemes), if the voice reads it wrong
  normalPause: number; // seconds of quiet after most scenes
  exactWords?: boolean; // true: a word never starts in the silence before it
  keepSpoken?: boolean; // true: a word that is followed by silence keeps its start (only with exactWords)
  captionSize?: number; // 1 is the normal caption size, 1.4 is 40% bigger
  bpm?: number; // the speed of the music. If it is set, every scene starts on a beat
  // You can add quiet music. Put the file in public/music/ and write, for example:
  // music: { file: "calm.mp3", volume: 0.08 }
  // The last three are only for music that our own code makes (see music/make_music.py).
  music?: {
    file: string;
    volume: number;
    beat?: "a" | "b" | "c" | "d";
    gapDb?: number; // how loud the music is when nobody speaks (normal: -20)
    voiceDb?: number; // how loud the music is under the voice (normal: -28)
    pickup?: number; // beats before the first full bar starts
    moods?: string[]; // one mood for every bar
    stops?: { at: number; beats: number }[]; // when the music is silent
  };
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
// "whip" = a very fast slide to the right, with motion blur
export type Move = "cut" | "side" | "down" | "whip";

// One small sound inside a scene.
export type SoundCue = {
  sound:
    | "drip" | "step-1" | "step-2" | "thud" | "pour"
    | "whoosh" | "key-1" | "key-2" | "key-3" | "swipe" | "pop" | "slam"
    | "fridge-open" | "fridge-close"
    | "knock" | "bird" | "paper" | "plate" | "door";
  frame: number; // when it starts, counted from the start of the scene
  volume: number; // the voice is 1, so these stay small
  length?: number; // only for long sounds, such as pouring: how many frames
};

// Lists the sounds of one scene.
export type SceneSounds = (info: Omit<SceneProps, "frame">) => SoundCue[];

// A scene, the movement that leads INTO it, and its sounds.
export type StoryScene = { draw: FC<SceneProps>; enter: Move; sounds?: SceneSounds };
