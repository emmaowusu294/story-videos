// Parts that only this story needs, but that more than one scene uses.
import type { ComponentProps, FC } from "react";
import { FrontMan } from "../../shared/FrontMan";
import { BODY, findJoint } from "../../shared/pose";
import type { Point } from "../../shared/pose";
import { COLORS } from "../../shared/theme";
import { beatLength } from "../../shared/timing";
import { script } from "./script";

// The frame of a beat, counted from the start of a scene.
// This works because every scene starts on a beat. Half beats are fine too: beat(1.5)
export const beat = (number: number) => Math.round(number * beatLength(script.bpm ?? 105));

// The beat that is closest to a frame. Words are spoken a little before or after a beat,
// but every hit must land exactly on it.
export const nearestBeat = (frame: number) => beat(Math.round(frame / beatLength(script.bpm ?? 105)));

// Our stick man when he is alone. With this size he fills half the height of the screen.
export const BIG = 2.1;

// ---------- The embarrassing T-shirt ----------

const PINK = "#E386AE"; // only this shirt has such a loud colour
const DARK = "#3B2340";
const SHOULDER = -198 - BODY.torso;

// Hands that hang down next to the shirt, so the face on it stays free.
export const SHIRT_REST: [Point, Point] = [
  { x: 72, y: -196 },
  { x: -72, y: -196 },
];

// A silly face that we made up: two different eyes, one tooth, a tongue and a tiny hat.
// It is not a real person.
export const SillyFace: FC = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <ellipse rx={43} ry={45} fill={COLORS.morning} stroke={DARK} strokeWidth={6} />
    {/* Ears */}
    <circle cx={-46} cy={2} r={10} fill={COLORS.morning} stroke={DARK} strokeWidth={5} />
    <circle cx={46} cy={2} r={10} fill={COLORS.morning} stroke={DARK} strokeWidth={5} />
    {/* Hat with a propeller */}
    <path d="M -25 -37 Q 0 -66 25 -37 Z" fill={DARK} />
    <path d="M 0 -52 V -64 M -20 -64 H 20" stroke={DARK} strokeWidth={6} />
    {/* Eyes that look in two directions */}
    <circle cx={-17} cy={-10} r={16} fill="white" stroke={DARK} strokeWidth={4} />
    <circle cx={18} cy={-12} r={10} fill="white" stroke={DARK} strokeWidth={4} />
    <circle cx={-11} cy={-5} r={6} fill={DARK} />
    <circle cx={15} cy={-15} r={4} fill={DARK} />
    {/* Mouth, tooth and tongue */}
    <path d="M -25 14 Q 0 40 27 11 Z" fill={DARK} />
    <rect x={-9} y={14} width={11} height={10} fill="white" />
    <path d="M 3 27 q 3 22 15 18 q 10 -6 0 -24 Z" fill={PINK} stroke={DARK} strokeWidth={4} />
  </g>
);

// The shirt. The zero point is the ground under him, like in <FrontMan>.
// "bare" is only the shirt, without his arms.
export const Shirt: FC<{ hands?: [Point, Point]; bare?: boolean }> = ({ hands = SHIRT_REST, bare = false }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {/* The sleeves go to the elbows, wherever his arms are. */}
    {hands.map((hand, i) => {
      const side = i === 0 ? 1 : -1;
      const start = { x: side * 5, y: SHOULDER + 14 };
      const { joint } = findJoint(start, hand, BODY.arm, (hand.y < SHOULDER ? -side : side) as 1 | -1);
      const end = { x: start.x + (joint.x - start.x) * 0.72, y: start.y + (joint.y - start.y) * 0.72 };
      return (
        <g key={i}>
          <path d={`M ${side * 24} ${SHOULDER + 16} L ${end.x} ${end.y}`} stroke={DARK} strokeWidth={52} />
          <path d={`M ${side * 24} ${SHOULDER + 16} L ${end.x} ${end.y}`} stroke={PINK} strokeWidth={41} />
        </g>
      );
    })}
    <path d={`M -48 ${SHOULDER - 2} Q 0 ${SHOULDER + 16} 48 ${SHOULDER - 2} L 62 -178 Q 0 -164 -62 -178 Z`} fill={PINK} stroke={DARK} strokeWidth={6} />
    <g transform={`translate(0 ${SHOULDER + 86})`}>
      <SillyFace />
    </g>
    {/* The lower arms are in front of the shirt, so we always see his hands. */}
    {bare
      ? null
      : hands.map((hand, i) => {
          const side = i === 0 ? 1 : -1;
          const { joint, end } = findJoint({ x: side * 5, y: SHOULDER + 14 }, hand, BODY.arm, (hand.y < SHOULDER ? -side : side) as 1 | -1);
          return <path key={i} d={`M ${joint.x} ${joint.y} L ${end.x} ${end.y}`} stroke={COLORS.line} strokeWidth={BODY.line} />;
        })}
  </g>
);

// Our stick man in the shirt. "drop" lifts the shirt above him (for the moment when it falls).
export const ShirtMan: FC<ComponentProps<typeof FrontMan> & { drop?: number; squash?: number }> = ({ drop = 0, squash = 0, hands = SHIRT_REST, ...man }) => {
  const size = man.size ?? 1.35;
  return (
    <g>
      <FrontMan {...man} hands={hands} />
      <g transform={`translate(${man.x} ${man.y - drop}) scale(${size * (1 + squash)} ${size * (1 - squash * 0.4)})`}>
        <Shirt hands={drop > 60 ? [{ x: 120, y: -270 }, { x: -120, y: -270 }] : hands} bare={drop > 60} />
      </g>
      {/* The scarf lies over the shirt. */}
      {drop === 0 ? (
        <g transform={`translate(${man.x} ${man.y}) scale(${size})`} stroke={COLORS.scarf} strokeLinecap="round" fill="none">
          <path d={`M -14 ${SHOULDER - 11} Q -34 ${SHOULDER - 3} -38 ${SHOULDER + 32}`} strokeWidth={20} />
          <path d={`M -23 ${SHOULDER - 17} Q 0 ${SHOULDER - 5} 23 ${SHOULDER - 17}`} strokeWidth={24} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- Dancing badly ----------

// Four moves that do not fit together. He changes the move on every half beat.
const MOVES: { hands: [Point, Point]; feet: [Point, Point]; lean: number; tilt: number }[] = [
  { hands: [{ x: 112, y: -420 }, { x: -112, y: -236 }], feet: [{ x: 74, y: 0 }, { x: -52, y: -46 }], lean: 9, tilt: -14 },
  { hands: [{ x: 96, y: -232 }, { x: -118, y: -412 }], feet: [{ x: 58, y: -62 }, { x: -72, y: 0 }], lean: -11, tilt: 16 },
  { hands: [{ x: 128, y: -330 }, { x: -128, y: -330 }], feet: [{ x: 94, y: 0 }, { x: -94, y: 0 }], lean: 0, tilt: 12 },
  { hands: [{ x: 104, y: -436 }, { x: -94, y: -224 }], feet: [{ x: 34, y: 0 }, { x: -86, y: -58 }], lean: 12, tilt: 20 },
];

// The pose of the dance at one moment. "amount" 0 is standing still, 1 is the full dance.
export const dance = (frame: number, amount = 1) => {
  const half = beatLength(script.bpm ?? 105) / 2;
  const number = Math.floor((frame + 0.5) / half);
  const way = Math.min((frame - number * half) / 5, 1); // he needs 5 frames for a new move
  const soft = way * way * (3 - 2 * way);
  const a = MOVES[((number - 1) % 4 + 4) % 4];
  const b = MOVES[((number % 4) + 4) % 4];
  const mix = (x: number, y: number, rest: number) => rest + (x + (y - x) * soft - rest) * amount;
  const point = (p: Point, q: Point, rest: Point): Point => ({ x: mix(p.x, q.x, rest.x), y: mix(p.y, q.y, rest.y) });
  return {
    hands: [point(a.hands[0], b.hands[0], SHIRT_REST[0]), point(a.hands[1], b.hands[1], SHIRT_REST[1])] as [Point, Point],
    feet: [point(a.feet[0], b.feet[0], { x: 25, y: 0 }), point(a.feet[1], b.feet[1], { x: -25, y: 0 })] as [Point, Point],
    lean: mix(a.lean, b.lean, 0),
    tilt: mix(a.tilt, b.tilt, 0),
  };
};

// He dances in his shirt. (x, y) is the ground under him.
export const Dancer: FC<{ x: number; y: number; size: number; frame: number; amount?: number }> = ({ x, y, size, frame, amount = 1 }) => {
  const { lean, ...pose } = dance(frame, amount);
  return (
    <g transform={`rotate(${lean} ${x} ${y})`}>
      <ShirtMan x={x} y={y} size={size} {...pose} />
    </g>
  );
};
