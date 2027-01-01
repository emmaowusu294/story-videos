// A round clock. With "bells" it becomes an alarm clock.
import type { FC } from "react";
import { COLORS } from "../theme";

export const Clock: FC<{
  x: number;
  y: number;
  size?: number; // half the width
  minutes: number; // the time, in minutes after 12:00
  bells?: boolean;
  tilt?: number;
}> = ({ x, y, size = 150, minutes, bells = false, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size / 100})`} strokeLinecap="round">
    {bells ? (
      <g stroke={COLORS.line} strokeWidth={10} fill={COLORS.inside}>
        {/* Feet, bells and the small hammer */}
        <path d="M -62 84 L -80 112 M 62 84 L 80 112" />
        <path d="M -98 -66 A 42 42 0 0 1 -36 -112 Z" strokeLinejoin="round" />
        <path d="M 98 -66 A 42 42 0 0 0 36 -112 Z" strokeLinejoin="round" />
        <path d="M 0 -104 V -126 M -14 -128 H 14" />
      </g>
    ) : null}
    <circle r={100} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={13} />
    {Array.from({ length: 12 }, (_, i) => (
      <line
        key={i}
        y1={-82}
        y2={i % 3 === 0 ? -66 : -76}
        stroke={COLORS.quiet}
        strokeWidth={6}
        transform={`rotate(${i * 30})`}
      />
    ))}
    {/* Hour hand and minute hand */}
    <line y2={-40} stroke={COLORS.line} strokeWidth={12} transform={`rotate(${minutes / 2})`} />
    <line y2={-62} stroke={COLORS.line} strokeWidth={8} transform={`rotate(${minutes * 6})`} />
    <circle r={8} fill={COLORS.line} />
  </g>
);
