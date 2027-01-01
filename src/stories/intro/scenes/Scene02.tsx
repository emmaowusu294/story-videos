// Scene 2: 'You typed a long message. Deleted it. Then sent "ok".'
// The message grows until it fills the screen. It is deleted in a flash.
// Then one tiny "ok" lands like a heavy rock.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { chance, move, pop, steady } from "../../../shared/motion";
import { shoulderOf, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Phone } from "../../../shared/props/Phone";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT, GROUND, VIDEO } from "../../../shared/theme";
import { beat } from "../parts";

// The important words (we count from 0).
const DELETED = 5;
const OK = 9;

// The long message, line by line.
const MESSAGE = [
  "Hey, so I was thinking",
  "about what you said and",
  "I'm totally fine with it",
  "but also maybe not fine?",
  "Anyway it's not about",
  "you, it's about me, well",
  "it's a bit about you, and",
  "I don't want to make it",
  "weird but I already feel",
  "like it's weird so let me",
  "start again from the very",
  "beginning, when we first",
  "talked about the chairs",
];
const LINE = 73; // the height of one line
const TOP = 255; // where the message starts
const LETTERS = MESSAGE.join("").length;

// Where the tiny "ok" lands.
const LANDING = { x: 735, y: GROUND };

export const Scene02: FC<SceneProps> = ({ frame, at }) => {
  const deleted = at(DELETED);
  const ok = at(OK);
  const typing = frame < deleted;
  const bump = shake(frame, [[deleted, 12], [ok, 34]]);

  // He types with two quick thumbs. After the "ok" he jumps from the shock.
  const base = standing(frame, 7, 22);
  const shoulder = shoulderOf(base);
  const tap = typing ? Math.sin(frame * 2.2) * 7 : 0;
  const pose: Pose = {
    ...base,
    hands: [
      { x: shoulder.x + 92, y: shoulder.y + 92 + tap },
      { x: shoulder.x + 80, y: shoulder.y + 100 - tap },
    ],
  };
  const jump = frame >= ok ? Math.max(0, Math.sin(steady(frame, ok, ok + 9, 0, Math.PI))) * 46 : 0;

  return (
    <Camera
      zoom={move(frame, deleted, ok, 1, 1.08) + punch(frame, [deleted], 0.05) + punch(frame, [ok], 0.12)}
      x={540 + bump.x} y={930 + bump.y} tilt={bump.tilt}
      glow={{ x: 480, y: 820, size: 680 }}
    >
      <Floor />
      <StickMan pose={pose} x={330} y={GROUND - jump} size={1.5} frame={frame} wind={0.2 + jump / 60}
        holding={<Phone x={12} y={-30} size={0.5} tilt={12} />} />

      {/* He thinks for a moment: three dots */}
      {frame >= deleted + 10 && frame < beat(5) ? <Dots frame={frame} start={deleted + 10} /> : null}

      <Message frame={frame} deleted={deleted} />
      <TinyOk frame={frame} ok={ok} />
    </Camera>
  );
};

// The message: a bubble that grows line by line until it is wider than the screen.
const Message: FC<{ frame: number; deleted: number }> = ({ frame, deleted }) => {
  // He starts with half a line and types faster and faster.
  const way = steady(frame, 0, deleted - 4, 0, 1);
  const typed = Math.floor(14 + (LETTERS - 14) * way ** 1.5);
  // Deleting takes only 6 frames, from the bottom to the top.
  const gone = move(frame, deleted, deleted + 6, 0, 1);
  if (gone >= 1) {
    // A few letters still fly away.
    return <FlyingLetters frame={frame} start={deleted + 2} />;
  }

  let left = typed;
  const lines: string[] = [];
  for (const line of MESSAGE) {
    if (left <= 0) break;
    lines.push(line.slice(0, left));
    left -= line.length;
  }
  const wide = move(frame, deleted * 0.45, deleted - 8, 0, 1); // 1 = wider than the screen
  const bottom = TOP + 50 + lines.length * LINE + (wide > 0 ? wide * 30 : 0);
  const height = (bottom - (TOP - 60 - wide * 400)) * (1 - gone);
  const last = lines[lines.length - 1];

  return (
    <g>
      <clipPath id="message">
        <rect x={100 - wide * 180} y={TOP - 60 - wide * 400} width={880 + wide * 360} height={height} rx={56} />
      </clipPath>
      {/* The tail points to his phone. */}
      {wide < 0.5 ? <path d={`M 560 ${bottom + 52} L 600 ${bottom - 12} H 690 Z`} fill={COLORS.line} /> : null}
      <g clipPath="url(#message)">
        <rect x={-200} y={-400} width={1500} height={VIDEO.height} fill={COLORS.line} />
        <g fontFamily={FONT} fontSize={60} fill={COLORS.background}>
          {lines.map((line, i) => (
            <text key={i} x={146} y={TOP + 24 + i * LINE}>
              {line}
              {/* The cursor */}
              {line === last && i === lines.length - 1 ? <tspan fill={COLORS.quiet}>|</tspan> : null}
            </text>
          ))}
        </g>
      </g>
    </g>
  );
};

const FlyingLetters: FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const age = frame - start;
  if (age > 16) return null;
  return (
    <g fontFamily={FONT} fill={COLORS.line} opacity={1 - age / 16}>
      {[..."whatIwantedtosay"].map((letter, i) => (
        <text key={i} fontSize={40 + chance(i) * 34}
          transform={`translate(${130 + i * 54 + (chance(i + 9) - 0.5) * age * 26} ${330 + chance(i + 3) * 420 - age * 20 + age * age * 1.5}) rotate(${(chance(i + 6) - 0.5) * age * 28})`}>
          {letter}
        </text>
      ))}
    </g>
  );
};

const Dots: FC<{ frame: number; start: number }> = ({ frame, start }) => (
  <g transform={`translate(660 640) scale(${pop(frame, start)})`}>
    <path d="M -70 92 L -50 40 H 10 Z" fill={COLORS.line} />
    <rect x={-120} y={-62} width={240} height={124} rx={60} fill={COLORS.line} />
    {[0, 1, 2].map((n) => (
      <circle key={n} cx={-56 + n * 56} cy={Math.sin(frame / 2.6 - n * 0.9) * 12} r={16} fill={COLORS.background} />
    ))}
  </g>
);

const TinyOk: FC<{ frame: number; ok: number }> = ({ frame, ok }) => {
  const FALL = 6; // frames from the top of the screen to the floor
  if (frame < ok - FALL) return null;
  const fall = steady(frame, ok - FALL, ok, 0, 1) ** 2;
  const age = frame - ok;
  // It gets flat when it lands, then jumps back into shape.
  const flat = age >= 0 ? 0.42 * Math.exp(-age / 3) * Math.cos(age * 1.1) : -0.25;
  const y = LANDING.y - 6 - (1 - fall) * 1300;
  return (
    <g>
      {/* Cracks in the floor */}
      {age >= 0 ? (
        <path d={`M ${LANDING.x - 30} ${LANDING.y + 6} l -30 20 l 8 14 l -38 18 M ${LANDING.x + 24} ${LANDING.y + 6} l 26 20 l -6 13 l 44 18 M ${LANDING.x - 2} ${LANDING.y + 6} l 5 32`}
          stroke={COLORS.line} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : null}
      <ImpactRing x={LANDING.x} y={LANDING.y} frame={frame} start={ok} size={430} flat={0.24} />
      <ImpactRing x={LANDING.x} y={LANDING.y} frame={frame} start={ok + 3} size={270} flat={0.24} color={COLORS.quiet} />
      <Burst x={LANDING.x} y={LANDING.y - 8} frame={frame} start={ok} up count={18} speed={30} size={14} />
      <g transform={`translate(${LANDING.x} ${y}) scale(${1 + flat} ${1 - flat})`}>
        <rect x={-72} y={-98} width={144} height={98} rx={34} fill={COLORS.line} />
        <text y={-30} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={COLORS.background}>
          ok
        </text>
      </g>
    </g>
  );
};

export const sounds02: SceneSounds = ({ at }) => [
  { sound: "whoosh", frame: 0, volume: 0.34 },
  // Key taps: quick and a little uneven, like real fingers
  ...Array.from({ length: 17 }, (_, i) => ({
    sound: (["key-1", "key-2", "key-3"] as const)[Math.floor(chance(i) * 3)],
    frame: Math.round(2 + i * 2.7 + chance(i + 20)),
    volume: 0.11 + chance(i + 40) * 0.07,
  })),
  { sound: "swipe", frame: at(DELETED) - 1, volume: 0.42 },
  { sound: "pop", frame: at(DELETED) + 10, volume: 0.2 },
  { sound: "slam", frame: at(OK), volume: 0.24 },
];
