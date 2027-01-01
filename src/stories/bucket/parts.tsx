// Parts that only "The Bucket" needs, but that more than one scene uses.
import type { ComponentProps, FC, ReactNode } from "react";
import { BUCKET, Bucket, holeOf, StandingBucket } from "../../shared/Bucket";
import { Camera } from "../../shared/Camera";
import { sway } from "../../shared/motion";
import { WALK_CYCLE, walking } from "../../shared/pose";
import type { Pose } from "../../shared/pose";
import { Hills, Moon, Road, Roadside, Sun } from "../../shared/Scenery";
import { StickMan } from "../../shared/StickMan";
import { COLORS, GROUND, VIDEO } from "../../shared/theme";
import { Drips } from "../../shared/Water";

// The normal size of the man, and of the bucket in his hand.
export const MAN = 1.35;
export const HELD = 0.72;

// The bucket in his hand.
export const HeldBucket: FC<ComponentProps<typeof Bucket>> = (props) => (
  <g transform={`scale(${HELD})`}>
    <Bucket {...props} />
  </g>
);

// How many walk cycles he has done on the road.
// It starts in the middle of a step, so he already walks in the first frame.
export const roadCycle = (frame: number, pace = 0.95) => 0.12 + (frame / VIDEO.fps) * pace;

// He walks on the long road. Used in scenes 1, 4 and 14.
export const RoadWalk: FC<{
  frame: number;
  pace?: number; // steps cycles per second
  morning?: boolean;
  level?: number;
  patch?: number;
  leaking?: boolean;
  lean?: number;
  children?: ReactNode;
}> = ({ frame, pace = 0.95, morning = false, level = 0, patch = 0, leaking = false, lean = 5, children }) => {
  const walked = roadCycle(frame, pace) * WALK_CYCLE;
  const road = walked * MAN;
  const x = 480;
  // The bucket swings once for every step.
  const swing = Math.sin((walked / WALK_CYCLE) * Math.PI * 2 - 0.6) * (6 + pace * 4);

  return (
    <Camera
      zoom={1.02 + frame * 0.0007}
      y={VIDEO.height / 2 + 30}
      glow={
        morning
          ? { x: 760, y: 820, size: 900, color: COLORS.dawn, strength: 0.42 }
          : { x, y: 860, size: 640 }
      }
    >
      {morning ? <Sun x={745} y={880 - frame * 0.9} /> : <Moon x={760} y={420} />}
      <Hills distance={road} />
      <Roadside distance={road} />
      <Road distance={road} />
      {children}
      {leaking ? <TrailingDrops x={x + 40} road={road} frame={frame} pace={pace} /> : null}
      <StickMan
        pose={walking(walked, { lean })}
        x={x}
        y={GROUND}
        size={MAN}
        frame={frame}
        wind={Math.min(1, pace * 0.55)}
        holding={<HeldBucket level={level} swing={swing} frame={frame} patch={patch} />}
      />
    </Camera>
  );
};

// Small drops that stay behind him. He does not see them.
const TrailingDrops: FC<{ x: number; road: number; frame: number; pace: number }> = ({ x, frame, pace }) => {
  const every = 9;
  const speed = (pace * WALK_CYCLE * MAN) / VIDEO.fps; // pixels per frame
  return (
    <g fill={COLORS.water}>
      {[0, 1, 2, 3].map((n) => {
        const age = (frame % every) + n * every;
        const y = Math.min(GROUND - 8, 1120 + age * age * 0.9);
        const wet = y >= GROUND - 8;
        return <ellipse key={n} cx={x - age * speed * 0.9} cy={y} rx={wet ? 15 : 7} ry={wet ? 4 : 10} />;
      })}
    </g>
  );
};

// He bends over and looks into the bucket.
export const LOOKING_IN: Pose = {
  hip: { x: -34, y: -172 },
  lean: 40,
  head: 34,
  feet: [
    { x: 26, y: 0 },
    { x: -34, y: 0 },
  ],
  hands: [
    { x: 42, y: -128 },
    { x: 18, y: -124 },
  ],
};

// His front door. Used in scenes 2 and 15.
export const House: FC<{ warm?: boolean }> = ({ warm = false }) => (
  <g stroke={COLORS.line} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round">
    {/* The wall and the roof go out of the picture on the left. */}
    <rect x={-500} y={560} width={930} height={GROUND - 560} fill={COLORS.inside} stroke="none" />
    <path d={`M 430 ${GROUND} V 560`} />
    <path d="M -500 548 H 492" strokeWidth={26} />
    {/* Door */}
    <path
      d={`M 150 ${GROUND} V 760 Q 150 690 220 690 H 290 Q 360 690 360 760 V ${GROUND}`}
      fill={warm ? "#5B5646" : COLORS.near}
    />
    <circle cx={326} cy={960} r={9} fill={COLORS.line} stroke="none" />
  </g>
);

// A standing bucket with a hole that drips on the floor.
export const LeakingBucket: FC<{
  x: number;
  y: number;
  size: number;
  floor: number;
  frame: number;
  level: number;
  every?: number;
  start?: number;
}> = ({ x, y, size, floor, frame, level, every = 24, start = -60 }) => {
  const hole = holeOf(x, y, size);
  return (
    <>
      <StandingBucket x={x} y={y} size={size} level={level} frame={frame} hole={1} />
      <Drips x={hole.x} y={hole.y + 14 * size} floor={floor} frame={frame} start={start} every={every} size={size * 0.7} />
    </>
  );
};

// A wooden box to stand the bucket on.
export const Crate: FC<{ x: number; y: number; width: number; height: number }> = ({ x, y, width, height }) => (
  <g stroke={COLORS.quiet} strokeWidth={9} strokeLinejoin="round" fill={COLORS.inside}>
    <rect x={x - width / 2} y={y} width={width} height={height} rx={8} />
    <line x1={x - width / 2} x2={x + width / 2} y1={y + height / 2} y2={y + height / 2} />
  </g>
);

// A small seat.
export const Stool: FC<{ x: number; top: number }> = ({ x, top }) => (
  <g stroke={COLORS.quiet} strokeWidth={12} strokeLinecap="round">
    <path d={`M ${x - 34} ${top} L ${x - 50} ${GROUND - 8} M ${x + 34} ${top} L ${x + 50} ${GROUND - 8}`} />
    <line x1={x - 62} x2={x + 62} y1={top} y2={top} strokeWidth={20} />
  </g>
);

// He sits. "slump" from 0 to 1 makes him more tired.
export const sitting = (frame: number, slump: number, hands: Pose["hands"]): Pose => ({
  hip: { x: 0, y: -138 + sway(frame, 3, 1) },
  lean: 9 + slump * 14,
  head: 6 + slump * 26,
  feet: [
    { x: 92, y: 0 },
    { x: 66, y: 0 },
  ],
  hands,
});

// Where the rim of a standing bucket is.
export const rimOf = (y: number, size: number) => y - (BUCKET.base + 5 - BUCKET.rim) * size;
