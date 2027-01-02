// Scene 7: "The couples still together had answered almost nine out of ten.
// The ones who divorced? About one in three."
// Ten doors: first nine of them open, and then only three.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, settle } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Rooftops, Sky } from "../../../shared/town/Town";
import { beat, Glow, SIDES, SoftWord } from "../parts";

// The important words (we count from 0).
const ANSWERED = 5;
const ALMOST = 6;
const THE_ONES = 11;
const ABOUT = 15;

const CLOSED = 7; // the one door that stays closed the first time
const THREE = [1, 4, 8]; // the doors that open the second time

// Two rows of five doors. So every door is big and easy to read.
const COLUMNS = 5;
const GAP = 186;
const DOOR = { width: 150, height: 325 };
const ROWS = [562, 972]; // the top of every row

export const Scene07: FC<SceneProps> = ({ frame, at }) => {
  const { width, height } = DOOR;
  const first = at(ANSWERED) - 14;
  const reset = at(THE_ONES) - 4;
  const second = at(ABOUT);
  const cold = move(frame, reset, reset + 14, 0, 1);
  const openAt = (door: number) => {
    const shut = 1 - move(frame, reset, reset + 12, 0, 1);
    const turn = door < CLOSED ? door : door - 1;
    const before = door === CLOSED ? 0 : settle(frame, first + turn * 5) * shut;
    const after = THREE.includes(door) ? settle(frame, second + THREE.indexOf(door) * 7) : 0;
    return Math.max(before, after);
  };
  return (
    <Camera zoom={1 + frame * 0.00018} x={540} y={960}>
      <Sky moon={{ x: 905, y: 205 }} />
      <Rooftops base={520} seed={6} />
      {ROWS.map((top, row) => {
        const ground = top + height;
        return (
          <g key={top}>
            {/* One long house */}
            <rect x={-300} y={top - 62} width={1700} height={height + 62} fill={NIGHT.walls[row % 2]} />
            <path d={`M -300 ${top - 62} H 1400`} stroke={NIGHT.trim} strokeWidth={16} />
            <rect x={-300} y={ground} width={1700} height={row === ROWS.length - 1 ? 1400 : 24} fill={NIGHT.pavement} />
            <path d={`M -300 ${ground} H 1400`} stroke={NIGHT.pavementEdge} strokeWidth={10} />
            {Array.from({ length: COLUMNS }, (_, n) => (
              <BigDoor key={n} x={540 + (n - (COLUMNS - 1) / 2) * GAP - width / 2} y={top} width={width} height={height} open={openAt(row * COLUMNS + n)} />
            ))}
          </g>
        );
      })}
      <rect x={-300} y={-300} width={1700} height={2700} fill="#1B3A8A" opacity={cold * 0.13} />
      <SoftWord text="ALMOST" y={300} size={92} frame={frame} start={at(ALMOST)} end={reset} />
      <SoftWord text="9 IN 10" y={474} size={210} frame={frame} start={at(ALMOST) + 8} end={reset} color={COLORS.morning} />
      <SoftWord text="ABOUT" y={300} size={92} frame={frame} start={second} />
      <SoftWord text="1 IN 3" y={474} size={210} frame={frame} start={second + 5} color="#A9C1FF" />
    </Camera>
  );
};

// One door. An open door is full of warm light, and a closed one is dark blue.
const BigDoor: FC<{ x: number; y: number; width: number; height: number; open: number }> = ({ x, y, width, height, open }) => {
  const leaf = width * (1 - open * 0.76);
  const light = Math.min(Math.max(open, 0), 1);
  return (
    <g strokeLinejoin="round">
      {light > 0.02 ? <Glow x={x + width / 2} y={y + height / 2} size={height * 0.78} color={SIDES.warm} strength={0.5 * light} /> : null}
      <rect x={x} y={y} width={width} height={height} fill="#FFD58A" />
      <rect x={x} y={y} width={width} height={height} fill={NIGHT.roof} opacity={1 - light} />
      {/* The light on the ground */}
      <path d={`M ${x} ${y + height} H ${x + width} L ${x + width + 16} ${y + height + 44} H ${x - 16} Z`} fill={SIDES.warm} opacity={0.5 * light} />
      {/* The door itself turns to the left. */}
      <path d={`M ${x} ${y} L ${x + leaf} ${y - light * 8} V ${y + height + light * 14} L ${x} ${y + height} Z`} fill="#3E4F8C" stroke={NIGHT.roof} strokeWidth={6} />
      {[[0.08, 0.42], [0.5, 0.92]].map(([a, b]) => (
        <rect key={a} x={x + leaf * 0.17} y={y + height * a} width={leaf * 0.66} height={height * (b - a)} rx={5} fill="#2C3966" stroke="#6478B6" strokeWidth={5} />
      ))}
      <circle cx={x + leaf * 0.88} cy={y + height * 0.5} r={Math.min(width * 0.06, 8)} fill={COLORS.dawn} />
      <path d={`M ${x - 6} ${y + height} V ${y - 6} H ${x + width + 6} V ${y + height}`} fill="none" stroke="#6478B6" strokeWidth={11} />
    </g>
  );
};

export const sounds07: SceneSounds = ({ at }) => [
  { sound: "knock", frame: 0, volume: 0.09 },
  { sound: "knock", frame: beat(0.5), volume: 0.08 },
  // The doors open one after the other, close together, and then only three open.
  ...[0, 3, 6].map((n) => ({ sound: "door" as const, frame: at(ANSWERED) - 16 + n * 5, volume: 0.08 })),
  { sound: "door", frame: at(THE_ONES) - 4, volume: 0.12 },
  ...[0, 1, 2].map((n) => ({ sound: "door" as const, frame: at(ABOUT) - 2 + n * 7, volume: 0.07 })),
];
