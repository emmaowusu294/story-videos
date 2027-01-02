// Scene 10: "So if someone is still knocking, open the door."
// He drops his phone and runs out. She sits on the step, and he sits down next to her.
// The bird comes back, she points at it, and this time he looks.
import type { FC } from "react";
import { AbsoluteFill } from "remotion";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle, steady, sway } from "../../../shared/motion";
import { WALK_CYCLE, walking } from "../../../shared/pose";
import type { Point } from "../../../shared/pose";
import { footsteps } from "../../../shared/Sounds";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { StreetLamp } from "../../../shared/town/StreetLamp";
import { ACROSS, Town } from "../../../shared/town/Town";
import { FRONT, Home, near, Pile, Seat, SEAT, Sitter } from "../home";
import { beat, Bird, FrontFigure, Glow, QuestionHeart, SIDES } from "../parts";

const RUN = 0.6; // the beats of this scene: he jumps up
const OUT = 2; // we are outside
const SIT = 3.3; // he sits down
const LAND = 5; // the bird lands
const POINT = 5.4; // she points at it
const LOOK = 6.2; // he looks
const HEART = 8; // the question mark turns into a heart

export const Scene10: FC<SceneProps> = ({ frame }) => {
  const out = move(frame, beat(OUT) - 5, beat(OUT) + 5, 0, 1);
  return (
    <>
      {out < 1 ? <RunOut frame={frame} /> : null}
      {out > 0 ? <AbsoluteFill style={{ opacity: out }}><OnTheStep frame={frame} /></AbsoluteFill> : null}
    </>
  );
};

// ---------- Inside ----------

const FAR = 640 / 1.5; // how far he runs, in his own size
const runAt = (frame: number) => steady(frame, beat(RUN), beat(OUT) + 4, 0, 1);

const RunOut: FC<{ frame: number }> = ({ frame }) => {
  const run = beat(RUN);
  const way = runAt(frame);
  const x = SEAT.x + way ** 1.3 * 500;
  const fall = steady(frame, 3, 14, 0, 1); // the phone falls
  const view = near(1.14, 500 + move(frame, run, beat(OUT), 0, 120));
  return (
    <Home view={view} open={114} warm={0.15}>
      <Pile />
      {frame < run ? (
        <Sitter frame={frame} up={1} facing={1} phone={frame < 3} lit={0.5} />
      ) : (
        <>
          <Seat />
          <StickMan pose={walking(way * FAR, { carrying: false, lean: 20, swing: 62 })} x={x} y={FRONT - way * 60} size={1.5} frame={frame * 2} wind={1.5} />
        </>
      )}
      {frame >= 3 ? (
        <g transform={`translate(${SEAT.x + 130} ${1040 + fall ** 2 * 268}) rotate(${fall * 84})`}>
          <rect x={-13} y={-56} width={26} height={104} rx={9} fill={COLORS.background} stroke={COLORS.line} strokeWidth={8} />
        </g>
      ) : null}
    </Home>
  );
};

// ---------- Outside ----------

const GROUND = 1300;
const STEP = 1158; // the top of the step
const POST = { x: 905, y: 800 }; // where the bird lands

const OnTheStep: FC<{ frame: number }> = ({ frame }) => {
  const sit = settle(frame, beat(SIT));
  const walk = steady(frame, beat(OUT) - 4, beat(SIT), 0, 1);
  const point = settle(frame, beat(POINT));
  const look = settle(frame, beat(LOOK));
  const warm = move(frame, beat(LOOK), beat(HEART), 0, 1);
  const love = move(frame, beat(HEART), beat(HEART) + 16, 0, 1);
  const fly = move(frame, beat(LAND) - 30, beat(LAND), 0, 1);
  const view = { zoom: 1 + move(frame, beat(SIT), beat(HEART) + 40, 0, 1) * 0.07, x: 540, y: 960 };
  const point_: [Point, Point] = [{ x: 42 + point * 76 + Math.sin(Math.min(point, 1) * Math.PI) * 60, y: 126 - point * 212 }, { x: -44, y: 124 }];
  return (
    <>
      <Town view={view} frame={frame} seed={5} lamps={[]} moon={{ x: 190, y: 250 }} dark={0.28} />
      <Camera {...view}>
        <Cottage warm={0.45 + warm * 0.55} />
        <StreetLamp x={1085} y={ACROSS + 120} size={1.1} bright={0.5 + warm * 0.4} />
        {/* The light starts on her side, and then it covers both of them. */}
        <Glow x={690 - warm * 150} y={930} size={430 + warm * 330} color={SIDES.warm} strength={0.34 + warm * 0.2} />
        <rect x={-300} y={GROUND - 30} width={1700} height={1200} fill={NIGHT.pavement} />
        <path d={`M -300 ${GROUND - 30} H 1400`} stroke={NIGHT.pavementEdge} strokeWidth={10} />
        <ellipse cx={690 - warm * 150} cy={GROUND + 14} rx={280 + warm * 190} ry={52} fill={SIDES.warm} opacity={0.16 + warm * 0.18} />
        {/* The step */}
        <rect x={170} y={STEP} width={740} height={GROUND - STEP - 8} rx={10} fill={NIGHT.stone} stroke={NIGHT.stoneEdge} strokeWidth={10} />
        <rect x={170} y={STEP} width={740} height={GROUND - STEP - 8} rx={10} fill={SIDES.warm} opacity={0.1 + warm * 0.16} />
        {/* A small fence post for the bird */}
        <path d={`M ${POST.x} ${POST.y + 8} V ${GROUND + 4}`} stroke={NIGHT.stoneEdge} strokeWidth={34} strokeLinecap="round" />

        <FrontFigure who="her" x={664} y={GROUND} sit={1} hands={point_} lean={point * 3 - warm * 7} tilt={10 - point * 4 - warm * 12} glow={0.55 + warm * 0.45} />
        <FrontFigure who="him" x={540 - walk * 164} y={GROUND - (1 - walk) * 120} size={1.32 + walk * 0.18} sit={sit} walk={walk < 1 ? frame * 0.62 : 0}
          lean={look * 5 + warm * 2} tilt={-4 + look * 15} wind={1.2 * (1 - sit)} frame={frame} />

        <Bird x={1180 - fly * (1180 - POST.x)} y={500 + fly * (POST.y - 500 - 8) - Math.sin(fly * Math.PI) * 60} size={1.12} facing={-1}
          flap={fly < 1 ? 0.5 + Math.sin(frame * 1.5) * 0.7 : 0} nod={fly < 1 ? 0 : Math.sin(frame * 0.22) * 8} />
        {/* His question turns into a heart. */}
        {frame >= beat(SIT + 0.8) ? (
          <QuestionHeart x={520} y={600 + sway(frame, 2.6, 7)} size={pop(frame, beat(SIT + 0.8)) * (1 - love * 0.12)} love={love} />
        ) : null}
        <rect x={-300} y={-300} width={1700} height={2700} fill={SIDES.warm} opacity={warm * 0.07} />
      </Camera>
    </>
  );
};

// His little house. The door is open behind them.
const Cottage: FC<{ warm: number }> = ({ warm }) => (
  <g strokeLinejoin="round">
    <rect x={800} y={150} width={70} height={200} fill={NIGHT.walls[3]} />
    <path d="M 40 430 L 540 120 L 1040 430 Z" fill={NIGHT.roof} stroke={NIGHT.trim} strokeWidth={12} />
    <rect x={100} y={424} width={880} height={GROUND - 440} fill={NIGHT.walls[3]} />
    <path d="M 100 430 H 980" stroke={NIGHT.trim} strokeWidth={14} />
    {/* Windows left and right */}
    {[150, 786].map((x) => (
      <g key={x}>
        <rect x={x} y={560} width={144} height={210} rx={12} fill={NIGHT.window} opacity={0.25 + warm * 0.4} stroke={NIGHT.trim} strokeWidth={12} />
        <path d={`M ${x + 72} 560 V 770 M ${x} 650 H ${x + 144}`} stroke={NIGHT.trim} strokeWidth={10} />
      </g>
    ))}
    {/* The open door, full of light */}
    <rect x={372} y={470} width={336} height={STEP - 470} fill="#2A2744" />
    <rect x={372} y={470} width={336} height={STEP - 470} fill="#B9743F" opacity={warm * 0.85} />
    <Glow x={540} y={820} size={430} color={SIDES.warm} strength={0.5 * warm} />
    <path d={`M 372 470 L 326 440 V ${STEP + 14} L 372 ${STEP} Z`} fill="#3B4B84" stroke={NIGHT.roof} strokeWidth={6} />
    <circle cx={338} cy={830} r={10} fill={COLORS.dawn} />
    <path d={`M 372 ${STEP} V 470 H 708 V ${STEP}`} fill="none" stroke="#5566A0" strokeWidth={22} />
  </g>
);

export const sounds10: SceneSounds = () => [
  { sound: "thud", frame: 13, volume: 0.13 }, // the phone
  ...footsteps((frame) => (runAt(frame) * FAR) / WALK_CYCLE, beat(RUN), beat(OUT) + 4, 0.17),
  { sound: "door", frame: beat(OUT) - 8, volume: 0.14 },
  ...[0.3, 0.7, 1.1].map((n, i) => ({ sound: (i % 2 ? "step-1" : "step-2") as "step-1", frame: beat(OUT + n), volume: 0.13 })),
  { sound: "bird", frame: beat(LAND) - 14, volume: 0.1 },
  { sound: "bird", frame: beat(HEART) + 20, volume: 0.08 },
];
