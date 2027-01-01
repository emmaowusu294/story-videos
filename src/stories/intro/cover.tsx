// The cover of "Intro": he stands in the middle, and the three people
// around him all do something strange.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { Umbrella } from "../../brand/Strangers";
import { COVER, Edge } from "../../shared/Cover";
import type { CoverInfo } from "../../shared/Cover";
import { FrontMan } from "../../shared/FrontMan";
import { shoulderOf, standing } from "../../shared/pose";
import { Phone } from "../../shared/props/Phone";
import { StickMan } from "../../shared/StickMan";
import { COLORS } from "../../shared/theme";

// The other people are darker, so we see our man first. 1 is normal.
const OTHERS = 0.7;

// Lets a figure disappear softly between two heights.
const Fade: FC<{ from: number; to: number; children: ReactNode }> = ({ from, to, children }) => {
  const id = `fade-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g mask={`url(#${id})`}>
      <linearGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={from} y2={to}>
        <stop offset="0%" stopColor="white" />
        <stop offset="100%" stopColor="black" />
      </linearGradient>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={COVER.width} height={COVER.height}>
        <rect width={COVER.width} height={COVER.height} fill={`url(#${id}-light)`} />
      </mask>
      {children}
    </g>
  );
};

const Picture: FC = () => {
  const reading = standing(0, 10, 24);
  const shoulder = shoulderOf(reading);
  return (
    <g>
      {/* Left: he balances an egg on his head, with both arms out. */}
      <Fade from={1020} to={1140}>
        <Edge light={OTHERS}>
          <FrontMan x={186} y={1300} size={1.3} scarf={false} hands={[{ x: 80, y: -385 }, { x: -80, y: -385 }]} />
        </Edge>
      </Fade>
      {/* The egg is bright, so it does not look like a hat. It is about to fall. */}
      <Edge size={9}>
        <path transform="translate(190 686) rotate(13) scale(0.82)" fill={COLORS.line}
          d="M 0 0 C -62 0 -78 -48 -70 -92 C -60 -150 -28 -182 0 -182 C 28 -182 60 -150 70 -92 C 78 -48 62 0 0 0 Z" />
      </Edge>

      {/* Right: an umbrella, but no rain */}
      <Fade from={1020} to={1140}>
        <Edge light={OTHERS}>
          <g transform="translate(880 715) scale(0.98)">
            <Umbrella />
          </g>
          <FrontMan x={868} y={1204} size={1.35} scarf={false} hands={[{ x: 14, y: -268 }, { x: -6, y: -262 }]} />
        </Edge>
      </Fade>

      {/* Behind him: this one only sees the bright phone. */}
      <Fade from={590} to={680}>
        <Edge light={OTHERS}>
          <StickMan pose={{ ...reading, hands: [{ x: shoulder.x + 118, y: shoulder.y + 62 }, { x: shoulder.x + 96, y: shoulder.y + 66 }] }}
            x={392} y={948} size={1.3} scarf={false} />
        </Edge>
      </Fade>
      <radialGradient id="phone-shine">
        <stop offset="0%" stopColor={COLORS.line} stopOpacity={0.6} />
        <stop offset="100%" stopColor={COLORS.line} stopOpacity={0} />
      </radialGradient>
      <circle cx={604} cy={552} r={125} fill="url(#phone-shine)" />
      <Edge size={5}>
        <Phone x={604} y={552} size={0.82} tilt={14} />
      </Edge>

      {/* Our man. His body is gone before the title starts. */}
      <Fade from={1085} to={1165}>
        <Edge size={14}>
          <FrontMan x={540} y={2078} size={2.9} tilt={-5} />
        </Edge>
      </Fade>
    </g>
  );
};

export const cover: CoverInfo = {
  title: ["WE ALL", "DO THIS"],
  topic: "mind",
  glow: { x: 540, y: 820, size: 900 },
  Picture,
};
