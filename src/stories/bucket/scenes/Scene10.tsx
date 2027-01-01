// Scene 10: "None of it felt big. A leak never does."
// Nearly silent. One drop falls in the dark.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, sway } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { Drop, Rings, Splash } from "../../../shared/Water";

const FALL = 17; // frames in the air

export const Scene10: FC<SceneProps> = ({ frame, at }) => {
  const falls = at(6); // it falls when we hear "leak"
  const time = FALL;
  const t = Math.max(0, (frame - falls) / time);
  const from = 560;
  const floor = 1110;
  const grow = move(frame, 4, at(4), 0.5, 2.3);
  return (
    <Camera zoom={move(frame, 0, falls, 1, 1.08)} y={860} glow={{ x: 540, y: from + Math.min(1, t * t) * 500, size: 300, strength: 0.55 }}>
      {t < 1 ? (
        <Drop x={540 + (t > 0 ? 0 : sway(frame, 0.9, 3))} y={from + (floor - from) * t * t} size={grow} />
      ) : null}
      <Rings x={540} y={floor} frame={frame} start={falls + time} />
      <Splash x={540} y={floor} frame={frame} start={falls + time} count={6} power={0.8} />
    </Camera>
  );
};

// One single drop. It is the only sound here, so it can be louder.
export const sounds10: SceneSounds = ({ at }) => [{ sound: "drip", frame: at(6) + FALL, volume: 0.4 }];
