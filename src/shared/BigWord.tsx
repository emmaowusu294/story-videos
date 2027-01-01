// A very big word on the screen, such as HALF or 15 DAYS.
import type { FC } from "react";
import { pop } from "./motion";
import { COLORS, FONT, MIDDLE } from "./theme";

export const BigWord: FC<{
  text: string;
  frame: number;
  start: number;
  y: number;
  color: string;
  size?: number;
}> = ({ text, frame, start, y, color, size = 250 }) => {
  if (frame < start) return null;
  const scale = 0.5 + 0.5 * pop(frame, start);
  return (
    <text
      transform={`translate(${MIDDLE} ${y}) scale(${scale})`}
      textAnchor="middle"
      fontFamily={FONT}
      fontSize={size}
      letterSpacing={-4}
      fill={color}
      stroke={COLORS.background}
      strokeWidth={22}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {text}
    </text>
  );
};
