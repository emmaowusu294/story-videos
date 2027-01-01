// Scene 4: "Next day, he wakes up earlier. He walks faster. Still half."
import type { FC } from "react";
import { StandingBucket } from "../../../shared/Bucket";
import { BigWord } from "../../../shared/BigWord";
import { Camera } from "../../../shared/Camera";
import { chance, move, pop } from "../../../shared/motion";
import { Floor } from "../../../shared/Scenery";
import { footsteps } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Clock } from "../../../shared/props/Clock";
import { roadCycle, RoadWalk } from "../parts";

// How fast he walks when he is in a hurry.
const FAST = 1.9;

export const Scene04: FC<SceneProps> = (props) => {
  const { frame, at } = props;
  // Three short parts, each one starts with its own words.
  if (frame < at(6)) return <Alarm {...props} />;
  if (frame < at(9)) return <FastWalk frame={frame - at(6)} />;
  return <StillHalf {...props} />;
};

// The alarm clock goes back from 7:00 to 5:00 and then rings.
const Alarm: FC<SceneProps> = ({ frame, at }) => {
  const ringing = frame >= at(3);
  const shake = ringing ? Math.sin(frame * 2.1) * 6 : 0;
  const lines = pop(frame, at(3));
  return (
    <Camera zoom={move(frame, 0, at(6), 1, 1.1)} glow={{ x: 540, y: 800, size: 620 }}>
      <Floor y={1085} />
      <Clock x={540} y={820} size={215 * (0.7 + 0.3 * pop(frame, -3))} minutes={move(frame, 2, at(3), 420, 300)} bells tilt={shake} />
      {ringing ? (
        <g stroke={COLORS.line} strokeWidth={14} strokeLinecap="round" fill="none" opacity={lines}>
          <path d="M 262 590 q -38 46 -36 104 M 210 560 q -52 64 -48 150" />
          <path d="M 818 590 q 38 46 36 104 M 870 560 q 52 64 48 150" />
        </g>
      ) : null}
    </Camera>
  );
};

// The same road, but much faster, with lines of wind.
const FastWalk: FC<{ frame: number }> = ({ frame }) => (
  <RoadWalk frame={frame} pace={FAST} level={0.75} leaking lean={14}>
    <g stroke={COLORS.line} strokeWidth={8} strokeLinecap="round" opacity={0.55}>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 1250 - ((frame * 62 + chance(i) * 1700) % 1700);
        const y = 560 + i * 78;
        return <line key={i} x1={x} x2={x + 130 + chance(i + 5) * 120} y1={y} y2={y} />;
      })}
    </g>
  </RoadWalk>
);

// Still half: a big bucket and a big word.
const StillHalf: FC<SceneProps> = ({ frame, at, length }) => (
  <Camera zoom={move(frame, at(9), length, 1, 1.06)} glow={{ x: 540, y: 950, size: 640 }}>
    <Floor />
    <g transform={`translate(0 ${(1 - pop(frame, at(9))) * -160})`}>
      <StandingBucket x={540} y={GROUND} size={2.5} level={0.5} frame={frame} handle={-0.35} />
    </g>
    <BigWord text="HALF" frame={frame} start={at(10)} y={690} color={COLORS.leak} size={270} />
  </Camera>
);

// Fast steps, and a thud when the big bucket lands.
export const sounds04: SceneSounds = ({ at }) => [
  ...footsteps((frame) => roadCycle(frame - at(6), FAST), at(6), at(9)),
  { sound: "thud", frame: at(9) + 4, volume: 0.35 },
];
