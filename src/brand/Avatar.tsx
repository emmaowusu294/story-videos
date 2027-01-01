// The profile pictures: a close-up of the stick man, seen from the front.
// TikTok cuts the picture into a circle, so everything important is in the middle.
import type { FC } from "react";
import { BODY } from "../shared/pose";
import { COLORS, FONT } from "../shared/theme";
import { GlowPicture } from "./Glow";

export type AvatarProps = { look: "front" | "thinking" | "question" };

const SIZE = 1080;

export const Avatar: FC<AvatarProps> = ({ look }) => {
  const thinking = look === "thinking";
  const question = look === "question";

  // How big he is, and where his neck is. The question mark needs space above him.
  const zoom = question ? 4.25 : 4.6;
  const neck = { x: thinking ? 490 : question ? 540 : 555, y: question ? 826 : 710 };
  const tilt = thinking ? 26 : 0;

  return (
    <GlowPicture width={SIZE} height={SIZE} glow={{ x: 540, y: question ? 580 : 470, size: 560 }}>
      {/* (0, 0) is his neck. The sizes are the same as in the videos. */}
      <g transform={`translate(${neck.x} ${neck.y}) scale(${zoom})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Body. We leave out the arms, so the picture stays clear when it is tiny. */}
        <path d="M 0 0 V 160" stroke={COLORS.line} strokeWidth={BODY.line} />

        {/* Head. It turns around the neck. */}
        <g transform={`rotate(${tilt})`}>
          <circle cy={-59} r={BODY.head} fill={COLORS.inside} stroke={COLORS.line} strokeWidth={BODY.line - 4} />
        </g>

        {/* Scarf: one end hangs down, then the part around the neck. */}
        <g stroke={COLORS.scarf} transform={`rotate(${tilt * 0.4})`}>
          {/* The scarf end is a little shorter when he needs space for the question mark. */}
          <path d={question ? "M -14 4 Q -34 10 -38 31" : "M -14 4 Q -36 12 -40 42"} strokeWidth={21} />
          <path d="M -27 -3 Q 0 13 27 -3" strokeWidth={27} />
        </g>

        {/* Thinking: his arm comes up from below, and his hand is at his chin. */}
        {thinking ? (
          <g>
            {/* A thin dark edge first, so the hand does not melt into the head. */}
            {[
              { color: COLORS.background, extra: 9 },
              { color: COLORS.line, extra: 0 },
            ].map(({ color, extra }) => (
              <g key={color} stroke={color}>
                <path d="M 84 160 L 64 26" strokeWidth={BODY.line + extra} />
                {/* The closed hand lies flat under his chin. */}
                <path d="M 62 18 L 38 14" strokeWidth={BODY.line + 6 + extra} />
              </g>
            ))}
          </g>
        ) : null}
      </g>

      {question ? (
        <text x={540} y={306} textAnchor="middle" fontFamily={FONT} fontSize={278} fill={COLORS.water}>
          ?
        </text>
      ) : null}
    </GlowPicture>
  );
};
