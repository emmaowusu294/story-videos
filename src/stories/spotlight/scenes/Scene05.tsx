// Scene 5: "The students guessed half the room noticed. It was only about a quarter."
// 20 people in a grid. First 10 of them light up. Then only 5 stay lit.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { SlamWord } from "../../../shared/effects/SlamWord";
import { move } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { CrowdGrid } from "../../../shared/town/Crowd";
import { Room } from "../../../shared/town/Room";
import { beat, nearestBeat } from "../parts";

// The important words (we count from 0).
const HALF = 3;
const QUARTER = 12;

export const Scene05: FC<SceneProps> = ({ frame, at }) => {
  const half = at(HALF);
  const quarter = nearestBeat(at(QUARTER));
  const out = at(HALF + 4); // the lights go out after "noticed"

  // The first two rows light up one after the other. Later only the first row stays lit.
  const light = (person: number) => {
    if (person >= 10) return 0;
    const on = move(frame, half - 8 + person * 0.9, half - 4 + person * 0.9, 0, 1);
    const off = move(frame, out + (person % 5) * 1.5, out + 5 + (person % 5) * 1.5, 0, 1);
    const again = person < 5 ? move(frame, quarter - 5 + person * 1.2, quarter - 2 + person * 1.2, 0, 1) : 0;
    return Math.max(on * (1 - off), again);
  };

  const bump = shake(frame, [[half, 22], [quarter, 24]]);
  const view = {
    zoom: 1 + move(frame, 0, half, 0.12, 0) + punch(frame, [half, quarter], 0.07) + punch(frame, [beat(1)], 0.03),
    x: 540 + bump.x, y: 960 + bump.y, tilt: bump.tilt,
  };
  return (
    <>
      <Room view={view} frame={frame} />
      <Camera {...view}>
        <CrowdGrid x={540} y={682} columns={5} count={20} gap={{ x: 168, y: 217 }} size={0.415} frame={frame} light={light} />
        <ImpactRing x={540} y={350} frame={frame} start={half} size={480} color={COLORS.dawn} />
        <ImpactRing x={540} y={350} frame={frame} start={quarter} size={480} color={COLORS.dawn} />
        {frame < quarter - 3 ? <SlamWord text="HALF" x={540} y={322} frame={frame} start={half} size={250} color={COLORS.morning} /> : null}
        <SlamWord text="A QUARTER" x={540} y={345} frame={frame} start={quarter} size={150} color={COLORS.morning} />
      </Camera>
    </>
  );
};

export const sounds05: SceneSounds = ({ at }) => [
  { sound: "whoosh", frame: 0, volume: 0.24 },
  // A tiny click for every light that goes on, and softer clicks when they go off
  ...[0, 1, 2, 3, 4].map((n) => ({ sound: (["key-1", "key-2", "key-3"] as const)[n % 3], frame: at(HALF) - 7 + n * 2, volume: 0.15 })),
  { sound: "slam", frame: at(HALF), volume: 0.2 },
  ...[0, 1, 2].map((n) => ({ sound: "key-3" as const, frame: at(HALF + 4) + n * 3, volume: 0.13 })),
  { sound: "slam", frame: nearestBeat(at(QUARTER)), volume: 0.2 },
];
