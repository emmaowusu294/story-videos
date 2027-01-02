// The stick man seen from the front: he looks at us.
// He has the same sizes as the <StickMan> from the side.
import type { FC, ReactNode } from "react";
import { BODY, findJoint } from "./pose";
import type { Point } from "./pose";
import { COLORS } from "./theme";

const HIP = -198;
const SHOULDER = HIP - BODY.torso;
const HEAD = SHOULDER - BODY.head - 24;

// Hands that hang down, next to the body.
export const RESTING: [Point, Point] = [
  { x: 46, y: -204 },
  { x: -46, y: -204 },
];

export const FrontMan: FC<{
  x: number;
  y: number; // the ground under him
  size?: number;
  scarf?: boolean;
  hands?: [Point, Point]; // the hand on the right side of the picture, then the left one
  tilt?: number; // tilts the head, in degrees
  nod?: number; // moves the head down, in pixels
  holding?: ReactNode; // something in the hand on the right side
  feet?: [Point, Point]; // for dancing: the foot on the right side, then the left one
}> = ({ x, y, size = 1.35, scarf = true, hands = RESTING, tilt = 0, nod = 0, holding, feet }) => {
  const arms = hands.map((hand, i) => {
    const side = i === 0 ? 1 : -1;
    const start = { x: side * 5, y: SHOULDER + 14 };
    // The elbows always point away from the body.
    const raised = hand.y < SHOULDER;
    return { start, ...findJoint(start, hand, BODY.arm, (raised ? -side : side) as 1 | -1) };
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <g stroke={COLORS.line} strokeWidth={BODY.line}>
        {/* Legs, feet and body */}
        {feet ? (
          feet.map((foot, i) => {
            const side = i === 0 ? 1 : -1;
            // The knees point away from the body, like the elbows.
            const { joint, end } = findJoint({ x: 0, y: HIP }, { x: foot.x, y: foot.y - 10 }, BODY.leg + 4, side as 1 | -1);
            return <path key={i} d={`M 0 ${HIP} L ${joint.x} ${joint.y} L ${end.x} ${end.y} h ${side * 15}`} />;
          })
        ) : (
          <path d={`M 0 ${HIP} L 25 -10 H 40 M 0 ${HIP} L -25 -10 H -40`} />
        )}
        <path d={`M 0 ${HIP} V ${SHOULDER - 14}`} />
      </g>
      <g transform={`translate(0 ${nod}) rotate(${tilt} 0 ${SHOULDER})`}>
        <circle cy={HEAD} r={BODY.head} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={BODY.line - 4} />
      </g>
      {scarf ? (
        <g stroke={COLORS.scarf}>
          <path d={`M -14 ${SHOULDER - 11} Q -34 ${SHOULDER - 3} -38 ${SHOULDER + 32}`} strokeWidth={20} />
          <path d={`M -23 ${SHOULDER - 17} Q 0 ${SHOULDER - 5} 23 ${SHOULDER - 17}`} strokeWidth={24} />
        </g>
      ) : null}
      <g transform={`translate(${arms[0].end.x} ${arms[0].end.y})`}>{holding}</g>
      <g stroke={COLORS.line} strokeWidth={BODY.line}>
        {arms.map(({ start, joint, end }, i) => (
          <path key={i} d={`M ${start.x} ${start.y} L ${joint.x} ${joint.y} L ${end.x} ${end.y}`} />
        ))}
      </g>
    </g>
  );
};
