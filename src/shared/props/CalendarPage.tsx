// A calendar page that can melt into water from the bottom up.
import { useId } from "react";
import type { FC } from "react";
import { chance } from "../motion";
import { COLORS, FONT } from "../theme";
import { Drop } from "../Water";

export const CalendarPage: FC<{
  x: number; // the middle of the page
  y: number;
  width: number;
  height: number;
  text: string;
  textSize: number;
  melt?: number; // 0 is a whole page, 1 is all water
  frame?: number;
  scale?: number;
  tilt?: number;
}> = ({ x, y, width, height, text, textSize, melt = 0, frame = 0, scale = 1, tilt = 0 }) => {
  const id = `page-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const top = -height / 2;
  const header = height * 0.2;
  // The melting edge moves up. Its shape is wavy, like running paint.
  const edge = height / 2 - melt * (height + 60);
  const points = Array.from({ length: 13 }, (_, i) => {
    const px = -width / 2 + (width * i) / 12;
    const wave = melt > 0 ? Math.sin(i * 1.9 + frame / 9) * height * 0.035 : 0;
    return `${px} ${edge + wave}`;
  });
  const keep = `M ${-width / 2 - 20} ${top - 30} L ${-width / 2 - 20} ${edge} L ${points.join(" L ")} L ${width / 2 + 20} ${edge} L ${width / 2 + 20} ${top - 30} Z`;
  const band = height * 0.13;
  // When the edge is above the page, only the last drops are left.
  const gone = edge < top - height * 0.05;

  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
      <clipPath id={id}>
        <path d={keep} />
      </clipPath>
      <g clipPath={melt > 0 ? `url(#${id})` : undefined} opacity={gone ? 0 : 1}>
        <rect x={-width / 2} y={top} width={width} height={height} rx={width * 0.08} fill={COLORS.line} />
        {/* The dark strip and the two rings at the top */}
        <path
          d={`M ${-width / 2} ${top + header} V ${top + width * 0.08} Q ${-width / 2} ${top} ${-width / 2 + width * 0.08} ${top} H ${width / 2 - width * 0.08} Q ${width / 2} ${top} ${width / 2} ${top + width * 0.08} V ${top + header} Z`}
          fill={COLORS.quiet}
        />
        {[-0.25, 0.25].map((side) => (
          <circle key={side} cx={width * side} cy={top + header / 2} r={width * 0.035} fill={COLORS.background} />
        ))}
        <text y={header / 2 + textSize * 0.35} textAnchor="middle" fontFamily={FONT} fontSize={textSize} fill={COLORS.background}>
          {text}
        </text>
        {/* The part that is turning into water */}
        {melt > 0 ? (
          <path
            d={`M ${points.join(" L ")} L ${width / 2} ${edge - band} L ${-width / 2} ${edge - band} Z`}
            fill={COLORS.water}
          />
        ) : null}
      </g>
      {/* Drops that run off the melting edge */}
      {melt > 0 && melt < 0.98
        ? Array.from({ length: 5 }, (_, i) => {
            const age = (frame + chance(i) * 20) % 20;
            return (
              <Drop
                key={i}
                x={(i / 4 - 0.5) * width * 0.84}
                y={edge + age * age * 0.9}
                size={Math.max(0.85, width / 430) * (0.6 + chance(i + 9) * 0.5)}
              />
            );
          })
        : null}
    </g>
  );
};
