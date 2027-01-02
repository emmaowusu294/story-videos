// Scene 6: "Researchers watched newlyweds, then checked on them six years later."
// Two people under an arch of flowers, in front of their new door. Then the years fly past.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { chance, move, settle, sway } from "../../../shared/motion";
import { FrontMan } from "../../../shared/FrontMan";
import type { Point } from "../../../shared/pose";
import { CalendarPage } from "../../../shared/props/CalendarPage";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { HEAD_Y } from "../../../shared/town/Crowd";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, Glow, SIDES } from "../parts";

// The important words (we count from 0).
const NEWLYWEDS = 2;
const THEN = 3;
const SIX = 7;

const GROUND = STREET - 6;
const SIZE = 1.36;
const PAGE = { x: 540, y: 430 }; // where the last page stays

export const Scene06: FC<SceneProps> = ({ frame, length, at }) => {
  const last = at(SIX) - 2;
  const view = closer(1 + move(frame, 0, length, 0, 0.05));
  // From the word "then", one page every few frames. The sixth page stays.
  const step = (last - at(THEN)) / 5;
  const near = settle(frame, at(NEWLYWEDS) - 4); // they come closer to each other
  const hold: [Point, Point] = [{ x: 74, y: -236 }, { x: -52, y: -208 }];
  return (
    <>
      <Town view={view} frame={frame} seed={8} lamps={[30, 1060]} moon={{ x: 180, y: 270 }} dark={0.42} />
      <Camera {...view}>
        <Glow x={540} y={880} size={700} color={SIDES.warm} strength={0.42} />
        <Arch frame={frame} />
        <ellipse cx={540} cy={GROUND + 8} rx={330} ry={24} fill={COLORS.background} opacity={0.4} />
        <FrontMan x={398 + near * 22} y={GROUND} size={SIZE} scarf={false} hands={hold} tilt={near * 7 + sway(frame, 1.5, 2)} />
        <FrontMan x={682 - near * 22} y={GROUND} size={SIZE} scarf={false} hands={[{ x: 52, y: -208 }, { x: -74, y: -236 }]} tilt={-near * 7 - sway(frame, 1.5, 2)} />
        {/* A bow tie and a veil, so we see that it is their wedding. */}
        <path transform={`translate(${398 + near * 22} ${GROUND - 342 * SIZE})`} d="M 0 0 L -34 -19 V 19 Z M 0 0 L 34 -19 V 19 Z" fill="#7C93D8" stroke={COLORS.background} strokeWidth={4} strokeLinejoin="round" />
        <g transform={`translate(${682 - near * 22} ${GROUND + HEAD_Y * SIZE}) rotate(${-near * 7}) scale(${SIZE})`} strokeLinecap="round">
          <path d="M -46 -38 Q 0 -84 46 -38 Q 84 30 92 150 Q 66 158 48 140 Q 62 40 40 -18 Q 0 -52 -40 -18 Z" fill={COLORS.line} opacity={0.5} />
          {[-28, 0, 28].map((x) => <circle key={x} cx={x} cy={-56 + Math.abs(x) * 0.35} r={11} fill={SIDES.pink} />)}
        </g>
        {/* The researchers look at them through a big glass. */}
        <Lens x={1010 - move(frame, 0, at(THEN), 0, 560)} y={800 + sway(frame, 2, 14)} gone={move(frame, at(THEN), at(THEN) + 12, 0, 1)} />
      </Camera>
      <Camera>
        {[1, 2, 3, 4, 5].map((year, i) => {
          const way = (frame - at(THEN) - i * step + 4) / 24;
          if (way < 0 || way > 1) return null;
          return <CalendarPage key={year} x={1290 - way * 1500} y={560 - Math.sin(way * Math.PI) * 190 + i * 24} width={290} height={320} text={String(year)} textSize={190} tilt={14 - way * 34} />;
        })}
        {frame >= last - 6 ? (
          <g transform={`translate(${PAGE.x + (1 - settle(frame, last - 6)) * 700} ${PAGE.y}) rotate(${(1 - settle(frame, last - 6)) * 16 - 2})`}>
            <rect x={-176} y={-190} width={372} height={400} rx={26} fill={COLORS.background} opacity={0.35} />
            <CalendarPage x={0} y={0} width={350} height={380} text="" textSize={10} />
            <g fontFamily={FONT} textAnchor="middle" fill={COLORS.background}>
              <text y={88} fontSize={225}>6</text>
              <text y={158} fontSize={66}>YEARS</text>
            </g>
          </g>
        ) : null}
      </Camera>
    </>
  );
};

// The arch with leaves and flowers. Their front door is behind them.
const Arch: FC<{ frame: number }> = ({ frame }) => (
  <g>
    <path d={`M 400 ${GROUND - 8} V 740 Q 400 610 540 610 Q 680 610 680 740 V ${GROUND - 8} Z`} fill="#3B4B84" stroke="#5566A0" strokeWidth={20} />
    <path d={`M 540 620 V ${GROUND - 8}`} stroke="#2C3966" strokeWidth={9} />
    <circle cx={518} cy={980} r={10} fill={COLORS.dawn} />
    <circle cx={562} cy={980} r={10} fill={COLORS.dawn} />
    <path d={`M 190 ${GROUND} V 760 A 350 350 0 0 1 890 760 V ${GROUND}`} fill="none" stroke={NIGHT.stoneEdge} strokeWidth={30} strokeLinecap="round" />
    {Array.from({ length: 41 }, (_, i) => {
      // Places along the arch: up on the left, around, and down on the right.
      const way = i / 40;
      const turn = Math.PI * Math.min(Math.max((way - 0.26) / 0.48, 0), 1);
      const x = 540 - Math.cos(turn) * 350;
      const y = way < 0.26 ? GROUND - (way / 0.26) * (GROUND - 760) : way > 0.74 ? 760 + ((way - 0.74) / 0.26) * (GROUND - 760) : 760 - Math.sin(turn) * 350;
      const color = [SIDES.pink, COLORS.line, "#5E8F7B", COLORS.morning, "#5E8F7B"][i % 5];
      return <circle key={i} cx={x + (chance(i) - 0.5) * 34} cy={y + (chance(i + 60) - 0.5) * 24 + sway(frame, 2.5, 2, i)} r={17 + chance(i + 30) * 14} fill={color} />;
    })}
  </g>
);

const Lens: FC<{ x: number; y: number; gone: number }> = ({ x, y, gone }) =>
  gone >= 1 ? null : (
    <g transform={`translate(${x} ${y + gone * 200})`} opacity={1 - gone} strokeLinecap="round">
      <path d="M 118 118 L 230 236" stroke={COLORS.background} strokeWidth={50} />
      <path d="M 118 118 L 230 236" stroke={NIGHT.stoneEdge} strokeWidth={34} />
      <circle r={160} fill="#BFD6FF" fillOpacity={0.13} stroke={COLORS.line} strokeWidth={20} />
      <path d="M -108 -50 A 120 120 0 0 1 -40 -112" stroke={COLORS.line} strokeWidth={12} fill="none" opacity={0.7} />
    </g>
  );

export const sounds06: SceneSounds = ({ at }) => [
  { sound: "knock", frame: 0, volume: 0.11 },
  { sound: "knock", frame: beat(0.5), volume: 0.1 },
  ...[0, 2, 4].map((n) => ({ sound: "paper" as const, frame: at(THEN) + n * 5, volume: 0.08 })),
  { sound: "paper", frame: at(SIX) - 8, volume: 0.11 },
];
