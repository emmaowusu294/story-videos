// Scene 8: "Nobody slams the door. The knocking just gets quieter."
// Day, night, day, night. Every time her knock and her light are weaker, and more things lie next to him.
import type { FC } from "react";
import { move } from "../../../shared/motion";
import { blend, shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { Home, KnockLines, near, Pile, Sitter } from "../home";
import { beat, Her } from "../parts";

const TIMES = [0, 1, 2, 3].map(beat); // one visit on every beat
const GONE = beat(3) + 10; // she walks away

export const Scene08: FC<SceneProps> = ({ frame, length }) => {
  const visit = TIMES.findLastIndex((time) => frame >= time);
  const since = frame - TIMES[visit];
  // 0 is the first visit, and 3 is the last one. It changes softly.
  const late = TIMES.slice(1).reduce((sum, time) => sum + move(frame, time - 4, time + 4, 0, 1), 0);
  const day = 1 - move(frame, TIMES[1] - 5, TIMES[1] + 3, 0, 1) + move(frame, TIMES[2] - 5, TIMES[2] + 3, 0, 1) - move(frame, TIMES[3] - 5, TIMES[3] + 3, 0, 1);
  const leave = move(frame, GONE, GONE + 22, 0, 1);
  const shown = 1 + TIMES.slice(1).reduce((sum, time) => sum + move(frame, time + 2, time + 14, 0, 1), 0);

  // She knocks on the open door. Every time, her arm moves less, and she stands less straight.
  const force = 1 - late * 0.25;
  const tap = (move(since, 0, 5, 0, 1) - move(since, 7, 11, 0, 1) + move(since, 11, 16, 0, 1)) * 34 * force;
  const calm = standing(frame, 3 + late * 2, 3 + late * 6);
  const shoulder = shoulderOf(calm);
  const knocking: Pose = { ...calm, hands: [{ x: shoulder.x + 138 - tap, y: shoulder.y - 26 + late * 16 }, calm.hands[1]] };
  const pose = blend(knocking, standing(frame, 8, 26), leave);

  return (
    <Home view={near(1 + move(frame, 0, length, 0, 0.07))} open={114} day={day} warm={Math.max(1 - late * 0.27, 0) * (1 - leave)}
      outside={<Her pose={pose} x={800 + late * 10 + leave * 330} y={1236} size={1.48} facing={leave > 0.12 ? 1 : -1} frame={frame} glow={Math.max(1 - late * 0.27, 0)} />}>
      <KnockLines frame={frame} knocks={TIMES} size={0.95 - visit * 0.22} x={520} y={700} />
      <Pile shown={shown} />
      <Sitter frame={frame} />
    </Home>
  );
};

export const sounds08: SceneSounds = () => [
  // Quieter and quieter
  ...TIMES.flatMap((time, i) => [0, beat(0.5)].map((more) => ({ sound: "knock" as const, frame: time + more, volume: [0.13, 0.085, 0.05, 0.025][i] }))),
  { sound: "plate", frame: TIMES[1] + 12, volume: 0.06 },
  { sound: "plate", frame: TIMES[2] + 12, volume: 0.045 },
  { sound: "step-2", frame: GONE + 6, volume: 0.05 },
  { sound: "step-1", frame: GONE + 16, volume: 0.035 },
];
