// Small helpers for soft, natural movement.
import { Easing, interpolate, spring } from "remotion";
import { VIDEO } from "./theme";

// Go from one number to another between two frames. It starts and ends softly.
export const move = (
  frame: number,
  start: number,
  end: number,
  from: number,
  to: number,
) =>
  interpolate(frame, [start, Math.max(end, start + 1)], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

// Same as "move", but at a steady speed.
export const steady = (
  frame: number,
  start: number,
  end: number,
  from: number,
  to: number,
) =>
  interpolate(frame, [start, Math.max(end, start + 1)], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Something pops in: from 0 to 1, with a small soft bounce.
export const pop = (frame: number, start: number) =>
  spring({
    frame: frame - start,
    fps: VIDEO.fps,
    config: { damping: 13, stiffness: 170, mass: 0.7 },
  });

// A heavier, slower spring for people changing their position. No bounce.
export const settle = (frame: number, start: number) =>
  spring({
    frame: frame - start,
    fps: VIDEO.fps,
    config: { damping: 20, stiffness: 90, mass: 0.9 },
  });

// A gentle swing left and right that never stops. "seconds" is one full swing.
export const sway = (frame: number, seconds: number, size: number, shift = 0) =>
  Math.sin((frame / VIDEO.fps / seconds) * Math.PI * 2 + shift) * size;

// A number that looks random, but is the same every time for the same seed.
export const chance = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};
