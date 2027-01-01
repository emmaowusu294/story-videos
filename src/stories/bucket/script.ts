// "The Bucket": all the words and settings for this story.
// The animation AND the Python voice code both read this file,
// so this is the only place where the words are written.
// The story words are not covered by the MIT licence. See the README.
import type { StoryScript } from "../../shared/storyTypes";

export const script: StoryScript = {
  slug: "bucket",

  // The Kokoro voice. Listen to the samples, then put your favourite here.
  voice: "am_michael",
  speed: 0.95,

  // The quiet time after each scene, in seconds.
  normalPause: 0.35,

  // orange = loss words, blue = water words,
  // hide = words that are already big on the screen, so they get no caption.
  // still = the best moment of the scene for a still picture (0.5 is the middle).
  scenes: [
    { id: 1, still: 0.5, voice: "This man walks two hours every day to fetch water.", blue: ["water"] },
    { id: 2, still: 0.85, voice: "He fills it to the top. He gets home. It's half empty.", blue: ["top"], orange: ["half", "empty"] },
    { id: 3, still: 0.6, voice: "So he blames the road." },
    { id: 4, still: 0.9, voice: "Next day, he wakes up earlier. He walks faster. Still half.", hide: ["half"] },
    // A longer pause, so the hole can sink in.
    { id: 5, still: 0.75, voice: "He never looks down. There's a hole in the bucket.", orange: ["hole"], pauseAfter: 1.2 },
    { id: 6, still: 0.72, voice: "That's you. You work hard all day, then wonder where it all went.", orange: ["went"] },
    { id: 7, still: 0.85, voice: "Ten minutes on your phone. It was never ten minutes." },
    {
      id: 8, still: 0.27,
      voice:
        "You got paid on Friday. By Monday you're checking your balance twice, like it might change its mind.",
    },
    {
      id: 9, still: 0.28,
      voice: "You said yes to a favour you didn't want to do. There went your Sunday.",
      orange: ["went"], hide: ["Sunday"],
    },
    // A longer pause, for one drop falling in the dark.
    { id: 10, still: 0.56, voice: "None of it felt big. A leak never does.", orange: ["leak"], pauseAfter: 1.2 },
    { id: 11, still: 0.62, voice: "But one hour a day is fifteen full days a year.", hide: ["fifteen", "full", "days"] },
    { id: 12, still: 0.9, voice: "So don't wake up earlier. Don't walk faster. Put the bucket down." },
    { id: 13, still: 0.85, voice: "Find one hole. Just one. And close it.", orange: ["hole"] },
    { id: 14, still: 0.6, voice: "Next morning. Same road. Same bucket. Same two hours." },
    // A longer pause, to enjoy the full bucket.
    { id: 15, still: 0.8, voice: "He got home, and it was full.", blue: ["full"], pauseAfter: 1.2 },
    // Hold the last picture for 1.5 seconds, then end.
    { id: 16, still: 0.85, voice: "It was never the road.", pauseAfter: 1.5 },
  ],
};
