// "Intro": the first video of the channel. All the words and settings are here.
// The animation, the voice code AND the music code read this file.
import type { StoryScript } from "../../shared/storyTypes";

export const script: StoryScript = {
  slug: "intro",

  // The same voice as The Bucket, but a little faster.
  voice: "am_michael",
  speed: 1.12,
  voiceVolume: 0.9, // so the voice and a heavy hit together never crackle
  normalPause: 0.1,

  // The speed of the music (beats per minute). Because this is set,
  // every scene starts exactly on a beat.
  bpm: 105,

  // The music is made by our own code: python music/make_music.py intro
  // The volume is already right inside the file, so here it is 1.
  music: {
    file: "intro.wav",
    volume: 1,
    beat: "a", // the quirky hip-hop beat from music/beats.py
    // The first full bar starts after 1 beat. Then the big drop falls
    // exactly on the word "Oddly" in scene 5 (beat 29).
    pickup: 1,
    // One mood for every bar (4 beats).
    moods: [
      "more", "more", "more", // scene 1 and the start of scene 2
      "push", "push", "push", // scenes 2 and 3
      "lift", // the three quick people in scene 4
      "quiet", // "there's usually a reason"
      "drop", "drop", "drop", "drop", // scenes 5 and 6
      "end", // the question mark
    ],
    // Moments when the music stops, counted in beats from the start of the video:
    // before the cut to lunch, before the heavy "ok", and after the quick people.
    stops: [
      { at: 3.5, beats: 0.5 },
      { at: 12, beats: 1 },
      { at: 25, beats: 0.5 },
    ],
  },

  // onBeat = words that must land exactly on a beat. The code makes the pause
  // before the sentence a little longer or shorter until it fits.
  scenes: [
    { id: 1, still: 0.3, voice: "You replayed that conversation all night. They forgot it by lunch.", onBeat: ["They"] },
    { id: 2, still: 0.35, voice: 'You typed a long message. Deleted it. Then sent "ok".', onBeat: ["Deleted", "ok"], hide: ["ok"] },
    { id: 3, still: 0.35, voice: "You checked the fridge three times, like the food was going to change." },
    { id: 4, still: 0.4, voice: "We all do strange things. And there's usually a reason.", onBeat: ["And"] },
    {
      id: 5, still: 0.25,
      voice: "This is Oddly Human. Small stories about why we think, love, hurt and hide the way we do.",
      onBeat: ["Oddly", "think", "love", "hurt"], hide: ["Oddly", "Human"],
    },
    // A longer pause: the question mark pops up, and we hold the picture for 1 second.
    { id: 6, still: 0.95, voice: "If you've done any of these this week, you're in the right place.", pauseAfter: 1.15 },
  ],
};
