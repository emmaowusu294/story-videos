// Scene 2: "He fills it to the top. He gets home. It's half empty."
import type { FC } from "react";
import { StandingBucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, steady } from "../../../shared/motion";
import { blend, standing } from "../../../shared/pose";
import { Floor, Hills, Road } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Splash, Stream } from "../../../shared/Water";
import { House, LOOKING_IN, MAN, rimOf } from "../parts";

export const Scene02: FC<SceneProps> = (props) =>
  // A quick cut to his door when we hear "He gets home".
  props.frame < props.at(6) ? <AtTheWell {...props} /> : <AtHome {...props} frame={props.frame} />;

// First part: he pumps water until the bucket is full.
const AtTheWell: FC<SceneProps> = ({ frame, at }) => {
  const level = steady(frame, 0, at(5) + 8, 0.1, 1);
  const size = 1.9;
  const surface = GROUND - 9 - level * 124 * size;
  const pump = Math.sin(frame / 3.6); // the pump handle goes up and down
  const handle = { x: 628, y: 800 + pump * 44 };
  const man = 765;
  const hand = { x: (man - handle.x) / MAN, y: (handle.y - GROUND) / MAN };
  return (
    <Camera zoom={move(frame, 0, at(6), 1, 1.1)} x={500} y={930} glow={{ x: 320, y: 950, size: 620 }}>
      <Hills distance={900} />
      <Road distance={60} />
      <Stream x={300} top={690} bottom={surface} frame={frame} width={30} />
      <StandingBucket x={300} y={GROUND} size={size} level={level} frame={frame} handle={-0.35} />
      <Splash x={300} y={rimOf(GROUND, size) + 10} frame={frame} start={at(5)} count={14} />
      {/* The pump */}
      <g stroke={COLORS.line} strokeLinecap="round" fill="none">
        <path d={`M 480 ${GROUND - 8} V 660`} strokeWidth={46} />
        <path d="M 480 720 H 340 Q 300 720 300 700 V 704" strokeWidth={34} transform="translate(0 -24)" />
        <path d={`M 480 690 L ${handle.x} ${handle.y}`} strokeWidth={16} />
      </g>
      <StickMan
        pose={{ ...standing(0, 10 + pump * 4, 10), hands: [hand, { x: hand.x - 4, y: hand.y + 6 }] }}
        x={man}
        y={GROUND}
        facing={-1}
        frame={frame}
      />
    </Camera>
  );
};

// Second part: he is home and looks into the bucket.
const AtHome: FC<SceneProps> = ({ frame, at, length }) => {
  const cut = at(6);
  const look = move(frame, cut + 8, at(9), 0, 1);
  const size = 1.9;
  const x = 665;
  const full = GROUND - 9 - 124 * size;
  const half = GROUND - 9 - 0.5 * 124 * size;
  const show = pop(frame, at(10)); // the orange marks
  return (
    <Camera zoom={move(frame, cut, length, 1, 1.12)} x={560} y={960} glow={{ x: 620, y: 900, size: 620 }}>
      <Floor />
      <House />
      <StandingBucket x={x} y={GROUND} size={size} level={0.5} reveal={move(frame, at(7), at(9), 0, 1)} frame={frame} handle={-0.35} />
      {frame >= at(10) ? (
        // Orange shows the part that is missing.
        <g stroke={COLORS.leak} strokeWidth={9} strokeLinecap="round" fill="none" opacity={Math.min(1, show)}>
          <path d={`M ${x - 92} ${full + 30} H ${x + 92}`} strokeDasharray="18 20" />
          <path d={`M ${x} ${full + 46} V ${full + 46 + (half - full - 70) * show} m -18 -18 l 18 18 l 18 -18`} />
        </g>
      ) : null}
      <StickMan pose={blend(standing(frame), LOOKING_IN, look)} x={440} y={GROUND} frame={frame} />
    </Camera>
  );
};

// Water runs until the quick cut to his door.
export const sounds02: SceneSounds = ({ at }) => [
  { sound: "pour", frame: 0, volume: 0.13, length: at(6) },
];
