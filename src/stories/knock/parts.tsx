// The people and the small things of this story. They look the same in every scene.
// The room with the door is in "home.tsx".
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { move, settle } from "../../shared/motion";
import { BODY, findJoint, headOf, shoulderOf, standing } from "../../shared/pose";
import type { Point, Pose } from "../../shared/pose";
import { StickMan } from "../../shared/StickMan";
import { COLORS, FONT } from "../../shared/theme";
import { beatLength } from "../../shared/timing";
import { script } from "./script";

// The frame of a beat, counted from the start of a scene. Half beats are fine too: beat(1.5)
export const beat = (number: number) => Math.round(number * beatLength(script.bpm ?? 80));

// The colours of the two sides of the door.
export const SIDES = {
  pink: "#F48FBA", // her glow
  warm: "#F0B35E", // her light
  cold: "#86A8FF", // the light of his phone
};

// A soft round light.
export const Glow: FC<{ x: number; y: number; size: number; color: string; strength?: number }> = ({ x, y, size, color, strength = 0.5 }) => {
  const id = `soft-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={strength} />
        <stop offset="50%" stopColor={color} stopOpacity={strength * 0.38} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={size} fill={`url(#${id})`} />
    </g>
  );
};

// ---------- Her, from the side ----------

type HerProps = { pose: Pose; x: number; y: number; size?: number; facing?: number; frame?: number; glow?: number; holding?: ReactNode };

// A stick person with a hair bun and a soft pink glow. "glow" gets smaller when she gives up.
export const Her: FC<HerProps> = ({ pose, x, y, size = 1.5, facing = 1, glow = 1, ...rest }) => {
  const head = headOf(pose);
  const tilt = pose.lean + pose.head;
  return (
    <g>
      <Glow x={x + head.x * size * facing} y={y + (head.y + 110) * size} size={330 * size} color={SIDES.pink} strength={0.62 * glow} />
      <g transform={`translate(${x} ${y}) scale(${size * facing} ${size}) translate(${head.x} ${head.y}) rotate(${tilt})`}>
        <Bun x={-34} y={-58} />
      </g>
      <StickMan pose={pose} x={x} y={y} size={size} facing={facing} scarf={false} {...rest} />
    </g>
  );
};

// The bun, with a small pink band. The zero point is the middle of her head.
const Bun: FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`rotate(${(Math.atan2(x, -y) * 180) / Math.PI})`}>
    <circle cy={-Math.hypot(x, y) - 12} r={26} fill={COLORS.line} />
    <path d="M -16 -61 Q 0 -66 16 -61" stroke={SIDES.pink} strokeWidth={12} strokeLinecap="round" fill="none" />
  </g>
);

// She leans forward and points up at something. "reach" goes from 0 to 1.
export const pointing = (frame: number, reach: number, lean = 12): Pose => {
  const calm = standing(frame, 2 + reach * (lean - 2), 4 - reach * 10);
  const shoulder = shoulderOf(calm);
  const rest = calm.hands[0];
  return { ...calm, hands: [{ x: rest.x + (shoulder.x + 132 - rest.x) * reach, y: rest.y + (shoulder.y - 52 - rest.y) * reach }, calm.hands[1]] };
};

// ---------- Both of them, from the front ----------

const SHOULDER = -BODY.torso; // counted from the hip

// "sit" goes from 0 (stands) to 1 (sits on a step). The zero point is the ground under the feet.
export const FrontFigure: FC<{
  x: number; y: number; size?: number; who: "him" | "her";
  sit?: number;
  hands?: [Point, Point]; // counted from the shoulders: the hand on the right side of the picture, then the left one
  lean?: number; tilt?: number; // the body and the head, in degrees
  walk?: number; // the feet go up and down
  glow?: number; wind?: number; frame?: number;
}> = ({ x, y, size = 1.5, who, sit = 0, hands = [{ x: 40, y: 128 }, { x: -40, y: 128 }], lean = 0, tilt = 0, walk = 0, glow = 1, wind = 0, frame = 0 }) => {
  const hip = -198 + sit * 110;
  const wave = Math.sin(frame / 4) * 9 * wind;
  return (
    <g>
      {who === "her" ? <Glow x={x} y={y + (hip - 110) * size} size={330 * size} color={SIDES.pink} strength={0.62 * glow} /> : null}
      <g transform={`translate(${x} ${y}) scale(${size})`} stroke={COLORS.line} strokeWidth={BODY.line} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {[1, -1].map((side) => {
          const lift = Math.max(Math.sin(walk + (side > 0 ? 0 : Math.PI)), 0) * 34;
          const foot = { x: side * (25 + sit * 17), y: -10 - lift };
          const knee = { x: side * (12 + sit * 32), y: -104 - lift * 0.8 + sit * 4 };
          return <path key={side} d={`M 0 ${hip} L ${knee.x} ${knee.y} L ${foot.x} ${foot.y} h ${side * 15}`} />;
        })}
        <g transform={`translate(0 ${hip}) rotate(${lean})`}>
          <path d={`M 0 0 V ${SHOULDER - 14}`} />
          <g transform={`rotate(${tilt} 0 ${SHOULDER}) translate(0 ${SHOULDER - BODY.head - 24})`}>
            {who === "her" ? <g stroke="none"><Bun x={0} y={-69} /></g> : null}
            <circle r={BODY.head} fill={COLORS.inside} strokeWidth={BODY.line - 4} />
          </g>
          {who === "him" ? (
            <g stroke={COLORS.scarf}>
              <path d={`M -14 ${SHOULDER - 11} Q ${-34 - wind * 20} ${SHOULDER - 3 - wind * 16} ${-38 - wind * 62} ${SHOULDER + 32 - wind * 62 + wave}`} strokeWidth={20} />
              <path d={`M -23 ${SHOULDER - 17} Q 0 ${SHOULDER - 5} 23 ${SHOULDER - 17}`} strokeWidth={24} />
            </g>
          ) : null}
          {hands.map((hand, i) => {
            const side = i === 0 ? 1 : -1;
            const start = { x: side * 5, y: SHOULDER + 14 };
            const { joint, end } = findJoint(start, { x: hand.x, y: SHOULDER + hand.y }, BODY.arm, side as 1 | -1);
            return <path key={i} d={`M ${start.x} ${start.y} L ${joint.x} ${joint.y} L ${end.x} ${end.y}`} />;
          })}
        </g>
      </g>
    </g>
  );
};

// ---------- The bird ----------

// A small blue bird that looks to the right. (x, y) is the point under its feet.
export const Bird: FC<{ x: number; y: number; size?: number; facing?: number; flap?: number; nod?: number }> = ({ x, y, size = 1, facing = 1, flap = 0, nod = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${size * facing} ${size})`} strokeLinecap="round" strokeLinejoin="round">
    {flap === 0 ? <path d="M -4 -20 V -2 M 12 -20 V -2 M -8 -2 H 6 M 8 -2 H 22" stroke={COLORS.dawn} strokeWidth={6} fill="none" /> : null}
    <path d="M -28 -46 L -84 -66 L -76 -40 L -30 -30 Z" fill="#2C8FD6" />
    <path d="M -38 -44 Q -28 -80 10 -80 Q 46 -76 46 -48 Q 42 -14 6 -14 Q -26 -16 -38 -44 Z" fill={COLORS.water} />
    <path d="M 0 -18 Q 38 -18 42 -46 Q 22 -48 8 -36 Q -2 -28 0 -18 Z" fill="#CBEAFF" />
    <g transform={`rotate(${nod} 20 -60)`}>
      <path d="M 54 -86 L 80 -76 L 54 -68 Z" fill={COLORS.dawn} />
      <circle cx={34} cy={-80} r={27} fill={COLORS.water} />
      <circle cx={42} cy={-84} r={5.5} fill={COLORS.background} />
    </g>
    <path transform={`rotate(${-flap * 75} 0 -60)`} d="M 14 -60 Q -6 -72 -24 -58 Q -44 -46 -60 -42 Q -34 -22 -8 -30 Q 12 -38 14 -60 Z" fill="#2C8FD6" />
  </g>
);

// ---------- Small things ----------

// A plate with warm food. "warm" is 1 when it is fresh, and 0 when it is cold.
export const Plate: FC<{ x: number; y: number; size?: number; warm?: number; frame?: number }> = ({ x, y, size = 1, warm = 0, frame = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} strokeLinecap="round">
    <ellipse cy={10} rx={84} ry={15} fill={COLORS.background} opacity={0.45} />
    <ellipse rx={88} ry={19} fill={warm > 0.3 ? COLORS.line : "#AEB9D8"} />
    <ellipse cy={-4} rx={66} ry={11} fill={warm > 0.3 ? "#D9D2C0" : "#8592BC"} />
    {[false, true].map((fresh) => (
      <g key={String(fresh)} opacity={fresh ? warm : 1}>
        <path d="M -52 -4 Q -44 -44 -8 -42 Q 20 -42 24 -4 Z" fill={fresh ? COLORS.morning : "#7686B4"} />
        <path d="M 2 -4 Q 6 -32 32 -30 Q 56 -26 54 -4 Z" fill={fresh ? "#D9824A" : "#56669A"} />
        <path d="M -20 -44 q 4 -16 18 -18 q 0 14 -18 18" fill={fresh ? "#6FB07A" : "#62749F"} />
      </g>
    ))}
    {[-26, 4, 34].map((place, i) => (
      <path key={place} opacity={0.6 * warm} fill="none" stroke={COLORS.line} strokeWidth={7}
        d={`M ${place} -66 q ${Math.sin(frame / 9 + i) * 16} -20 0 -38 q ${-Math.sin(frame / 9 + i) * 16} -20 0 -38`} />
    ))}
  </g>
);

// A small paper note with a drawing of the bird.
export const Note: FC<{ x: number; y: number; size?: number; tilt?: number; flat?: number }> = ({ x, y, size = 1, tilt = 0, flat = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size} ${size * flat}) rotate(${tilt})`} strokeLinecap="round">
    <path d="M -46 -32 H 46 V 32 H -46 Z" fill={COLORS.line} stroke={COLORS.quiet} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -32 -14 H 2 M -32 2 H -4 M -32 18 H 6" stroke={COLORS.quiet} strokeWidth={6} />
    <path d="M 24 12 C 2 -4 14 -18 24 -6 C 34 -18 46 -4 24 12 Z" fill={SIDES.pink} />
  </g>
);

// His phone from the side, with the light on his face.
export const HandPhone: FC<{ tilt?: number }> = ({ tilt = -24 }) => (
  <g transform={`rotate(${tilt})`}>
    <rect x={-8} y={-50} width={17} height={78} rx={7} fill={COLORS.background} stroke={COLORS.line} strokeWidth={6} />
    <path d="M -11 -40 V 18" stroke={SIDES.cold} strokeWidth={9} strokeLinecap="round" />
  </g>
);

// A big word that comes in softly: it fades in and rises a little.
export const SoftWord: FC<{ text: string; x?: number; y: number; frame: number; start: number; end?: number; size: number; color?: string }> = ({
  text, x = 540, y, frame, start, end = Infinity, size, color = COLORS.line,
}) => {
  if (frame < start || frame > end + 8) return null;
  const come = settle(frame, start);
  return (
    <text transform={`translate(${x} ${y + (1 - come) * 34}) scale(${0.94 + come * 0.06})`} opacity={Math.min(come * 1.3, 1) * (end === Infinity ? 1 : move(frame, end, end + 8, 1, 0))}
      textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color} stroke={COLORS.background} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">
      {text}
    </text>
  );
};

// The blue question mark of the channel turns into a heart. "love" goes from 0 to 1.
export const QuestionHeart: FC<{ x: number; y: number; size?: number; love: number }> = ({ x, y, size = 1, love }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <Glow x={0} y={0} size={170} color={love > 0.5 ? SIDES.pink : COLORS.water} strength={0.45 * Math.abs(love * 2 - 1)} />
    {love < 0.5 ? (
      // It turns around like a coin, and the other side is the heart.
      <text transform={`scale(${1 - love * 2} 1)`} y={62} textAnchor="middle" fontFamily={FONT} fontSize={180} fill={COLORS.water}
        stroke={COLORS.background} strokeWidth={20} strokeLinejoin="round" paintOrder="stroke">?</text>
    ) : (
      <path transform={`scale(${love * 2 - 1} 1)`} d="M 0 58 C -96 -8 -62 -76 -24 -66 C -10 -62 0 -50 0 -38 C 0 -50 10 -62 24 -66 C 62 -76 96 -8 0 58 Z"
        fill={SIDES.pink} stroke={COLORS.background} strokeWidth={18} strokeLinejoin="round" paintOrder="stroke" />
    )}
  </g>
);

// Mixes two colours of light: a soft cold and a soft warm cover over the whole picture.
export const Tint: FC<{ color: string; strength: number }> = ({ color, strength }) =>
  strength <= 0 ? null : <rect x={-2000} y={-2000} width={5000} height={6000} fill={color} opacity={strength} />;

