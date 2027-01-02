// The night town. It has three layers that move at different speeds:
//   far    = sky, moon, stars and hills (almost still)
//   middle = a sea of dark rooftops (slow)
//   near   = houses, lamps and the street (moves with the people)
// Put <Town view={view} /> first, and then the people in <Camera {...view}>.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { Camera } from "../Camera";
import { chance } from "../motion";
import { MIDDLE, VIDEO } from "../theme";
import { NIGHT } from "./colors";
import { House, houseShape } from "./House";
import { StreetLamp } from "./StreetLamp";

// Where the camera looks. It is the same as the numbers of <Camera>.
export type View = { x?: number; y?: number; zoom?: number; tilt?: number };

// The feet of a person who stands close to us.
export const STREET = 1320;
// The houses stand on the other side of the road.
export const ACROSS = STREET - 190;

// The same camera for a layer that is further away. 0 never moves, 1 moves normally.
export const atDepth = ({ x = MIDDLE, y = VIDEO.height / 2, zoom = 1, tilt = 0 }: View, depth: number): Required<View> => ({
  x: MIDDLE + (x - MIDDLE) * depth,
  y: VIDEO.height / 2 + (y - VIDEO.height / 2) * depth,
  zoom: 1 + (zoom - 1) * depth,
  tilt: tilt * (0.5 + depth / 2),
});

// Comes closer, but keeps the feet of a person on the same place of the screen.
// So the person never stands behind the captions.
export const closer = (zoom: number): Required<View> => ({
  x: MIDDLE, y: STREET - (STREET - VIDEO.height / 2) / zoom, zoom, tilt: 0,
});

// ---------- Far away ----------

const hill = (base: number, height: number, width: number, shift: number) => {
  let path = "M -900 2600";
  for (let x = -900; x <= 2000; x += 40) {
    path += ` L ${x} ${base - (Math.sin((x + shift) / width) + Math.sin((x / width) * 2.3 + 1) * 0.4) * height}`;
  }
  return `${path} L 2000 2600 Z`;
};
const HILLS = [hill(490, 70, 240, 0), hill(590, 50, 170, 500)];

export const Sky: FC<{ moon?: { x: number; y: number } }> = ({ moon = { x: 800, y: 330 } }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <linearGradient id={`sky-${id}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={NIGHT.skyTop} />
        <stop offset="100%" stopColor={NIGHT.skyLow} />
      </linearGradient>
      <radialGradient id={`moon-${id}`}>
        <stop offset="0%" stopColor={NIGHT.lamp} stopOpacity={0.28} />
        <stop offset="100%" stopColor={NIGHT.lamp} stopOpacity={0} />
      </radialGradient>
      <rect x={-900} y={-700} width={2900} height={700} fill={NIGHT.skyTop} />
      <rect x={-900} y={-1} width={2900} height={900} fill={`url(#sky-${id})`} />
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={-500 + chance(i) * 2100} cy={-300 + chance(i + 90) * 900} r={1.5 + chance(i + 200) * 2.5} fill={NIGHT.lamp} opacity={0.2 + chance(i + 300) * 0.35} />
      ))}
      {/* A full moon with two soft spots */}
      <circle cx={moon.x} cy={moon.y} r={240} fill={`url(#moon-${id})`} />
      <circle cx={moon.x} cy={moon.y} r={70} fill={NIGHT.lamp} opacity={0.8} />
      <circle cx={moon.x - 22} cy={moon.y - 14} r={15} fill={NIGHT.skyLow} opacity={0.18} />
      <circle cx={moon.x + 20} cy={moon.y + 24} r={10} fill={NIGHT.skyLow} opacity={0.18} />
      {HILLS.map((path, i) => <path key={i} d={path} fill={NIGHT.hills[i]} />)}
      {/* A few tiny lights on the hills: other towns */}
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={-200 + chance(i + 400) * 1500} cy={585 + chance(i + 500) * 50} r={4} fill={NIGHT.window} opacity={0.5} />
      ))}
    </g>
  );
};

// ---------- In the middle ----------

// Dark rooftops, close together. "base" is where their roofs are.
export const Rooftops: FC<{ base?: number; from?: number; to?: number; seed?: number }> = ({ base = 850, from = -900, to = 2100, seed = 1 }) => (
  <g>
    {Array.from({ length: Math.ceil((to - from) / 150) }, (_, i) => {
      const n = i + seed * 100;
      const x = from + i * 150;
      const top = base - chance(n) * 130;
      const width = 175;
      const color = i % 2 ? NIGHT.roofs : NIGHT.roofsLight;
      return (
        <g key={i}>
          <rect x={x + 105} y={top - 105} width={24} height={90} fill={color} />
          <path d={`M ${x - 10} ${top} L ${x + width / 2} ${top - 95 - chance(n + 9) * 40} L ${x + width + 10} ${top} V 2600 H ${x - 10} Z`} fill={color} />
          {[0, 1].map((w) =>
            chance(n * 2 + w) > 0.45 ? <rect key={w} x={x + 38 + w * 62} y={top + 30} width={30} height={42} rx={3} fill={NIGHT.window} opacity={0.34} /> : null,
          )}
        </g>
      );
    })}
  </g>
);

// ---------- Near us ----------

// Houses next to each other, from left to right.
export const HouseRow: FC<{ y?: number; from?: number; to?: number; seed?: number; frame?: number }> = ({ y = ACROSS, from = -1000, to = 2100, seed = 1, frame }) => {
  const houses: ReactNode[] = [];
  for (let x = from, n = seed * 50; x < to; n++) {
    houses.push(<House key={n} x={x} y={y} seed={n} frame={frame} />);
    // Sometimes there is a small street between two houses.
    x += houseShape(n).width + (chance(n + 70) > 0.6 ? 90 : 6);
  }
  return <>{houses}</>;
};

// The road, and the pavement where the people stand.
export const Street: FC<{ y?: number; from?: number; to?: number; deep?: number }> = ({ y = STREET, from = -1200, to = 2300, deep = 1400 }) => (
  <g>
    <rect x={from} y={y - 194} width={to - from} height={160} fill={NIGHT.road} />
    <path d={`M ${from} ${y - 190} H ${to}`} stroke={NIGHT.pavementEdge} strokeWidth={9} opacity={0.6} />
    <path d={`M ${from} ${y - 112} H ${to}`} stroke={NIGHT.pavementEdge} strokeWidth={8} strokeDasharray="90 90" opacity={0.45} />
    <rect x={from} y={y - 52} width={to - from} height={deep} fill={NIGHT.pavement} />
    <path d={`M ${from} ${y - 52} H ${to}`} stroke={NIGHT.pavementEdge} strokeWidth={12} />
    {/* Paving stones */}
    <path d={`M ${from} ${y + 70} H ${to} M ${from} ${y + 250} H ${to}`} stroke={NIGHT.road} strokeWidth={7} opacity={0.7} />
    {Array.from({ length: Math.ceil((to - from) / 230) }, (_, i) => (
      <path key={i} d={`M ${from + i * 230} ${y - 46} L ${from + i * 230 - 30} ${y + 70} M ${from + i * 230 + 90} ${y + 70} L ${from + i * 230 + 40} ${y + 250}`} stroke={NIGHT.road} strokeWidth={7} opacity={0.7} />
    ))}
  </g>
);

// The whole town behind a person.
export const Town: FC<{
  view?: View;
  frame?: number;
  seed?: number; // another number gives another street
  lamps?: number[]; // where the street lamps stand
  dark?: number; // 0 is normal, 1 is black. For scenes with a bright light in front
  moon?: { x: number; y: number };
}> = ({ view = {}, frame = 0, seed = 1, lamps = [60, 980], dark = 0, moon }) => (
  <>
    <Camera {...atDepth(view, 0.12)}>
      <Sky moon={moon} />
    </Camera>
    <Camera {...atDepth(view, 0.45)}>
      <Rooftops base={760} seed={seed + 3} />
      <Rooftops base={860} seed={seed} />
    </Camera>
    <Camera {...atDepth(view, 1)}>
      <HouseRow seed={seed} frame={frame} />
      <Street />
      {lamps.map((x) => <StreetLamp key={x} x={x} y={ACROSS + 8} size={0.72} />)}
      {dark > 0 ? <rect x={-2000} y={-3000} width={5200} height={7000} fill={NIGHT.skyTop} opacity={dark} /> : null}
    </Camera>
  </>
);

// Town steps. They go down from the left to the right.
// (x, y) is the end of the lowest step, on the ground.
export const Stairs: FC<{ x: number; y: number; steps?: number; rise?: number; run?: number }> = ({ x, y, steps = 6, rise = 92, run = 128 }) => {
  // Draw the edge of the steps from the bottom to the top.
  let edge = `M ${x} ${y}`;
  for (let i = 0; i < steps; i++) edge += ` v ${-rise} h ${-run}`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`${edge} h -1600 V ${y} Z`} fill={NIGHT.stone} />
      <path d={`${edge} h -1600`} fill="none" stroke={NIGHT.stoneEdge} strokeWidth={15} />
      {/* A soft shadow on the front of every step */}
      {Array.from({ length: steps }, (_, i) => (
        <rect key={i} x={x - i * run - 26} y={y - (i + 1) * rise + 8} width={20} height={rise - 12} fill={NIGHT.road} opacity={0.55} />
      ))}
      {/* Lines between the stones */}
      {Array.from({ length: steps }, (_, i) => (
        <path key={i} d={`M ${x - (i + 1) * run + 4} ${y - i * rise} H ${x - i * run - 34} M ${x - (i + 1) * run - 40} ${y - i * rise - 6} v ${-rise + 14}`}
          stroke={NIGHT.road} strokeWidth={6} opacity={0.5} />
      ))}
    </g>
  );
};
