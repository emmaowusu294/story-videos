// "Spotlight": why we think that everybody looks at us. All the words and settings are here.
// The animation, the voice code AND the music code read this file.
import type { StoryScript } from "../../shared/storyTypes";

export const script: StoryScript = {
  slug: "spotlight",

  // The same voice, speed and balance as the intro.
  voice: "am_michael",
  speed: 1.12,
  voiceVolume: 0.9,
  normalPause: 0.1,

  // The same speed as the intro. Every scene starts exactly on a beat.
  bpm: 105,

  // The music is made by our own code: python music/make_music.py spotlight
  music: {
    file: "spotlight.wav",
    volume: 1,
    beat: "a", // the same quirky beat as in the intro
    // The first full bar starts after 3 beats. Then the big drop falls
    // exactly on "their own light" in scene 7 (beat 55).
    pickup: 3,
    // One mood for every bar (4 beats).
    moods: [
      "more", "more", "more", "more", // scenes 1 and 2
      "push", "push", // scene 3: the light follows him
      "more", "more", // scene 4
      "push", "push", // scene 5
      "push", "push", // scene 6
      "lift", // the mirrors
      "quiet", // "And everyone else?"
      "drop", "drop", "drop", "drop", "drop", // the whole town, and scenes 8 and 9
      "end", // the question mark
    ],
    // Moments when the music stops, counted in beats from the start of the video:
    // when his hand freezes, before the light slams on, and before "SPOTLIGHT EFFECT".
    stops: [
      { at: 11.5, beats: 1.5 },
      { at: 17.5, beats: 0.5 },
      { at: 39.5, beats: 0.5 },
    ],
  },

  // Every caption waits for the real start of its word.
  exactWords: true,

  // The captions are 40% bigger than in the intro.
  captionSize: 1.4,

  // onBeat = words that must land exactly on a beat.
  scenes: [
    { id: 1, still: 0.02, voice: "You tripped on the stairs. So you checked your phone, like the phone did it." },
    { id: 2, still: 0.3, voice: "You waved back at someone. They were waving at the person behind you. You still think about it." },
    // A longer pause: the light needs a few beats to follow him.
    { id: 3, still: 0.5, voice: "It feels like there's a light on you. Everywhere you go.", onBeat: ["light", "Everywhere"], pauseAfter: 0.5 },
    { id: 4, still: 0.4, voice: "So researchers put students in an embarrassing T-shirt, and sent them into a room.", onBeat: ["T-shirt"] },
    {
      id: 5, still: 0.45,
      voice: "The students guessed half the room noticed. It was only about a quarter.",
      onBeat: ["half"], hide: ["half", "a", "quarter"],
    },
    {
      id: 6, still: 0.35,
      voice: "It's called the spotlight effect. We think people see us far more than they do.",
      onBeat: ["spotlight"], hide: ["spotlight", "effect"],
    },
    // The biggest moment: the town needs time after the last word.
    {
      id: 7, still: 0.9,
      voice: "Why? Because you watch yourself all day. And everyone else? They're busy under their own light.",
      onBeat: ["Why", "their"], pauseAfter: 1.9,
    },
    { id: 8, still: 0.5, voice: "So wear the shirt. Ask the question. Dance badly.", onBeat: ["wear", "Ask", "Dance"], pauseAfter: 0.4 },
    // A longer pause: his light goes off, the question mark pops up, and we hold for 1 second.
    { id: 9, still: 0.95, voice: "Some people will notice. Then they'll go back to worrying about themselves.", onBeat: ["Some", "Then"], pauseAfter: 1.4 },
  ],
};
