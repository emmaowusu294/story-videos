// A big word that hits the screen. It starts far too big, gets a little too small
// (this is the overshoot), and then settles.
import type { FC } from "react";
import { interpolate } from "remotion";
import { COLORS, FONT } from "../theme";

export const SlamWord: FC<{
  text: string;
  x: number;
  y: number;
  frame: number;
  start: number; // the frame of the hit
  size?: number;
  color?: string;
}> = ({ text, x, y, frame, start, size = 200, color = COLORS.line }) => {
  // The word flies in for 3 frames, so it lands exactly at "start".
  const age = frame - start;
  if (age < -3) return null;
  const scale = interpolate(age, [-3, 0, 2, 5, 8], [3, 0.9, 1.06, 0.985, 1], { extrapolateRight: "clamp" });
  return (
    <text
      transform={`translate(${x} ${y}) scale(${scale})`}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily={FONT}
      fontSize={size}
      letterSpacing={-3}
      fill={color}
      stroke={COLORS.background}
      strokeWidth={22}
      strokeLinejoin="round"
      paintOrder="stroke"
      opacity={age < 0 ? 0.45 : 1}
    >
      {text}
    </text>
  );
};
