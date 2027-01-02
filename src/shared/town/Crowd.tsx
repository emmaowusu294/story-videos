// Many different people. Nobody has a scarf, so our stick man is always easy to find.
import type { FC, ReactNode } from "react";
import { FrontMan, RESTING } from "../FrontMan";
import { chance } from "../motion";
import { BODY } from "../pose";
import type { Point } from "../pose";
import { COLORS } from "../theme";
import { NIGHT } from "./colors";

// The middle of the head, for a person of size 1.
export const HEAD_Y = -198 - BODY.torso - BODY.head - 24;

// Small things that make everybody different: hair, hats and headphones.
const line = { stroke: COLORS.line, strokeWidth: 15, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const LOOKS: ReactNode[] = [
  null,
  // a bun
  <circle key="bun" cy={-72} r={21} fill={COLORS.line} />,
  // a cap
  <path key="cap" d="M -52 -18 Q -50 -66 0 -66 Q 50 -66 52 -18 H 88" {...line} fill={COLORS.quiet} />,
  // curly hair
  <g key="curls" fill={COLORS.line}>{[-44, -22, 0, 22, 44].map((x) => <circle key={x} cx={x} cy={-62 + Math.abs(x) * 0.5} r={17} />)}</g>,
  // headphones
  <path key="phones" d="M -62 6 V -8 A 62 62 0 0 1 62 -8 V 6" {...line} strokeWidth={18} />,
  // spiky hair
  <path key="spikes" d="M -38 -46 L -42 -84 L -16 -62 L 0 -94 L 16 -62 L 42 -84 L 38 -46" {...line} fill={COLORS.line} />,
  // a warm hat with a ball on top
  <g key="beanie"><path d="M -54 -16 Q -50 -70 0 -70 Q 50 -70 54 -16 Z" {...line} fill={COLORS.quiet} /><circle cy={-84} r={15} fill={COLORS.line} /></g>,
  // long hair
  <path key="long" d="M -56 48 Q -74 -62 0 -62 Q 74 -62 56 48" {...line} strokeWidth={20} />,
];

// One person who looks at us. "seed" decides how he or she looks.
export const Person: FC<{ x: number; y: number; size: number; seed: number; hands?: [Point, Point]; tilt?: number; nod?: number }> = ({
  x, y, size, seed, hands = RESTING, tilt = 0, nod = 0,
}) => (
  <g>
    <FrontMan x={x} y={y} size={size} scarf={false} hands={hands} tilt={tilt} nod={nod} />
    <g transform={`translate(${x} ${y}) scale(${size}) translate(0 ${nod}) rotate(${tilt} 0 ${-198 - BODY.torso}) translate(0 ${HEAD_Y})`}>
      {LOOKS[((seed % LOOKS.length) + LOOKS.length) % LOOKS.length]}
    </g>
  </g>
);

// People in a grid. "light" says how bright each person is: 0 is in the dark, 1 is lit.
export const CrowdGrid: FC<{
  x: number; // the middle of the grid
  y: number; // the feet of the first row
  columns: number;
  count: number;
  gap: { x: number; y: number };
  size: number;
  frame: number;
  light: (person: number) => number;
}> = ({ x, y, columns, count, gap, size, frame, light }) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const px = x + ((i % columns) - (columns - 1) / 2) * gap.x;
      const py = y + Math.floor(i / columns) * gap.y;
      const on = light(i);
      return (
        <g key={i}>
          {/* A warm card of light behind everybody who is lit */}
          <rect x={px - gap.x * 0.46} y={py - gap.y * 0.93} width={gap.x * 0.92} height={gap.y * 0.98} rx={20} fill={NIGHT.walls[0]} opacity={0.55} />
          <rect x={px - gap.x * 0.46} y={py - gap.y * 0.93} width={gap.x * 0.92} height={gap.y * 0.98} rx={20} fill={NIGHT.window} fillOpacity={0.3} stroke={NIGHT.lamp} strokeWidth={6} opacity={on} />
          <g opacity={0.38 + 0.62 * on}>
            <Person x={px} y={py - 6} size={size * (1 + on * 0.06)} seed={i * 3 + Math.floor(i / 8)} tilt={Math.sin(frame / 12 + chance(i) * 6) * 3} />
          </g>
        </g>
      );
    })}
  </g>
);
