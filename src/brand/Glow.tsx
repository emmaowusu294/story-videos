// The dark ink blue background with a soft glow. Every brand picture uses it.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { COLORS } from "../shared/theme";

type Props = {
  width: number;
  height: number;
  glow: { x: number; y: number; size: number; strength?: number };
  children: ReactNode;
};

export const GlowPicture: FC<Props> = ({ width, height, glow, children }) => {
  const id = `glow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      <radialGradient id={id}>
        <stop offset="0%" stopColor="#4A5A92" />
        <stop offset="45%" stopColor="#2B3660" stopOpacity={0.8} />
        <stop offset="100%" stopColor={COLORS.background} stopOpacity={0} />
      </radialGradient>
      <rect width={width} height={height} fill={COLORS.background} />
      <circle cx={glow.x} cy={glow.y} r={glow.size} fill={`url(#${id})`} opacity={glow.strength ?? 1} />
      {children}
    </svg>
  );
};
