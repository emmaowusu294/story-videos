// The places: road, hills, sun and the small things beside the road.
import type { FC } from "react";
import { chance } from "./motion";
import { COLORS, GROUND } from "./theme";

// We draw wider than the picture, so nothing ends when the camera moves.
const LEFT = -500;
const RIGHT = 1580;

// A row of soft hills. Hills far away move slower than the road.
const hillPath = (distance: number, base: number, height: number, width: number) => {
  let path = `M ${LEFT} ${GROUND}`;
  for (let x = LEFT; x <= RIGHT; x += 40) {
    const world = (x + distance) / width;
    const y = base - (Math.sin(world) + Math.sin(world * 2.3 + 1) * 0.4) * height;
    path += ` L ${x} ${y}`;
  }
  return `${path} L ${RIGHT} ${GROUND} Z`;
};

export const Hills: FC<{ distance?: number }> = ({ distance = 0 }) => (
  <>
    <path d={hillPath(distance * 0.12, 985, 62, 210)} fill={COLORS.far} />
    <path d={hillPath(distance * 0.3 + 300, 1090, 38, 150)} fill={COLORS.near} opacity={0.75} />
  </>
);

// A flat floor line, for scenes inside.
export const Floor: FC<{ y?: number }> = ({ y = GROUND }) => (
  <line x1={LEFT} x2={RIGHT} y1={y} y2={y} stroke={COLORS.line} strokeWidth={10} strokeLinecap="round" />
);

// The long road. "distance" is how far the camera has travelled along it.
export const Road: FC<{ distance?: number }> = ({ distance = 0 }) => {
  const gap = 190;
  const first = -(distance % gap);
  return (
    <g>
      <rect x={LEFT} y={GROUND} width={RIGHT - LEFT} height={104} fill={COLORS.inside} />
      <Floor />
      <line x1={LEFT} x2={RIGHT} y1={GROUND + 104} y2={GROUND + 104} stroke={COLORS.near} strokeWidth={8} />
      {Array.from({ length: 13 }, (_, i) => (
        <line
          key={i}
          x1={first + (i - 3) * gap}
          x2={first + (i - 3) * gap + 86}
          y1={GROUND + 54}
          y2={GROUND + 54}
          stroke={COLORS.quiet}
          strokeWidth={9}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

// Posts and small plants beside the road. They show how fast he walks.
export const Roadside: FC<{ distance?: number }> = ({ distance = 0 }) => {
  const gap = 270;
  const first = Math.floor((distance + LEFT) / gap);
  return (
    <g stroke={COLORS.quiet} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.75}>
      {Array.from({ length: 9 }, (_, i) => {
        const n = first + i;
        const x = n * gap + chance(n) * 90 - distance;
        // Every third thing is a fence post. The others are plants.
        return n % 3 === 0 ? (
          <path key={n} d={`M ${x} ${GROUND - 6} v -120 M ${x - 24} ${GROUND - 92} h 48`} />
        ) : (
          <path key={n} d={`M ${x} ${GROUND - 6} q -4 -26 -20 -36 M ${x} ${GROUND - 6} v -48 M ${x} ${GROUND - 6} q 4 -26 20 -36`} />
        );
      })}
    </g>
  );
};

// A pale sun for the good morning at the end of the story.
export const Sun: FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 90 }) => (
  <g>
    <circle cx={x} cy={y} r={size * 2} fill={COLORS.morning} opacity={0.1} />
    <circle cx={x} cy={y} r={size * 1.45} fill={COLORS.morning} opacity={0.16} />
    <circle cx={x} cy={y} r={size} fill={COLORS.morning} />
  </g>
);

// A thin moon for the early, dark scenes.
export const Moon: FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 46 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(-25) scale(${size / 46})`}
    d="M 12 -45 A 46 46 0 1 0 12 45 A 36 36 0 1 1 12 -45 Z"
    fill={COLORS.line}
    opacity={0.85}
  />
);
