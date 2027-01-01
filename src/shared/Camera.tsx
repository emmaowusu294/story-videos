// A simple camera. It can look at a point, zoom and tilt.
// It also draws the soft glow behind the main action.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { COLORS, MIDDLE, VIDEO } from "./theme";

type Props = {
  children: ReactNode;
  zoom?: number;
  x?: number; // the point the camera looks at
  y?: number;
  tilt?: number;
  glow?: { x: number; y: number; size: number; color?: string; strength?: number };
};

export const Camera: FC<Props> = ({
  children,
  zoom = 1,
  x = MIDDLE,
  y = VIDEO.height / 2,
  tilt = 0,
  glow,
}) => {
  const id = `glow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
      width={VIDEO.width}
      height={VIDEO.height}
      style={{ position: "absolute", overflow: "visible" }}
    >
      <g
        transform={`translate(${MIDDLE} ${VIDEO.height / 2}) scale(${zoom}) rotate(${tilt}) translate(${-x} ${-y})`}
      >
        {glow ? (
          <>
            <radialGradient id={id}>
              <stop offset="0%" stopColor={glow.color ?? "#3A4672"} stopOpacity={glow.strength ?? 0.75} />
              <stop offset="100%" stopColor={glow.color ?? COLORS.near} stopOpacity={0} />
            </radialGradient>
            <circle cx={glow.x} cy={glow.y} r={glow.size} fill={`url(#${id})`} />
          </>
        ) : null}
        {children}
      </g>
    </svg>
  );
};
