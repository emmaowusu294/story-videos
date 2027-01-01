// Scene 6: "If you've done any of these this week, you're in the right place."
// Everybody stands in a row. Our stick man walks in and joins them.
// They all turn to us, and the blue question mark pops up above him.
import type { FC, ReactNode } from "react";
import { HidingPerson, Lamp, PhonePerson, Umbrella, UmbrellaPerson } from "../../../brand/Strangers";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch } from "../../../shared/effects/shake";
import { FrontMan, RESTING } from "../../../shared/FrontMan";
import { move, pop, steady, sway } from "../../../shared/motion";
import { blend, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import { Phone } from "../../../shared/props/Phone";
import { Floor } from "../../../shared/Scenery";
import { footsteps } from "../../../shared/Sounds";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT, GROUND } from "../../../shared/theme";
import { beat } from "../parts";

const SIZE = 0.86;
// Where everybody stands, from left to right.
const MAN = 232;
const HIDER = 440;
const TEXTER = 632;
const RAIN = 852;

// The walk: from outside the picture to his place in the row.
const WALK = { start: 0, end: beat(4), from: -230 };
const walkedAt = (frame: number) => steady(frame, WALK.start, WALK.end, 0, MAN - WALK.from) / SIZE;

const QUESTION = 6; // the beat when the question mark pops up

export const Scene06: FC<SceneProps> = ({ frame }) => {
  const question = beat(QUESTION);
  // We start close to the three people, and then see the whole row.
  const close = move(frame, 0, beat(2), 1, 0);
  // On every beat, one of them makes a small jump.
  const hop = (n: number) => {
    const age = frame - beat(n);
    return age >= 0 && age < 9 ? -Math.sin((age / 9) * Math.PI) * 30 : 0;
  };
  const walked = walkedAt(frame);
  const stop = move(frame, WALK.end - 5, WALK.end + 2, 0, 1);
  const pose = blend(walking(walked, { carrying: false, lean: 7 }), standing(frame, 0, 0), stop);

  return (
    <Camera
      zoom={1 + close * 0.45 + punch(frame, [beat(4)], 0.03) + punch(frame, [question], 0.05)}
      x={540 + close * 110} y={930 - close * 30}
      glow={{ x: 540, y: 850, size: 760, strength: 0.9 }}
    >
      <Floor />

      <Lamp x={HIDER} y={GROUND} lampY={650} />
      <Turning x={HIDER} frame={frame} start={beat(4.75)}
        side={<HidingPerson x={HIDER - 62 * SIZE} y={GROUND + hop(1)} size={SIZE} lampY={650} lamp={false} />}
        // He still keeps one hand on his head.
        front={<FrontMan x={HIDER} y={GROUND} size={SIZE} scarf={false} hands={[RESTING[0], { x: -52, y: -452 }]} tilt={sway(frame, 2, 2)} />}
      />
      <Turning x={TEXTER} frame={frame} start={beat(5)}
        side={<PhonePerson x={TEXTER} y={GROUND + hop(3)} size={SIZE} />}
        front={<FrontMan x={TEXTER} y={GROUND} size={SIZE} scarf={false} hands={[{ x: 66, y: -262 }, RESTING[1]]} holding={<Phone x={6} y={-22} size={0.42} tilt={10} />} tilt={sway(frame, 2, 2, 2)} />}
      />
      <Turning x={RAIN} frame={frame} start={beat(5.25)}
        // He looks to the left, so his umbrella does not touch the edge.
        side={<g transform={`translate(${RAIN} ${GROUND + hop(2)}) scale(-1 1)`}><UmbrellaPerson x={0} y={0} size={SIZE} /></g>}
        front={
          <g transform={`translate(${RAIN} ${GROUND}) scale(-1 1)`}>
            <FrontMan x={0} y={0} size={SIZE} scarf={false} hands={[{ x: 72, y: -288 }, RESTING[1]]} holding={<Umbrella />} tilt={sway(frame, 2, 2, 4)} />
          </g>
        }
      />
      <Turning x={MAN} frame={frame} start={beat(4.5)}
        side={<StickMan pose={pose} x={WALK.from + walked * SIZE} y={GROUND} size={SIZE} frame={frame} wind={0.6 * (1 - stop)} />}
        front={<FrontMan x={MAN} y={GROUND} size={SIZE} tilt={move(frame, question, question + 6, 0, 7)} />}
      />

      {/* The blue question mark from the profile picture */}
      <ImpactRing x={MAN} y={655} frame={frame} start={question} size={190} color={COLORS.water} />
      <Burst x={MAN} y={655} frame={frame} start={question} count={14} speed={20} size={11} color={COLORS.water} />
      {frame >= question ? (
        <text transform={`translate(${MAN + 6} ${655 + sway(frame - question, 1.6, 5)}) scale(${pop(frame, question)}) rotate(6)`}
          textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontSize={225} fill={COLORS.water}>
          ?
        </text>
      ) : null}
    </Camera>
  );
};

// Turns somebody to the front: he gets thin like a card, and then we see the other side.
const Turning: FC<{ x: number; frame: number; start: number; side: ReactNode; front: ReactNode }> = ({ x, frame, start, side, front }) => {
  const HALF = 3; // frames for half a turn
  const wide = frame < start ? move(frame, start - HALF, start, 1, 0.15) : move(frame, start, start + HALF, 0.15, 1);
  return <g transform={`translate(${x} 0) scale(${wide} 1) translate(${-x} 0)`}>{frame < start ? side : front}</g>;
};

export const sounds06: SceneSounds = () => [
  { sound: "whoosh", frame: 0, volume: 0.28 },
  ...footsteps((frame) => walkedAt(frame) / WALK_CYCLE, WALK.start, WALK.end, 0.2),
  { sound: "whoosh", frame: beat(4.5) - 2, volume: 0.16 },
  { sound: "pop", frame: beat(QUESTION), volume: 0.42 },
];
