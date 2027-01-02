// Scene 1: Someone knocks on your door. Softly. "Look at this bird." You say, "Nice."
// First we only see a hand that knocks. Then she looks in, and points at the blue bird.
// He looks at his phone and does not turn around.
import type { FC } from "react";
import { AbsoluteFill } from "remotion";
import { Camera } from "../../../shared/Camera";
import { ImpactRing } from "../../../shared/effects/Impact";
import { move, settle } from "../../../shared/motion";
import { standing } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { Home, near, SILL, Sitter } from "../home";
import { beat, Bird, Glow, Her, pointing, SIDES } from "../parts";

const KNOCKS = [0, 0.5, 2, 2.5]; // the beats of the knocks
const OPEN = 3; // the beat when the door opens

// The important words (we count from 0).
const LOOK = 6;
const YOU = 10;

export const Scene01: FC<SceneProps> = ({ frame, at }) => {
  const open = beat(OPEN);
  const seen = move(frame, open - 4, open + 6, 0, 1);
  return (
    <>
      {seen < 1 ? <Knocking frame={frame} /> : null}
      {seen > 0 ? (
        <AbsoluteFill style={{ opacity: seen }}>
          <PeekIn frame={frame} open={open} look={at(LOOK)} you={at(YOU)} />
        </AbsoluteFill>
      ) : null}
    </>
  );
};

// ---------- The hand ----------

const Knocking: FC<{ frame: number }> = ({ frame }) => {
  // How far the hand is away from the door: 0 is touching it.
  const away = Math.min(...KNOCKS.map((n) => {
    const age = frame - beat(n);
    return age >= 0 ? move(age, 0, 7, 0, 1) : move(age, -4, 0, 1, 0);
  }));
  return (
    <Camera zoom={1.02 + frame * 0.0007} x={540} y={940}>
      {/* The door, so close that it fills the picture */}
      <rect x={-300} y={-300} width={1700} height={2600} fill="#34437A" />
      {[[110, 960, -200, 430], [110, 960, 560, 1180], [110, 960, 1310, 2200]].map(([a, b, c, d]) => (
        <rect key={c} x={a} y={c} width={b - a} height={d - c} rx={16} fill="#2A3768" stroke="#5A6DA8" strokeWidth={13} />
      ))}
      {/* Lines in the wood */}
      <path d="M 200 640 Q 230 850 190 1120 M 320 600 Q 300 800 330 1010 M 860 620 Q 830 900 872 1140 M 40 -100 V 2100 M 1030 -100 V 2100" stroke="#5A6DA8" strokeWidth={6} fill="none" opacity={0.4} />
      <Glow x={850} y={1000} size={1000} color={SIDES.warm} strength={0.55} />
      <Glow x={600} y={820} size={620} color={SIDES.pink} strength={0.5} />
      {/* Her shadow on the door: we already see the bun. */}
      <g style={{ filter: "brightness(0) blur(7px)" }} opacity={0.2}>
        <Her pose={standing(frame, 4, 2)} x={850} y={1830} size={3.5} facing={-1} glow={0} />
      </g>
      <ImpactRing x={470} y={800} frame={frame} start={beat(0)} size={270} color={COLORS.morning} />
      <ImpactRing x={470} y={800} frame={frame} start={beat(0.5)} size={230} color={COLORS.morning} />
      <ImpactRing x={470} y={800} frame={frame} start={beat(2)} size={250} color={COLORS.morning} />
      <ImpactRing x={470} y={800} frame={frame} start={beat(2.5)} size={210} color={COLORS.morning} />
      {/* Three small lines: knock, knock */}
      <g stroke={COLORS.morning} strokeWidth={15} strokeLinecap="round" opacity={1 - away}>
        <path d="M 330 690 L 268 640 M 400 625 L 366 552 M 302 790 L 222 782" />
      </g>
      <Fist x={540 + away * 62} y={840 + away * 34} turn={-10 + away * 12} />
    </Camera>
  );
};

// Her hand and arm. They have the same colour and round ends as all our people.
const Fist: FC<{ x: number; y: number; turn: number }> = ({ x, y, turn }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} strokeLinecap="round" strokeLinejoin="round">
    <path d="M 60 50 Q 330 250 760 420" stroke={COLORS.background} strokeWidth={150} fill="none" opacity={0.22} transform="translate(-26 34)" />
    <path d="M 60 50 Q 330 250 760 420" stroke={COLORS.line} strokeWidth={112} fill="none" />
    {/* Four fingers, then the thumb */}
    <g fill={COLORS.line} stroke="#8F8A9C" strokeWidth={9}>
      <rect x={-96} y={-110} width={220} height={212} rx={74} />
      {[0, 1, 2, 3].map((n) => <rect key={n} x={-118 + n * 3} y={-112 + n * 52} width={112} height={56} rx={28} />)}
      <path d="M 92 -64 Q 20 -96 -18 -46 Q -34 -10 4 0 Q 46 2 82 26" />
    </g>
  </g>
);

// ---------- The room ----------

const PeekIn: FC<{ frame: number; open: number; look: number; you: number }> = ({ frame, open, look, you }) => {
  const door = settle(frame, open) * 114;
  const come = settle(frame, open + 5);
  const reach = settle(frame, look);
  // Her arm sinks, because he does not turn around.
  const sad = move(frame, you + 12, you + 30, 0, 1);
  const close = move(frame, you - 4, you + 26, 0, 1); // the camera goes slowly to him
  const hop = Math.abs(Math.sin(Math.max(frame - look, 0) * 0.3)) * 12 * (1 - close);
  const view = near(1 + (frame - open) * 0.0004 + close * 0.14, 540 - close * 55);
  // She stands in the door, in front of her light. First she is still behind the door.
  const her = (
    <Her pose={pointing(frame, reach * (1 - sad), 13)} x={885 - come * 85} y={1252 - hop} size={1.5} facing={-1} frame={frame} glow={come * (1 - sad * 0.35)} />
  );
  return (
    <Home view={view} open={door}
      bird={<Bird x={SILL.x + 62} y={SILL.y - hop * 0.8} size={1.12} facing={1} nod={Math.sin(frame * 0.25) * 9} />}
      outside={door < 88 ? her : null}>
      {door < 88 ? null : her}
      <Sitter frame={frame} />
    </Home>
  );
};

export const sounds01: SceneSounds = ({ at }) => [
  ...KNOCKS.map((n, i) => ({ sound: "knock" as const, frame: beat(n), volume: i < 2 ? 0.5 : 0.44 })),
  { sound: "door", frame: beat(OPEN) - 2, volume: 0.24 },
  { sound: "bird", frame: at(LOOK) - 12, volume: 0.1 },
  { sound: "bird", frame: at(YOU) + 30, volume: 0.06 },
];
