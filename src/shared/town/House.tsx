// One house at night. Every "seed" gives another house, and it is always the same one.
import type { FC } from "react";
import { chance } from "../motion";
import { NIGHT } from "./colors";

export type HouseShape = { width: number; floors: number; roof: "point" | "flat" | "steps" };

const FLOOR = 215; // the height of one floor
const GROUND_FLOOR = 250;

// The size of a house comes from its seed.
export const houseShape = (seed: number): HouseShape => ({
  width: 330 + Math.round(chance(seed) * 3) * 50,
  floors: 1 + Math.round(chance(seed + 20) * 1.6), // floors above the ground floor
  roof: (["point", "steps", "point", "flat"] as const)[Math.floor(chance(seed + 40) * 4)],
});

// A window with a warm light, or a dark one.
const Window: FC<{ x: number; y: number; w: number; h: number; lit: boolean; round?: boolean }> = ({ x, y, w, h, lit, round }) => (
  <g>
    {lit ? <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={26} fill={NIGHT.window} opacity={0.1} /> : null}
    <rect x={x} y={y} width={w} height={h} rx={round ? w / 2 : 6} fill={lit ? NIGHT.window : NIGHT.windowDark} opacity={lit ? 0.62 : 1} />
    {/* The wooden cross, and the shelf under the window */}
    <path d={`M ${x + w / 2} ${y} v ${h} M ${x} ${y + h * 0.42} h ${w}`} stroke={NIGHT.roof} strokeWidth={7} />
    <path d={`M ${x - 10} ${y + h + 5} h ${w + 20}`} stroke={NIGHT.trim} strokeWidth={9} strokeLinecap="round" />
  </g>
);

// (x, y) is the left corner of the house on the ground.
export const House: FC<{ x: number; y: number; seed: number; frame?: number }> = ({ x, y, seed, frame = 0 }) => {
  const { width, floors, roof } = houseShape(seed);
  const wall = NIGHT.walls[Math.floor(chance(seed + 3) * NIGHT.walls.length)];
  const top = -GROUND_FLOOR - floors * FLOOR;
  const columns = width > 400 ? 3 : 2;
  const gap = width / columns;
  const chimney = width * (chance(seed + 8) > 0.5 ? 0.72 : 0.2);
  const high = roof === "point" ? 190 : roof === "steps" ? 150 : 30;
  const doorLeft = chance(seed + 9) > 0.5;
  const doorX = doorLeft ? 34 : width - 134;
  const shopX = doorLeft ? 166 : 34;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Chimney with slow smoke */}
      <rect x={chimney} y={top - high - 30} width={46} height={high + 40} fill={wall} />
      <rect x={chimney - 8} y={top - high - 44} width={62} height={20} rx={4} fill={NIGHT.trim} />
      {chance(seed + 11) > 0.4
        ? [0, 1, 2, 3].map((n) => {
            const way = ((frame / 110 + n / 4 + chance(seed)) % 1 + 1) % 1; // 0 = leaves the chimney, 1 = gone
            return (
              <circle key={n} cx={chimney + 23 + way * 60 + Math.sin(way * 6 + n) * 10} cy={top - high - 55 - way * 190}
                r={13 + way * 30} fill={NIGHT.trim} opacity={0.34 * (1 - way)} />
            );
          })
        : null}
      {/* Walls and roof */}
      <rect y={top} width={width} height={-top} fill={wall} />
      {roof === "point" ? <path d={`M -24 ${top + 6} L ${width / 2} ${top - high} L ${width + 24} ${top + 6} Z`} fill={NIGHT.roof} /> : null}
      {roof === "steps" ? (
        <path d={`M 0 ${top + 4} v -50 h ${width * 0.17} v -50 h ${width * 0.17} v -50 h ${width * 0.32} v 50 h ${width * 0.17} v 50 h ${width * 0.17} v 50 Z`} fill={wall} />
      ) : null}
      {roof === "flat" ? <rect x={-14} y={top - 30} width={width + 28} height={42} rx={6} fill={NIGHT.roof} /> : null}
      <path d={`M 0 ${top + 8} H ${width} M 0 ${-GROUND_FLOOR + 6} H ${width}`} stroke={NIGHT.trim} strokeWidth={8} opacity={0.7} />
      {/* A small round window under the roof */}
      {roof !== "flat" ? <Window x={width / 2 - 24} y={top - high * 0.5} w={48} h={48} lit={chance(seed + 12) > 0.5} round /> : null}
      {/* The windows of every floor */}
      {Array.from({ length: floors * columns }, (_, i) => (
        <Window key={i} x={(i % columns) * gap + gap / 2 - 38} y={top + 48 + Math.floor(i / columns) * FLOOR} w={76} h={112}
          lit={chance(seed * 3 + i * 7) > 0.38} />
      ))}
      {/* Ground floor: a door and a wide window */}
      <rect x={doorX} y={-182} width={100} height={182} rx={8} fill={NIGHT.roof} stroke={NIGHT.trim} strokeWidth={9} />
      <rect x={doorX + 24} y={-160} width={52} height={38} rx={5} fill={NIGHT.window} opacity={0.5} />
      <circle cx={doorX + (doorLeft ? 80 : 20)} cy={-84} r={7} fill={NIGHT.window} opacity={0.7} />
      <Window x={shopX} y={-176} w={width - 200} h={112} lit={chance(seed + 14) > 0.3} />
    </g>
  );
};
