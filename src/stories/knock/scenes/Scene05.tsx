// Scene 5: "Psychologists call these bids. Small ways we ask for someone's attention."
// All over the town, small paper notes slide under the doors.
import { useId } from "react";
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { chance, move, settle } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { NIGHT } from "../../../shared/town/colors";
import { House, houseShape } from "../../../shared/town/House";
import { Rooftops, Sky } from "../../../shared/town/Town";
import { beat, Glow, Note, SIDES, SoftWord } from "../parts";

const BIDS = 3; // the important word (we count from 0)

const SIZE = 0.62; // the size of the houses
const ROWS = [{ y: 790, from: -70, first: 1 }, { y: 1262, from: -190, first: 400 }];

// Only low houses. In front they also have no pointed roofs, so the street behind them stays free.
const lowHouses = (first: number, count: number, front: boolean) => {
  const seeds: number[] = [];
  for (let seed = first; seeds.length < count; seed++) {
    const { floors, roof } = houseShape(seed);
    if (floors === 1 && !(front && roof !== "flat")) seeds.push(seed);
  }
  return seeds;
};

// Every house, and the middle of its door. (The door has the same place as in House.tsx.)
const HOUSES = ROWS.flatMap(({ y, from, first }, row) => {
  let x = from;
  return lowHouses(first, 8, row === 1).map((seed) => {
    const { width } = houseShape(seed);
    const house = { row, seed, x, y, door: x + (chance(seed + 9) > 0.5 ? 84 : width - 84) * SIZE };
    x += (width + 14) * SIZE;
    return house;
  });
});

export const Scene05: FC<SceneProps> = ({ frame, length, at }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const view = { zoom: 1 + move(frame, 0, length, 0, 0.06), x: 500 + move(frame, 0, length, 0, 80), y: 960 };
  return (
    <Camera {...view}>
      <Sky moon={{ x: 905, y: 205 }} />
      <Rooftops base={520} seed={3} />
      <rect x={-900} y={-900} width={2900} height={1500} fill={NIGHT.skyTop} opacity={0.35} />
      {ROWS.map(({ y }, row) => (
        <g key={y}>
          <rect x={-900} y={y - 120} width={2900} height={row === 1 ? 1600 : 470} fill={NIGHT.pavement} />
          {HOUSES.filter((house) => house.row === row).map((house) => (
            <g key={house.seed} transform={`translate(${house.x} ${y}) scale(${SIZE})`}><House x={0} y={0} seed={house.seed} frame={frame} /></g>
          ))}
          <path d={`M -900 ${y} H 2000`} stroke={NIGHT.pavementEdge} strokeWidth={9} />
          {/* The notes are only visible in front of the doors. */}
          <clipPath id={`front-${id}-${row}`}><rect x={-900} y={y - 2} width={2900} height={300} /></clipPath>
          {HOUSES.filter((house) => house.row === row).map((house, i) =>
            // Every door gets two notes, one after the other.
            [0, 62].map((later) => (
              <Slide key={`${house.seed}-${later}`} frame={frame + 12 - later - ((i * 5 + row * 3) % 8) * 7} x={house.door} y={y} from={row === 1 ? 30 : 72} clip={`front-${id}-${row}`} />
            )),
          )}
        </g>
      ))}
      <SoftWord text="BIDS" y={352} size={215} frame={frame} start={at(BIDS) - 2} color="#FFC4DB" />
    </Camera>
  );
};

// One note: it lies in front of the door, and then it slides under it. Behind the door, a warm light goes on.
const Slide: FC<{ frame: number; x: number; y: number; from: number; clip: string }> = ({ frame, x, y, from, clip }) => {
  if (frame < 0) return null;
  const way = move(frame, 16, 46, 0, 1);
  const light = settle(frame, 38);
  return (
    <g>
      {light > 0 ? (
        <>
          <Glow x={x} y={y - 60} size={130} color={SIDES.warm} strength={0.6 * light} />
          <rect x={x - 18} y={y - 112} width={36} height={27} rx={4} fill={NIGHT.window} opacity={light} />
          <path d={`M ${x - 30} ${y - 1} h 60`} stroke={SIDES.warm} strokeWidth={8} strokeLinecap="round" opacity={light} />
        </>
      ) : null}
      <g clipPath={`url(#${clip})`}>
        <Note x={x} y={y + from - way * (from + 32)} size={0.95 * settle(frame, 0)} tilt={(1 - move(frame, 8, 20, 0, 1)) * -12} flat={0.8} />
      </g>
    </g>
  );
};

export const sounds05: SceneSounds = ({ length }) => [
  { sound: "knock", frame: 0, volume: 0.14 },
  { sound: "knock", frame: beat(0.5), volume: 0.12 },
  ...[1, 2.5, 4, 5.5].map((n) => ({ sound: "paper" as const, frame: Math.min(beat(n), length - 20), volume: 0.06 })),
];
