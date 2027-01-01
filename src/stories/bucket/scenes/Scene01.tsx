// Scene 1: "This man walks two hours every day to fetch water."
// He is already walking on a long road, with an empty bucket.
import type { FC } from "react";
import { pop } from "../../../shared/motion";
import { footsteps } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT, GROUND } from "../../../shared/theme";
import { roadCycle, RoadWalk } from "../parts";

export const Scene01: FC<SceneProps> = ({ frame, at }) => {
  // A road sign comes into the picture when we hear "two hours".
  const signX = 1150 - (frame - at(2)) * 9.1;
  return (
    <RoadWalk frame={frame}>
      <g transform={`translate(${signX} ${GROUND}) rotate(${(1 - pop(frame, at(3))) * 5})`}>
        <path d="M 0 -6 V -330" stroke={COLORS.quiet} strokeWidth={14} strokeLinecap="round" />
        <path d="M -120 -400 H 92 L 140 -345 L 92 -290 H -120 Z" fill={COLORS.near} stroke={COLORS.line} strokeWidth={10} strokeLinejoin="round" />
        <text x={-4} y={-325} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={COLORS.line}>
          WELL
        </text>
      </g>
    </RoadWalk>
  );
};

export const sounds01: SceneSounds = ({ length }) => footsteps(roadCycle, 0, length);
