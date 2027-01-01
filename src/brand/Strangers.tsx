// Three people with odd little habits. They have no scarves,
// so our main stick man is always easy to find.
import type { FC } from "react";
import { hangingHand, shoulderOf, standing, walking, WALK_CYCLE } from "../shared/pose";
import type { Pose } from "../shared/pose";
import { Phone } from "../shared/props/Phone";
import { StickMan } from "../shared/StickMan";
import { COLORS } from "../shared/theme";

type Props = { x: number; y: number; size: number };

// A lamp on a long cable. Its light falls down to the floor.
export const Lamp: FC<{ x: number; y: number; lampY: number }> = ({ x, y, lampY }) => (
  <g>
    {/* The light falls in a soft cone. */}
    <path d={`M ${x - 16} ${lampY + 14} L ${x - 92} ${y - 5} H ${x + 92} L ${x + 16} ${lampY + 14} Z`} fill={COLORS.morning} opacity={0.17} />
    {/* The lamp hangs on a thin cable. */}
    <path d={`M ${x} ${Math.min(-20, lampY - 600)} V ${lampY}`} stroke={COLORS.quiet} strokeWidth={4} />
    <path d={`M ${x - 12} ${lampY - 8} H ${x + 12} L ${x + 25} ${lampY + 14} H ${x - 25} Z`} fill={COLORS.line} stroke={COLORS.line} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

// He ducks and covers his head, because a small spotlight shines on him.
// "lamp" can be turned off, for a scene that draws the lamp itself.
export const HidingPerson: FC<Props & { lampY: number; lamp?: boolean }> = ({ x, y, size, lampY, lamp = true }) => {
  const pose: Pose = {
    hip: { x: -22, y: -132 },
    lean: 20,
    head: 16,
    feet: [
      { x: 34, y: 0 },
      { x: -38, y: 0 },
    ],
    hands: [
      { x: 46, y: -382 },
      { x: 88, y: -380 },
    ],
  };
  const light = x + 62 * size; // the light is right above his head
  return (
    <g>
      {lamp ? <Lamp x={light} y={y} lampY={lampY} /> : null}
      <StickMan pose={pose} x={x} y={y} size={size} scarf={false} elbows={1} />
    </g>
  );
};

// An umbrella. (0, 0) is the hand that holds it.
export const Umbrella: FC = () => (
  <g stroke={COLORS.line} strokeLinecap="round" strokeLinejoin="round">
    {/* Handle and roof. The roof has three soft waves at the bottom. */}
    <path d="M 0 26 V -232" strokeWidth={9} />
    <path
      d="M -164 -178 C -142 -286 118 -286 140 -178 Q 89 -202 39 -178 Q -12 -202 -63 -178 Q -113 -202 -164 -178 Z"
      fill={COLORS.quiet}
      strokeWidth={11}
    />
  </g>
);

// This person holds an umbrella, but it is not raining.
export const UmbrellaPerson: FC<Props> = ({ x, y, size }) => {
  const calm = standing(0, 0, 0);
  const hand = { x: 72, y: -288 };
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${size}) translate(${hand.x} ${hand.y})`}>
        <Umbrella />
      </g>
      <StickMan pose={{ ...calm, hands: [hand, hangingHand(shoulderOf(calm), -9)] }} x={x} y={y} size={size} scarf={false} />
    </g>
  );
};

// He walks, but he only sees his phone.
// "walked" is how far he has walked.
export const PhonePerson: FC<Props & { walked?: number }> = ({ x, y, size, walked = 0 }) => {
  const step = walking(WALK_CYCLE * 0.06 + walked, { carrying: false, lean: 8, head: 24 });
  const hand = { x: 112, y: -244 };
  return (
    <g>
      {/* Soft light from the screen */}
      <radialGradient id="phone-light">
        <stop offset="0%" stopColor={COLORS.line} stopOpacity={0.3} />
        <stop offset="100%" stopColor={COLORS.line} stopOpacity={0} />
      </radialGradient>
      <circle cx={x - 118 * size} cy={y - 270 * size} r={95} fill="url(#phone-light)" />
      <StickMan
        pose={{ ...step, hands: [hand, { x: 94, y: -232 }] }}
        x={x}
        y={y}
        size={size}
        facing={-1} // he walks towards our main stick man
        scarf={false}
        holding={<Phone x={8} y={-26} size={0.42} tilt={12} />}
      />
    </g>
  );
};
