// A spotlight that shines down on somebody: the lamp, the beam and the light on the ground.
// Draw it BEHIND the person, so the person stays bright and clear.
import { useId } from "react";
import type { FC } from "react";
import { NIGHT } from "./colors";

export const Spotlight: FC<{
  x: number; // the middle of the light on the ground
  y: number; // the ground
  from?: { x: number; y: number }; // where the lamp is
  width?: number; // how wide the light is on the ground
  on?: number; // 0 is off, 1 is on
  lamp?: boolean; // draw the lamp itself
  bright?: number; // 1 is normal
}> = ({ x, y, from = { x, y: y - 1500 }, width = 560, on = 1, lamp = true, bright = 1 }) => {
  const id = `spot-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const half = width / 2;
  const size = width / 560; // the lamp fits the light
  const neck = 34 * size;
  // The lamp turns towards the person.
  const turn = (Math.atan2(x - from.x, y - from.y) * -180) / Math.PI;
  return (
    <g>
      {on > 0 ? (
        <g opacity={on}>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={NIGHT.lamp} stopOpacity={0.55 * bright} />
            <stop offset="60%" stopColor={NIGHT.lamp} stopOpacity={0.24 * bright} />
            <stop offset="100%" stopColor={NIGHT.lamp} stopOpacity={0.2 * bright} />
          </linearGradient>
          <path d={`M ${from.x - neck} ${from.y} L ${x - half} ${y} A ${half} ${half * 0.17} 0 0 0 ${x + half} ${y} L ${from.x + neck} ${from.y} Z`} fill={`url(#${id})`} />
          <ellipse cx={x} cy={y} rx={half} ry={half * 0.17} fill={NIGHT.lamp} opacity={0.4 * bright} />
        </g>
      ) : null}
      {lamp ? (
        <g transform={`translate(${from.x} ${from.y}) rotate(${turn}) scale(${size})`}>
          <path d="M -30 -78 H 30 L 58 6 H -58 Z" fill={NIGHT.trim} stroke={NIGHT.pavementEdge} strokeWidth={9} strokeLinejoin="round" />
          <ellipse cy={6} rx={54} ry={13} fill={NIGHT.lamp} opacity={0.25 + 0.75 * on} />
        </g>
      ) : null}
    </g>
  );
};
