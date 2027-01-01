// Plays the small sounds, and works out when steps and drips happen.
import { Audio } from "@remotion/media";
import type { FC } from "react";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { steady } from "./motion";
import type { SoundCue } from "./storyTypes";
import { landingAge } from "./Water";

// One sound. Long sounds fade in and out softly.
const OneSound: FC<{ cue: SoundCue; length: number }> = ({ cue, length }) => {
  const frame = useCurrentFrame();
  const fade = cue.length ? steady(frame, 0, 5, 0, 1) * steady(frame, length - 10, length, 1, 0) : 1;
  return <Audio src={staticFile(`audio/sounds/${cue.sound}.wav`)} volume={cue.volume * fade} />;
};

export const Sounds: FC<{ cues: SoundCue[]; start: number }> = ({ cues, start }) => (
  <>
    {cues.map((cue, i) => {
      // Short sounds last less than one second.
      const length = cue.length ?? 24;
      return (
        <Sequence key={i} from={start + cue.frame} durationInFrames={length} name={cue.sound} layout="none">
          <OneSound cue={cue} length={length} />
        </Sequence>
      );
    })}
  </>
);

// A foot lands two times in each walk cycle.
// We use the same numbers as the drawing, so the sound fits the feet.
export const footsteps = (
  cycleAt: (frame: number) => number,
  from: number,
  to: number,
  volume = 0.16,
): SoundCue[] => {
  const cues: SoundCue[] = [];
  for (let frame = from + 1; frame < to; frame++) {
    const before = Math.floor(cycleAt(frame - 1) * 2);
    const now = Math.floor(cycleAt(frame) * 2);
    if (now > before) cues.push({ sound: now % 2 ? "step-1" : "step-2", frame, volume });
  }
  return cues;
};

// The moments when the drops of <Drips> hit the floor.
export const drips = (
  drop: { y: number; floor: number; start: number; every: number },
  from: number,
  to: number,
  volume = 0.1,
): SoundCue[] => {
  const cues: SoundCue[] = [];
  const age = landingAge(drop.y, drop.floor);
  for (let born = drop.start; born + age < to; born += drop.every) {
    const frame = Math.round(born + age);
    if (frame >= from) cues.push({ sound: "drip", frame, volume });
  }
  return cues;
};
