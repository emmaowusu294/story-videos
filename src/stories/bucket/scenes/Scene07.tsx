// Scene 7: "Ten minutes on your phone. It was never ten minutes."
// The clock hands spin, and his time pours out of the phone.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, pop, sway } from "../../../shared/motion";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { Clock } from "../../../shared/props/Clock";
import { Phone } from "../../../shared/props/Phone";
import { Puddle, Splash, Stream } from "../../../shared/Water";
import { sitting, Stool } from "../parts";

export const Scene07: FC<SceneProps> = ({ frame, at, length }) => {
  const size = 1.65;
  const man = 290;
  const phone = { x: 612, y: 815 + sway(frame, 2.5, 4) };
  // Ten slow minutes first. Then hours fly away.
  const minutes = 485 + move(frame, 0, at(5), 0, 10) + move(frame, at(5) - 4, length, 0, 400);
  const pour = move(frame, at(4), at(4) + 14, 0, 1);
  const hand = { x: (phone.x - 52 - man) / size, y: (phone.y + 40 - GROUND) / size };
  return (
    <Camera
      zoom={move(frame, 0, length, 1.02, 1.1)}
      x={540}
      y={930}
      glow={{ x: phone.x - 60, y: phone.y, size: 460 + sway(frame, 0.7, 14), color: "#C9CFEA", strength: 0.36 }}
    >
      <Floor />
      <Clock x={750} y={465} size={135 * pop(frame, 3)} minutes={minutes} />
      <Stool x={man - 8} top={GROUND - 122 * size} />
      <Puddle x={600} y={GROUND + 16} width={move(frame, at(4) + 10, length, 0, 330)} />
      <Stream x={phone.x + 6} top={phone.y + 80} bottom={phone.y + 80 + (GROUND - phone.y - 70) * pour} frame={frame} width={22 + move(frame, at(5), length, 0, 26)} />
      <Splash x={phone.x + 6} y={GROUND} frame={frame} start={at(4) + 13} />
      <Splash x={phone.x + 6} y={GROUND} frame={frame} start={at(8)} count={14} />
      <StickMan pose={sitting(frame, 0.7, [hand, { x: hand.x - 6, y: hand.y + 10 }])} x={man} y={GROUND} size={size} frame={frame} wind={0} />
      <Phone x={phone.x} y={phone.y} size={0.95} tilt={8}>
        {/* Posts that scroll up and up */}
        {[0, 1, 2].map((n) => (
          <rect key={n} x={-28} y={-62 + ((n * 46 - frame * 2.4) % 138 + 138) % 138 - 6} width={56} height={30} rx={6} fill={COLORS.quiet} opacity={0.75} />
        ))}
      </Phone>
    </Camera>
  );
};

// Quiet drips first. Then the water pours out of the phone.
export const sounds07: SceneSounds = ({ at, length }) => [
  { sound: "drip", frame: 8, volume: 0.1 },
  { sound: "pour", frame: at(4) + 8, volume: 0.1, length: length - at(4) - 2 },
];
