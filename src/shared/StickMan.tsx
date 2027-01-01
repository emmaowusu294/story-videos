// Draws our main character: round head, no face, short scarf.
// He is used in every scene, so he always looks the same.
import type { FC, ReactNode } from "react";
import { BODY, findJoint, headOf, shoulderOf } from "./pose";
import type { Point, Pose } from "./pose";
import { COLORS } from "./theme";

// One arm or leg, with a round bend in the middle.
const Limb: FC<{ from: Point; joint: Point; end: Point }> = ({ from, joint, end }) => (
  <path
    d={`M ${from.x} ${from.y} L ${joint.x} ${joint.y} L ${end.x} ${end.y}`}
    fill="none"
    stroke={COLORS.line}
    strokeWidth={BODY.line}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

type Props = {
  pose: Pose;
  x: number; // where he stands
  y: number; // the height of the ground under him
  size?: number;
  facing?: number; // 1 looks right, -1 looks left
  frame?: number; // moves the end of the scarf
  wind?: number; // 0 is a calm scarf, 1 is a scarf flying behind him
  scarf?: boolean; // other people have no scarf
  elbows?: 1 | -1; // -1 bends the elbows the normal way, 1 is for arms over the head
  holding?: ReactNode; // something in his near hand, such as the bucket
};

export const StickMan: FC<Props> = ({
  pose,
  x,
  y,
  size = 1.35,
  facing = 1,
  frame = 0,
  wind = 0.3,
  scarf = true,
  elbows = -1,
  holding,
}) => {
  const shoulder = shoulderOf(pose);
  const head = headOf(pose);
  // The neck is where the scarf sits.
  const neck = {
    x: shoulder.x + (head.x - shoulder.x) * 0.2,
    y: shoulder.y + (head.y - shoulder.y) * 0.2,
  };
  const armStart = { x: shoulder.x, y: shoulder.y + 14 };

  const [nearArm, farArm] = pose.hands.map((hand) =>
    findJoint(armStart, hand, BODY.arm, elbows),
  );
  // The line is thick, so lift the feet by half of it to stand ON the ground.
  const [nearLeg, farLeg] = pose.feet.map((foot) =>
    findJoint(pose.hip, { x: foot.x, y: foot.y - BODY.line / 2 }, BODY.leg, 1),
  );

  // The loose end of the scarf waves behind him.
  const wave = Math.sin(frame / 5) * (4 + wind * 8);
  const tail = { x: neck.x - 34 - wind * 42, y: neck.y + 62 - wind * 46 + wave };

  return (
    <g transform={`translate(${x} ${y}) scale(${size * facing} ${size})`}>
      {/* The far arm and leg come first, so they are behind the body. */}
      <g opacity={0.72}>
        <Limb from={armStart} {...farArm} />
        <Limb from={pose.hip} {...farLeg} />
        <Foot at={farLeg.end} />
      </g>

      <Limb from={pose.hip} {...nearLeg} />
      <Foot at={nearLeg.end} />

      {/* Body */}
      <line
        x1={pose.hip.x}
        y1={pose.hip.y}
        x2={neck.x}
        y2={neck.y}
        stroke={COLORS.line}
        strokeWidth={BODY.line}
        strokeLinecap="round"
      />

      {/* Head */}
      <circle
        cx={head.x}
        cy={head.y}
        r={BODY.head}
        fill={COLORS.inside}
        stroke={COLORS.line}
        strokeWidth={BODY.line - 4}
      />

      {/* Scarf: the loose end, then the part around the neck. */}
      {scarf ? (
        <g stroke={COLORS.scarf} strokeLinecap="round" fill="none">
          <path
            d={`M ${neck.x - 10} ${neck.y + 2} Q ${neck.x - 34} ${neck.y + 6 + wave * 0.5} ${tail.x} ${tail.y}`}
            strokeWidth={20}
          />
          <path
            d={`M ${neck.x - 20} ${neck.y - 1} Q ${neck.x} ${neck.y + 9} ${neck.x + 21} ${neck.y - 1}`}
            strokeWidth={24}
          />
        </g>
      ) : null}

      {/* What he holds hangs from his near hand, behind his fingers. */}
      <g transform={`translate(${nearArm.end.x} ${nearArm.end.y})`}>{holding}</g>
      <Limb from={armStart} {...nearArm} />
    </g>
  );
};

// A short foot that points forward.
const Foot: FC<{ at: Point }> = ({ at }) => (
  <line
    x1={at.x}
    y1={at.y}
    x2={at.x + 20}
    y2={at.y}
    stroke={COLORS.line}
    strokeWidth={BODY.line}
    strokeLinecap="round"
  />
);
