// Scene 7: "Why? Because you watch yourself all day. And everyone else? They're busy under their own light."
// Mirrors all around him. Then it gets dark and quiet. On "their" the camera flies back,
// and we see the whole town: everybody hides under his or her own spotlight.
import type { FC, ReactNode } from "react";
import { Camera } from "../../../shared/Camera";
import { punch, shake } from "../../../shared/effects/shake";
import { FrontMan, RESTING } from "../../../shared/FrontMan";
import { move, pop, steady, sway } from "../../../shared/motion";
import type { Point } from "../../../shared/pose";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Spotlight } from "../../../shared/town/Spotlight";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { WholeTown } from "../../../shared/town/WholeTown";
import { beat, BIG, nearestBeat } from "../parts";

// The important words (we count from 0).
const THEIR = 13;
const QUIET = 4; // the beat when everything gets dark, just before "And everyone else?"

export const Scene07: FC<SceneProps> = ({ frame, at }) => {
  const quiet = beat(QUIET);
  const drop = at(THEIR);
  return frame < quiet ? <Mirrors frame={frame} because={nearestBeat(at(1))} /> : <Everyone frame={frame} quiet={quiet} drop={drop} />;
};

// ---------- Mirrors ----------

type Shape = "oval" | "box" | "arch";
// "born" is the beat when a mirror lands, after the word "Because".
const MIRRORS: { x: number; y: number; w: number; h: number; shape: Shape; born: number; tilt: number }[] = [
  { x: 180, y: 560, w: 262, h: 400, shape: "oval", born: 0, tilt: -4 },
  { x: 900, y: 760, w: 262, h: 430, shape: "arch", born: 0.5, tilt: 4 },
  { x: 182, y: 1020, w: 258, h: 390, shape: "box", born: 1, tilt: 3 },
  { x: 898, y: 340, w: 258, h: 330, shape: "box", born: 1.5, tilt: -5 },
  { x: 900, y: 1165, w: 258, h: 310, shape: "oval", born: 2, tilt: -3 },
  { x: 190, y: 222, w: 250, h: 222, shape: "oval", born: 2.5, tilt: 6 },
];

// The edge of a mirror. The middle is (0, 0).
const edge = (shape: Shape, w: number, h: number) => {
  const a = w / 2;
  const b = h / 2;
  if (shape === "oval") return `M ${-a} 0 A ${a} ${b} 0 1 1 ${a} 0 A ${a} ${b} 0 1 1 ${-a} 0 Z`;
  if (shape === "arch") return `M ${-a} ${b} V ${-b + a} A ${a} ${a} 0 0 1 ${a} ${-b + a} V ${b} Z`;
  return `M ${-a} ${-b} H ${a} V ${b} H ${-a} Z`;
};

const Mirrors: FC<{ frame: number; because: number }> = ({ frame, because }) => {
  const born = MIRRORS.map((m) => because + beat(m.born));
  const bump = shake(frame, born.map((b) => [b, 9]));
  const near = closer(1 + frame * 0.0009 + punch(frame, [0, ...born], 0.03));
  const view = { ...near, x: 540 + bump.x, y: near.y + bump.y, tilt: bump.tilt };
  // He turns his head to every new mirror.
  const last = born.filter((b) => frame >= b).length - 1;
  const side = last < 0 ? 0 : MIRRORS[last].x < 540 ? -1 : 1;
  const tilt = side * 9 * pop(frame, last < 0 ? 0 : born[last]);
  const hands: [Point, Point] = [{ x: 58, y: -352 + sway(frame, 0.5, 5) }, RESTING[1]]; // he fixes his scarf
  return (
    <>
      <Town view={view} frame={frame} seed={5} lamps={[540]} dark={0.35} />
      <Camera {...view}>
        {MIRRORS.map((mirror, i) =>
          frame < born[i] - 2 ? null : (
            <Mirror key={i} {...mirror} id={i} scale={0.5 + 0.5 * pop(frame, born[i] - 2)}>
              <FrontMan x={0} y={-mirror.h * 0.5 + 560} size={1.1} hands={hands} tilt={-tilt + (i % 2 ? 4 : -4)} />
            </Mirror>
          ),
        )}
        <ellipse cx={540} cy={STREET + 6} rx={170} ry={20} fill={COLORS.background} opacity={0.5} />
        <FrontMan x={540} y={STREET} size={BIG} hands={hands} tilt={tilt} />
        {frame < because ? <Why frame={frame} /> : null}
      </Camera>
    </>
  );
};

const Mirror: FC<{ x: number; y: number; w: number; h: number; shape: Shape; tilt: number; id: number; scale: number; children: ReactNode }> = ({
  x, y, w, h, shape, tilt, id, scale, children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <clipPath id={`mirror-${id}`}>
      <path d={edge(shape, w, h)} />
    </clipPath>
    <path d={edge(shape, w, h)} fill="#3A4A80" stroke={COLORS.scarf} strokeWidth={36} strokeLinejoin="round" />
    <g clipPath={`url(#mirror-${id})`}>
      <g opacity={0.85}>{children}</g>
      {/* Shine on the glass */}
      <path d={`M ${-w * 0.5} ${h * 0.1} L ${w * 0.1} ${-h * 0.5} H ${w * 0.3} L ${-w * 0.5} ${h * 0.3} Z`} fill={COLORS.line} opacity={0.13} />
    </g>
    <path d={edge(shape, w, h)} fill="none" stroke={NIGHT.roof} strokeWidth={7} />
  </g>
);

// Three small question lines above his head
const Why: FC<{ frame: number }> = ({ frame }) => (
  <g transform={`translate(540 300) scale(${pop(frame, 0)})`} stroke={COLORS.line} strokeWidth={15} strokeLinecap="round">
    <path d="M -95 10 L -130 -40 M 0 -20 V -80 M 95 10 L 130 -40" />
  </g>
);

// ---------- The quiet moment, and then the whole town ----------

const Everyone: FC<{ frame: number; quiet: number; drop: number }> = ({ frame, quiet, drop }) => {
  const age = frame - drop;
  // The camera flies back: very fast first, and then it glides on slowly.
  const back = age < 0 ? 0 : 1 - (1 - steady(frame, drop, drop + 20, 0, 1)) ** 3;
  const bump = shake(frame, [[drop, 34]]);
  const near = 1.06 + (Math.min(frame, drop) - quiet) * 0.0012;
  const zoom = near * (0.3 / near) ** back * (1 - Math.max(age, 0) * 0.0006);
  const view = { zoom, x: 540 + bump.x / zoom, y: closer(near).y * (1 - back) + back * 90 + bump.y / zoom, tilt: bump.tilt };
  // The lights go on one after the other, away from him.
  const light = (far: number) => move(frame, drop + far / 420, drop + far / 420 + 4, 0, 1);
  // He looks up, and then to the side.
  const look = move(frame, quiet + 6, quiet + 18, 0, 1);
  return (
    <WholeTown view={view} frame={frame} light={light} sky={back} dark={age < 0 ? 0.66 : 0.66 - back * 0.44}>
      <Spotlight x={540} y={STREET + 6} from={{ x: 540, y: STREET - 1240 }} width={560} bright={1 + back * 0.9} />
      <FrontMan x={540} y={STREET} size={BIG} tilt={look * 10} nod={8 - look * 8} />
    </WholeTown>
  );
};

export const sounds07: SceneSounds = ({ at }) => [
  { sound: "pop", frame: 0, volume: 0.22 },
  // One bump for every mirror
  ...MIRRORS.map((mirror, i) => ({ sound: (i % 2 ? "pop" : "thud") as "pop", frame: nearestBeat(at(1)) + beat(mirror.born), volume: 0.24 })),
  // The lights of the mirrors go out. After that it is almost silent.
  { sound: "key-2", frame: beat(QUIET), volume: 0.3 },
  // The drop: one heavy hit, and air that rushes past the camera
  { sound: "slam", frame: at(THEIR), volume: 0.24 },
  { sound: "whoosh", frame: at(THEIR) + 1, volume: 0.34 },
  // All the lights of the town go on.
  ...[3, 5, 7, 9, 11].map((n, i) => ({ sound: (["key-1", "key-2", "key-3"] as const)[i % 3], frame: at(THEIR) + n, volume: 0.17 })),
];
