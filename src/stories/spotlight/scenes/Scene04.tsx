// Scene 4: "So researchers put students in an embarrassing T-shirt, and sent them into a room."
// Two researchers pop up. A silly shirt drops onto him. Then they push him into a room full of people.
import type { FC, ReactNode } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { FrontMan, RESTING } from "../../../shared/FrontMan";
import { move, pop, steady, sway } from "../../../shared/motion";
import type { Point } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { HEAD_Y, Person } from "../../../shared/town/Crowd";
import { Room } from "../../../shared/town/Room";
import { closer, STREET } from "../../../shared/town/Town";
import { beat, BIG, ShirtMan } from "../parts";

const LEFT = 1; // the beat when the first researcher pops up
const RIGHT = 2;
const LOOK_UP = 3;
const SHIRT = 4; // the shirt lands on the word "T-shirt"
const CLOSE = 5; // the camera jumps to the silly face
const PUSH = 6; // they push him through the door
const IN = 7; // he stops in the middle of the room
const STARE = 8; // everybody looks at him

export const Scene04: FC<SceneProps> = ({ frame }) =>
  frame < beat(PUSH) ? <Dressing frame={frame} /> : <NewRoom frame={frame - beat(PUSH)} />;

// ---------- The researchers and the shirt ----------

const Dressing: FC<{ frame: number }> = ({ frame }) => {
  const land = beat(SHIRT);
  const landed = frame >= land;
  const drop = landed ? 0 : 1100 * (1 - steady(frame, land - 7, land, 0, 1) ** 2);
  const close = move(frame, beat(CLOSE) - 4, beat(CLOSE) + 1, 0, 1);
  const bump = shake(frame, [[beat(LEFT), 7], [beat(RIGHT), 7], [land, 26]]);
  const near = closer(1 + punch(frame, [beat(LEFT), beat(RIGHT), beat(CLOSE)], 0.04) + punch(frame, [land], 0.12));
  // At the end we go very close to the silly face.
  const view = { zoom: near.zoom + close * 0.95, x: 540 + bump.x, y: near.y + (830 - near.y) * close + bump.y, tilt: bump.tilt };
  const up = move(frame, beat(LOOK_UP) - 2, beat(LOOK_UP) + 3, 0, 1) * (landed ? 0 : 1);
  // First he covers his head, then he looks at his new shirt and lifts his hands: "what is this?"
  const after = landed ? pop(frame, land) : 0;
  const hands: [Point, Point] = landed
    ? [{ x: 46 + after * 64, y: -204 - after * 40 }, { x: -46 - after * 64, y: -204 - after * 40 }]
    : [{ x: 46, y: -204 }, { x: -46, y: -204 }];
  return (
    <>
      <Room view={view} floor={STREET - 30} />
      <Camera {...view}>
        <Researcher x={165} frame={frame} start={beat(LEFT)} side={1} />
        <Researcher x={915} frame={frame} start={beat(RIGHT)} side={-1} />
        <ellipse cx={540} cy={STREET + 6} rx={170} ry={20} fill={COLORS.background} opacity={0.5} />
        <ImpactRing x={540} y={830} frame={frame} start={land} size={520} color={COLORS.dawn} />
        {frame < land - 7 ? (
          <FrontMan x={540} y={STREET} size={BIG} hands={RESTING} tilt={frame < beat(LEFT) ? 0 : frame < beat(RIGHT) ? -9 : frame < beat(LOOK_UP) ? 9 : 0} nod={-up * 14} />
        ) : (
          <ShirtMan x={540} y={STREET} size={BIG} hands={hands} drop={drop} squash={landed ? 0.22 * Math.exp(-(frame - land) / 3) * Math.cos((frame - land) * 1.1) : 0}
            nod={landed ? after * 12 : -14} tilt={landed ? sway(frame, 0.8, 5) : 0} />
        )}
        <Burst x={540} y={830} frame={frame} start={land} count={20} speed={36} size={14} color={COLORS.dawn} />
        {/* Something is above him. */}
        {up > 0 && !landed ? (
          <g stroke={COLORS.line} strokeWidth={13} strokeLinecap="round" transform={`translate(540 285) scale(${up})`}>
            <path d="M -70 8 L -98 -34 M 0 -8 V -58 M 70 8 L 98 -34" />
          </g>
        ) : null}
      </Camera>
    </>
  );
};

// A researcher: glasses, a white coat and a clipboard
const Researcher: FC<{ x: number; frame: number; start: number; side: number }> = ({ x, frame, start, side }) => {
  if (frame < start - 2) return null;
  const SIZE = 1.72;
  const y = STREET + (1 - pop(frame, start - 2)) * 900;
  const write = Math.sin(frame * 1.5) * 6;
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${SIZE})`}>
        <path d="M -44 -338 Q 0 -322 44 -338 L 66 -98 H -66 Z" fill={NIGHT.pavementEdge} stroke={COLORS.quiet} strokeWidth={9} strokeLinejoin="round" />
        <path d="M 0 -326 V -100" stroke={COLORS.quiet} strokeWidth={6} />
      </g>
      <FrontMan x={x} y={y} size={SIZE} scarf={false} tilt={side * 8}
        hands={side > 0 ? [{ x: 62, y: -250 }, { x: 14 + write, y: -262 }] : [{ x: -10 + write, y: -262 }, { x: -62, y: -250 }]} />
      <g transform={`translate(${x} ${y}) scale(${SIZE}) rotate(${side * 8} 0 -336) translate(0 ${HEAD_Y})`} fill="none" stroke={COLORS.line} strokeWidth={8}>
        <circle cx={-19 + side * 5} r={15} />
        <circle cx={19 + side * 5} r={15} />
        <path d={`M ${-4 + side * 5} 0 h 8`} />
      </g>
      {/* Clipboard */}
      <g transform={`translate(${x + side * 30} ${y - 270 * SIZE}) rotate(${side * -7})`}>
        <rect x={-52} y={-62} width={104} height={134} rx={8} fill={COLORS.line} stroke={COLORS.quiet} strokeWidth={8} />
        <path d="M -30 -24 H 30 M -30 2 H 30 M -30 28 H 8" stroke={COLORS.quiet} strokeWidth={8} strokeLinecap="round" />
        <rect x={-22} y={-76} width={44} height={24} rx={6} fill={COLORS.quiet} />
      </g>
    </g>
  );
};

// ---------- The room full of people ----------

// Where everybody stands: the far row is smaller and higher.
const PEOPLE = [
  { x: 388, y: 1125, size: 1.05, seed: 1 }, { x: 700, y: 1125, size: 1.05, seed: 7 }, { x: 895, y: 1125, size: 1.05, seed: 3 },
  { x: 300, y: 1215, size: 1.25, seed: 6 }, { x: 797, y: 1215, size: 1.25, seed: 5 }, { x: 992, y: 1215, size: 1.25, seed: 2 },
];

const NewRoom: FC<{ frame: number }> = ({ frame }) => {
  const stop = beat(IN - PUSH);
  const stare = beat(STARE - PUSH);
  const way = steady(frame, 0, stop, 0, 1);
  const x = -60 + (1 - (1 - way) ** 1.6) * 600; // he flies in from the door on the left
  const hop = Math.abs(Math.sin(way * Math.PI * 2)) * 70;
  const turn = (1 - way) * 16;
  const bump = shake(frame, [[0, 16], [stop, 16], [stare, 6]]);
  const near = closer(1 + punch(frame, [0, stop], 0.07) + move(frame, stare - 3, stare + 4, 0, 0.1));
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt };
  const arms = frame < stop ? Math.sin(frame * 0.9) * 30 : 0;
  // He tries to hide the face on his shirt, but it is too big.
  const hide = move(frame, stop + 2, stop + 9, 0, 1);
  const hands: [Point, Point] = [
    { x: 125 - hide * 103, y: -400 + arms + hide * 158 },
    { x: -125 + hide * 103, y: -400 - arms + hide * 130 },
  ];
  return (
    <>
      <Room view={view} floor={1060} />
      <Camera {...view}>
        <Door open={1} push={Math.exp(-frame / 7)} />
        {/* All together they are a bit darker than he is. */}
        <g opacity={0.6}>{PEOPLE.map((person, i) => {
          // Everybody talks. Then all the heads turn to him, one after the other.
          const look = move(frame, stop + i * 1.5, stop + i * 1.5 + 4, 0, 1);
          const chat = sway(frame, 0.7, 7, i * 2) * (1 - look);
          return (
              <Person key={i} {...person} tilt={chat + look * (person.x < 540 ? 15 : -15)} nod={look * 6}
                hands={i % 3 === 1 ? [{ x: 84, y: -300 + chat * 3 }, { x: -46, y: -204 }] : undefined} />
          );
        })}</g>
        <ellipse cx={x} cy={STREET + 6} rx={160} ry={18} fill={COLORS.background} opacity={0.5} />
        <ImpactRing x={540} y={STREET} frame={frame} start={stop} size={430} flat={0.16} />
        <g transform={`rotate(${turn} ${x} ${STREET})`}>
          <ShirtMan x={x} y={STREET - hop} size={1.95} hands={hands} tilt={frame < stare ? 0 : sway(frame - stare, 0.5, 9)} />
        </g>
        {PEOPLE.map((person, i) => <Notice key={i} x={person.x} y={person.y - 560 * person.size} frame={frame - stare - i} />)}
      </Camera>
    </>
  );
};

// The door on the left. Two arms still push him.
const Door: FC<{ open: number; push: number }> = ({ push }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <rect x={-170} y={520} width={330} height={700} fill={NIGHT.window} opacity={0.38} />
    <path d="M -170 1220 V 520 H 160 V 1220" fill="none" stroke={NIGHT.pavementEdge} strokeWidth={20} />
    <path d="M 160 520 L 236 570 V 1290 L 160 1220 Z" fill={NIGHT.stone} stroke={NIGHT.pavementEdge} strokeWidth={13} />
    <circle cx={212} cy={935} r={10} fill={NIGHT.window} />
    {push > 0.04 ? (
      <path d={`M -120 850 L ${-40 + push * 240} 800 M -120 950 L ${-40 + push * 240} 900`} stroke={COLORS.line} strokeWidth={34} />
    ) : null}
  </g>
);

// A small line above somebody who sees him
const Notice: FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }): ReactNode =>
  frame < 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${pop(frame, 0)})`} fill={COLORS.morning}>
      <path d="M -8 -48 H 8 L 5 -6 H -5 Z" />
      <circle cy={10} r={8} />
    </g>
  );

export const sounds04: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.3 },
  { sound: "pop", frame: beat(LEFT), volume: 0.22 },
  { sound: "pop", frame: beat(RIGHT), volume: 0.22 },
  { sound: "key-2", frame: beat(LOOK_UP), volume: 0.2 },
  { sound: "whoosh", frame: beat(SHIRT) - 8, volume: 0.22 },
  { sound: "slam", frame: beat(SHIRT), volume: 0.22 },
  { sound: "swipe", frame: beat(CLOSE) - 2, volume: 0.24 },
  { sound: "fridge-close", frame: beat(PUSH), volume: 0.3 }, // the heavy door
  { sound: "whoosh", frame: beat(PUSH) + 1, volume: 0.28 },
  { sound: "thud", frame: beat(IN), volume: 0.3 },
  { sound: "pop", frame: beat(STARE), volume: 0.22 },
];
