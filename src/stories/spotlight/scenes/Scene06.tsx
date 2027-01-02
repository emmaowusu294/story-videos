// Scene 6: "It's called the spotlight effect. We think people see us far more than they do."
// The two words slam in. Then the light gets bigger on every beat, and he gets smaller.
import type { FC } from "react";
import { PhonePerson } from "../../../brand/Strangers";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { SlamWord } from "../../../shared/effects/SlamWord";
import { FrontMan, RESTING } from "../../../shared/FrontMan";
import { move, pop, sway } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Spotlight } from "../../../shared/town/Spotlight";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, BIG } from "../parts";

const SPOTLIGHT = 1; // the beat of the first big word
const EFFECT = 1.5;
const MAN = 3; // the words are gone, and we see him
const GROW = [4, 5, 6]; // on these beats the light jumps to a bigger size
const WALKER = 4.3; // somebody walks past and sees nothing

export const Scene06: FC<SceneProps> = ({ frame }) =>
  frame < beat(MAN) ? <Words frame={frame} /> : <TooMuchLight frame={frame} />;

const Words: FC<{ frame: number }> = ({ frame }) => {
  const one = beat(SPOTLIGHT);
  const two = beat(EFFECT);
  const bump = shake(frame, [[one, 32], [two, 32]]);
  const view = { zoom: 1 + punch(frame, [one, two], 0.08) + frame * 0.0008, x: 540 + bump.x, y: 960 + bump.y, tilt: bump.tilt };
  // Two beams look for something. On the first word they both meet.
  const meet = move(frame, 0, one, 1, 0);
  return (
    <>
      <Town view={view} frame={frame} seed={4} dark={0.5} lamps={[150]} />
      <Camera {...view}>
        <Spotlight x={540 - meet * 420} y={STREET} from={{ x: 130, y: 1240 - 1120 }} width={600} bright={1.2} />
        <Spotlight x={540 + meet * 420} y={STREET} from={{ x: 950, y: 1240 - 1120 }} width={600} bright={1.2} />
        <ImpactRing x={540} y={640} frame={frame} start={one} size={560} color={COLORS.dawn} />
        <ImpactRing x={540} y={860} frame={frame} start={two} size={520} color={COLORS.dawn} />
        <Burst x={540} y={640} frame={frame} start={one} count={24} speed={46} size={16} color={COLORS.dawn} />
        <Burst x={540} y={860} frame={frame} start={two} count={24} speed={46} size={16} color={COLORS.dawn} seed={6} />
        <SlamWord text="SPOTLIGHT" x={540} y={640} frame={frame} start={one} size={156} color={COLORS.morning} />
        <SlamWord text="EFFECT" x={540} y={850} frame={frame} start={two} size={232} color={COLORS.morning} />
      </Camera>
    </>
  );
};

const TooMuchLight: FC<{ frame: number }> = ({ frame }) => {
  const steps = GROW.map(beat);
  // 0 is normal, 3 is much too big. Every step has a small bounce.
  const grown = steps.reduce((sum, start) => sum + (frame >= start ? pop(frame, start) : 0), 0);
  const size = BIG * 0.6 ** grown;
  const width = 560 + grown * 560;
  const bump = shake(frame, steps.map((start) => [start, 13]));
  const near = closer(1 + punch(frame, [beat(MAN), ...steps], 0.05));
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt };
  const walk = frame - beat(WALKER);
  const SPEED = 16; // pixels per frame
  return (
    <>
      <Town view={view} frame={frame} seed={4} dark={0.42} lamps={[150]} moon={{ x: 250, y: 300 }} />
      <Camera {...view}>
        <Spotlight x={540} y={STREET + 6} from={{ x: 540, y: 170 + grown * 20 }} width={width} bright={1.15 + grown * 0.25} />
        {steps.map((start, i) => (
          <ImpactRing key={start} x={540} y={STREET} frame={frame} start={start} size={500 + i * 120} flat={0.17} color={NIGHT.lamp} />
        ))}
        <ellipse cx={540} cy={STREET + 5} rx={80 * size} ry={9 * size} fill={COLORS.background} opacity={0.5} />
        {/* He pulls his shoulders up, and looks left and right. */}
        <FrontMan x={540} y={STREET} size={size} tilt={sway(frame, 1.1, 10)} nod={grown * 3}
          hands={grown > 1 ? [{ x: 40, y: -424 }, { x: -40, y: -424 }] : RESTING} />
        {/* This person does not see him at all. */}
        {walk >= 0 ? <PhonePerson x={1210 - walk * SPEED} y={STREET + 22} size={1.35} walked={(walk * SPEED) / 1.35} /> : null}
      </Camera>
    </>
  );
};

export const sounds06: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.22 },
  { sound: "slam", frame: beat(SPOTLIGHT), volume: 0.22 },
  { sound: "slam", frame: beat(EFFECT), volume: 0.15 },
  { sound: "thud", frame: beat(MAN), volume: 0.28 },
  ...GROW.map((n) => ({ sound: "thud" as const, frame: beat(n), volume: 0.28 })),
  ...GROW.map((n) => ({ sound: "whoosh" as const, frame: beat(n) - 3, volume: 0.16 })),
  ...[0, 1, 2, 3, 4].map((n) => ({ sound: (n % 2 ? "step-1" : "step-2") as "step-1", frame: beat(5) + n * 9, volume: 0.15 })),
];
