// Scene 2: "You waved back at someone. They were waving at the person behind you. You still think about it."
// He waves big. The other person walks past him and hugs somebody else. His hand freezes.
// Quick cut: it is night, he is in bed, and he still thinks about it.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { move, pop, steady, sway } from "../../../shared/motion";
import { blend, headOf, shoulderOf, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { footsteps } from "../../../shared/Sounds";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Room } from "../../../shared/town/Room";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, BIG } from "../parts";

const FREEZE = 4.5; // the beat when his hand stops
const TURN = 5; // the beat when he looks behind him
const BED = 6; // the beat of the cut

export const Scene02: FC<SceneProps> = ({ frame }) =>
  frame < beat(BED) ? <Waving frame={frame} /> : <InBed frame={frame - beat(BED)} />;

// ---------- On the street ----------

const MAN = 430;
const FRIEND = { x: -285, size: 1.95 };
// The other person walks from the right side to the friend.
const WALK = { start: beat(1.5), end: beat(FREEZE), from: 960, to: -38 };
const walkerAt = (frame: number) => steady(frame, WALK.start, WALK.end, WALK.from, WALK.to);
const walkedAt = (frame: number) => (WALK.from - walkerAt(frame)) / FRIEND.size;

// An arm high in the air. "swing" moves it left and right.
const wave = (pose: Pose, swing: number): Pose => {
  const shoulder = shoulderOf(pose);
  return { ...pose, hands: [{ x: shoulder.x + 100 + swing * 26, y: shoulder.y - 98 + swing * 20 }, pose.hands[1]] };
};
// Both arms around somebody
const hug = (frame: number): Pose => {
  const pose = standing(frame, 4, 6);
  const shoulder = shoulderOf(pose);
  return { ...pose, hands: [{ x: shoulder.x + 84, y: shoulder.y + 50 }, { x: shoulder.x + 80, y: shoulder.y + 18 }] };
};

const Waving: FC<{ frame: number }> = ({ frame }) => {
  const freeze = beat(FREEZE);
  const turn = beat(TURN);
  // Two waves in every beat. After the hug begins, his hand does not move any more.
  const swing = (now: number) => Math.sin((now / beat(1)) * Math.PI * 4);
  const mine = swing(Math.min(frame, freeze)) * (1 + 0.15 * Math.sin(frame));
  const shiver = frame > freeze ? Math.sin(frame * 2.4) * 0.05 : 0;
  const hop = frame < beat(2.5) ? Math.abs(Math.sin((frame / beat(1)) * Math.PI)) * 26 : 0; // he is happy
  const walked = walkedAt(frame);
  const arrive = move(frame, WALK.end - 4, WALK.end + 2, 0, 1);
  const go = move(frame, WALK.start - 3, WALK.start + 3, 0, 1);
  const going = blend(standing(frame, 0, 0), walking(walked, { carrying: false, lean: 7 }), go);
  const walker = blend(wave(going, swing(frame + 4)), hug(frame), arrive);
  const friend = blend(wave(standing(frame, 2, 0), swing(frame + 2)), hug(frame + 9), arrive);

  const near = closer(1 + punch(frame, [0], 0.08) + punch(frame, [freeze, turn], 0.05));
  const bump = shake(frame, [[freeze, 8]]);
  // The camera goes with the other person, and then we see who is behind him.
  const view = { ...near, x: 600 - move(frame, beat(2.6), freeze, 0, 440) + bump.x, y: near.y + bump.y };
  return (
    <>
      <Town view={view} frame={frame} seed={2} lamps={[-420, 690]} moon={{ x: 590, y: 250 }} />
      <Camera {...view}>
        {[FRIEND.x, MAN, walkerAt(frame)].map((x, i) => (
          <ellipse key={i} cx={x} cy={STREET + 6} rx={115} ry={15} fill={COLORS.background} opacity={0.45} />
        ))}
        <StickMan pose={friend} x={FRIEND.x} y={STREET} size={FRIEND.size} scarf={false} />
        <Hat pose={friend} x={FRIEND.x} facing={1} />
        <StickMan pose={wave(standing(frame, 3, frame > turn ? 10 : 0), mine + shiver)} x={MAN} y={STREET - hop} size={BIG} frame={frame}
          // He slowly understands, and looks behind him. His hand stays in the air.
          facing={frame < turn ? 1 : -1} wind={0.3} />
        <StickMan pose={walker} x={walkerAt(frame)} y={STREET} size={FRIEND.size} facing={-1} scarf={false} />
        <Bun pose={walker} x={walkerAt(frame)} facing={-1} />
        {/* Hearts for them, and a cold drop of silence for him */}
        {[0, 1, 2].map((n) => (
          <Heart key={n} x={-160 + (n - 1) * 95} y={300 - (n % 2) * 70} age={frame - freeze - n * 4} />
        ))}
        {frame >= turn ? <Dots x={MAN + 40} y={215} frame={frame - turn} /> : null}
        <Burst x={-160} y={300} frame={frame} start={freeze} count={10} speed={17} size={10} color={COLORS.dawn} />
      </Camera>
    </>
  );
};

// Hair and a hat, so the two friends look different.
const onHead = (pose: Pose, x: number, facing: number) => {
  const head = headOf(pose);
  return `translate(${x} ${STREET}) scale(${FRIEND.size * facing} ${FRIEND.size}) translate(${head.x} ${head.y}) rotate(${pose.lean + pose.head})`;
};
const Bun: FC<{ pose: Pose; x: number; facing: number }> = ({ pose, x, facing }) => (
  <circle transform={onHead(pose, x, facing)} cx={-46} cy={-46} r={23} fill={COLORS.line} />
);
const Hat: FC<{ pose: Pose; x: number; facing: number }> = ({ pose, x, facing }) => (
  <path transform={onHead(pose, x, facing)} d="M -52 -18 Q -50 -66 0 -66 Q 50 -66 52 -18 H 86" fill={COLORS.quiet} stroke={COLORS.line} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
);

const Heart: FC<{ x: number; y: number; age: number }> = ({ x, y, age }) =>
  age < 0 ? null : (
    <path transform={`translate(${x} ${y - age * 1.5}) scale(${pop(age, 0) * 0.42})`} fill={COLORS.dawn}
      d="M 0 92 C -135 0 -108 -92 -54 -92 C -22 -92 0 -68 0 -46 C 0 -68 22 -92 54 -92 C 108 -92 135 0 0 92 Z" />
  );

// "..." above his head
const Dots: FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g>
    {[0, 1, 2].map((n) => (frame >= n * 3 ? <circle key={n} cx={x + (n - 1) * 52} cy={y} r={15 * pop(frame, n * 3)} fill={COLORS.line} /> : null))}
  </g>
);

// ---------- In bed ----------

const THOUGHT = 0.5; // the beat when the memory comes back (counted from the cut)
const HIDE = 2; // the beat when he pulls up the blanket

const InBed: FC<{ frame: number }> = ({ frame }) => {
  const hide = move(frame, beat(HIDE) - 3, beat(HIDE) + 2, 0, 1);
  const bump = shake(frame, [[beat(HIDE), 9]]);
  const view = { zoom: 1.02 + frame * 0.0012 + punch(frame, [0, beat(HIDE)], 0.07), x: 540 + bump.x, y: 960 + bump.y };
  const blanket = 1085 - hide * 215; // the top edge of the blanket
  const look = sway(frame, 1.1, 10) * (1 - hide);
  return (
    <>
      <Room view={view} floor={1560} />
      <Camera {...view}>
        {/* Everything in the room is dark, and the bed is in the moonlight. */}
        <rect x={-600} y={-400} width={2300} height={2800} fill={NIGHT.skyTop} opacity={0.35} />
        <rect x={165} y={700} width={750} height={1100} rx={60} fill={NIGHT.roof} stroke={NIGHT.pavementEdge} strokeWidth={15} />
        <rect x={270} y={790} width={540} height={330} rx={85} fill={NIGHT.stone} stroke={NIGHT.stoneEdge} strokeWidth={12} />
        {/* His head on the pillow */}
        <g strokeLinecap="round" fill="none">
          <path d="M 540 1020 V 1250" stroke={COLORS.line} strokeWidth={42} />
          <circle cx={540 + look} cy={915} r={112} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={35} />
          <path d="M 488 1040 Q 540 1070 592 1040" stroke={COLORS.scarf} strokeWidth={50} />
        </g>
        {/* The blanket. Two hands hold its edge. */}
        <path d={`M 150 ${blanket + 26} Q 540 ${blanket - 46} 930 ${blanket + 26} V 2300 H 150 Z`} fill={NIGHT.stone} stroke={COLORS.line} strokeWidth={15} strokeLinejoin="round" />
        <path d={`M 190 ${blanket + 120} Q 540 ${blanket + 50} 890 ${blanket + 120}`} stroke={NIGHT.stoneEdge} strokeWidth={12} fill="none" strokeLinecap="round" />
        <g stroke={COLORS.line} strokeWidth={42} strokeLinecap="round">
          <path d={`M 420 ${blanket - 20} v 46 M 660 ${blanket - 20} v 46`} />
        </g>
        {frame >= beat(THOUGHT) ? <Memory frame={frame - beat(THOUGHT)} /> : null}
        <Clock />
      </Camera>
    </>
  );
};

// A thought bubble: the same moment plays again and again.
const Memory: FC<{ frame: number }> = ({ frame }) => {
  const swing = Math.sin((frame / beat(1)) * Math.PI * 4);
  return (
    <g transform={`translate(540 ${455 + sway(frame, 1.4, 6)}) scale(${pop(frame, 0)})`}>
      <circle cx={150} cy={262} r={18} fill={COLORS.line} />
      <circle cx={178} cy={212} r={30} fill={COLORS.line} />
      {/* A cloud: many circles and one flat middle */}
      <g fill={COLORS.line}>
        {[[-235, 20, 110], [-130, -75, 125], [20, -95, 135], [160, -60, 120], [240, 25, 105], [110, 75, 115], [-90, 85, 120]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
      <clipPath id="memory">
        <rect x={-265} y={-150} width={530} height={290} rx={90} />
      </clipPath>
      <rect x={-265} y={-150} width={530} height={290} rx={90} fill={NIGHT.walls[1]} />
      <g clipPath="url(#memory)">
        <rect x={-300} y={112} width={600} height={90} fill={NIGHT.pavement} />
        <StickMan pose={wave(standing(0, 3, 0), swing)} x={120} y={118} size={0.5} frame={frame} />
        <StickMan pose={hug(0)} x={-165} y={118} size={0.47} scarf={false} />
        <StickMan pose={hug(0)} x={-97} y={118} size={0.47} facing={-1} scarf={false} />
      </g>
    </g>
  );
};

// A small clock on the wall, above the bed
const Clock: FC = () => (
  <g transform="translate(222 640) scale(0.95)">
    <rect x={-105} y={-46} width={210} height={92} rx={22} fill={COLORS.background} stroke={COLORS.quiet} strokeWidth={9} />
    <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={COLORS.morning}>3:07</text>
  </g>
);

export const sounds02: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.3 },
  { sound: "pop", frame: beat(1), volume: 0.18 },
  ...footsteps((frame) => walkedAt(frame) / WALK_CYCLE, WALK.start, WALK.end, 0.2),
  { sound: "pop", frame: beat(FREEZE), volume: 0.24 },
  { sound: "key-3", frame: beat(TURN), volume: 0.2 },
  { sound: "thud", frame: beat(BED), volume: 0.3 },
  { sound: "pop", frame: beat(BED + THOUGHT), volume: 0.2 },
  { sound: "swipe", frame: beat(BED + HIDE) - 2, volume: 0.3 },
];
