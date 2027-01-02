// Scene 8: "So wear the shirt. Ask the question. Dance badly."
// Three fast pictures: he is proud of his shirt, he raises his hand in a class, he dances badly.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { move, pop, steady, sway } from "../../../shared/motion";
import type { Point } from "../../../shared/pose";
import { SpeechBubble } from "../../../shared/props/SpeechBubble";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Person } from "../../../shared/town/Crowd";
import { Room } from "../../../shared/town/Room";
import { Spotlight } from "../../../shared/town/Spotlight";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, BIG, Dancer, SHIRT_REST, ShirtMan } from "../parts";

const WEAR = 1; // the beats of the three pictures
const ASK = 3;
const DANCE = 5;

export const Scene08: FC<SceneProps> = ({ frame }) => {
  if (frame < beat(ASK)) return <Wear frame={frame} />;
  if (frame < beat(DANCE)) return <Ask frame={frame - beat(ASK)} />;
  return <Dance frame={frame - beat(DANCE)} />;
};

// ---------- "Wear the shirt" ----------

const Wear: FC<{ frame: number }> = ({ frame }) => {
  const hit = beat(WEAR);
  const bump = shake(frame, [[hit, 18]]);
  const near = closer(1 + punch(frame, [0], 0.05) + punch(frame, [hit, beat(2)], 0.08));
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt };
  // His hands start low, and on the beat they go to his hips. He is proud.
  const proud = pop(frame, hit);
  const hands: [Point, Point] = [{ x: 72 - proud * 24, y: -196 - proud * 32 }, { x: -72 + proud * 24, y: -196 - proud * 32 }];
  return (
    <>
      <Town view={view} frame={frame} seed={6} lamps={[60, 1010]} moon={{ x: 830, y: 270 }} dark={0.15} />
      <Camera {...view}>
        <Spotlight x={540} y={STREET + 6} width={600} from={{ x: 540, y: 110 }} bright={1.1} />
        {/* Rays behind a hero */}
        {proud > 0 ? (
          <g fill={NIGHT.lamp} opacity={0.13 * Math.min(proud, 1)} transform={`translate(540 800) rotate(${frame * 0.7})`}>
            {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M -14 -150 L -95 -1150 H 95 L 14 -150 Z" />)}
          </g>
        ) : null}
        <ellipse cx={540} cy={STREET + 6} rx={170} ry={20} fill={COLORS.background} opacity={0.5} />
        <ShirtMan x={540} y={STREET} size={BIG} hands={hands} nod={14 - proud * 20} tilt={frame >= beat(2) ? sway(frame - beat(2), 0.57, 7) : 0} />
        <ImpactRing x={540} y={820} frame={frame} start={hit} size={520} color={COLORS.dawn} />
        {[[285, 560, 0], [815, 500, 4], [800, 980, 8], [270, 1010, beat(1)], [225, 760, beat(1) + 4]].map(([x, y, late], i) => (
          <Sparkle key={i} x={x} y={y} frame={frame - hit - late} />
        ))}
      </Camera>
    </>
  );
};

const Sparkle: FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) =>
  frame < 0 ? null : (
    <path transform={`translate(${x} ${y}) scale(${pop(frame, 0) * (1 + sway(frame, 0.6, 0.15))}) rotate(${frame * 2})`}
      d="M 0 -46 Q 6 -6 46 0 Q 6 6 0 46 Q -6 6 -46 0 Q -6 -6 0 -46 Z" fill={COLORS.morning} />
  );

// ---------- "Ask the question" ----------

const Ask: FC<{ frame: number }> = ({ frame }) => {
  const up = pop(frame, 0);
  const bump = shake(frame, [[0, 14]]);
  const near = closer(1 + punch(frame, [0, beat(1)], 0.07));
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt };
  const wiggle = Math.sin(frame * 0.8) * 9;
  return (
    <>
      <Room view={view} floor={1180} moon={{ x: 965, y: 180 }} />
      <Camera {...view}>
        {/* The board with a lesson */}
        <rect x={70} y={330} width={500} height={330} rx={14} fill="#1E3A3A" stroke={NIGHT.stoneEdge} strokeWidth={16} />
        <g fontFamily={FONT} fontSize={62} fill={COLORS.line} opacity={0.75}>
          <text x={110} y={440}>A + B = ?</text>
        </g>
        <path d="M 115 510 H 420 M 115 565 H 500 M 115 615 H 340" stroke={COLORS.line} strokeWidth={9} strokeLinecap="round" opacity={0.4} />
        {/* The class sits behind him. */}
        {[{ x: 150, seed: 1 }, { x: 345, seed: 5 }, { x: 785, seed: 3 }, { x: 960, seed: 6 }].map(({ x, seed }, i) => (
          <g key={x} opacity={0.5}>
            <Person x={x} y={1310} size={1.18} seed={seed} tilt={frame > 6 + i * 2 ? (x < 540 ? 10 : -10) : 0} />
            <Desk x={x} y={1075} width={170} />
          </g>
        ))}
        {/* He stands up, and his hand goes up on the beat. */}
        <ShirtMan x={560} y={STREET + 130 - up * 130} size={BIG} tilt={-5}
          hands={[{ x: 112 + wiggle, y: -250 - up * 186 }, SHIRT_REST[1]]} />
        <Desk x={560} y={1130} width={470} />
        {[0, 1, 2].map((n) => (
          <path key={n} d={n === 0 ? "M 745 325 L 712 285" : n === 1 ? "M 800 300 V 245" : "M 855 325 L 888 285"}
            stroke={COLORS.line} strokeWidth={13} strokeLinecap="round" opacity={steady(frame, 2 + n, 4 + n, 0, 1)} />
        ))}
        {frame >= beat(1) ? <SpeechBubble x={178} y={480} width={292} text="but why?" scale={pop(frame, beat(1))} /> : null}
      </Camera>
    </>
  );
};

const Desk: FC<{ x: number; y: number; width: number }> = ({ x, y, width }) => (
  <g>
    <path d={`M ${x - width * 0.42} ${y} V ${STREET + 4} M ${x + width * 0.42} ${y} V ${STREET + 4}`} stroke={NIGHT.pavementEdge} strokeWidth={18} strokeLinecap="round" />
    <rect x={x - width / 2} y={y - 16} width={width} height={36} rx={10} fill={NIGHT.stone} stroke={NIGHT.stoneEdge} strokeWidth={9} />
  </g>
);

// ---------- "Dance badly" ----------

const Dance: FC<{ frame: number }> = ({ frame }) => {
  const near = closer(1 + punch(frame, [0, beat(1), beat(2)], 0.06));
  const bump = shake(frame, [[0, 16]]);
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt + sway(frame, 1.14, 2.5) };
  return (
    <>
      <Town view={view} frame={frame} seed={9} lamps={[90, 985]} moon={{ x: 240, y: 290 }} dark={0.12} />
      <Camera {...view}>
        <Spotlight x={540} y={STREET + 6} width={640} from={{ x: 540 + sway(frame, 1.14, 260), y: 110 }} bright={1.15} />
        <ellipse cx={540} cy={STREET + 6} rx={200} ry={20} fill={COLORS.background} opacity={0.45} />
        <Dancer x={540} y={STREET} size={BIG * 0.97} frame={frame} />
        {/* Every step makes some dust, and the notes fly away. */}
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <Burst key={n} x={540 + (n % 2 ? -130 : 130)} y={STREET} frame={frame} start={beat(n / 2)} up count={7} speed={13} size={9} color={COLORS.scarf} seed={n + 1} />
        ))}
        {[0, 1, 2, 3, 4].map((n) => <Note key={n} x={[190, 850, 240, 890, 170][n]} y={[690, 560, 480, 800, 930][n]} age={frame - beat(n / 2)} tilt={n % 2 ? 16 : -14} />)}
      </Camera>
    </>
  );
};

const Note: FC<{ x: number; y: number; age: number; tilt: number }> = ({ x, y, age, tilt }) =>
  age < 0 ? null : (
    <g transform={`translate(${x} ${y - age * 2.4}) rotate(${tilt}) scale(${pop(age, 0) * 1.7})`} opacity={move(age, 18, 34, 1, 0)}
      stroke={COLORS.line} strokeWidth={9} strokeLinecap="round" fill="none">
      <ellipse cx={-10} cy={22} rx={12} ry={9} fill={COLORS.line} />
      <path d="M 2 20 V -34 Q 10 -14 28 -12" />
    </g>
  );

export const sounds08: SceneSounds = () => [
  { sound: "whoosh", frame: beat(WEAR) - 5, volume: 0.24 },
  { sound: "thud", frame: beat(WEAR), volume: 0.3 },
  { sound: "pop", frame: beat(WEAR + 1), volume: 0.18 },
  { sound: "whoosh", frame: beat(ASK) - 3, volume: 0.18 },
  { sound: "thud", frame: beat(ASK), volume: 0.3 },
  { sound: "pop", frame: beat(ASK + 1), volume: 0.22 },
  { sound: "whoosh", frame: beat(DANCE) - 3, volume: 0.18 },
  { sound: "thud", frame: beat(DANCE), volume: 0.3 },
  // His clumsy steps
  ...[0.5, 1, 1.5, 2, 2.5].map((n, i) => ({ sound: (i % 2 ? "step-1" : "step-2") as "step-1", frame: beat(DANCE + n), volume: 0.24 })),
];
