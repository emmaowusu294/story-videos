// The bucket. We can see the water inside it.
// The zero point is the top of the handle, so it can hang and swing from a hand.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { COLORS } from "./theme";

// The size of the bucket before scaling.
export const BUCKET = {
  rim: 62, // from the handle down to the rim
  base: 190, // from the handle down to the base
  top: 66, // half the width at the rim
  bottom: 48, // half the width at the base
  hole: { x: 16, y: 166 }, // where the hole is
};

type Props = {
  level?: number; // 0 is empty, 1 is full to the brim
  swing?: number; // how far it swings, in degrees
  frame?: number; // moves the small waves
  hole?: number; // 0 hides the hole, 1 shows it
  patch?: number; // 0 is no patch, 1 is a closed hole
  handle?: number; // 1 is up, 0 is flat, less than 0 folds it down
  reveal?: number; // 0 hides the water (he has not looked yet), 1 shows it
  children?: ReactNode; // things inside the bucket, such as coins
};

export const Bucket: FC<Props> = ({
  level = 0,
  swing = 0,
  frame = 0,
  hole = 0,
  patch = 0,
  handle = 1,
  reveal = 1,
  children,
}) => {
  // Each bucket needs its own name for its cut-out shape.
  const id = `bucket-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { rim, base, top, bottom } = BUCKET;
  const shape = `M ${-top} ${rim} L ${-bottom} ${base - 10} Q ${-bottom + 2} ${base} ${-bottom + 12} ${base} L ${bottom - 12} ${base} Q ${bottom - 2} ${base} ${bottom} ${base - 10} L ${top} ${rim} Z`;

  // The top of the water, with two small moving waves.
  const surface = base - level * (base - rim - 8);
  const a = Math.sin(frame / 6) * 4;
  const water = `M -120 ${surface} Q -60 ${surface - a} 0 ${surface} T 120 ${surface} L 120 300 L -120 300 Z`;

  return (
    <g transform={`rotate(${swing})`}>
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>

      {/* Handle */}
      <path
        d={`M ${-top + 2} ${rim} C ${-top + 4} ${rim - 76 * handle} ${top - 4} ${rim - 76 * handle} ${top - 2} ${rim}`}
        fill="none"
        stroke={COLORS.line}
        strokeWidth={9}
        strokeLinecap="round"
      />

      {/* Inside */}
      <path d={shape} fill={COLORS.inside} />
      <g clipPath={`url(#${id})`}>
        {children}
        {level > 0.01 ? (
          // Turn the water back, so it stays flat while the bucket swings.
          <g transform={`rotate(${-swing} 0 ${surface})`} opacity={reveal}>
            <path d={water} fill={COLORS.water} opacity={0.92} />
            <path
              d={`M -120 ${surface} Q -60 ${surface - a} 0 ${surface} T 120 ${surface}`}
              fill="none"
              stroke="#BFE5FF"
              strokeWidth={6}
            />
          </g>
        ) : null}
      </g>

      {/* Outside lines */}
      <path
        d={shape}
        fill="none"
        stroke={COLORS.line}
        strokeWidth={11}
        strokeLinejoin="round"
      />
      <line
        x1={-top - 5}
        x2={top + 5}
        y1={rim}
        y2={rim}
        stroke={COLORS.line}
        strokeWidth={15}
        strokeLinecap="round"
      />

      {hole > 0 && patch < 1 ? (
        <g transform={`translate(${BUCKET.hole.x} ${BUCKET.hole.y}) scale(${hole})`}>
          <circle r={19} fill={COLORS.leak} opacity={0.25} />
          <circle r={11} fill={COLORS.leak} />
          <circle r={5} fill={COLORS.background} />
        </g>
      ) : null}
      {patch > 0 ? (
        <g transform={`translate(${BUCKET.hole.x} ${BUCKET.hole.y}) scale(${patch}) rotate(-8)`}>
          <rect x={-18} y={-16} width={36} height={32} rx={8} fill={COLORS.scarf} />
          {/* Small stitches */}
          <path
            d="M -10 -9 l 6 0 M 4 -9 l 6 0 M -10 9 l 6 0 M 4 9 l 6 0"
            stroke={COLORS.background}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </g>
  );
};

// The same bucket, standing on the ground at (x, y).
export const StandingBucket: FC<Props & { x: number; y: number; size?: number }> = ({
  x,
  y,
  size = 1,
  ...rest
}) => (
  <g transform={`translate(${x} ${y - (BUCKET.base + 5) * size}) scale(${size})`}>
    <Bucket {...rest} />
  </g>
);

// Where the hole of a standing bucket is on the screen. Drops start here.
export const holeOf = (x: number, y: number, size: number) => ({
  x: x + BUCKET.hole.x * size,
  y: y - (BUCKET.base + 5 - BUCKET.hole.y) * size,
});
