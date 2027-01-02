// Puts a whole story together: scenes, movement between scenes, voice and captions.
import { Audio } from "@remotion/media";
import type { FC } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { Sounds } from "./Sounds";
import type { Move, SceneTiming, StoryScene, StoryScript } from "./storyTypes";
import { COLORS, VIDEO } from "./theme";
import { blurFor, WHIP, WhipBlurs, whipShift } from "./effects/WhipPan";
import { planScenes } from "./timing";

// How many frames the camera needs to travel to the next scene.
const TRAVEL = 12;

// Where a scene is while the camera travels.
// Both scenes move together, so it feels like one long camera move.
const shift = (move: Move, progress: number) => {
  if (move === "side") return `translateX(${progress * VIDEO.width}px)`;
  if (move === "down") return `translateY(${progress * VIDEO.height}px)`;
  return undefined;
};

const travel = (frame: number) =>
  interpolate(frame, [0, TRAVEL], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

export type StoryProps = { timings: SceneTiming[] };

export const Story: FC<StoryProps & { script: StoryScript; scenes: StoryScene[] }> = ({
  script,
  scenes,
  timings,
}) => {
  const frame = useCurrentFrame();
  const plans = planScenes(script, timings);

  return (
    <AbsoluteFill style={{ background: COLORS.background, overflow: "hidden" }}>
      <WhipBlurs />

      {/* The pictures */}
      {plans.map(({ start, length, timing }, i) => {
        const { draw: Draw, enter } = scenes[i];
        const leave = scenes[i + 1]?.enter ?? "cut";
        const local = frame - start;
        // A scene stays a little longer when the camera slides away from it.
        const extra = leave === "cut" ? 0 : leave === "whip" ? WHIP : TRAVEL;
        if (local < 0 || local >= length + extra) return null;

        // The whip pan has its own movement and a motion blur.
        if ((enter === "whip" && local < WHIP) || (leave === "whip" && local >= length)) {
          const left = local >= length;
          const age = left ? local - length : local;
          return (
            <AbsoluteFill key={i} style={{ transform: `translateX(${whipShift(age, left)}px)`, filter: blurFor(age) }}>
              <Draw frame={local} length={length} at={(word) => Math.round(timing.words[word].start * VIDEO.fps)} />
            </AbsoluteFill>
          );
        }

        const coming = enter === "cut" ? undefined : shift(enter, 1 - travel(local));
        const going = local >= length ? shift(leave, -travel(local - length)) : undefined;
        return (
          <AbsoluteFill key={i} style={{ transform: going ?? coming, overflow: "hidden" }}>
            <Draw
              frame={local}
              length={length}
              at={(word) => Math.round(timing.words[word].start * VIDEO.fps)}
            />
          </AbsoluteFill>
        );
      })}

      {/* The small sounds */}
      {plans.map(({ start, length, timing }, i) => (
        <Sounds
          key={i}
          start={start}
          cues={
            scenes[i].sounds?.({
              length,
              at: (word) => Math.round(timing.words[word].start * VIDEO.fps),
            }) ?? []
          }
        />
      ))}

      {/* Optional quiet music */}
      {script.music ? <Audio src={staticFile(`music/${script.music.file}`)} volume={script.music.volume} loop /> : null}

      {/* The voice and the captions */}
      {plans.map(({ scene, timing, start, length }) => (
        <Sequence key={scene.id} from={start} durationInFrames={length} name={`Scene ${scene.id}`}>
          <Audio src={staticFile(`audio/${script.slug}/${timing.file}`)} volume={script.voiceVolume ?? 1} />
          <Captions scene={scene} words={timing.words} frame={frame - start} size={script.captionSize} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
