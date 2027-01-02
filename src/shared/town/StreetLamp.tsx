// An old street lamp with a soft light. (x, y) is the point where it stands.
import { useId } from "react";
import type { FC } from "react";
import { NIGHT } from "./colors";

export const StreetLamp: FC<{ x: number; y: number; size?: number; bright?: number }> = ({ x, y, size = 1, bright = 1 }) => {
  const id = `lamp-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={NIGHT.lamp} stopOpacity={0.5 * bright} />
        <stop offset="35%" stopColor={NIGHT.lamp} stopOpacity={0.14 * bright} />
        <stop offset="100%" stopColor={NIGHT.lamp} stopOpacity={0} />
      </radialGradient>
      {/* Light on the ground */}
      <ellipse cy={4} rx={190} ry={24} fill={NIGHT.lamp} opacity={0.1 * bright} />
      <g stroke={NIGHT.pavementEdge} strokeLinecap="round" fill="none">
        <path d="M 0 0 V -560" strokeWidth={17} />
        <path d="M -30 -4 H 30" strokeWidth={22} />
        <path d="M -15 -120 H 15 M -46 -520 H 46" strokeWidth={13} />
      </g>
      <circle cy={-618} r={250} fill={`url(#${id})`} />
      <path d="M -34 -660 H 34 L 24 -572 H -24 Z" fill={NIGHT.lamp} opacity={0.35 + 0.5 * bright} />
      <path d="M -46 -660 L 0 -706 L 46 -660 Z" fill={NIGHT.pavementEdge} />
      <path d="M -28 -568 H 28" stroke={NIGHT.pavementEdge} strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};
