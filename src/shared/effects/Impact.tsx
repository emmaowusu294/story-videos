// What we see when something hits: a ring that grows, and small flying bits.
import type { FC } from "react";
import { chance } from "../motion";
import { COLORS } from "../theme";

// A ring that grows fast and gets thinner until it is gone.
export const ImpactRing: FC<{
  x: number;
  y: number;
  frame: number;
  start: number; // the frame of the hit
  size?: number; // how big the ring gets
  flat?: number; // 1 is a round ring, 0.25 is a ring that lies on the floor
  color?: string;
}> = ({ x, y, frame, start, size = 300, flat = 1, color = COLORS.line }) => {
  const LIFE = 14; // frames
  const age = frame - start;
  if (age < 0 || age >= LIFE) return null;
  const t = (age + 1) / LIFE;
  const radius = size * (1 - (1 - t) ** 3); // fast first, then slow
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={radius}
      ry={radius * flat}
      fill="none"
      stroke={color}
      strokeWidth={26 * (1 - t) + 1}
      opacity={1 - t * t}
    />
  );
};

// Small bits that fly away from one point and fall down.
export const Burst: FC<{
  x: number;
  y: number;
  frame: number;
  start: number;
  count?: number;
  speed?: number; // pixels per frame
  size?: number;
  up?: boolean; // true: only fly upwards, like dust from the floor
  color?: string;
  seed?: number; // another number gives another pattern
}> = ({ x, y, frame, start, count = 14, speed = 22, size = 11, up = false, color = COLORS.line, seed = 1 }) => {
  const LIFE = 20;
  const age = frame - start;
  if (age < 0 || age >= LIFE) return null;
  // The bits are fast at the start and slow down in the air.
  const travelled = (1 - 0.86 ** (age + 1)) / 0.14;
  return (
    <g fill={color} opacity={1 - (age / LIFE) ** 3}>
      {Array.from({ length: count }, (_, i) => {
        const turn = (i + chance(seed + i) * 0.8) / count;
        const angle = up ? Math.PI * (1 + 0.08 + turn * 0.84) : Math.PI * 2 * turn;
        const far = speed * (0.5 + chance(seed + i + 50)) * travelled;
        return (
          <circle
            key={i}
            cx={x + Math.cos(angle) * far}
            cy={Math.min(y + Math.sin(angle) * far + age * age * 0.7, up ? y : Infinity)}
            r={size * (0.5 + chance(seed + i + 90) * 0.7) * (1 - age / LIFE)}
          />
        );
      })}
    </g>
  );
};
