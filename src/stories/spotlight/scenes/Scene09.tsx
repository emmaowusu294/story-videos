// Scene 9: "Some people will notice. Then they'll go back to worrying about themselves."
// One person looks at him, and then worries about the own light again. He shrugs and keeps dancing.
// His spotlight turns off, and he is fine. The blue question mark pops up.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch } from "../../../shared/effects/shake";
import { move, pop, sway } from "../../../shared/motion";
import { blend, standing } from "../../../shared/pose";
import type { Point, Pose } from "../../../shared/pose";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT } from "../../../shared/theme";
import { Spotlight } from "../../../shared/town/Spotlight";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, Dancer, SHIRT_REST, ShirtMan } from "../parts";

const NOTICE = 1; // the beat when the other person looks at him
const AWAY = 3; // the other person looks back at the own light
const SHRUG = 4;
const AGAIN = 5; // he dances again
const OFF = 6; // his light turns off
const QUESTION = 7; // the blue question mark

const MAN = { x: 350, size: 1.86 };
const OTHER = { x: 810, size: 1.62 };

export const Scene09: FC<SceneProps> = ({ frame }) => {
  const off = beat(OFF);
  const question = beat(QUESTION);
  // After the light is off, the camera moves a little to him.
  const alone = move(frame, off - 2, question - 2, 0, 1);
  const near = closer(1 + punch(frame, [beat(NOTICE), beat(AWAY)], 0.05) + punch(frame, [question], 0.04));
  const view = { ...near, x: 560 + alone * (478 - 560) };

  // ---- Our stick man ----
  const dancing = frame < beat(NOTICE) + 4 || (frame >= beat(AGAIN) && frame < question - 8);
  const shrug = frame >= beat(SHRUG) && frame < beat(AGAIN) ? pop(frame, beat(SHRUG)) : 0;
  const hands: [Point, Point] = [
    { x: SHIRT_REST[0].x + shrug * 72, y: SHIRT_REST[0].y - shrug * 88 },
    { x: SHIRT_REST[1].x - shrug * 72, y: SHIRT_REST[1].y - shrug * 88 },
  ];
  const looking = move(frame, beat(NOTICE) + 4, beat(NOTICE) + 9, 0, 1) * move(frame, beat(SHRUG) - 3, beat(SHRUG), 1, 0);
  const calm = frame >= question ? sway(frame - question, 2.4, 2) + move(frame, question, question + 6, 0, 7) : 0;

  return (
    <>
      <Town view={view} frame={frame} seed={11} lamps={[120, 1120]} moon={{ x: 800, y: 290 }} dark={0.3 * (1 - alone)} />
      <Camera {...view}>
        {/* The light of our man goes off on the beat. */}
        <Spotlight x={MAN.x} y={STREET + 6} width={540} from={{ x: MAN.x, y: 130 - alone * 620 }} on={move(frame, off - 1, off + 2, 1, 0)} bright={1.1} />
        <Spotlight x={OTHER.x} y={STREET + 6} width={440} from={{ x: OTHER.x, y: 300 }} bright={0.9} />

        <ellipse cx={MAN.x} cy={STREET + 6} rx={160} ry={18} fill={COLORS.background} opacity={0.5} />
        {dancing ? (
          <Dancer x={MAN.x} y={STREET} size={MAN.size} frame={frame} amount={move(frame, off + 2, question - 8, 1, 0)} />
        ) : (
          <ShirtMan x={MAN.x} y={STREET} size={MAN.size} hands={hands} tilt={looking * 12 + shrug * -9 + calm} nod={shrug * 9} />
        )}
        <Worrier frame={frame} />

        {/* Two small "I don't care" lines next to his shoulders */}
        {shrug > 0 ? (
          <g stroke={COLORS.line} strokeWidth={13} strokeLinecap="round" opacity={Math.min(shrug, 1)}>
            <path d={`M ${MAN.x - 265} 690 L ${MAN.x - 292} 650 M ${MAN.x + 265} 690 L ${MAN.x + 292} 650`} />
          </g>
        ) : null}

        {/* The blue question mark of the channel */}
        <ImpactRing x={MAN.x} y={285} frame={frame} start={question} size={190} color={COLORS.water} />
        <Burst x={MAN.x} y={285} frame={frame} start={question} count={14} speed={20} size={12} color={COLORS.water} />
        {frame >= question ? (
          <text transform={`translate(${MAN.x + 6} ${288 + sway(frame - question, 1.6, 5)}) scale(${pop(frame, question)}) rotate(6)`}
            textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={200} fill={COLORS.water}
            stroke={COLORS.background} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">
            ?
          </text>
        ) : null}
      </Camera>
    </>
  );
};

// The other person: first busy, then curious for a moment, then busy again.
const Worrier: FC<{ frame: number }> = ({ frame }) => {
  const look = move(frame, beat(NOTICE) - 2, beat(NOTICE) + 3, 0, 1) * move(frame, beat(AWAY) - 2, beat(AWAY) + 3, 1, 0);
  const shiver = Math.sin(frame * 1.4) * 3 * (1 - look);
  const worried: Pose = {
    hip: { x: -42, y: -140 }, lean: 18, head: 14,
    feet: [{ x: 24, y: 0 }, { x: -52, y: 0 }],
    hands: [{ x: 24 + shiver, y: -392 }, { x: 68 + shiver, y: -390 }],
  };
  // When curious, this person leans to our man.
  const curious: Pose = { ...standing(frame, 10, 6), hands: [{ x: 74, y: -236 }, { x: -20, y: -200 }] };
  const pose = blend(worried, curious, look);
  // Turns around by getting thin for a moment: -1 looks at our man, 1 looks away.
  const facing = -look + (1 - look);
  return (
    <g>
      <ellipse cx={OTHER.x} cy={STREET + 6} rx={120} ry={15} fill={COLORS.background} opacity={0.45} />
      <g transform={`translate(${OTHER.x} 0) scale(${Math.abs(facing) < 0.15 ? 0.15 : facing} 1)`}>
        <StickMan pose={pose} x={0} y={STREET} size={OTHER.size} scarf={false} elbows={look > 0.5 ? -1 : 1} />
      </g>
      {look > 0.9 ? (
        <g transform={`translate(${OTHER.x - 30} 510) scale(${pop(frame, beat(NOTICE) + 2) * 1.5})`} fill={COLORS.morning}>
          <path d="M -8 -48 H 8 L 5 -6 H -5 Z" />
          <circle cy={10} r={8} />
        </g>
      ) : null}
      {/* A cloud of worries */}
      {frame >= beat(AWAY) + 4 ? (
        <path transform={`translate(${OTHER.x + 10} 590) scale(${pop(frame, beat(AWAY) + 4)})`} stroke={COLORS.line} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none"
          d={Array.from({ length: 46 }, (_, i) => {
            const angle = i * 0.42 + frame * 0.3;
            const r = 8 + i * 1.3 + Math.sin(i * 1.3) * 7;
            return `${i === 0 ? "M" : "L"} ${Math.cos(angle) * r * 1.3} ${Math.sin(angle) * r * 0.75}`;
          }).join(" ")} />
      ) : null}
    </g>
  );
};

export const sounds09: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.22 },
  { sound: "step-1", frame: beat(0.5), volume: 0.22 },
  { sound: "pop", frame: beat(NOTICE) + 2, volume: 0.24 },
  { sound: "swipe", frame: beat(AWAY) - 2, volume: 0.22 },
  { sound: "pop", frame: beat(SHRUG), volume: 0.2 },
  ...[0, 0.5].map((n, i) => ({ sound: (i ? "step-1" : "step-2") as "step-1", frame: beat(AGAIN + n), volume: 0.24 })),
  { sound: "key-2", frame: beat(OFF), volume: 0.34 }, // the switch: click
  { sound: "pop", frame: beat(QUESTION), volume: 0.42 },
];
