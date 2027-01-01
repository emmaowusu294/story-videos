// Scene 8: "You got paid on Friday. By Monday you're checking your balance twice..."
import type { FC } from "react";
import { Bucket } from "../../../shared/Bucket";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle } from "../../../shared/motion";
import { blend, standing } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { Floor } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import { drips } from "../../../shared/Sounds";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT, GROUND } from "../../../shared/theme";
import { CalendarPage } from "../../../shared/props/CalendarPage";
import { Coin } from "../../../shared/props/Coin";
import { Phone } from "../../../shared/props/Phone";
import { LeakingBucket } from "../parts";

export const Scene08: FC<SceneProps> = (props) =>
  props.frame < props.at(5) ? <Payday {...props} /> : <Checking {...props} />;

// Coins drop into the bucket and fall out of the hole.
const Payday: FC<SceneProps> = ({ frame, at }) => {
  const size = 2.1;
  const top = 560;
  const rim = top + 62 * size;
  const hole = { x: 540 + 16 * size, y: top + 166 * size };
  return (
    <Camera zoom={move(frame, 0, at(5), 1, 1.07)} y={940} glow={{ x: 540, y: 820, size: 640 }}>
      <Floor />
      {/* The bucket hangs on a rope. */}
      <path d={`M 540 -400 V ${top + 8}`} stroke={COLORS.quiet} strokeWidth={10} />
      <CalendarPage x={225} y={440} width={170} height={180} text="FRI" textSize={66} scale={pop(frame, at(1))} tilt={-5} />

      {/* Coins on their way in. They go behind the front of the bucket. */}
      {COINS.map((n) => {
        const age = frame - n * 5 + 4;
        const y = 160 + age * age * 1.7;
        return age > 0 && y < rim + 30 ? (
          <Coin key={n} x={540 + ((n * 47) % 110) - 55} y={y} size={30} turn={age / 3} />
        ) : null;
      })}
      <g transform={`translate(540 ${top}) scale(${size})`}>
        <Bucket hole={1} swing={Math.sin(frame / 7) * 1.5}>
          {/* Coins that lie inside, less and less of them */}
          {PILE.map(([x, y], n) => {
            const landed = frame > n * 5 + 15;
            const gone = frame > 52 + n * 3;
            return landed && !gone ? <Coin key={n} x={x} y={y} size={14} /> : null;
          })}
        </Bucket>
      </g>
      {/* Coins that leak out. Lost coins are orange. */}
      {COINS.map((n) => {
        const age = frame - 20 - n * 5;
        if (age < 0) return null;
        const y = Math.min(hole.y + age * age * 1.3, GROUND - 26);
        const roll = Math.max(0, age - 14);
        return (
          <Coin key={n} x={hole.x + roll * (n % 2 ? 9 : -9)} y={y} size={26} turn={age / 4} lost />
        );
      })}
    </Camera>
  );
};

const COINS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const PILE = [[-26, 176], [2, 178], [28, 174], [-14, 154], [16, 152], [0, 132]];

// He looks at his phone, looks away, and looks again.
const Checking: FC<SceneProps> = ({ frame, at, length }) => {
  const first = at(8);
  const second = at(11);
  // 1 = the phone is up, 0 = the phone is down
  const up = settle(frame, first - 6) - settle(frame, second - 12) + settle(frame, second);
  const sad = settle(frame, at(15));
  const checking: Pose = {
    ...standing(frame, 4, 20),
    hands: [{ x: 92, y: -280 }, { x: -34, y: -190 }],
  };
  const away = standing(frame, -3, -8);
  const pose = blend(away, checking, up);
  const big = 0.55 + 0.45 * up;
  const size = 1.5;
  const man = 400;
  return (
    <Camera zoom={move(frame, at(5), length, 1, 1.08)} y={940} glow={{ x: 560, y: 800, size: 640 }}>
      <Floor />
      <CalendarPage x={225} y={400} width={170} height={180} text="MON" textSize={60} scale={pop(frame, at(5) + 1)} tilt={4} />
      <LeakingBucket x={205} y={GROUND} size={1} floor={GROUND + 14} frame={frame} level={0.08} every={34} />
      <StickMan
        pose={{ ...pose, head: pose.head + sad * 16 }}
        x={man}
        y={GROUND}
        size={size}
        frame={frame}
        holding={<Phone x={6} y={-22} size={0.36} tilt={10} />}
      />
      {/* What he sees: the same small number, two times. */}
      <g opacity={Math.min(1, Math.max(0, up * 1.6))} transform={`translate(750 760) scale(${big})`}>
        <Phone x={0} y={0} size={2.1} tilt={4}>
          <rect x={-26} y={-58} width={52} height={8} rx={4} fill={COLORS.quiet} />
          <text y={2} textAnchor="middle" fontFamily={FONT} fontSize={31} fill={COLORS.background}>
            3.20
          </text>
          {/* A nearly empty bar */}
          <rect x={-26} y={22} width={52} height={11} rx={5} fill={COLORS.quiet} opacity={0.5} />
          <rect x={-26} y={22} width={8} height={11} rx={4} fill={COLORS.leak} />
          <rect x={-26} y={46} width={34} height={7} rx={3} fill={COLORS.quiet} opacity={0.6} />
        </Phone>
      </g>
    </Camera>
  );
};

// The drips go on quietly under the whole scene.
export const sounds08: SceneSounds = ({ at, length }) => [
  ...drips({ y: 950, floor: GROUND, start: 0, every: 22 }, 0, at(5), 0.1),
  ...drips({ y: 1165, floor: GROUND + 14, start: -60, every: 34 }, at(5), length, 0.1),
];
