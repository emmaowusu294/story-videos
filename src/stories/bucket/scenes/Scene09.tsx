// Scene 9: "You said yes to a favour you didn't want to do. There went your Sunday."
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle, sway } from "../../../shared/motion";
import { blend, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import { drips } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { GROUND } from "../../../shared/theme";
import { CalendarPage } from "../../../shared/props/CalendarPage";
import { SpeechBubble } from "../../../shared/props/SpeechBubble";
import { Puddle } from "../../../shared/Water";

export const Scene09: FC<SceneProps> = (props) =>
  props.frame < props.at(11) ? <SayingYes {...props} /> : <LostSunday {...props} />;

// A friend asks, and he says yes too quickly.
const SayingYes: FC<SceneProps> = ({ frame, at }) => {
  const yes = settle(frame, at(1));
  const regret = settle(frame, at(6));
  const wave: Pose = {
    ...standing(frame, 0, 0),
    hands: [{ x: 84, y: -400 + sway(frame, 0.5, 10) }, { x: -30, y: -184 }],
  };
  const sorry: Pose = { ...standing(frame, 12, 34) };
  const asking: Pose = {
    ...standing(frame + 20, 6, 4),
    hands: [{ x: 96, y: -280 + sway(frame, 0.9, 8) }, { x: 84, y: -254 }],
  };
  return (
    <Camera zoom={move(frame, 0, at(11), 1, 1.08)} x={530} y={930} glow={{ x: 540, y: 850, size: 640 }}>
      <Floor />
      <StickMan pose={blend(blend(standing(frame), wave, yes), sorry, regret)} x={310} y={GROUND} size={1.3} frame={frame} />
      {/* The friend has no scarf. */}
      <StickMan pose={asking} x={770} y={GROUND} size={1.25} facing={-1} frame={frame} scarf={false} />
      {frame >= at(1) ? (
        <SpeechBubble x={300} y={552} width={640} text="sure, no problem" scale={pop(frame, at(1))} />
      ) : null}
    </Camera>
  );
};

// His Sunday melts and drips away.
const LostSunday: FC<SceneProps> = ({ frame, at, length }) => {
  const start = at(11);
  return (
    <Camera zoom={move(frame, start, length, 1, 1.05)} y={940} glow={{ x: 540, y: 780, size: 680 }}>
      <Floor />
      <Puddle x={540} y={GROUND + 14} width={move(frame, at(12), length + 10, 0, 330)} />
      {/* Nothing may fall through the floor. */}
      <clipPath id="sunday-floor">
        <rect x={-500} y={-500} width={2080} height={500 + GROUND + 12} />
      </clipPath>
      <g clipPath="url(#sunday-floor)">
      <CalendarPage
        x={540}
        y={740}
        width={580}
        height={600}
        text="SUNDAY"
        textSize={112}
        melt={move(frame, at(12), length + 16, 0.02, 0.95)}
        frame={frame}
        scale={0.8 + 0.2 * pop(frame, start)}
        tilt={-2}
      />
      </g>
    </Camera>
  );
};

// A slow drip while he says yes. Faster drips when Sunday melts.
export const sounds09: SceneSounds = ({ at, length }) => [
  ...drips({ y: 900, floor: GROUND, start: 0, every: 32 }, 0, at(11), 0.08),
  ...drips({ y: 900, floor: GROUND, start: at(11) - 18, every: 12 }, at(11), length, 0.1),
];
