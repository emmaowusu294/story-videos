// Scene 11: "But one hour a day is fifteen full days a year."
// 15 calendar pages appear quickly, then turn into water.
import type { FC } from "react";
import { BigWord } from "../../../shared/BigWord";
import { Camera } from "../../../shared/Camera";
import { chance, move, pop } from "../../../shared/motion";
import { Floor } from "../../../shared/Scenery";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { CalendarPage } from "../../../shared/props/CalendarPage";
import { Puddle } from "../../../shared/Water";

const PAGES = Array.from({ length: 15 }, (_, i) => i);

export const Scene11: FC<SceneProps> = ({ frame, at, length }) => {
  const first = at(1);
  const step = (at(6) - first) / 15; // all pages are there when we hear "fifteen"
  return (
    <Camera zoom={move(frame, 0, length, 1, 1.04)} y={940} glow={{ x: 540, y: 850, size: 680 }}>
      <Floor />
      <Puddle x={540} y={GROUND + 16} width={move(frame, at(8) + 8, length, 0, 390)} />
      {/* Nothing may fall through the floor. */}
      <clipPath id="above-floor">
        <rect x={-500} y={-500} width={2080} height={500 + GROUND + 12} />
      </clipPath>
      <g clipPath="url(#above-floor)">
      {PAGES.map((n) => {
        const start = first + n * step;
        if (frame < start) return null;
        const column = n % 5;
        const row = Math.floor(n / 5);
        const meltStart = at(8) + chance(n) * 12;
        return (
          <CalendarPage
            key={n}
            x={540 + (column - 2) * 154}
            y={715 + row * 166}
            width={130}
            height={144}
            text={String(n + 1)}
            textSize={66}
            scale={pop(frame, start)}
            tilt={(chance(n + 30) - 0.5) * 7}
            melt={move(frame, meltStart, meltStart + 34, 0, 1)}
            frame={frame + n * 3}
          />
        );
      })}
      </g>
      <BigWord text="15 DAYS" frame={frame} start={at(6)} y={560} color={COLORS.leak} size={176} />
    </Camera>
  );
};

// The 15 days run away as water.
export const sounds11: SceneSounds = ({ at, length }) => [
  { sound: "drip", frame: at(1), volume: 0.1 },
  { sound: "drip", frame: at(4), volume: 0.1 },
  { sound: "thud", frame: at(6), volume: 0.25 },
  { sound: "pour", frame: at(8), volume: 0.1, length: length - at(8) + 10 },
];
