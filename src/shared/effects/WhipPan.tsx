// A whip pan: the camera turns so fast that the picture gets blurry.
// To use it, write  enter: "whip"  for a scene in the index file of a story.
import type { FC } from "react";
import { VIDEO } from "../theme";

// How many frames the whip pan lasts. 8 frames is about a quarter of a second.
export const WHIP = 8;

// How far the camera has turned: 0 at the start, 1 at the end.
// It starts at full speed (on the beat) and then brakes.
const turned = (age: number) => 1 - (1 - Math.min(Math.max((age + 1) / WHIP, 0), 1)) ** 3;

// Where a scene is during the whip pan. The old scene leaves to the left,
// and the new scene comes in from the right.
export const whipShift = (age: number, leaving: boolean) =>
  (leaving ? -turned(age) : 1 - turned(age)) * VIDEO.width;

// The blur depends on the speed: fast is very blurry, slow is sharp.
const blurSize = (age: number) => Math.round(((turned(age) - turned(age - 1)) * VIDEO.width) / 6);
export const blurFor = (age: number) => (blurSize(age) > 2 ? `url(#whip-${blurSize(age)})` : undefined);

// The blur filters. They only blur from left to right, never up and down.
// A browser needs them on the page, so Story.tsx draws this one time.
export const WhipBlurs: FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {Array.from({ length: WHIP }, (_, age) => (
      <filter key={age} id={`whip-${blurSize(age)}`} x="-20%" width="140%" y="0%" height="100%">
        <feGaussianBlur stdDeviation={`${blurSize(age)} 0`} />
      </filter>
    ))}
  </svg>
);
