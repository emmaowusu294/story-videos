// A speech bubble with a small tail.
import type { FC } from "react";
import { COLORS, FONT } from "../theme";

export const SpeechBubble: FC<{ x: number; y: number; width: number; text: string; scale?: number }> = ({
  x,
  y,
  width,
  text,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* The point (0, 0) is the end of the tail, so the bubble grows from his mouth. */}
    <path d="M 0 0 L 30 -66 L 92 -66 Z" fill={COLORS.line} />
    <rect x={-60} y={-196} width={width} height={134} rx={50} fill={COLORS.line} />
    <text x={-60 + width / 2} y={-111} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={COLORS.background}>
      {text}
    </text>
  </g>
);
