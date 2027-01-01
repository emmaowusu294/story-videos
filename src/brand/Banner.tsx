// The banner for the channel "Oddly Human": a long road at night,
// our stick man on the left, and three people with odd habits on the right.
// Only the middle third of the height is always visible (from 360 to 720),
// and the centre stays calm, because TikTok puts the photo and name there.
import type { FC } from "react";
import { walking, WALK_CYCLE } from "../shared/pose";
import { Hills, Moon, Road } from "../shared/Scenery";
import { StickMan } from "../shared/StickMan";
import { COLORS, GROUND } from "../shared/theme";
import { GlowPicture } from "./Glow";
import { HidingPerson, PhonePerson, UmbrellaPerson } from "./Strangers";

const ROAD_Y = 682; // the height of the road in this picture
const PEOPLE = 0.56; // the size of the three people

export const Banner: FC = () => (
  <GlowPicture width={1920} height={1080} glow={{ x: 960, y: 560, size: 1050, strength: 0.6 }}>
    {/* Below the road it is completely dark. */}
    <rect y={ROAD_Y} width={1920} height={1080 - ROAD_Y} fill={COLORS.background} />

    {/* The road from the videos, moved up and to the right to fill the banner. */}
    <g transform={`translate(400 ${ROAD_Y - GROUND})`}>
      <Hills distance={2350} />
      <Road distance={60} />
    </g>
    <Moon x={130} y={418} size={28} />

    <StickMan pose={walking(WALK_CYCLE * 0.06, { carrying: false })} x={330} y={ROAD_Y} size={0.6} frame={8} wind={0.55} />

    <HidingPerson x={1240} y={ROAD_Y} size={PEOPLE} lampY={392} />
    <UmbrellaPerson x={1485} y={ROAD_Y} size={PEOPLE} />
    <PhonePerson x={1760} y={ROAD_Y} size={PEOPLE} />
  </GlowPicture>
);
