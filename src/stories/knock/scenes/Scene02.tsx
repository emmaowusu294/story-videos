// Scene 2: Knock knock. "Guess what happened today." You say, "Later."
// She comes in bouncing, with a bubble full of little pictures. He lifts one finger, and the bubble shrinks.
import type { FC, ReactNode } from "react";
import { move, pop, settle, sway } from "../../../shared/motion";
import { standing } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { Home, KnockLines, near, Sitter } from "../home";
import { beat, Her, SIDES } from "../parts";

const KNOCKS = [0, 0.5].map(beat);
const OPEN = beat(1); // the door opens

// The important words (we count from 0).
const GUESS = 2;
const YOU = 6;
const LATER = 8;

export const Scene02: FC<SceneProps> = ({ frame, at }) => {
  const guess = at(GUESS);
  const later = at(LATER);
  const door = settle(frame, OPEN) * 114;
  const come = settle(frame, OPEN + 5);
  const finger = settle(frame, at(YOU));
  const sad = move(frame, later, later + 16, 0, 1);
  // The camera starts at the door, and then it shows both of them.
  const wide = move(frame, OPEN, OPEN + 24, 0, 1);
  const view = near(1.24 - wide * 0.22 + frame * 0.0003, 665 - wide * 125);
  const hop = Math.abs(Math.sin((frame - OPEN) * 0.21)) * 30 * come * (1 - sad);
  const calm = standing(frame, 3 + sad * 4, 3 + sad * 18);
  const lift = (1 - sad) * come;
  const her = (
    <Her pose={{ ...calm, hands: [{ x: 50 + lift * 66, y: -210 - lift * 92 + sway(frame, 0.5, 9) * lift }, { x: -40 - lift * 60, y: -208 - lift * 92 - sway(frame, 0.5, 9) * lift }] }}
      x={880 - come * 95} y={1252 - hop} size={1.5} facing={-1} frame={frame} glow={come * (1 - sad * 0.4)} />
  );
  return (
    <Home view={view} open={door} outside={door < 88 ? her : null}>
      <KnockLines frame={frame} knocks={KNOCKS} />
      {door < 88 ? null : her}
      <Sitter frame={frame} finger={finger} />
      {frame >= guess - 4 ? <StoryBubble frame={frame} start={guess - 4} small={sad} /> : null}
    </Home>
  );
};

// Everything that happened today: sun, cat, cake, umbrella.
const PICTURES: { x: number; y: number; draw: ReactNode }[] = [
  { x: -192, y: -240, draw: (
    <g stroke="#E3A92F" strokeWidth={9} strokeLinecap="round">
      <circle r={25} fill="#E3A92F" stroke="none" />
      <path d="M 0 -42 V -54 M 0 42 V 54 M -42 0 H -54 M 42 0 H 54 M -30 -30 L -38 -38 M 30 -30 L 38 -38 M -30 30 L -38 38 M 30 30 L 38 38" />
    </g>
  ) },
  { x: -72, y: -226, draw: (
    <g fill={COLORS.background}>
      <path d="M -34 34 V -36 L -14 -18 H 14 L 34 -36 V 34 Q 0 52 -34 34 Z" />
      <circle cx={-13} cy={4} r={6} fill={COLORS.line} /><circle cx={13} cy={4} r={6} fill={COLORS.line} />
      <path d="M -6 18 L 0 24 L 6 18" stroke={SIDES.pink} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  ) },
  { x: 50, y: -236, draw: (
    <g>
      <path d="M -44 40 V -6 L 44 -22 V 40 Z" fill={SIDES.pink} />
      <path d="M -44 16 H 44" stroke={COLORS.line} strokeWidth={9} />
      <circle cx={6} cy={-28} r={12} fill="#D94F5C" />
    </g>
  ) },
  { x: 168, y: -222, draw: (
    <g strokeLinecap="round">
      <path d="M 0 -6 V 36 Q 0 50 -14 46" stroke={COLORS.background} strokeWidth={8} fill="none" />
      <path d="M -50 0 Q -44 -48 0 -50 Q 44 -48 50 0 Q 34 -14 17 0 Q 0 -14 -17 0 Q -34 -14 -50 0 Z" fill="#5B7FE0" />
    </g>
  ) },
];

// The zero point is the end of the tail, close to her head.
const StoryBubble: FC<{ frame: number; start: number; small: number }> = ({ frame, start, small }) => {
  const size = settle(frame, start) * (1 - small * 0.68);
  return (
    <g transform={`translate(725 ${548 - small * 46 + sway(frame, 1.5, 5)}) scale(${size}) rotate(${small * 6})`} opacity={1 - small * 0.45}>
      <path d="M 10 0 L -58 -118 L 44 -118 Z" fill={COLORS.line} />
      <rect x={-270} y={-345} width={520} height={235} rx={92} fill={COLORS.line} />
      {PICTURES.map(({ x, y, draw }, i) => (
        <g key={i} transform={`translate(${x} ${y + sway(frame, 1.1, 6, i)}) scale(${1.12 * pop(frame, start + 6 + i * 9)})`}>{draw}</g>
      ))}
    </g>
  );
};

export const sounds02: SceneSounds = ({ at }) => [
  ...KNOCKS.map((frame) => ({ sound: "knock" as const, frame, volume: 0.36 })),
  { sound: "door", frame: OPEN - 2, volume: 0.2 },
  { sound: "step-1", frame: OPEN + 15, volume: 0.13 },
  { sound: "step-2", frame: OPEN + 30, volume: 0.13 },
  { sound: "paper", frame: at(GUESS) - 4, volume: 0.07 },
  { sound: "paper", frame: at(LATER) + 4, volume: 0.07 },
];
