// The cover of "The Spotlight Effect". We look down from the ceiling:
// he hides his head under one big spotlight, and everything around him is dark.
import type { FC } from "react";
import { Edge } from "../../shared/Cover";
import type { CoverInfo } from "../../shared/Cover";
import { COLORS } from "../../shared/theme";

const LIGHT = { x: 560, y: 765, r: 405 };

const Picture: FC = () => (
  <g>
    <defs>
      <radialGradient id="pool">
        <stop offset="0%" stopColor="#A9C1FF" />
        <stop offset="60%" stopColor="#5F84EA" />
        <stop offset="100%" stopColor="#3458C4" />
      </radialGradient>
      <clipPath id="pool-shape">
        <circle cx={LIGHT.x} cy={LIGHT.y} r={LIGHT.r} />
      </clipPath>
    </defs>

    {/* Everything outside the light is dark. */}
    <rect width={1080} height={1920} fill={COLORS.background} opacity={0.72} />
    {/* The light on the floor, with a soft edge */}
    <circle cx={LIGHT.x} cy={LIGHT.y} r={LIGHT.r + 34} fill="#3458C4" opacity={0.3} />
    <circle cx={LIGHT.x} cy={LIGHT.y} r={LIGHT.r} fill="url(#pool)" />
    {/* Floor boards show that we look straight down. */}
    <g clipPath="url(#pool-shape)" stroke="#2A4AA8" strokeWidth={7} opacity={0.55}>
      {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
        <path key={n} d={`M ${LIGHT.x + n * 130 - 190} 300 L ${LIGHT.x + n * 130 + 40} 1240`} />
      ))}
    </g>

    {/* He is curled up on the floor. His head is closest to us, so it is the biggest part. */}
    <g transform={`translate(${LIGHT.x} ${LIGHT.y - 20}) rotate(-14) scale(1.1)`}>
      <ellipse cx={16} cy={70} rx={215} ry={235} fill={COLORS.background} opacity={0.35} />
      <Edge size={14} light={0.82}>
        <g stroke={COLORS.line} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Legs: folded under him */}
          <path d="M 0 190 L -142 176 L -92 272 M 0 190 L 142 176 L 92 272" strokeWidth={44} />
          {/* Back */}
          <path d="M 0 60 V 190" strokeWidth={50} />
        </g>
      </Edge>
      <Edge size={9}>
        {/* The end of his scarf lies on the floor. */}
        <path d="M -40 96 Q -90 150 -190 128" stroke={COLORS.scarf} strokeWidth={46} strokeLinecap="round" fill="none" />
        <circle cy={-30} r={112} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={36} />
        <path d="M -62 84 Q 0 118 62 84" stroke={COLORS.scarf} strokeWidth={54} strokeLinecap="round" fill="none" />
      </Edge>
      {/* Arms: both hands cover his head. */}
      <Edge size={9}>
        <path d="M 58 104 L 196 -8 L 34 -96 M -58 104 L -196 -8 L -34 -66" stroke={COLORS.line} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Edge>
    </g>
  </g>
);

export const cover: CoverInfo = {
  title: ["NOBODY", "IS LOOKING"],
  topic: "mind",
  glow: { x: LIGHT.x, y: LIGHT.y, size: 760 },
  Picture,
};
