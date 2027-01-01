// Parts that only the intro needs, but that more than one scene uses.
import type { FC } from "react";
import { Camera } from "../../shared/Camera";
import { FrontMan } from "../../shared/FrontMan";
import { move, pop, sway } from "../../shared/motion";
import { COLORS, FONT, GROUND, MIDDLE, VIDEO } from "../../shared/theme";
import { beatLength } from "../../shared/timing";
import { script } from "./script";

// The frame of a beat, counted from the start of a scene.
// This works because every scene starts on a beat. Half beats are fine too: beat(1.5)
export const beat = (number: number) => Math.round(number * beatLength(script.bpm ?? 105));

// A digital clock at the top of the screen. It jumps a little when the time changes.
export const DigitalClock: FC<{ time: string; frame: number; changed: number }> = ({ time, frame, changed }) => (
  <svg viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${MIDDLE} 290) scale(${0.85 + 0.15 * pop(frame, changed)})`}>
      <rect x={-165} y={-72} width={330} height={144} rx={34} fill={COLORS.background} stroke={COLORS.line} strokeWidth={11} />
      <text y={36} textAnchor="middle" fontFamily={FONT} fontSize={102} fill={COLORS.line}>
        {time}
      </text>
    </g>
  </svg>
);

// The quiet moment: he stands alone, and a small warm light starts in his chest.
// It begins in scene 4 and goes on in the first beat of scene 5.
// "dive" from 0 to 1 moves the camera into the light.
export const QuietMan: FC<{ frame: number; dive?: number }> = ({ frame, dive = 0 }) => {
  const light = move(frame, beat(0.8), beat(3), 0, 1);
  const chest = { x: MIDDLE, y: GROUND - 300 };
  return (
    <Camera zoom={1 + frame * 0.0025 + dive ** 2 * 5} x={MIDDLE} y={930 + (chest.y - 930) * dive} glow={{ x: MIDDLE, y: 900, size: 460, strength: 0.4 }}>
      <ellipse cx={MIDDLE} cy={GROUND} rx={130} ry={14} fill={COLORS.inside} />
      {/* His head hangs down first. Then he looks up at us. */}
      <FrontMan x={MIDDLE} y={GROUND} size={1.1} nod={move(frame, beat(1), beat(2), 16, 0)} tilt={move(frame, beat(1), beat(2), 9, 0)} />
      <radialGradient id="reason">
        <stop offset="0%" stopColor={COLORS.morning} stopOpacity={0.95} />
        <stop offset="30%" stopColor={COLORS.dawn} stopOpacity={0.5} />
        <stop offset="100%" stopColor={COLORS.dawn} stopOpacity={0} />
      </radialGradient>
      <circle cx={chest.x} cy={chest.y} r={(60 + light * 70 + sway(frame, 1.2, 5)) * light} fill="url(#reason)" />
    </Camera>
  );
};
