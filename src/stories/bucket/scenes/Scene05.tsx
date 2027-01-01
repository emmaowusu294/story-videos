// Scene 5: "He never looks down. There's a hole in the bucket."
// The camera drops slowly to the bottom of the bucket.
import type { FC } from "react";
import { BUCKET } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle } from "../../../shared/motion";
import { blend, findJoint, BODY, shoulderOf, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import { Hills, Road, Roadside } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Drips } from "../../../shared/Water";
import { HELD, HeldBucket, MAN } from "../parts";

export const Scene05: FC<SceneProps> = ({ frame, at }) => {
  // He takes his last steps and stops. His head stays high.
  const stop = at(3);
  const t = Math.min(1, frame / stop);
  const walked = WALK_CYCLE * (0.1 + 0.9 * (1 - (1 - t) ** 2));
  const still = { ...standing(0, 0, -6) };
  const pose = blend(walking(walked, { head: -6 }), still, settle(frame, stop - 8));
  const x = 470;
  const road = walked * MAN;

  // Find his hand, so we know exactly where the hole is.
  const shoulder = shoulderOf(still);
  const hand = findJoint({ x: shoulder.x, y: shoulder.y + 14 }, still.hands[0], BODY.arm, -1).end;
  const hole = {
    x: x + (hand.x + BUCKET.hole.x * HELD) * MAN,
    y: GROUND + (hand.y + BUCKET.hole.y * HELD) * MAN,
  };

  const down = move(frame, at(2), at(6) + 4, 0, 1);
  const found = at(6);
  // Keep the ground line above the captions during the whole camera move.
  const zoom = 1.05 + down * 3.1;
  const groundOnScreen = 1222 + 86 * down;
  const lookAt = GROUND - (groundOnScreen - 960) / zoom;
  return (
    <Camera
      zoom={zoom}
      x={540 + (hole.x - 540) * down}
      y={lookAt}
      glow={{ x: hole.x, y: hole.y - 200 * (1 - down), size: 640 - 420 * down }}
    >
      <Hills distance={road} />
      <Roadside distance={road} />
      <Road distance={road} />
      <StickMan
        pose={pose}
        x={x}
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
      <Drips x={hole.x} y={hole.y + 10} floor={GROUND - 4} frame={frame} start={found + 5} every={17} size={0.42} />
      {/* An orange ring calls our eyes to the hole. */}
      {frame >= found ? (
        <circle
          cx={hole.x}
          cy={hole.y}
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
