// Scene 3: "You checked the fridge three times, like the food was going to change."
// The fridge opens and closes on three beats, and we come closer every time.
// Then we look OUT of the fridge: the lonely egg, and his face behind it.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { punch, shake } from "../../../shared/effects/shake";
import { move, pop } from "../../../shared/motion";
import { shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { beat } from "../parts";

const OPENINGS = [1, 2, 3]; // the beats when the door opens
const CLOSE = 11; // the door shuts this many frames after it opened
const INSIDE = 4; // the beat when we look out of the fridge

// The fridge: left side, right side, top, bottom
const BOX = { left: 440, right: 830, top: 480, bottom: GROUND - 8 };
const EGG = { x: 635, y: 850 };

export const Scene03: FC<SceneProps> = ({ frame }) =>
  frame < beat(INSIDE) ? <Outside frame={frame} /> : <LookingOut frame={frame - beat(INSIDE)} />;

const Outside: FC<{ frame: number }> = ({ frame }) => {
  // How far the door is open: 0 is closed, 1 is open.
  const open = Math.max(
    ...OPENINGS.map((n) => move(frame, beat(n) - 1, beat(n) + 3, 0, 1) * move(frame, beat(n) + CLOSE - 3, beat(n) + CLOSE, 1, 0)),
  );
  // The camera jumps closer before every opening.
  const near = move(frame, beat(2) - 4, beat(2), 0, 0.3) + move(frame, beat(3) - 4, beat(3), 0, 0.7);
  const zoom = 1 + near * 1.35 + punch(frame, OPENINGS.map(beat), 0.05);
  const bump = shake(frame, OPENINGS.map((n) => [beat(n) + CLOSE, 11 - n * 2]));

  const base = standing(frame, 10 + open * 8, 8 + open * 14);
  const shoulder = shoulderOf(base);
  const pose: Pose = {
    ...base,
    hands: [
      { x: shoulder.x + 118 + open * 14, y: shoulder.y + 62 },
      { x: shoulder.x - 20, y: shoulder.y + 130 },
    ],
  };
  return (
    <Camera
      zoom={zoom}
      x={540 + (EGG.x - 540) * near + bump.x}
      y={930 + (EGG.y + 60 - 930) * near + bump.y}
      tilt={bump.tilt}
      glow={{ x: 600, y: 820, size: 680 }}
    >
      <Floor />
      <Fridge open={open} />
      <StickMan pose={pose} x={222} y={GROUND} size={1.35} frame={frame} />
    </Camera>
  );
};

const Fridge: FC<{ open: number }> = ({ open }) => {
  const { left, right, top, bottom } = BOX;
  // The door turns around its right side. When it opens, its free edge moves to the right.
  const turn = open * 1.9; // radians
  const edge = right - Math.cos(turn) * (right - left);
  const tall = Math.sin(turn) * 34; // the free edge comes towards us, so it looks bigger
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={left} y={top} width={right - left} height={bottom - top} rx={18} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={13} />
      {open > 0 ? (
        <g>
          {/* The light inside, and three empty shelves */}
          <rect x={left + 24} y={top + 24} width={right - left - 48} height={bottom - top - 48} rx={10} fill="#46527F" />
          <rect x={left + 150} y={top + 28} width={90} height={16} rx={8} fill={COLORS.line} />
          {[690, EGG.y + 8, 1020].map((y) => (
            <path key={y} d={`M ${left + 30} ${y} H ${right - 30}`} stroke={COLORS.quiet} strokeWidth={9} />
          ))}
          <Egg x={EGG.x} y={EGG.y} size={0.5} />
        </g>
      ) : null}
      {/* The door */}
      <path
        d={`M ${right} ${top} L ${edge} ${top - tall} V ${bottom + tall * 0.6} L ${right} ${bottom} Z`}
        fill={COLORS.near} stroke={COLORS.line} strokeWidth={13}
      />
      {open < 0.5 ? <path d={`M ${edge + 42 * (1 - open)} 770 V 930`} stroke={COLORS.line} strokeWidth={16} /> : null}
    </g>
  );
};

// One egg. (x, y) is the point where it stands.
const Egg: FC<{ x: number; y: number; size: number; tilt?: number }> = ({ x, y, size, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
    <path d="M 0 0 C -62 0 -78 -48 -70 -92 C -60 -150 -28 -182 0 -182 C 28 -182 60 -150 70 -92 C 78 -48 62 0 0 0 Z" fill={COLORS.line} stroke={COLORS.background} strokeWidth={9} />
    <path d="M -42 -84 C -38 -116 -24 -140 -8 -150" stroke={COLORS.background} strokeOpacity={0.16} strokeWidth={12} strokeLinecap="round" fill="none" />
  </g>
);

// We are inside the fridge. On every beat his head is in another place.
const LookingOut: FC<{ frame: number }> = ({ frame }) => {
  const second = frame >= beat(1);
  const third = frame >= beat(2);
  const since = frame - (third ? beat(2) : second ? beat(1) : 0);
  const arrive = pop(since, 0);
  // First from the left, then from the right, and then VERY close.
  const head = third
    ? { x: 540, y: 690 + (1 - arrive) * 60, r: 140 + arrive * 85, tilt: 0 }
    : second
      ? { x: 1180 - arrive * 440, y: 720, r: 150, tilt: -12 }
      : { x: -100 + arrive * 440, y: 720, r: 150, tilt: 12 };
  const line = head.r * 0.3; // the same line thickness as in his small version
  return (
    <Camera zoom={1.03 + punch(frame, [0, beat(1), beat(2)], 0.07)} y={960} glow={{ x: 540, y: 760, size: 760, strength: 0.9 }}>
      <g transform={`rotate(${head.tilt} ${head.x} ${head.y + head.r})`} strokeLinecap="round" fill="none">
        <path d={`M ${head.x} ${head.y + head.r} V 1400`} stroke={COLORS.line} strokeWidth={line * 1.25} />
        <circle cx={head.x} cy={head.y} r={head.r} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={line} />
        <path
          d={`M ${head.x - head.r * 0.5} ${head.y + head.r * 1.16} Q ${head.x} ${head.y + head.r * 1.42} ${head.x + head.r * 0.5} ${head.y + head.r * 1.16}`}
          stroke={COLORS.scarf} strokeWidth={line * 1.6}
        />
      </g>
      {/* The walls of the fridge */}
      <path d="M -200 -200 H 1280 V 2200 H -200 Z M 130 300 V 1230 H 950 V 300 Q 950 250 900 250 H 180 Q 130 250 130 300 Z" fillRule="evenodd" fill="#1D2540" />
      <path d="M 130 1230 V 300 Q 130 250 180 250 H 900 Q 950 250 950 300 V 1230" fill="none" stroke={COLORS.line} strokeWidth={13} />
      <path d="M -200 1230 H 1280" stroke={COLORS.line} strokeWidth={18} />
      {/* The egg does not change. It only wobbles a little. */}
      <Egg x={540} y={1224} size={1.15} tilt={Math.sin(since * 0.9) * 9 * Math.exp(-since / 6)} />
    </Camera>
  );
};

export const sounds03: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.3 },
  ...OPENINGS.flatMap((n) => [
    { sound: "fridge-open" as const, frame: beat(n) - 1, volume: 0.24 },
    { sound: "fridge-close" as const, frame: beat(n) + CLOSE - 1, volume: 0.3 },
  ]),
  { sound: "pop", frame: beat(INSIDE), volume: 0.18 },
  { sound: "pop", frame: beat(INSIDE + 1), volume: 0.18 },
  { sound: "thud", frame: beat(INSIDE + 2), volume: 0.24 },
];
