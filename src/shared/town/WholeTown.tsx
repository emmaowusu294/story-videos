// The whole town on a hill, with one street above the other.
// Everybody hides under his or her own spotlight, and nobody looks at the others.
import type { FC, ReactNode } from "react";
import { Camera } from "../Camera";
import { chance } from "../motion";
import { shoulderOf } from "../pose";
import type { Pose } from "../pose";
import { StickMan } from "../StickMan";
import { NIGHT } from "./colors";
import { Spotlight } from "./Spotlight";
import { StreetLamp } from "./StreetLamp";
import { atDepth, HouseRow, Sky, Street, STREET } from "./Town";
import type { View } from "./Town";

// ---------- People who hide ----------

// Four ways to hide. Everybody is busy with himself or herself.
const hidingPose = (kind: number, frame: number): Pose => {
  const shiver = Math.sin(frame * 1.3) * 2;
  const feet: Pose["feet"] = [{ x: 34, y: 0 }, { x: -38, y: 0 }];
  if (kind === 1) {
    // bends down and holds both hands in front of the face
    const base = { hip: { x: -10, y: -176 }, lean: 24, head: 22 };
    const shoulder = shoulderOf(base);
    return { ...base, feet, hands: [{ x: shoulder.x + 74 + shiver, y: shoulder.y - 42 }, { x: shoulder.x + 62 + shiver, y: shoulder.y - 30 }] };
  }
  if (kind === 2) {
    // makes himself very small
    return { hip: { x: -40, y: -84 }, lean: 34, head: 24, feet, hands: [{ x: 62 + shiver, y: -286 }, { x: 96 + shiver, y: -282 }] };
  }
  if (kind === 3) {
    // looks up at the light and holds one hand against it
    return { hip: { x: 0, y: -190 }, lean: -8, head: -16, feet, hands: [{ x: 66, y: -430 + shiver }, { x: -58, y: -250 }] };
  }
  // ducks, with both hands over the head
  return { hip: { x: -22, y: -132 }, lean: 20, head: 16, feet, hands: [{ x: 46 + shiver, y: -382 }, { x: 88 + shiver, y: -380 }] };
};

export const HidingInLight: FC<{ x: number; y: number; size: number; kind: number; frame: number; on?: number; facing?: number }> = ({
  x, y, size, kind, frame, on = 1, facing = 1,
}) => (
  <g opacity={Math.min(on * 3, 1)}>
    <Spotlight x={x} y={y} from={{ x: x + facing * 30, y: y - 640 * size }} width={285 * size} on={on} />
    {/* A little darker than our stick man, so we still find him. */}
    <g opacity={0.8}>
      <StickMan pose={hidingPose(kind, frame)} x={x - facing * 22 * size} y={y} size={size} facing={facing} scarf={false} elbows={kind === 1 || kind === 3 ? -1 : 1} />
    </g>
  </g>
);

// ---------- The streets ----------

// Every street is higher on the hill, a bit smaller and a bit darker.
const ROWS = [
  { y: STREET - 3250, size: 0.84, dark: 0.34 },
  { y: STREET - 2250, size: 0.9, dark: 0.22 },
  { y: STREET - 1150, size: 0.96, dark: 0.1 },
  { y: STREET, size: 1, dark: 0 },
  { y: STREET + 1250, size: 1.04, dark: 0 },
];
const HOME = 3; // the street of our stick man
const MAN = 540;

// "light" says how bright a light is. "far" is the distance to our stick man.
export const WholeTown: FC<{
  view: View;
  frame: number;
  light: (far: number) => number;
  dark?: number; // makes everything darker, like before the lights go on
  sky?: number; // 0 is the sky of one street, 1 is the sky when we see the whole town
  children?: ReactNode; // our stick man
}> = ({ view, frame, light, dark = 0, sky = 0, children }) => (
  <>
    {/* When we see everything, the hills move up behind the highest street. */}
    <Camera x={540} y={960 + sky * 330} zoom={1.04 - sky * 0.04}>
      <Sky moon={{ x: 800 - sky * 330, y: 330 + sky * 90 }} />
    </Camera>
    <Camera {...atDepth(view, 1)}>
      {ROWS.map((row, r) => (
        <g key={r} transform={`translate(${MAN} ${row.y}) scale(${row.size}) translate(${-MAN} ${-STREET})`}>
          <HouseRow seed={r + 2} from={-2500} to={3500} frame={frame} />
          <Street from={-2700} to={3800} deep={1500} />
          {[-1900, -1000, -60, 1140, 2040, 2940].map((x, i) => <StreetLamp key={i} x={x + chance(i + r * 9) * 120} y={STREET - 182} size={0.72} bright={0.6} />)}
          {/* Streets far away are darker. The darkness starts softly above the roofs. */}
          <linearGradient id={`night-${r}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={NIGHT.skyTop} stopOpacity={0} />
            <stop offset="18%" stopColor={NIGHT.skyTop} />
          </linearGradient>
          {row.dark + dark > 0 ? <rect x={-2800} y={200} width={6700} height={2700} fill={`url(#night-${r})`} opacity={Math.min(row.dark + dark, 1)} /> : null}
          {[-3, -2, -1, 0, 1, 2, 3].map((n) => {
            // Our stick man stands here.
            if (r === HOME && n === 0) return <g key={n}>{children}</g>;
            const shift = r === HOME ? 0 : r % 2 ? 330 : 120;
            const x = MAN + n * 690 + shift + (chance(n + r * 10) - 0.5) * 130;
            const far = Math.hypot(x - MAN, row.y - STREET);
            return (
              <HidingInLight key={n} x={x} y={STREET + 10} size={1.75} kind={(n + 8 + r * 3) % 4} frame={frame + n * 9} on={light(far)} facing={chance(n * 3 + r) > 0.5 ? 1 : -1} />
            );
          })}
        </g>
      ))}
    </Camera>
  </>
);
