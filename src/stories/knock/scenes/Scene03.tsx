// Scene 3: Knock knock. "Have you eaten?" You don't even look up.
// She brings a plate of warm food and leaves it next to him. He does not look, and the steam goes away.
import type { FC } from "react";
import { move, settle } from "../../../shared/motion";
import { blend, shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { Home, KnockLines, near, Sitter } from "../home";
import { beat, Her, Plate } from "../parts";

const KNOCKS = [0, 0.5].map(beat);
const OPEN = beat(1); // the door opens
const DOWN = beat(3); // the plate stands on the floor

const SIZE = 1.5;
const PLATE = { x: 548, y: 1298 };

// The important word (we count from 0).
const YOU = 5;

export const Scene03: FC<SceneProps> = ({ frame, length, at }) => {
  const you = at(YOU);
  const door = settle(frame, OPEN) * 114;
  const come = settle(frame, OPEN + 5);
  const bend = move(frame, DOWN - 18, DOWN, 0, 1) * move(frame, DOWN + 5, DOWN + 24, 1, 0);
  const placed = move(frame, DOWN - 18, DOWN, 0, 1);
  const sad = move(frame, you, you + 20, 0, 1);

  // She holds the plate with both hands, and then she bends down.
  const calm = standing(frame, 4 + sad * 3, 5 + sad * 15);
  const shoulder = shoulderOf(calm);
  const holds = 1 - move(frame, DOWN + 5, DOWN + 24, 0, 1);
  const upright: Pose = {
    ...calm,
    hands: [
      { x: calm.hands[0].x + (shoulder.x + 112 - calm.hands[0].x) * holds, y: calm.hands[0].y + (shoulder.y + 72 - calm.hands[0].y) * holds },
      { x: calm.hands[1].x + (shoulder.x + 100 - calm.hands[1].x) * holds, y: calm.hands[1].y + (shoulder.y + 78 - calm.hands[1].y) * holds },
    ],
  };
  const low: Pose = {
    hip: { x: -34, y: -124 }, lean: 58, head: -14,
    feet: [{ x: 30, y: 0 }, { x: -44, y: 0 }],
    hands: [{ x: 144, y: -62 }, { x: 130, y: -58 }],
  };
  const pose = blend(upright, low, bend);
  const x = 880 - come * 112 + sad * 34;
  const y = 1252 + bend * 40;
  const hand = pose.hands[0];
  const plate = {
    x: (x - (hand.x + 26) * SIZE) * (1 - placed) + PLATE.x * placed,
    y: (y + (hand.y - 10) * SIZE) * (1 - placed) + PLATE.y * placed,
  };
  const warm = 1 - move(frame, you + 4, length - 6, 0, 1);

  // The camera starts at the door, shows both of them, and then goes slowly to the plate.
  const wide = move(frame, OPEN, OPEN + 24, 0, 1);
  const close = move(frame, you, length, 0, 1);
  const view = near(1.2 - wide * 0.16 + close * 0.2, 650 - wide * 110 - close * 45);
  const behind = door < 88;
  const food = <Plate x={plate.x} y={plate.y} size={0.98} warm={warm} frame={frame} />;
  const her = (
    <>
      <Her pose={pose} x={x} y={y} size={SIZE} facing={-1} frame={frame} glow={come * (0.85 - sad * 0.3)} />
      {food}
    </>
  );
  return (
    <Home view={view} open={door} warm={0.9} outside={behind ? her : null}>
      <KnockLines frame={frame} knocks={KNOCKS} size={0.85} />
      {behind ? null : her}
      <Sitter frame={frame} />
    </Home>
  );
};

export const sounds03: SceneSounds = () => [
  ...KNOCKS.map((frame) => ({ sound: "knock" as const, frame, volume: 0.27 })),
  { sound: "door", frame: OPEN - 2, volume: 0.17 },
  { sound: "step-2", frame: OPEN + 14, volume: 0.1 },
  { sound: "plate", frame: DOWN, volume: 0.16 },
  { sound: "step-1", frame: DOWN + 26, volume: 0.08 },
];
