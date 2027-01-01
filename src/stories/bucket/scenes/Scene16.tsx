// Scene 16: "It was never the road."
// He looks back at the road. We hold the picture, then the video ends.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move } from "../../../shared/motion";
import { standing } from "../../../shared/pose";
import { Sun } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { HeldBucket } from "../parts";

const HORIZON = 800;

export const Scene16: FC<SceneProps> = ({ frame, at, length }) => {
  // He turns around to look back.
  const turn = move(frame, at(1), at(3) + 4, 1, -1);
  // Never let him become completely flat in the middle of the turn.
  const facing = Math.abs(turn) < 0.25 ? 0.25 * Math.sign(turn || 1) : turn;
  return (
    <Camera zoom={move(frame, 0, length, 1.1, 1)} y={940} glow={{ x: 330, y: HORIZON - 20, size: 900, color: COLORS.dawn, strength: 0.5 }}>
      <Sun x={330} y={HORIZON - 40} size={95} />
      {/* Hills on the horizon */}
      <path d={`M -500 ${HORIZON + 4} L -500 770 Q -120 640 180 790 Q 330 812 470 780 Q 760 640 1020 750 Q 1300 690 1580 770 V ${HORIZON + 4} Z`} fill={COLORS.far} />
      <rect x={-500} y={HORIZON} width={2080} height={1500} fill={COLORS.inside} />
      <path d={`M -500 ${HORIZON} H 1580`} stroke={COLORS.near} strokeWidth={6} />
      {/* The long road goes back to the sun. */}
      <path d={`M 318 ${HORIZON} C 400 900 150 960 150 1120 C 150 1300 60 1500 -80 2000 L 980 2000 C 860 1500 640 1330 560 1160 C 480 1000 520 900 342 ${HORIZON} Z`} fill={COLORS.near} stroke={COLORS.line} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M 332 ${HORIZON + 14} C 450 900 300 980 350 1140 C 400 1310 420 1500 450 2000`} fill="none" stroke={COLORS.morning} strokeWidth={9} strokeLinecap="round" strokeDasharray="34 34" opacity={0.7} />
      {/* Small plants and a soft shadow keep him on the ground. */}
      <g stroke={COLORS.quiet} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7}>
        {[[870, 985], [915, 1120], [880, 1320]].map(([x, y]) => (
          <path key={x} d={`M ${x} ${y} q -4 -22 -18 -32 M ${x} ${y} v -42 M ${x} ${y} q 4 -22 18 -32`} />
        ))}
      </g>
      <ellipse cx={735} cy={1216} rx={105} ry={15} fill={COLORS.background} opacity={0.8} />
      <StickMan
        pose={standing(frame, 0, 0)}
        x={735}
        y={1215}
        size={1.35}
        facing={facing}
        frame={frame}
        wind={0.45}
        holding={<HeldBucket level={1} frame={frame} patch={1} />}
      />
    </Camera>
  );
};
