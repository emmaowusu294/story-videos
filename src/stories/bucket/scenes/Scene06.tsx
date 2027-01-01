// Scene 6: "That's you. You work hard all day, then wonder where it all went."
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, pop, steady } from "../../../shared/motion";
import { blend } from "../../../shared/pose";
import { Floor, Moon, Sun } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import { drips } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT, GROUND } from "../../../shared/theme";
import { Puddle } from "../../../shared/Water";
import { Crate, LeakingBucket, MAN, sitting, Stool } from "../parts";

export const Scene06: FC<SceneProps> = ({ frame, at, length }) => {
  const day = steady(frame, at(2), at(7), 0, 1); // the whole day passes in the window
  const tired = move(frame, at(7), at(8) + 6, 0, 1);
  const type = Math.sin(frame * 1.3) * 5 * (1 - tired);
  const working = sitting(frame, 0.45, [
    { x: 138, y: -222 + type },
    { x: 122, y: -222 - type },
  ]);
  // His hand holds his heavy head.
  const wondering = sitting(frame, 1, [
    { x: 128, y: -262 },
    { x: 126, y: -218 },
  ]);
  const man = 395;
  return (
    <Camera zoom={move(frame, 0, length, 1, 1.08)} x={540} y={940} glow={{ x: 560, y: 820, size: 640 }}>
      {/* Window: the sun goes down and the moon comes up. */}
      <clipPath id="window">
        <rect x={600} y={370} width={270} height={270} rx={18} />
      </clipPath>
      <rect x={600} y={370} width={270} height={270} rx={18} fill={COLORS.inside} />
      <g clipPath="url(#window)">
        <Sun x={640 + day * 120} y={450 + day * day * 330} size={38} />
        <Moon x={735} y={760 - move(frame, at(5), at(7), 0, 260)} />
      </g>
      <rect x={600} y={370} width={270} height={270} rx={18} fill="none" stroke={COLORS.line} strokeWidth={11} />
      <path d="M 735 370 V 640" stroke={COLORS.line} strokeWidth={7} opacity={0.5} />

      <Floor />
      <Puddle x={205} y={GROUND + 14} width={move(frame, 0, length, 46, 105)} />
      <Crate x={190} y={1066} width={150} height={GROUND - 1071} />
      <LeakingBucket x={190} y={1062} size={0.95} floor={GROUND} frame={frame} level={steady(frame, 0, length, 0.72, 0.3)} every={20} />

      <Stool x={man - 8} top={GROUND - 122 * MAN} />
      <StickMan pose={blend(working, wondering, tired)} x={man} y={GROUND} frame={frame} wind={0} />

      {/* Desk, laptop and a pile of paper that grows */}
      <g stroke={COLORS.line} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M 590 900 V ${GROUND - 8} M 860 900 V ${GROUND - 8}`} strokeWidth={14} />
        <path d="M 520 896 H 900" strokeWidth={22} />
        <path d="M 610 876 H 712 L 748 760" strokeWidth={13} fill="none" />
      </g>
      {[0, 1, 2, 3, 4].map((n) => {
        const start = at(2) + n * 6;
        return frame >= start ? (
          <rect
            key={n}
            x={790 + (n % 2) * 7}
            y={862 - n * 19 - (1 - pop(frame, start)) * 70}
            width={92}
            height={14}
            rx={5}
            fill={n % 2 ? COLORS.quiet : COLORS.line}
          />
        ) : null;
      })}
      {frame >= at(8) ? (
        <text
          transform={`translate(430 600) rotate(-8) scale(${pop(frame, at(8))})`}
          textAnchor="middle"
          fontFamily={FONT}
          fontSize={170}
          fill={COLORS.line}
        >
          ?
        </text>
      ) : null}
    </Camera>
  );
};

export const sounds06: SceneSounds = ({ length }) =>
  drips({ y: 1046, floor: GROUND, start: -60, every: 20 }, 0, length, 0.1);
