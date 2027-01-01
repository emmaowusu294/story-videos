// Scene 12: "So don't wake up earlier. Don't walk faster. Put the bucket down."
// He stops in the middle of the road. Everything goes still.
import type { FC } from "react";
import { StandingBucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle } from "../../../shared/motion";
import { blend, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Hills, Road, Roadside } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import { footsteps } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { GROUND, VIDEO } from "../../../shared/theme";
import { Clock } from "../../../shared/props/Clock";
import { HELD, HeldBucket, MAN } from "../parts";

// He bends down and puts the bucket on the road.
const PUT_DOWN = { x: 82, y: -195 * HELD };
const BENDING: Pose = {
  hip: { x: -34, y: -118 },
  lean: 44,
  head: 14,
  feet: [
    { x: 24, y: 0 },
    { x: -40, y: 0 },
  ],
  hands: [PUT_DOWN, { x: 20, y: -96 }],
};

// He walks slower and slower until he stops.
const cycleAt = (frame: number, stop: number) => {
  const t = Math.min(1, frame / stop);
  const cycles = (stop / VIDEO.fps) * 0.95 * 0.62;
  return 0.1 + cycles * (1 - (1 - t) ** 1.9);
};

export const Scene12: FC<SceneProps> = ({ frame, at, length }) => {
  const x = 440;
  // He walks slower and slower, and stops after "faster".
  const stop = at(7) + 8;
  const walked = WALK_CYCLE * cycleAt(frame, stop);
  const road = walked * MAN;

  const bend = at(8) - 2;
  const placed = at(11) + 4; // the bucket touches the ground
  const calm = settle(frame, stop - 10);
  let pose = blend(walking(walked), standing(0), calm);
  pose = blend(pose, BENDING, move(frame, bend, placed, 0, 1));
  pose = blend(pose, standing(0, 4, 22), move(frame, placed + 3, placed + 20, 0, 1));

  const swing = Math.sin((walked / WALK_CYCLE) * Math.PI * 2 - 0.6) * 9 * (1 - calm);
  // The alarm clock comes in, and then drops out of the story.
  const clockAway = move(frame, at(5) - 4, at(5) + 14, 0, 1);
  return (
    <Camera zoom={move(frame, 0, length, 1.02, 1.16)} x={530} y={950} glow={{ x: 500, y: 900, size: 640 }}>
      <Hills distance={road + 200} />
      <Roadside distance={road + 700} />
      <Road distance={road} />
      {clockAway < 1 ? (
        <Clock
          x={725}
          y={500 + clockAway * 720}
          size={105 * pop(frame, at(1)) * (1 - clockAway * 0.9)}
          minutes={300}
          bells
          tilt={Math.sin(frame * 2) * 6 * (1 - clockAway) + clockAway * 70}
        />
      ) : null}
      {frame >= placed ? (
        <StandingBucket x={x + PUT_DOWN.x * MAN} y={GROUND} size={HELD * MAN} level={0.5} frame={placed} />
      ) : null}
      <StickMan
        pose={pose}
        x={x}
        y={GROUND}
        size={MAN}
        frame={Math.min(frame, placed + 20)}
        wind={0.5 * (1 - calm)}
        holding={frame < placed ? <HeldBucket level={0.5} swing={swing} frame={frame} /> : undefined}
      />
    </Camera>
  );
};

// Slow steps, then the bucket touches the road. After that it is quiet.
export const sounds12: SceneSounds = ({ at }) => [
  ...footsteps((frame) => cycleAt(frame, at(7) + 8), 0, at(7) + 8),
  { sound: "thud", frame: at(11) + 4, volume: 0.4 },
];
