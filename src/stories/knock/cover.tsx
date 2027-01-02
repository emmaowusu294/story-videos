// The cover of "Knock": a huge door is half open, and nobody is there.
// He stands next to it and is very small.
import type { FC } from "react";
import type { CoverInfo } from "../../shared/Cover";
import { Edge } from "../../shared/Cover";
import { standing } from "../../shared/pose";
import { StickMan } from "../../shared/StickMan";
import { COLORS } from "../../shared/theme";

const DOOR = { left: 400, right: 900, top: 285, bottom: 1160 };
const EDGE = { x: 660, top: 215, bottom: 1262 }; // the edge of the open door, close to us

// A point on the open door: "a" goes from the hinge (right) to the edge, "b" from the top to the bottom.
const at = (a: number, b: number) => {
  const top = DOOR.top + (EDGE.top - DOOR.top) * a;
  const bottom = DOOR.bottom + (EDGE.bottom - DOOR.bottom) * a;
  return `${DOOR.right + (EDGE.x - DOOR.right) * a} ${top + (bottom - top) * b}`;
};
const panel = (a: number, b: number, c: number, d: number) => `M ${at(a, b)} L ${at(c, b)} L ${at(c, d)} L ${at(a, d)} Z`;

const Picture: FC = () => (
  <g strokeLinejoin="round">
    <defs>
      <linearGradient id="knock-light" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#FFF3DC" />
        <stop offset="100%" stopColor="#FFC58E" />
      </linearGradient>
      <linearGradient id="knock-floor" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#FFD3A6" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#F0569B" stopOpacity={0} />
      </linearGradient>
    </defs>
    {/* The light falls out of the door, over the floor. */}
    <path d={`M ${DOOR.left} ${DOOR.bottom} H ${DOOR.right} L 760 1560 H -40 Z`} fill="url(#knock-floor)" />
    <rect x={DOOR.left} y={DOOR.top} width={DOOR.right - DOOR.left} height={DOOR.bottom - DOOR.top} fill="url(#knock-light)" />
    <path d={`M ${DOOR.left} ${DOOR.bottom} V ${DOOR.top} H ${DOOR.right} V ${DOOR.bottom}`} fill="none" stroke="#7A2F5C" strokeWidth={34} />
    {/* The door */}
    <path d={panel(0, 0, 1, 1)} fill="#4A2350" stroke={COLORS.background} strokeWidth={10} />
    {[[0.06, 0.42], [0.5, 0.94]].map(([b, d]) => <path key={b} d={panel(0.16, b, 0.84, d)} fill="#36193F" stroke="#8A4379" strokeWidth={10} />)}
    <path d={`M ${at(1, 0)} L ${at(1, 1)}`} stroke="#FFE2B8" strokeWidth={16} strokeLinecap="round" />
    <circle cx={698} cy={760} r={24} fill={COLORS.dawn} stroke={COLORS.background} strokeWidth={8} />
    {/* He looks into the light. */}
    <ellipse cx={252} cy={1196} rx={90} ry={13} fill={COLORS.background} opacity={0.5} />
    <Edge size={9}>
      <StickMan pose={standing(0, 0, -6)} x={258} y={1196} size={0.84} facing={1} wind={0.2} />
    </Edge>
  </g>
);

export const cover: CoverInfo = {
  title: ["THE KNOCKING", "STOPPED"],
  topic: "love",
  glow: { x: 560, y: 760, size: 820 },
  Picture,
};
