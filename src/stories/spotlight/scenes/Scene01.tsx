// Scene 1: "You tripped on the stairs. So you checked your phone, like the phone did it."
// He is already in the air. He lands hard, jumps up, and stares angrily at his phone.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { move, pop, steady } from "../../../shared/motion";
import { blend, shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Phone } from "../../../shared/props/Phone";
import { SpeechBubble } from "../../../shared/props/SpeechBubble";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { closer, Stairs, STREET, Town } from "../../../shared/town/Town";
import { beat, BIG, nearestBeat } from "../parts";

// The important word (we count from 0).
const LIKE = 10;

const LAND = 1; // the beat when he hits the ground
const UP = 2; // the beat when he jumps up
const LOOK = 3; // the beat when he takes out his phone

const HIP = 198 * BIG; // how high his hip is when he stands

export const Scene01: FC<SceneProps> = ({ frame, at }) => {
  const land = beat(LAND);
  const up = beat(UP);
  const stand = up + 9; // his feet are on the ground again
  const look = beat(LOOK);
  const blame = nearestBeat(at(LIKE));

  // Where his hip is, and how far his body has turned (90 is flat on the ground).
  const fall = steady(frame, 0, land, 0, 1);
  const rise = move(frame, up, stand, 0, 1);
  const jump = Math.sin(steady(frame, up, stand, 0, Math.PI)) * 130;
  const bounce = frame >= land ? Math.abs(Math.sin((frame - land) * 0.42)) * 46 * Math.exp(-(frame - land) / 4) : 0;
  const flat = STREET - 46;
  const hip = {
    x: 430 + fall * 110,
    y: frame < land ? 800 - Math.sin(fall * Math.PI) * 50 + fall ** 2.2 * (flat - 800) : flat - bounce - rise * (HIP - 46) - jump,
  };
  const turn = frame < land ? 50 + fall ** 2 * 42 : 92 * (1 - rise);

  // In the air, his arms and legs go everywhere.
  const flap = Math.sin(frame * 0.9) * 22;
  const flying: Pose = {
    hip: { x: 0, y: -198 }, lean: 6, head: -14,
    feet: [{ x: 46 - flap, y: -26 }, { x: -84 + flap, y: -46 }],
    hands: [{ x: 138, y: -398 + flap }, { x: -118, y: -430 - flap }],
  };
  // On the ground, his legs fall down a little later than his body.
  const legs = Math.exp(-Math.max(frame - land, 0) / 4) * 70;
  const lying: Pose = {
    hip: { x: 0, y: -198 }, lean: 0, head: -10,
    feet: [{ x: -legs, y: -legs * 0.5 }, { x: -26 - legs * 0.6, y: -legs * 0.3 }],
    hands: [{ x: 18, y: -470 }, { x: -12, y: -462 }],
  };
  // Angry: he leans over the phone and points at it.
  const calm = standing(frame, 9, 26);
  const shoulder = shoulderOf(calm);
  const angry = Math.sin(frame * 2.6) * (frame >= blame ? 7 : 2.5);
  const poke = frame >= blame ? Math.abs(Math.sin((frame - blame) * 0.55)) * 20 : 0;
  const phone: Pose = {
    ...calm,
    hands: [{ x: shoulder.x + 104 + angry, y: shoulder.y + 34 }, { x: shoulder.x + 66 + poke, y: shoulder.y + 74 - poke * 0.4 }],
  };
  const pose = frame < land ? flying : blend(blend(lying, standing(frame, 0, 0), rise), phone, move(frame, look - 5, look + 3, 0, 1));

  const bump = shake(frame, [[land, 46], [stand, 10], [blame, 12]]);
  const close = move(frame, look - 4, look + 8, 0, 1); // the camera comes to his head and the phone
  const near = closer(1 + frame * 0.0004 + close * 0.08 + punch(frame, [land], 0.13) + punch(frame, [look, blame], 0.05));
  const view = {
    ...near,
    // The camera follows him to the right, so we see all of him on the ground.
    x: 540 + bump.x + fall * (1 - rise) * 105 + close * 30,
    y: near.y + bump.y,
    tilt: bump.tilt + move(frame, 0, land, -4, 0),
  };
  return (
    <>
      <Town view={view} frame={frame} seed={1} lamps={[900]} moon={{ x: 890, y: 235 }} />
      <Camera {...view}>
        <Stairs x={450} y={STREET} />
        <ellipse cx={hip.x + 80 - rise * 80} cy={STREET + 6} rx={250 - rise * 110} ry={20} fill={COLORS.background} opacity={0.2 + fall * 0.25} />
        <ImpactRing x={700} y={STREET} frame={frame} start={land} size={560} flat={0.18} />
        <ImpactRing x={700} y={STREET} frame={frame} start={land + 3} size={360} flat={0.18} color={COLORS.quiet} />
        {/* His hip is the middle of the turn. */}
        <g transform={`translate(${hip.x} ${hip.y}) rotate(${turn}) translate(0 ${HIP})`}>
          <StickMan pose={pose} x={0} y={0} size={BIG} frame={frame * 1.6} wind={frame < land ? 1.5 : 0.25 + jump / 130}
            elbows={frame < stand && frame >= land ? 1 : -1}
            holding={frame >= look - 3 ? <Phone x={14} y={-32} size={0.5} tilt={10} /> : null} />
        </g>
        {/* In the air, he loses his phone. It flies up, and he catches it later. */}
        {frame < look - 3 ? <FlyingPhone frame={frame} caught={look - 3} /> : null}
        <Burst x={720} y={STREET} frame={frame} start={land} up count={22} speed={38} size={17} color={COLORS.scarf} />
        {frame < land ? <SpeedLines frame={frame} /> : null}
        {frame >= land && frame < up ? <Stars frame={frame - land} /> : null}
        {frame >= look + 4 ? <Steam frame={frame - look - 4} /> : null}
        {/* The phone did not do it. */}
        {frame >= blame + beat(1) ? <SpeechBubble x={850} y={492} width={200} text="me??" scale={pop(frame, blame + beat(1))} /> : null}
      </Camera>
    </>
  );
};

const FlyingPhone: FC<{ frame: number; caught: number }> = ({ frame, caught }) => {
  const way = steady(frame, 0, caught, 0, 1);
  return <Phone x={990 + Math.sin(way * Math.PI) * 60 - way ** 5 * 190} y={860 - Math.sin(way * Math.PI) * 430 - way * 300} size={1.05} tilt={24 + way * 706} />;
};

// Lines behind him show how fast he falls.
const SpeedLines: FC<{ frame: number }> = ({ frame }) => (
  <g stroke={COLORS.line} strokeWidth={11} strokeLinecap="round" opacity={0.55} transform={`translate(${frame * 5} ${frame * 12})`}>
    <path d="M 210 520 l -70 -74 M 330 430 l -52 -66 M 120 690 l -62 -58" />
  </g>
);

// Small stars turn around his head.
const Stars: FC<{ frame: number }> = ({ frame }) => (
  <g fill={COLORS.dawn}>
    {[0, 1, 2, 3].map((n) => {
      const angle = frame * 0.3 + (n * Math.PI) / 2;
      return (
        <path key={n} transform={`translate(${985 + Math.cos(angle) * 130} ${1110 + Math.sin(angle) * 34}) scale(${pop(frame, n)})`}
          d="M 0 -26 L 7 -8 L 26 -7 L 11 5 L 16 24 L 0 13 L -16 24 L -11 5 L -26 -7 L -7 -8 Z" />
      );
    })}
  </g>
);

// Angry steam comes out of his head, left and right.
const Steam: FC<{ frame: number }> = ({ frame }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((n) => {
      const age = (frame + n * 5) % 15;
      if (frame < age) return null;
      const side = n % 2 ? 1 : -1;
      return <circle key={n} cx={625 + side * (110 + age * 7)} cy={430 - age * 5} r={11 + age * 1.5} fill={COLORS.line} opacity={0.75 * (1 - age / 15)} />;
    })}
    {/* The sign for "angry" */}
    <g transform={`translate(520 330) scale(${pop(frame, 2) * 1.5}) rotate(-12)`} stroke={COLORS.line} strokeWidth={11} strokeLinecap="round" fill="none">
      <path d="M -10 -34 Q -8 -10 -34 -10 M 10 -34 Q 8 -10 34 -10 M -10 34 Q -8 10 -34 10 M 10 34 Q 8 10 34 10" />
    </g>
  </g>
);

export const sounds01: SceneSounds = ({ at }) => [
  { sound: "whoosh", frame: 0, volume: 0.34 },
  { sound: "slam", frame: beat(LAND), volume: 0.24 },
  { sound: "step-1", frame: beat(UP), volume: 0.2 },
  { sound: "step-2", frame: beat(UP) + 9, volume: 0.24 },
  { sound: "pop", frame: beat(LOOK) - 2, volume: 0.22 }, // he catches the phone
  { sound: "thud", frame: nearestBeat(at(LIKE)), volume: 0.3 },
  { sound: "pop", frame: nearestBeat(at(LIKE)) + beat(1), volume: 0.24 },
];
