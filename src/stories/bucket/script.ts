// "The Bucket": all the words and settings for this story.
// The animation AND the Python voice code both read this file,
// so this is the only place where the words are written.
import type { StoryScript } from "../../shared/storyTypes";

export const script: StoryScript = {
  slug: "bucket",

  // The Kokoro voice. Listen to the samples, then put your favourite here.
  voice: "am_michael",
  speed: 0.95,

  // The quiet time after each scene, in seconds.
  normalPause: 0.35,

  scenes: [
    { id: 1, voice: "This man walks two hours every day to fetch water." },
    { id: 2, voice: "He fills it to the top. He gets home. It's half empty." },
    { id: 3, voice: "So he blames the road." },
    { id: 4, voice: "Next day, he wakes up earlier. He walks faster. Still half." },
    // A longer pause, so the hole can sink in.
    { id: 5, voice: "He never looks down. There's a hole in the bucket.", pauseAfter: 1.2 },
    { id: 6, voice: "That's you. You work hard all day, then wonder where it all went." },
    { id: 7, voice: "Ten minutes on your phone. It was never ten minutes." },
    {
      id: 8,
      voice:
        "You got paid on Friday. By Monday you're checking your balance twice, like it might change its mind.",
    },
    {
      id: 9,
      voice: "You said yes to a favour you didn't want to do. There went your Sunday.",
    },
    // A longer pause, for one drop falling in the dark.
    { id: 10, voice: "None of it felt big. A leak never does.", pauseAfter: 1.2 },
    { id: 11, voice: "But one hour a day is fifteen full days a year." },
    { id: 12, voice: "So don't wake up earlier. Don't walk faster. Put the bucket down." },
    { id: 13, voice: "Find one hole. Just one. And close it." },
    { id: 14, voice: "Next morning. Same road. Same bucket. Same two hours." },
    // A longer pause, to enjoy the full bucket.
    { id: 15, voice: "He got home, and it was full.", pauseAfter: 1.2 },
    // Hold the last picture for 1.5 seconds, then end.
    { id: 16, voice: "It was never the road.", pauseAfter: 1.5 },
  ],
};
