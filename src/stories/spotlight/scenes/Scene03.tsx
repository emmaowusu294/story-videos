// Scene 3: "It feels like there's a light on you. Everywhere you go."
// A spotlight slams on. He runs left, he runs right, he hides behind a lamp post.
// The light finds him every time, exactly on the beat.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst, ImpactRing } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { FrontMan } from "../../../shared/FrontMan";
import { move, pop, steady } from "../../../shared/motion";
import { blend, standing, WALK_CYCLE, walking } from "../../../shared/pose";
import { footsteps } from "../../../shared/Sounds";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS } from "../../../shared/theme";
import { NIGHT } from "../../../shared/town/colors";
import { Spotlight } from "../../../shared/town/Spotlight";
import { StreetLamp } from "../../../shared/town/StreetLamp";
import { closer, STREET, Town } from "../../../shared/town/Town";
import { beat, BIG } from "../parts";

const ON = 2; // the beat when the light slams on (the word "light")
const POST = 900; // the lamp post

// Every run: when it starts and ends (in beats), and where it goes.
const RUNS = [
  { from: 2.35, to: 2.95, a: 540, b: 210 },
  { from: 3.3, to: 3.95, a: 210, b: 640 },
  { from: 4.3, to: 4.95, a: 640, b: POST },
];
// The light arrives a little later than he does: on beat 3, on beat 4 and on beat 6.
const FOLLOW = [3, 4, 6];
const HITS = [ON, ...FOLLOW].map(beat);

const manAt = (frame: number) => RUNS.reduce((x, run) => x + steady(frame, beat(run.from), beat(run.to), 0, run.b - run.a), 540);
const ranAt = (frame: number) => RUNS.reduce((sum, run) => sum + steady(frame, beat(run.from), beat(run.to), 0, Math.abs(run.b - run.a)), 0) / BIG;
const lightAt = (frame: number) => RUNS.reduce((x, run, i) => x + move(frame, beat(FOLLOW[i]) - 6, beat(FOLLOW[i]), 0, run.b - run.a), 540);

export const Scene03: FC<SceneProps> = ({ frame }) => {
  const on = frame >= beat(ON);
  const man = manAt(frame);
  const light = lightAt(frame);
  const run = RUNS.findIndex((r) => frame >= beat(r.from) - 1 && frame < beat(r.to) + 1);
  const hidden = frame >= beat(RUNS[2].to) + 1;
  const found = frame >= beat(FOLLOW[2]);

  const bump = shake(frame, HITS.map((hit, i) => [hit, i === 0 ? 30 : 15]));
  const near = closer(1 + punch(frame, [HITS[0]], 0.11) + punch(frame, HITS.slice(1), 0.06));
  // The camera follows him, but not the whole way.
  const view = { ...near, x: 540 + (man - 540) * 0.5 + bump.x, y: near.y + bump.y, tilt: bump.tilt };

  // Before the light: he looks up, because something clicks above him.
  const wonder = move(frame, beat(1), beat(1) + 5, 0, 1);
  // Under the light: he holds up his hands and ducks.
  const shock = on ? pop(frame, beat(ON)) : 0;
  const facing = run === 0 ? -1 : 1;
  const still = blend(standing(frame, 2, 2 - wonder * 24), {
    hip: { x: -14, y: -166 }, lean: 9, head: -10,
    feet: [{ x: 48, y: 0 }, { x: -48, y: 0 }],
    hands: [{ x: 128, y: -398 }, { x: -66, y: -412 }],
  }, shock);
  const panic = walking(ranAt(frame), { carrying: false, lean: 17, swing: 75 });

  return (
    <>
      <Town view={view} frame={frame} seed={7} lamps={[-330, 250]} dark={on ? 0.42 : 0} moon={{ x: 790, y: 300 }} />
      <Camera {...view}>
        {/* The lamp comes down from the sky, and then it slams on. */}
        <Spotlight x={light} y={STREET + 6} from={{ x: 540 + (light - 540) * 0.55, y: 130 - (1 - pop(frame, beat(0.75))) * 420 }} width={580} on={on ? 1 : 0} bright={1.35} />
        {HITS.map((hit, i) => (
          <g key={i}>
            <ImpactRing x={[540, 210, 640, POST][i]} y={STREET + 6} frame={frame} start={hit} size={430} flat={0.17} color={NIGHT.lamp} />
            <Burst x={[540, 210, 640, POST][i]} y={STREET} frame={frame} start={hit} up count={12} speed={20} size={11} color={COLORS.scarf} seed={i + 2} />
          </g>
        ))}
        {run >= 0 && !hidden ? <Wind x={man - facing * 190} facing={facing} /> : null}
        {hidden ? (
          // He makes himself as thin as the post. After the light finds him, he shivers.
          <FrontMan x={POST + (found ? Math.sin(frame * 2.5) * 6 : 0)} y={STREET} size={BIG}
            hands={found ? [{ x: 52, y: -424 }, { x: -52, y: -424 }] : [{ x: 24, y: -182 }, { x: -24, y: -182 }]}
            tilt={found ? 0 : move(frame, beat(5.3), beat(5.45), 0, 15) * move(frame, beat(5.75), beat(5.85), 1, 0)} />
        ) : (
          <StickMan pose={run >= 0 ? panic : still} x={man} y={STREET} size={BIG} facing={facing} frame={frame * (run >= 0 ? 2 : 1)}
            wind={run >= 0 ? 1.3 : 0.3} elbows={shock > 0.5 && run < 0 ? 1 : -1} />
        )}
        {/* The post is in front of him, but it is much too thin. */}
        <StreetLamp x={POST} y={STREET + 10} size={1.72} bright={on ? 0.25 : 0.7} />
        {frame >= beat(1) && frame < beat(ON) ? <Click frame={frame - beat(1)} /> : null}
      </Camera>
    </>
  );
};

// Lines of wind behind him
const Wind: FC<{ x: number; facing: number }> = ({ x, facing }) => (
  <g stroke={COLORS.line} strokeWidth={12} strokeLinecap="round" opacity={0.5}>
    {[560, 760, 960, 1130].map((y, i) => <path key={y} d={`M ${x} ${y} h ${-facing * (90 + (i % 2) * 70)}`} />)}
  </g>
);

// Small lines next to the lamp: "click"
const Click: FC<{ frame: number }> = ({ frame }) => (
  <g stroke={NIGHT.lamp} strokeWidth={12} strokeLinecap="round" transform={`translate(540 120) scale(${pop(frame, 0)})`}>
    <path d="M -95 20 L -140 42 M 95 20 L 140 42 M -88 -36 L -132 -56 M 88 -36 L 132 -56" />
  </g>
);

export const sounds03: SceneSounds = () => [
  { sound: "whoosh", frame: beat(0.75) - 3, volume: 0.2 },
  { sound: "key-2", frame: beat(1), volume: 0.3 },
  { sound: "slam", frame: HITS[0], volume: 0.24 },
  ...RUNS.flatMap((run) => footsteps((frame) => ranAt(frame) / WALK_CYCLE, beat(run.from), beat(run.to), 0.22)),
  ...HITS.slice(1).map((frame) => ({ sound: "thud" as const, frame, volume: 0.32 })),
  ...FOLLOW.map((n) => ({ sound: "whoosh" as const, frame: beat(n) - 6, volume: 0.18 })),
];
