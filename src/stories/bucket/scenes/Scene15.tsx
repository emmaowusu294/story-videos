// Scene 15: "He got home, and it was full."
// He looks in. Bright blue water lights him up.
import type { FC } from "react";
import { StandingBucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { chance, move, steady } from "../../../shared/motion";
import { blend, standing } from "../../../shared/pose";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { House, LOOKING_IN, rimOf } from "../parts";

export const Scene15: FC<SceneProps> = ({ frame, at, length }) => {
  const size = 1.9;
  const x = 665;
  const rim = rimOf(GROUND, size);
  const look = move(frame, at(2), at(5), 0, 1);
  const light = move(frame, at(5) - 4, at(6) + 10, 0, 1);
  return (
    <Camera
      zoom={move(frame, 0, length, 1, 1.16)}
      x={560 + light * 20}
      y={960 - light * 20}
      glow={{ x: 680, y: 860, size: 820, color: COLORS.dawn, strength: 0.28 }}
    >
      <Floor />
      <House warm />
      {/* Blue light comes out of the bucket. */}
      <radialGradient id="waterlight">
        <stop offset="0%" stopColor={COLORS.water} stopOpacity={0.75} />
        <stop offset="100%" stopColor={COLORS.water} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={rim - 20} r={480} fill="url(#waterlight)" opacity={light} />
      <StickMan pose={blend(standing(frame), LOOKING_IN, look)} x={440} y={GROUND} frame={frame} />
      <StandingBucket x={x} y={GROUND} size={size} level={1} reveal={light} frame={frame} patch={1} handle={-0.35} />
      {/* Small lights float up. */}
      {light > 0
        ? Array.from({ length: 9 }, (_, i) => {
            const t = ((frame + chance(i) * 50) % 50) / 50;
            return (
              <circle
                key={i}
                cx={x - 110 + chance(i + 20) * 220}
                cy={rim - 20 - t * 330}
                r={5 + chance(i + 50) * 6}
                fill="#BFE5FF"
                opacity={light * steady(t, 0, 1, 1, 0)}
              />
            );
          })
        : null}
    </Camera>
  );
};
