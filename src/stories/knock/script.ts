// "Knock": small ways we ask for attention, and what happens when nobody answers.
// All the words and settings are here.
// The animation, the voice code AND the music code read this file.
import type { StoryScript } from "../../shared/storyTypes";

export const script: StoryScript = {
  slug: "knock",

  // The same voice as in the other stories, but softer and a little slower.
  voice: "am_michael",
  speed: 1.02,
  softVoice: true,
  voiceVolume: 0.9,
  normalPause: 0.3,

  // A slow, warm beat. Every scene starts exactly on a beat.
  bpm: 80,

  // The music is made by our own code: python music/make_music.py knock
  music: {
    file: "knock.wav",
    volume: 1,
    beat: "d", // the soft piano beat
    // A soft piano is harder to hear than drums, so it gets a little more volume.
    gapDb: -13,
    voiceDb: -20,
    // The first full bar starts after 1 beat. Then a new bar starts
    // exactly with scene 10 (beat 61), when the piano comes back.
    pickup: 1,
    // One mood for every bar (4 beats).
    moods: [
      "soft", "soft", "soft", "soft", // scenes 1 and 2
      "more", "more", "more", "more", "more", "more", "more", "more", // scenes 3 to 7
      "thin", "thin", // scene 8: less and less
      "silent", "silent", // scene 9: nothing
      "warm", "warm", "last", // scene 10: the piano comes back
    ],
    // When he looks up, everything stops until scene 10.
    stops: [{ at: 53, beats: 8 }],
  },

  // Every caption waits for the real start of its word.
  exactWords: true,
  keepSpoken: true,

  // The same caption size as in "Spotlight".
  captionSize: 1.4,

  // The voice reads "Mm" as two letters ("em em"). So we write down the real sound.
  say: { "Mm.": "mˈmm." },

  scenes: [
    { id: 1, still: 0, voice: 'Someone knocks on your door. Softly. "Look at this bird." You say, "Mm."' },
    // First we hear the real knock on the beat, and one beat later the voice.
    { id: 2, still: 0.6, pauseBefore: 0.75, pauseAfter: 0.15, voice: 'Knock knock. "Guess what happened today." You say, "Later."' },
    { id: 3, still: 0.5, pauseBefore: 0.75, voice: "Knock knock. \"Have you eaten?\" You don't even look up." },
    {
      id: 4, still: 0.9,
      voice: "They weren't asking about the bird. They were asking, \"Are you there?\"",
      hide: ["are", "you", "there"],
    },
    { id: 5, still: 0.5, voice: "Psychologists call these bids. Small ways we ask for someone's attention.", hide: ["bids"] },
    { id: 6, still: 0.5, voice: "Researchers watched newlyweds, then checked on them six years later." },
    {
      id: 7, still: 0.5,
      voice: "The couples still together had answered almost nine out of ten. The ones who divorced? About one in three.",
      hide: ["almost", "nine", "out", "of", "ten", "about", "one", "in", "three"],
    },
    { id: 8, still: 0.7, voice: "Nobody slams the door. The knocking just gets quieter." },
    // A long pause: full silence, and then the cold plate.
    { id: 9, still: 0.9, voice: 'Then one day, you look up. "What were you saying about the bird?"', pauseAfter: 3 },
    // A long pause: he sits down, the bird lands, and we hold the heart for 1.5 seconds.
    { id: 10, still: 0.97, voice: "So if someone is still knocking, open the door.", pauseAfter: 5.6 },
  ],
};
