// Scene 5: "He never looks down. There's a hole in the bucket."
// The camera drops slowly to the bottom of the bucket.
import type { FC } from "react";
import { BUCKET } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle } from "../../../shared/motion";
import { blend, findJoint, BODY, shoulderOf, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import { Hills, Road, Roadside } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import { drips, footsteps } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Drips } from "../../../shared/Water";
import { HELD, HeldBucket, MAN } from "../parts";

// He takes his last steps and stops.
const cycleAt = (frame: number, stop: number) => 0.1 + 0.9 * (1 - (1 - Math.min(1, frame / stop)) ** 2);

// He stands still, with his head high.
const STILL = standing(0, 0, -6);
const MAN_X = 470;

// Find his hand, so we know exactly where the hole is.
const shoulder = shoulderOf(STILL);
const hand = findJoint({ x: shoulder.x, y: shoulder.y + 14 }, STILL.hands[0], BODY.arm, -1).end;
const HOLE = {
  x: MAN_X + (hand.x + BUCKET.hole.x * HELD) * MAN,
  y: GROUND + (hand.y + BUCKET.hole.y * HELD) * MAN,
};

export const Scene05: FC<SceneProps> = ({ frame, at }) => {
  const stop = at(3);
  const walked = WALK_CYCLE * cycleAt(frame, stop);
  const pose = blend(walking(walked, { head: -6 }), STILL, settle(frame, stop - 8));
  const road = walked * MAN;

  const down = move(frame, at(2), at(6) + 4, 0, 1);
  const found = at(6);
  // Keep the ground line above the captions during the whole camera move.
  const zoom = 1.05 + down * 3.1;
  const groundOnScreen = 1222 + 86 * down;
  const lookAt = GROUND - (groundOnScreen - 960) / zoom;
  return (
    <Camera
      zoom={zoom}
      x={540 + (HOLE.x - 540) * down}
      y={lookAt}
      glow={{ x: HOLE.x, y: HOLE.y - 200 * (1 - down), size: 640 - 420 * down }}
    >
      <Hills distance={road} />
      <Roadside distance={road} />
      <Road distance={road} />
      <StickMan
        pose={pose}
        x={MAN_X}
        y={GROUND}
        size={MAN}
        frame={frame}
        holding={
          <HeldBucket
            level={0.85}
            frame={frame}
            swing={Math.sin(frame / 6) * 6 * (1 - settle(frame, stop - 8))}
            hole={pop(frame, found)}
          />
        }
      />
      <Drips x={HOLE.x} y={HOLE.y + 10} floor={GROUND - 4} frame={frame} start={found + 5} every={17} size={0.42} />
      {/* An orange ring calls our eyes to the HOLE. */}
      {frame >= found ? (
        <circle
          cx={HOLE.x}
          cy={HOLE.y}
          r={12 + move(frame, found, found + 16, 0, 46)}
          fill="none"
          stroke={COLORS.leak}
          strokeWidth={4}
          opacity={1 - move(frame, found, found + 18, 0, 1)}
        />
      ) : null}
    </Camera>
  );
};

// His last steps, and then the first drips.
export const sounds05: SceneSounds = ({ at, length }) => [
  ...footsteps((frame) => cycleAt(frame, at(3)), 0, at(3)),
  ...drips({ y: HOLE.y + 10, floor: GROUND - 4, start: at(6) + 5, every: 17 }, 0, length, 0.2),
];
