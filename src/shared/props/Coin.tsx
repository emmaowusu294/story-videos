// A simple coin. A coin that is lost turns orange.
import type { FC } from "react";
import { COLORS } from "../theme";

export const Coin: FC<{ x: number; y: number; size?: number; turn?: number; lost?: boolean }> = ({
  x,
  y,
  size = 28,
  turn = 0,
  lost = false,
}) => {
  const color = lost ? COLORS.leak : COLORS.line;
  // Making the coin narrow and wide again looks like spinning.
  const width = 0.35 + 0.65 * Math.abs(Math.cos(turn));
  return (
    <g transform={`translate(${x} ${y}) scale(${(size / 28) * width} ${size / 28})`}>
      <circle r={28} fill={COLORS.inside} stroke={color} strokeWidth={8} />
      <circle r={12} fill={color} />
    </g>
  );
};
