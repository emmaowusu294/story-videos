// Scene 3: "So he blames the road." He points angrily at the road.
import type { FC } from "react";
import { StandingBucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle } from "../../../shared/motion";
import { blend, headOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Hills, Road, Roadside } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";

export const Scene03: FC<SceneProps> = ({ frame, at, length }) => {
  const jab = Math.max(0, Math.sin((frame - at(2)) / 2.4)); // short, angry movements
  const angry: Pose = {
    hip: { x: -6, y: -172 - jab * 4 },
    lean: 20 + jab * 4,
    head: 8,
    feet: [
      { x: 50, y: 0 },
      { x: -44, y: 0 },
    ],
    hands: [
      { x: 148 + jab * 14, y: -206 + jab * 20 },
      { x: -52, y: -208 },
    ],
  };
  const size = 1.6;
  const pose = blend(standing(frame), angry, settle(frame, 2));
  const head = headOf(pose);
  const marks = pop(frame, at(2));
  return (
    <Camera
      zoom={move(frame, 0, length, 1.02, 1.14)}
      x={530}
      y={930}
      tilt={move(frame, at(2) - 4, at(2) + 8, 0, -2.5)}
      glow={{ x: 480, y: 860, size: 640 }}
    >
      <Hills distance={500} />
      <Roadside distance={640} />
      <Road distance={120} />
      {/* The real problem stands behind him. */}
      <StandingBucket x={220} y={GROUND} size={1.1} level={0.5} frame={frame} handle={-0.35} />
      <StickMan pose={pose} x={430} y={GROUND} size={size} frame={frame} wind={0.5} />
      {/* Angry lines above his head, and small lines where he points */}
      <g stroke={COLORS.line} strokeWidth={12} strokeLinecap="round" opacity={marks}>
        <g transform={`translate(${430 + head.x * size} ${GROUND + head.y * size}) rotate(12) scale(${marks})`}>
          <path d="M -62 -106 L -92 -156 M 0 -124 V -184 M 62 -106 L 92 -156" />
        </g>
        <g transform={`translate(745 1108) scale(${0.7 + jab * 0.4})`}>
          <path d="M -10 20 L -26 58 M 24 10 L 34 54 M 52 -14 L 88 14" />
        </g>
      </g>
    </Camera>
  );
};

// He stamps his foot while he points.
export const sounds03: SceneSounds = ({ at }) => [{ sound: "thud", frame: at(2), volume: 0.25 }];
