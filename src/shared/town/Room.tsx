// A room in the town. Through the tall windows we see the night outside.
import type { FC } from "react";
import { Camera } from "../Camera";
import { NIGHT } from "./colors";
import { atDepth, Rooftops, Sky } from "./Town";
import type { View } from "./Town";

const WINDOWS = [70, 400, 730]; // the left side of every window
const opening = (x: number) => `M ${x} 560 V 250 Q ${x} 110 ${x + 140} 110 Q ${x + 280} 110 ${x + 280} 250 V 560 Z`;

export const Room: FC<{ view: View; frame?: number; floor?: number; moon?: { x: number; y: number } }> = ({
  view, floor = 1345, moon = { x: 870, y: 250 },
}) => (
  <>
    <Camera {...atDepth(view, 0.12)}>
      <Sky moon={moon} />
    </Camera>
    <Camera {...atDepth(view, 0.4)}>
      <Rooftops base={500} />
    </Camera>
    <Camera {...atDepth(view, 0.9)}>
      {/* The wall, with three holes for the windows */}
      <path d={`M -900 -900 H 2000 V 2900 H -900 Z ${WINDOWS.map(opening).join(" ")}`} fillRule="evenodd" fill={NIGHT.walls[2]} />
      {WINDOWS.map((x) => (
        <g key={x} stroke={NIGHT.trim} strokeWidth={13} fill="none">
          <path d={opening(x)} />
          <path d={`M ${x + 140} 110 V 560 M ${x} 330 H ${x + 280}`} strokeWidth={9} />
        </g>
      ))}
      {/* Wood on the lower wall, and the floor */}
      <path d={`M -900 640 H 2000`} stroke={NIGHT.trim} strokeWidth={9} opacity={0.6} />
      <rect x={-900} y={floor} width={2900} height={1400} fill={NIGHT.road} />
      <path d={`M -900 ${floor} H 2000`} stroke={NIGHT.pavementEdge} strokeWidth={11} />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M ${540 + (i - 6) * 170} ${floor + 6} L ${540 + (i - 6) * 330} ${floor + 900}`} stroke={NIGHT.pavement} strokeWidth={8} />
      ))}
    </Camera>
  </>
);
