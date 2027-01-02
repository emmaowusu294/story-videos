// His room. The door stands between the two people:
// on the left he sits in cold blue light, and on the right she stands in warm light.
import { useId } from "react";
import type { FC, ReactNode } from "react";
import { Camera } from "../../shared/Camera";
import { move } from "../../shared/motion";
import { headOf, shoulderOf } from "../../shared/pose";
import type { Pose } from "../../shared/pose";
import { StickMan } from "../../shared/StickMan";
import { COLORS } from "../../shared/theme";
import { NIGHT } from "../../shared/town/colors";
import { Rooftops, Sky } from "../../shared/town/Town";
import type { View } from "../../shared/town/Town";
import { Glow, HandPhone, Note, Plate, SIDES } from "./parts";

export const FLOOR = 1230; // where the wall ends
export const FRONT = 1318; // the floor under his feet, closer to us
export const DOOR = { x: 590, width: 350, top: 410 };
export const SEAT = { x: 330, y: 1090 }; // where he sits
export const SILL = { x: 285, y: 566 }; // where the bird sits

// The open door. "open" is the angle: 0 is closed, 90 points at us.
const Leaf: FC<{ open: number; warm: number }> = ({ open, warm }) => {
  const angle = (open * Math.PI) / 180;
  const near = Math.cos(angle) * DOOR.width;
  const grow = Math.sin(angle); // the edge that is close to us looks taller
  // A point on the door: "a" goes from the hinge to the edge, "b" goes from the top to the bottom.
  const at = (a: number, b: number) => {
    const top = DOOR.top - 55 * grow * a;
    const bottom = FLOOR + 74 * grow * a;
    return `${DOOR.x + near * a} ${top + (bottom - top) * b}`;
  };
  const panel = (a: number, b: number, c: number, d: number) => `M ${at(a, b)} L ${at(c, b)} L ${at(c, d)} L ${at(a, d)} Z`;
  const [knobX, knobY] = at(0.86, 0.54).split(" ").map(Number);
  return (
    <g strokeLinejoin="round">
      <path d={panel(0, 0, 1, 1)} fill="#3B4B84" stroke={NIGHT.roof} strokeWidth={7} />
      {/* Past 90 degrees we see the side that looks at her, and her light is on it. */}
      <path d={panel(0, 0, 1, 1)} fill={SIDES.warm} opacity={open > 90 ? 0.3 * warm : 0.05 * warm} />
      {[[0.06, 0.4], [0.46, 0.94]].map(([b, d]) => (
        <path key={b} d={panel(0.16, b, 0.84, d)} fill="#2C3966" fillOpacity={0.75} stroke="#55679F" strokeWidth={7} />
      ))}
      <path d={`M ${at(1, 0)} L ${at(1, 1)}`} stroke={warm > 0.3 ? SIDES.warm : "#6F82BC"} strokeWidth={10} strokeLinecap="round" opacity={open > 4 ? 0.9 : 0} />
      <circle cx={knobX} cy={knobY} r={14} fill={COLORS.dawn} stroke={NIGHT.roof} strokeWidth={5} />
    </g>
  );
};

export const Home: FC<{
  view?: View;
  open?: number; // how far the door is open, in degrees
  warm?: number; // her light: 1 is strong, 0 is gone
  day?: number; // 0 is night, 1 is day (only in the windows)
  bird?: ReactNode; // on the window
  outside?: ReactNode; // behind the door: her, or nobody
  children?: ReactNode; // in front: him and his things
}> = ({ view = {}, open = 0, warm = 1, day = 0, bird, outside, children }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const right = DOOR.x + DOOR.width;
  const windowShape = `M 140 ${SILL.y} V 360 Q 140 240 285 240 Q 430 240 430 360 V ${SILL.y} Z`;
  return (
    <Camera {...view}>
      <defs>
        <linearGradient id={`wall-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#16214A" />
          <stop offset="50%" stopColor="#223063" />
          <stop offset="100%" stopColor="#2A3060" />
        </linearGradient>
        <radialGradient id={`light-${id}`} gradientUnits="userSpaceOnUse" cx={DOOR.x + 190} cy={820} r={560}>
          <stop offset="0%" stopColor="#CF8B4C" />
          <stop offset="55%" stopColor="#96593C" />
          <stop offset="100%" stopColor="#5A3540" />
        </radialGradient>
        <linearGradient id={`floor-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={SIDES.warm} stopOpacity={0.6} />
          <stop offset="100%" stopColor={SIDES.warm} stopOpacity={0} />
        </linearGradient>
        <clipPath id={`window-${id}`}><path d={windowShape} /></clipPath>
        <clipPath id={`door-${id}`}><rect x={DOOR.x} y={DOOR.top} width={DOOR.width} height={FLOOR - DOOR.top} /></clipPath>
      </defs>

      {/* The wall and the floor */}
      <rect x={-900} y={-900} width={2900} height={900 + FLOOR} fill="#16214A" />
      <rect x={0} y={-900} width={2000} height={900 + FLOOR} fill={`url(#wall-${id})`} />
      <path d={`M -900 1010 H 2000`} stroke={NIGHT.trim} strokeWidth={8} opacity={0.45} />
      {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M ${-900 + i * 145} 1010 V ${FLOOR}`} stroke={NIGHT.trim} strokeWidth={6} opacity={0.25} />)}
      <rect x={-900} y={FLOOR} width={2900} height={1400} fill={NIGHT.road} />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M ${540 + (i - 6) * 170} ${FLOOR} L ${540 + (i - 6) * 330} ${FLOOR + 900}`} stroke={NIGHT.pavement} strokeWidth={8} />
      ))}
      <path d={`M -900 ${FLOOR} H 2000`} stroke={NIGHT.pavementEdge} strokeWidth={14} opacity={0.8} />

      {/* The window with the town */}
      <g clipPath={`url(#window-${id})`}>
        <g transform="translate(20 210) scale(0.44)">
          <Sky moon={{ x: 430, y: 300 }} />
          <Rooftops base={740} />
        </g>
        {day > 0 ? (
          <g opacity={day}>
            <path d={windowShape} fill="#8FB9E8" />
            <g transform="translate(20 210) scale(0.44)" opacity={0.55}><Rooftops base={740} /></g>
            <circle cx={352} cy={330} r={34} fill={COLORS.morning} />
          </g>
        ) : null}
      </g>
      <path d={windowShape} fill="none" stroke={NIGHT.stoneEdge} strokeWidth={14} />
      <path d={`M 285 240 V ${SILL.y} M 140 400 H 430`} stroke={NIGHT.stoneEdge} strokeWidth={8} opacity={0.75} />
      <path d={`M 112 ${SILL.y + 8} H 458`} stroke={NIGHT.stoneEdge} strokeWidth={22} strokeLinecap="round" />
      {/* By day, the whole room is a little lighter. */}
      {day > 0 ? <rect x={-900} y={-900} width={2900} height={3600} fill="#8FB9E8" opacity={day * 0.13} /> : null}
      {bird}

      {/* What we see through the door: the street, and her warm light */}
      <g clipPath={`url(#door-${id})`}>
        <rect x={DOOR.x} y={DOOR.top} width={DOOR.width} height={900} fill={NIGHT.skyLow} />
        <g transform="translate(420 380) scale(0.6)"><Rooftops base={760} seed={4} /></g>
        <rect x={DOOR.x} y={1120} width={DOOR.width} height={200} fill={NIGHT.pavement} />
        <path d={`M ${DOOR.x} 1120 H ${right}`} stroke={NIGHT.pavementEdge} strokeWidth={8} />
        <rect x={DOOR.x} y={DOOR.top} width={DOOR.width} height={900} fill={`url(#light-${id})`} opacity={0.94 * warm} />
        {open > 2 ? outside : null}
      </g>
      <path d={`M ${DOOR.x - 10} ${FLOOR} V ${DOOR.top - 10} H ${right + 10} V ${FLOOR}`} fill="none" stroke="#5566A0" strokeWidth={24} strokeLinejoin="round" />
      {open > 2 ? (
        <>
          <Glow x={DOOR.x + 190} y={820} size={620} color={SIDES.warm} strength={0.26 * warm} />
          {/* Her light falls into the room, but it does not reach him. */}
          <path d={`M ${DOOR.x} ${FLOOR} H ${right} L ${right + 90} ${FLOOR + 330} H ${DOOR.x - 130} Z`} fill={`url(#floor-${id})`} opacity={warm * Math.min(open / 60, 1)} />
        </>
      ) : (
        // The door is closed, but some light comes in under it.
        <path d={`M ${DOOR.x + 8} ${FLOOR + 2} H ${right - 8}`} stroke={SIDES.warm} strokeWidth={12} strokeLinecap="round" opacity={warm} />
      )}
      <Leaf open={open} warm={warm} />
      {children}
    </Camera>
  );
};

// Comes closer, but his feet stay on the same place of the screen. So they never touch the captions.
export const near = (zoom: number, x = 540): Required<View> => ({ x, y: FRONT - (FRONT - 960) / zoom, zoom, tilt: 0 });

// ---------- Him, on his seat ----------

// "up" lifts his head (0 looks at the phone, 1 looks straight ahead).
export const sitting = (frame: number, up = 0): Pose => {
  const breath = Math.sin(frame / 15) * 1.2;
  const base = { hip: { x: 0, y: -140 }, lean: 13 - up * 11, head: 27 - up * 29 + breath };
  const shoulder = shoulderOf(base);
  return {
    ...base,
    feet: [{ x: 112, y: 0 }, { x: 78, y: 0 }],
    hands: [{ x: shoulder.x + 92 - up * 12, y: shoulder.y + 52 + up * 46 }, { x: shoulder.x + 80 - up * 30, y: shoulder.y + 62 + up * 40 }],
  };
};

const SIZE = 1.64;

export const Sitter: FC<{
  frame: number; up?: number; facing?: number; phone?: boolean; lit?: number;
  x?: number;
  finger?: number; // 1: he lifts one finger and means "later"
}> = ({
  frame, up = 0, facing = -1, phone = true, lit = 1, x = SEAT.x, finger = 0,
}) => {
  const rest = sitting(frame, up);
  const shoulder = shoulderOf(rest);
  const far = rest.hands[1];
  const lifted = { x: far.x + (shoulder.x - 122 - far.x) * finger, y: far.y + (shoulder.y - 16 - far.y) * finger };
  const pose: Pose = { ...rest, hands: [rest.hands[0], lifted] };
  const head = headOf(pose);
  // He gets thin for a moment when he turns around.
  const turn = Math.abs(facing) < 0.12 ? 0.12 : facing;
  return (
    <g>
      <Seat x={x} />
      {phone ? <Glow x={x + head.x * SIZE * facing + facing * 46} y={FRONT + (head.y + 50) * SIZE} size={330} color={SIDES.cold} strength={0.62 * lit * move(up, 0, 1, 1, 0.55)} /> : null}
      <g transform={`translate(${x} 0) scale(${turn} 1)`}>
        <StickMan pose={pose} x={0} y={FRONT} size={SIZE} frame={frame} wind={0.1} holding={phone ? <HandPhone tilt={18} /> : null} />
        {finger > 0.05 ? (
          <g transform={`translate(0 ${FRONT}) scale(${SIZE}) translate(${lifted.x} ${lifted.y})`} stroke={COLORS.line} strokeLinecap="round" opacity={Math.min(finger, 1)}>
            <path d="M 0 0 V -48" strokeWidth={13} />
            <circle r={15} fill={COLORS.line} stroke="none" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const Seat: FC<{ x?: number }> = ({ x = SEAT.x }) => (
  <g>
    <ellipse cx={x} cy={FRONT + 4} rx={150} ry={17} fill={COLORS.background} opacity={0.5} />
    <rect x={x - 108} y={SEAT.y + 14} width={216} height={FRONT - SEAT.y - 18} rx={46} fill={NIGHT.stone} stroke={NIGHT.stoneEdge} strokeWidth={10} />
    <path d={`M ${x - 96} ${SEAT.y + 92} Q ${x} ${SEAT.y + 122} ${x + 96} ${SEAT.y + 92}`} stroke={NIGHT.stoneEdge} strokeWidth={8} fill="none" opacity={0.6} />
  </g>
);

// Everything that he did not see. The last plate stands where she left it, in the door.
// "shown" says how many times she was here (4 is everything).
export const Pile: FC<{ shown?: number }> = ({ shown = 4 }) => {
  // Every thing comes down softly.
  const land = (n: number) => {
    const here = Math.min(Math.max(shown - n, 0), 1);
    return { opacity: Math.min(here * 2, 1), transform: `translate(0 ${(1 - here) ** 2 * -46})` };
  };
  return (
    <g>
      {[0, 1, 2].map((n) => <g key={n} {...land(n)}><Plate x={630 + (n % 2) * 12} y={1300 - n * 44} size={0.86} /></g>)}
      <g {...land(0)}><Note x={545} y={1314} size={0.85} tilt={8} flat={0.6} /></g>
      <g {...land(1)}><Note x={728} y={1316} size={0.85} tilt={14} flat={0.6} /></g>
      <g {...land(2)}><Note x={930} y={1314} size={0.85} tilt={12} flat={0.6} /></g>
      <g {...land(3)}>
        <Note x={955} y={1268} size={0.95} tilt={-9} flat={0.6} />
        <Plate x={825} y={1288} size={1.1} />
      </g>
    </g>
  );
};

// Small lines on the closed door when she knocks. "size" gets smaller when she gives up.
export const KnockLines: FC<{ frame: number; knocks: number[]; size?: number; x?: number; y?: number }> = ({
  frame, knocks, size = 1, x = DOOR.x + DOOR.width * 0.52, y = 800,
}) => {
  const age = Math.min(...knocks.map((knock) => (frame >= knock ? frame - knock : Infinity)));
  if (age > 10) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size * (1 + age * 0.03)})`} opacity={1 - age / 11}
      stroke={COLORS.morning} strokeWidth={13} strokeLinecap="round" fill="none">
      <path d="M -62 -46 L -104 -78 M 0 -74 V -126 M 62 -46 L 104 -78 M -74 24 L -122 40 M 74 24 L 122 40" />
    </g>
  );
};
