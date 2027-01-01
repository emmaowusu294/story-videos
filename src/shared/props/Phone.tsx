// A phone with a bright screen. Anything can go on the screen.
import type { FC, ReactNode } from "react";
import { COLORS } from "../theme";

export const Phone: FC<{ x: number; y: number; size?: number; tilt?: number; children?: ReactNode }> = ({
  x,
  y,
  size = 1,
  tilt = 0,
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
    <rect x={-50} y={-92} width={100} height={184} rx={18} fill={COLORS.background} stroke={COLORS.line} strokeWidth={9} />
    <rect x={-38} y={-76} width={76} height={152} rx={8} fill={COLORS.line} opacity={0.92} />
    {children}
  </g>
);
