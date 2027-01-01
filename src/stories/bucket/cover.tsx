// The cover of "The Bucket". The camera lies on the ground:
// the leaking bucket is huge, and he is small and far away. He points at the road.
import type { FC } from "react";
import { holeOf, StandingBucket } from "../../shared/Bucket";
import { Edge } from "../../shared/Cover";
import type { CoverInfo } from "../../shared/Cover";
import type { Pose } from "../../shared/pose";
import { StickMan } from "../../shared/StickMan";
import { COLORS } from "../../shared/theme";
import { Drop } from "../../shared/Water";

const HORIZON = 985;
const BUCKET = { x: 668, y: 1172, size: 4.55 };
const hole = holeOf(BUCKET.x, BUCKET.y, BUCKET.size);

// Angry: he leans forward, one arm points straight down at the road, the other one is a fist in the air.
const ANGRY: Pose = {
  hip: { x: -6, y: -186 },
  lean: 20,
  head: 8,
  feet: [
    { x: 52, y: 0 },
    { x: -52, y: 0 },
  ],
  hands: [
    { x: 122, y: -178 },
    { x: -62, y: -388 },
  ],
};

const Picture: FC = () => (
  <g>
    {/* Hills, ground, and a road that comes towards us */}
    <path d={`M -20 ${HORIZON} V 900 Q 130 800 290 890 T 620 870 T 1100 880 V ${HORIZON} Z`} fill={COLORS.far} />
    <rect y={HORIZON} width={1080} height={940} fill={COLORS.inside} />
    <path d={`M 330 ${HORIZON} L -210 1500 H 760 L 372 ${HORIZON} Z`} fill={COLORS.near} stroke={COLORS.line} strokeWidth={9} strokeLinejoin="round" />
    {/* The line in the middle gets thicker when it comes closer. */}
    {[[1000, 1018, 4], [1040, 1074, 8], [1112, 1168, 13], [1226, 1310, 20]].map(([from, to, thick]) => {
      // The middle of the road at a height
      const middle = (y: number) => 351 - (y - HORIZON) * 0.147;
      return <path key={from} d={`M ${middle(from)} ${from} L ${middle(to)} ${to}`} stroke={COLORS.morning} strokeWidth={thick} />;
    })}
    <path d={`M 0 ${HORIZON} H 1080`} stroke={COLORS.line} strokeWidth={6} opacity={0.5} />

    {/* He is far away. */}
    <Edge size={5}>
      <StickMan pose={ANGRY} x={158} y={1060} size={0.84} frame={6} wind={0.7} />
      {/* Angry lines above his head */}
      <g stroke={COLORS.line} strokeWidth={13} strokeLinecap="round">
        <path d="M 180 640 L 168 592 M 232 634 L 240 586 M 274 662 L 298 630" />
      </g>
    </Edge>

    {/* The water on the ground */}
    <ellipse cx={716} cy={1206} rx={285} ry={42} fill={COLORS.water} />
    <ellipse cx={690} cy={1198} rx={150} ry={9} fill="#BFE5FF" opacity={0.8} />
    {/* The huge bucket */}
    <Edge size={14}>
      <StandingBucket x={BUCKET.x} y={BUCKET.y} size={BUCKET.size} level={0.62} frame={4} hole={1.25} handle={0.95} />
    </Edge>
    {/* The water shoots out of the hole. */}
    <path d={`M ${hole.x} ${hole.y} C ${hole.x + 36} ${hole.y - 4} ${hole.x + 84} ${hole.y + 50} ${hole.x + 92} 1212`} fill="none" stroke={COLORS.water} strokeWidth={40} strokeLinecap="round" />
    <path d={`M ${hole.x + 6} ${hole.y - 6} C ${hole.x + 36} ${hole.y - 6} ${hole.x + 78} ${hole.y + 50} ${hole.x + 86} 1196`} fill="none" stroke="#BFE5FF" strokeWidth={8} strokeLinecap="round" />
    <Drop x={hole.x + 158} y={1120} size={1.3} />
    <Drop x={hole.x + 30} y={1150} size={1} />
  </g>
);

export const cover: CoverInfo = {
  title: ["HE BLAMED", "THE ROAD"],
  topic: "habits",
  glow: { x: 600, y: 760, size: 880 },
  Picture,
};
