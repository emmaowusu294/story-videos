// Scene 13: "Find one hole. Just one. And close it."
// He kneels, turns the bucket over and covers the hole.
import type { FC } from "react";
import { BUCKET, Bucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop } from "../../../shared/motion";
import { blend } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Hills, Road } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Puddle, Splash } from "../../../shared/Water";

export const Scene13: FC<SceneProps> = ({ frame, at, length }) => {
  const size = 1.95;
  const bucket = 655;
  const man = 320;
  const manSize = 1.6;
  const top = GROUND - (BUCKET.base + 5) * size;
  const middle = (BUCKET.rim + BUCKET.base) / 2;

  // The bucket turns over: half a turn, with a small lift.
  const turn = move(frame, 2, at(2) + 4, 0, 1);
  const lift = Math.sin(turn * Math.PI) * 130;
  // After the turn, the hole is near the top.
  const hole = {
    x: bucket - BUCKET.hole.x * size,
    y: top + (middle * 2 - BUCKET.hole.y) * size,
  };

  const closed = at(6) + 3;
  const reach = move(frame, at(5) - 4, closed, 0, 1);
  const local = (x: number, y: number) => ({ x: (x - man) / manSize, y: (y - GROUND) / manSize });

  const kneeling = (near: Pose["hands"][0]): Pose => ({
    hip: { x: 0, y: -106 },
    lean: 27,
    head: 20,
    feet: [
      { x: 74, y: 0 },
      { x: -88, y: 0 },
    ],
    hands: [near, local(bucket - 128, GROUND - 120)],
  });
  const waiting = kneeling({ x: 104, y: -96 });
  const covering = kneeling(local(hole.x - 24, hole.y + 6));

  const ring = move(frame, closed, closed + 18, 0, 1);
  return (
    <Camera
      zoom={1.04 + move(frame, 0, length, 0, 0.1) + move(frame, at(3), at(5), 0, 0.22)}
      x={540 + move(frame, at(3), at(5), 0, 40)}
      y={950 + move(frame, at(3), at(5), 0, 15)}
      glow={{ x: 600, y: 960, size: 620 }}
    >
      <Hills distance={420} />
      <Road distance={40} />
      {/* The last water runs out when the bucket turns over. */}
      <Puddle x={835} y={GROUND + 14} width={move(frame, 9, 24, 0, 92)} />
      <Splash x={800} y={GROUND - 20} frame={frame} start={9} count={12} power={0.7} />
      <g transform={`translate(${bucket} ${top - lift}) scale(${size})`}>
        <g transform={`rotate(${turn * 180} 0 ${middle})`}>
          <Bucket level={move(frame, 3, 12, 0.5, 0)} frame={frame} hole={1 + 0.35 * Math.max(0, Math.sin((frame - at(2)) / 4)) * (1 - reach)} patch={pop(frame, closed - 1) > 0.05 ? Math.max(1, pop(frame, closed - 1)) : 0} handle={1 - turn * 1.35} />
        </g>
      </g>
      <StickMan
        pose={blend(waiting, covering, reach)}
        x={man}
        y={GROUND}
        size={manSize}
        frame={frame}
        wind={0}
        holding={
          // He carries the small patch to the hole.
          frame < closed ? <rect x={-4} y={-22} width={42} height={38} rx={9} fill={COLORS.scarf} /> : undefined
        }
      />
      {/* A calm ring shows that the hole is closed. */}
      {frame >= closed && ring < 1 ? (
        <circle cx={hole.x} cy={hole.y} r={40 + ring * 110} fill="none" stroke={COLORS.line} strokeWidth={9 * (1 - ring) + 1} opacity={1 - ring} />
      ) : null}
    </Camera>
  );
};

// The last two drips. When the hole is closed, the drip is gone for good.
export const sounds13: SceneSounds = ({ at }) => [
  { sound: "pour", frame: 5, volume: 0.14, length: 22 },
  { sound: "drip", frame: at(2), volume: 0.16 },
  { sound: "drip", frame: at(3) + 14, volume: 0.16 },
  { sound: "thud", frame: at(6) + 3, volume: 0.2 },
];
