// Scene 5: "This is Oddly Human. Small stories about why we think, love, hurt and hide the way we do."
// The music drops and the name slams in. Then four small cards,
// and one fast picture each for think, love, hurt and hide.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { SlamWord } from "../../../shared/effects/SlamWord";
import { FrontMan, RESTING } from "../../../shared/FrontMan";
import { move, pop, steady } from "../../../shared/motion";
import { shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { beat, QuietMan } from "../parts";

// The important words (we count from 0).
const ODDLY = 2;
const HUMAN = 3;
const THINK = 9;
const LOVE = 10;
const HURT = 11;
const HIDE = 13;
const CARDS = 4; // the beat when the small cards start

export const Scene05: FC<SceneProps> = ({ frame, at }) => {
  const oddly = at(ODDLY);
  // The quiet picture from scene 4 goes on (it already played for 3 beats).
  if (frame < oddly - 2) return <QuietMan frame={frame + beat(3)} dive={move(frame, 0, oddly - 2, 0, 1)} />;
  if (frame < beat(CARDS)) return <Title frame={frame} oddly={oddly} human={at(HUMAN)} />;
  if (frame < at(THINK)) return <Cards frame={frame - beat(CARDS)} />;

  // The four big pictures. Each one starts exactly on its word.
  const [Picture, start] =
    frame >= at(HIDE) ? [Hide, at(HIDE)] : frame >= at(HURT) ? [Hurt, at(HURT)] : frame >= at(LOVE) ? [Love, at(LOVE)] : [Think, at(THINK)];
  const age = frame - start;
  const bump = shake(age, [[0, 13]]);
  return (
    <Camera zoom={1.02 + punch(age, [0], 0.2) + age * 0.0015} x={540 + bump.x} y={930 + bump.y} tilt={bump.tilt} glow={{ x: 540, y: 800, size: 720 }}>
      <Picture age={age} />
    </Camera>
  );
};

// ---------- The name ----------

const Title: FC<{ frame: number; oddly: number; human: number }> = ({ frame, oddly, human }) => {
  const bump = shake(frame, [[oddly, 30], [human, 34], [beat(2.5), 9]]);
  const landed = beat(2.5); // the stick man lands on the word
  const top = 590; // the top of the word ODDLY
  const fall = steady(frame, landed - 7, landed, 0, 1) ** 2;
  const wave = Math.sin((frame - landed) * 0.75) * 16;
  return (
    <Camera zoom={1 + punch(frame, [oddly, human], 0.08) + punch(frame, [beat(3)], 0.05)} x={540 + bump.x} y={930 + bump.y} tilt={bump.tilt} glow={{ x: 540, y: 800, size: 860, strength: 1 }}>
      <ImpactRing x={540} y={690} frame={frame} start={oddly} size={560} />
      <ImpactRing x={540} y={920} frame={frame} start={human} size={500} />
      <ImpactRing x={540} y={800} frame={frame} start={beat(3)} size={520} color={COLORS.quiet} />
      <Burst x={540} y={690} frame={frame} start={oddly} count={22} speed={46} size={16} color={COLORS.dawn} />
      <Burst x={540} y={920} frame={frame} start={human} count={26} speed={50} size={16} color={COLORS.dawn} seed={5} />
      <SlamWord text="ODDLY" x={540} y={680} frame={frame} start={oddly} size={222} />
      <SlamWord text="HUMAN" x={540} y={910} frame={frame} start={human} size={204} />
      {frame >= landed - 7 ? (
        <FrontMan
          x={540} y={top - (1 - fall) * 700} size={0.62}
          // He waves with one hand.
          hands={[{ x: 92 + wave, y: -400 }, RESTING[1]]}
        />
      ) : null}
      <Burst x={540} y={top} frame={frame} start={landed} up count={10} speed={14} size={9} />
    </Camera>
  );
};

// ---------- The small cards: "small stories" ----------

// When each card pops up, in beats: da-da-da ... da!
const CARD_BEATS = [0, 0.25, 0.5, 1];

const PLACES = [
  { x: 342, y: 552 },
  { x: 738, y: 552 },
  { x: 342, y: 985 },
  { x: 738, y: 985 },
];

const Cards: FC<{ frame: number }> = ({ frame }) => {
  // At the end the camera dives into the first card.
  const dive = move(frame, beat(2) - 7, beat(2), 0, 1);
  return (
    <Camera zoom={1 + dive * 1.5} x={540 + (PLACES[0].x - 540) * dive} y={930 + (PLACES[0].y + 40 - 930) * dive} glow={{ x: 540, y: 800, size: 760 }}>
      {[Think, Love, Hurt, Hide].map((Picture, i) => {
        const start = beat(CARD_BEATS[i]);
        if (frame < start) return null;
        return (
          // The other cards disappear during the dive, so the caption stays clear.
          <g key={i} opacity={i === 0 ? 1 : Math.max(0, 1 - dive * 5)} transform={`translate(${PLACES[i].x} ${PLACES[i].y}) scale(${pop(frame, start)}) rotate(${[-2, 2, 2, -2][i]})`}>
            <clipPath id={`card-${i}`}>
              <rect x={-180} y={-190} width={360} height={380} rx={34} />
            </clipPath>
            <rect x={-180} y={-190} width={360} height={380} rx={34} fill={COLORS.near} />
            <g clipPath={`url(#card-${i})`}>
              <g transform="scale(0.4) translate(-540 -760)">
                <Picture age={12 + frame - start} />
              </g>
            </g>
            <rect x={-180} y={-190} width={360} height={380} rx={34} fill="none" stroke={COLORS.line} strokeWidth={11} />
          </g>
        );
      })}
    </Camera>
  );
};

// ---------- The four pictures ----------
// "age" is the number of frames since the picture started.

type Picture = FC<{ age: number }>;

// A heart. The middle is (0, 0).
const HEART = "M 0 92 C -135 0 -108 -92 -54 -92 C -22 -92 0 -68 0 -46 C 0 -68 22 -92 54 -92 C 108 -92 135 0 0 92 Z";

// Think: his thoughts run around in circles.
const Think: Picture = ({ age }) => {
  const base = standing(age, 8, 16);
  const shoulder = shoulderOf(base);
  const pose: Pose = {
    ...base,
    hands: [
      { x: shoulder.x + 62, y: shoulder.y - 26 }, // at his chin
      { x: shoulder.x + 52, y: shoulder.y + 70 },
    ],
  };
  // A line that goes round and round and gets bigger.
  const scribble = Array.from({ length: 70 }, (_, i) => {
    const angle = i * 0.33 + age * 0.35;
    const r = 8 + i * 1.15 + Math.sin(i * 1.3) * 7;
    return `${i === 0 ? "M" : "L"} ${Math.cos(angle) * r} ${Math.sin(angle) * r * 0.8}`;
  }).join(" ");
  return (
    <g>
      <Floor />
      <StickMan pose={pose} x={350} y={GROUND} size={1.5} frame={age} />
      <g transform={`translate(720 540) scale(${0.6 + 0.4 * pop(age, 0)})`}>
        <circle cx={-172} cy={122} r={14} fill={COLORS.line} />
        <circle cx={-136} cy={92} r={23} fill={COLORS.line} />
        <ellipse rx={165} ry={128} fill={COLORS.line} />
        <path d={scribble} stroke={COLORS.background} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    </g>
  );
};

// Love: they hold hands, and a big heart jumps up.
const Love: Picture = ({ age }) => {
  const base = standing(age, 3, 8);
  const pose: Pose = { ...base, hands: [{ x: 97, y: -232 }, base.hands[1]] };
  const heartbeat = 1 + 0.12 * Math.abs(Math.sin(age / 4));
  return (
    <g>
      <Floor />
      <StickMan pose={pose} x={414} y={GROUND} size={1.3} frame={age} />
      <StickMan pose={pose} x={666} y={GROUND} size={1.3} facing={-1} scarf={false} />
      <path d={HEART} transform={`translate(540 ${450 - pop(age, 0) * 40}) scale(${pop(age, 0) * heartbeat * 1.25})`} fill={COLORS.dawn} />
      <Burst x={540} y={410} frame={age} start={1} count={12} speed={26} size={12} color={COLORS.dawn} />
    </g>
  );
};

// Hurt: the heart breaks.
const Hurt: Picture = ({ age }) => {
  const apart = move(age, 1, 8, 0, 1);
  const base = standing(age, 16, 42);
  const shoulder = shoulderOf(base);
  const pose: Pose = { ...base, hands: [{ x: shoulder.x + 14, y: shoulder.y + 136 }, { x: shoulder.x - 2, y: shoulder.y + 132 }] };
  const crack = "L 0 -46 L -26 -18 L 20 14 L -16 44 L 0 92";
  return (
    <g>
      <Floor />
      <StickMan pose={pose} x={500} y={GROUND} size={1.25} frame={age} wind={0} />
      <g fill={COLORS.dawn} stroke={COLORS.leak} strokeWidth={9} strokeLinejoin="round">
        <path transform={`translate(${540 - apart * 52} ${500 + apart * 16}) rotate(${-apart * 17}) scale(1.35)`}
          d={`M 0 92 C -135 0 -108 -92 -54 -92 C -22 -92 0 -68 0 -46 ${crack} Z`} />
        <path transform={`translate(${540 + apart * 52} ${500 + apart * 16}) rotate(${apart * 17}) scale(1.35)`}
          d={`M 0 92 C 135 0 108 -92 54 -92 C 22 -92 0 -68 0 -46 ${crack} Z`} />
      </g>
      <Burst x={540} y={500} frame={age} start={1} count={12} speed={20} size={10} color={COLORS.leak} />
    </g>
  );
};

// Hide: he sits in a box. He looks out for a moment, and then he is gone again.
const Hide: Picture = ({ age }) => {
  const up = Math.max(move(age, beat(0.5), beat(0.5) + 6, 0, 1) * move(age, beat(1.7), beat(1.7) + 4, 1, 0), age < 2 ? 0.3 : 0);
  const look = Math.sin(age / 4) * 20 * up; // left and right
  const y = 900 - up * 175;
  return (
    <g>
      <Floor />
      {/* The back of the box, then his head, then the front of the box */}
      <path d="M 330 850 L 250 790 M 750 850 L 830 790" stroke={COLORS.line} strokeWidth={20} strokeLinecap="round" />
      <g strokeLinecap="round" fill="none">
        <path d={`M ${540 + look} ${y + 90} V 1000`} stroke={COLORS.line} strokeWidth={30} />
        <circle cx={540 + look} cy={y} r={78} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={25} />
        <path d={`M ${506 + look} ${y + 96} Q ${540 + look} ${y + 114} ${574 + look} ${y + 96}`} stroke={COLORS.scarf} strokeWidth={36} />
      </g>
      <rect x={330} y={850} width={420} height={GROUND - 856} rx={10} fill={COLORS.near} stroke={COLORS.line} strokeWidth={15} />
      <path d="M 490 935 H 590" stroke={COLORS.background} strokeWidth={30} strokeLinecap="round" />
      {/* A piece of his scarf still hangs out. */}
      <path d={`M 690 850 q 14 30 2 ${74 + Math.sin(age / 3) * 6}`} stroke={COLORS.scarf} strokeWidth={28} strokeLinecap="round" fill="none" />
    </g>
  );
};

export const sounds05: SceneSounds = ({ at }) => [
  { sound: "whoosh", frame: beat(0.3), volume: 0.2 },
  { sound: "slam", frame: at(ODDLY), volume: 0.21 },
  { sound: "slam", frame: at(HUMAN), volume: 0.13 },
  { sound: "thud", frame: beat(2.5), volume: 0.24 },
  // One pop for every card
  ...CARD_BEATS.map((n) => ({ sound: "pop" as const, frame: beat(CARDS + n), volume: 0.2 })),
  { sound: "whoosh", frame: at(THINK) - 6, volume: 0.24 },
  { sound: "thud", frame: at(THINK), volume: 0.26 },
  { sound: "thud", frame: at(LOVE), volume: 0.26 },
  { sound: "thud", frame: at(HURT), volume: 0.28 },
  { sound: "thud", frame: at(HIDE), volume: 0.26 },
  { sound: "pop", frame: at(HIDE) + beat(0.5), volume: 0.18 },
];
