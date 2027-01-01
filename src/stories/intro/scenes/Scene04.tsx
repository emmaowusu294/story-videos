// Scene 4: "We all do strange things. And there's usually a reason."
// Three quick pictures, one per beat. Then everything stops.
import type { FC } from "react";
import { HidingPerson, PhonePerson, UmbrellaPerson } from "../../../brand/Strangers";
import { Camera } from "../../../shared/Camera";
import { ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { Floor } from "../../../shared/Scenery";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { beat, QuietMan } from "../parts";

const STOP = 3; // the beat when everything stops

export const Scene04: FC<SceneProps> = ({ frame }) => {
  if (frame >= beat(STOP)) return <QuietMan frame={frame - beat(STOP)} />;
  const shot = frame >= beat(2) ? 2 : frame >= beat(1) ? 1 : 0;
  return <QuickShot shot={shot} frame={frame - beat(shot)} />;
};

// We draw the people like in the banner (size 0.56) and then make them bigger.
const SIZE = 0.56;
const BIGGER = 2.75;

const QuickShot: FC<{ shot: number; frame: number }> = ({ shot, frame }) => {
  const bump = shake(frame, [[0, 14]]);
  // Each picture flies in from another side, and keeps moving a little.
  const from = [-1, 1, 1][shot];
  const slide = from * 300 * Math.exp(-frame / 1.6);
  const shiver = Math.sin(frame * 2.4) * 2.5;
  return (
    <Camera zoom={1 + punch(frame, [0], 0.14) + frame * 0.003} x={540 + bump.x - slide} y={930 + bump.y} tilt={bump.tilt} glow={{ x: 540, y: 800, size: 700 }}>
      <Floor />
      <ImpactRing x={540} y={GROUND} frame={frame} start={0} size={520} flat={0.16} color={COLORS.quiet} />
      <g transform={`translate(540 ${GROUND}) scale(${BIGGER})`}>
        {shot === 0 ? <HidingPerson x={-34 + shiver} y={0} size={SIZE} lampY={-288} /> : null}
        {shot === 1 ? <UmbrellaPerson x={-20} y={0} size={SIZE + Math.sin(frame / 3) * 0.006} /> : null}
        {shot === 2 ? <PhonePerson x={44 - frame * 1.9} y={0} size={SIZE} walked={(frame * 1.9) / SIZE} /> : null}
      </g>
    </Camera>
  );
};

// One hit per picture. After that it is almost silent.
export const sounds04: SceneSounds = () => [
  { sound: "thud", frame: 0, volume: 0.3 },
  { sound: "thud", frame: beat(1), volume: 0.3 },
  { sound: "thud", frame: beat(2), volume: 0.3 },
  { sound: "whoosh", frame: beat(1) - 3, volume: 0.18 },
  { sound: "whoosh", frame: beat(2) - 3, volume: 0.18 },
];
