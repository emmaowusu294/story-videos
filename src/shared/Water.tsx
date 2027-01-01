// Everything wet: drops, drips, pouring water, puddles and rings.
import type { FC } from "react";
import { chance } from "./motion";
import { COLORS } from "./theme";

// One drop. The zero point is the middle of its round part.
export const Drop: FC<{ x: number; y: number; size?: number; color?: string }> = ({
  x,
  y,
  size = 1,
  color = COLORS.water,
}) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M 0 -26 C 4 -14 13 -6 13 4 A 13 13 0 1 1 -13 4 C -13 -6 -4 -14 0 -26 Z" fill={color} />
    <path d="M -6 5 a 6 6 0 0 0 4 6" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
);

// How many frames between two drops, and how fast they fall.
const GRAVITY = 1.5;

// The age of a drop (in frames) when it hits the floor. It grows for 7 frames first.
export const landingAge = (y: number, floor: number) => 7 + Math.sqrt((2 * (floor - y)) / GRAVITY);

// Drops that fall again and again from one place until they hit "floor".
export const Drips: FC<{
  x: number;
  y: number;
  floor: number;
  frame: number;
  start?: number;
  stop?: number;
  every?: number; // frames between two drops
  size?: number;
}> = ({ x, y, floor, frame, start = 0, stop = Infinity, every = 24, size = 1 }) => {
  const fallTime = landingAge(y, floor) - 7;
  const drops = [];
  const newest = Math.floor((frame - start) / every);
  // Only the newest few drops can still be in the air.
  for (let n = Math.max(0, newest - 4); n <= newest; n++) {
    const born = start + n * every;
    const age = frame - born;
    if (born > stop) continue;
    const grow = Math.min(1, age / 7); // the drop grows before it falls
    const falling = Math.max(0, age - 7);
    if (falling < fallTime) {
      drops.push(
        <Drop key={n} x={x} y={y + 0.5 * GRAVITY * falling ** 2} size={size * (0.3 + 0.7 * grow)} />,
      );
    } else if (falling < fallTime + 10) {
      // A tiny splash: two small dots jump up.
      const t = (falling - fallTime) / 10;
      drops.push(
        <g key={n} fill={COLORS.water} opacity={1 - t}>
          <circle cx={x - 26 * t * size} cy={floor - Math.sin(t * Math.PI) * 26 * size} r={5 * size} />
          <circle cx={x + 26 * t * size} cy={floor - Math.sin(t * Math.PI) * 20 * size} r={4 * size} />
        </g>,
      );
    }
  }
  return <>{drops}</>;
};

// A stream of pouring water between two heights.
export const Stream: FC<{ x: number; top: number; bottom: number; frame: number; width?: number }> = ({
  x,
  top,
  bottom,
  frame,
  width = 26,
}) => {
  if (bottom <= top) return null;
  const wobble = (shift: number) => Math.sin(frame / 2.3 + shift) * 3;
  const middle = (top + bottom) / 2;
  return (
    <g fill="none" strokeLinecap="round">
      <path
        d={`M ${x} ${top} Q ${x + wobble(0)} ${middle} ${x + wobble(2)} ${bottom}`}
        stroke={COLORS.water}
        strokeWidth={width}
      />
      {/* Light lines that run down, so we see it moving. */}
      <path
        d={`M ${x - width * 0.16} ${top} Q ${x + wobble(0)} ${middle} ${x} ${bottom}`}
        stroke="#BFE5FF"
        strokeWidth={width * 0.18}
        strokeDasharray="40 50"
        strokeDashoffset={-frame * 22}
      />
    </g>
  );
};

// A flat puddle on the floor.
export const Puddle: FC<{ x: number; y: number; width: number }> = ({ x, y, width }) =>
  width > 1 ? (
    <g>
      <ellipse cx={x} cy={y} rx={width} ry={Math.min(20, width * 0.14)} fill={COLORS.water} opacity={0.85} />
      <ellipse cx={x - width * 0.3} cy={y - 3} rx={width * 0.3} ry={3} fill="#BFE5FF" opacity={0.8} />
    </g>
  ) : null;

// Rings that grow after a drop lands.
export const Rings: FC<{ x: number; y: number; frame: number; start: number }> = ({ x, y, frame, start }) => (
  <>
    {[0, 9, 18].map((delay) => {
      const t = (frame - start - delay) / 46;
      if (t <= 0 || t >= 1) return null;
      return (
        <ellipse
          key={delay}
          cx={x}
          cy={y}
          rx={30 + 330 * t}
          ry={7 + 76 * t}
          fill="none"
          stroke={COLORS.water}
          strokeWidth={9 * (1 - t) + 1}
          opacity={1 - t}
        />
      );
    })}
  </>
);

// Small drops that fly out in all directions, for bigger splashes.
export const Splash: FC<{ x: number; y: number; frame: number; start: number; count?: number; power?: number }> = ({
  x,
  y,
  frame,
  start,
  count = 9,
  power = 1,
}) => {
  const age = frame - start;
  if (age < 0 || age > 26) return null;
  return (
    <g fill={COLORS.water} opacity={1 - age / 26}>
      {Array.from({ length: count }, (_, i) => {
        const side = (chance(i + 1) - 0.5) * 15 * power;
        const up = (8 + chance(i + 40) * 10) * power;
        return (
          <circle key={i} cx={x + side * age} cy={y - up * age + 0.55 * age * age} r={4 + chance(i + 80) * 6} />
        );
      })}
    </g>
  );
};
