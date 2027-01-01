// Shows the spoken words, 1 to 3 at a time, in time with the voice.
import type { FC } from "react";
import { pop } from "./motion";
import type { SceneScript, WordTime } from "./storyTypes";
import { COLORS, FONT, MIDDLE, SAFE, VIDEO } from "./theme";

const MAX_WORDS = 3;
const MAX_LETTERS = 16;

// The same word with or without a full stop should count as equal.
const simple = (word: string) => word.toLowerCase().replace(/[^a-z0-9']/g, "");

// Put the words into small groups. A new group starts after a full stop or a comma.
const makeGroups = (words: WordTime[], hide: string[]) => {
  const groups: WordTime[][] = [];
  let group: WordTime[] = [];
  const finish = () => {
    if (group.length > 0) groups.push(group);
    group = [];
  };
  for (const word of words) {
    // Hidden words are already big on the screen.
    if (hide.includes(simple(word.text))) {
      finish();
      continue;
    }
    const letters = [...group, word].map((w) => w.text).join(" ").length;
    if (group.length >= MAX_WORDS || letters > MAX_LETTERS) finish();
    group.push(word);
    if (/[.,?!]$/.test(word.text)) finish();
  }
  finish();
  return groups;
};

export const Captions: FC<{ scene: SceneScript; words: WordTime[]; frame: number }> = ({
  scene,
  words,
  frame,
}) => {
  const now = frame / VIDEO.fps;
  const groups = makeGroups(words, (scene.hide ?? []).map(simple));

  // Find the group that is being spoken now.
  const index = groups.findLastIndex((group) => group[0].start <= now + 0.02);
  if (index < 0) return null;
  const group = groups[index];
  // Keep it on screen for a short moment after its last word.
  if (now > group[group.length - 1].end + 0.45) return null;

  const colorOf = (word: string) => {
    if (scene.orange?.map(simple).includes(simple(word))) return COLORS.leak;
    if (scene.blue?.map(simple).includes(simple(word))) return COLORS.water;
    return COLORS.line;
  };

  const start = Math.round(group[0].start * VIDEO.fps);
  const scale = 0.85 + 0.15 * pop(frame, start);

  return (
    <svg
      viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <text
        // The captions stay just above TikTok's own text at the bottom.
        transform={`translate(${MIDDLE} ${VIDEO.height - SAFE.bottom - 70}) scale(${scale})`}
        textAnchor="middle"
        fontFamily={FONT}
        fontSize={88}
        stroke={COLORS.background}
        strokeWidth={20}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {group.map((word, i) => (
          <tspan key={i} fill={colorOf(word.text)}>
            {(i > 0 ? " " : "") + word.text.replace(/[.,]$/, "")}
          </tspan>
        ))}
      </text>
    </svg>
  );
};
