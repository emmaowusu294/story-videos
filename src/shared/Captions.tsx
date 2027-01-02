// Shows the spoken words, 1 to 3 at a time, in time with the voice.
import type { FC } from "react";
import { pop } from "./motion";
import type { SceneScript, WordTime } from "./storyTypes";
import { COLORS, FONT, MIDDLE, SAFE, VIDEO } from "./theme";

const MAX_WORDS = 3;
const MAX_LETTERS = 16;
const FONT_SIZE = 88;
// Big captions must stay between the buttons of TikTok. This is how wide they can be.
const WIDEST = VIDEO.width - SAFE.right * 2;

// The same word with or without a full stop should count as equal.
const simple = (word: string) => word.toLowerCase().replace(/[^a-z0-9']/g, "");

// Put the words into small groups. A new group starts after a full stop or a comma.
const makeGroups = (words: WordTime[], hide: string[], maxLetters: number) => {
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
    if (group.length >= MAX_WORDS || letters > maxLetters) finish();
    group.push(word);
    if (/[.,?!]"?$/.test(word.text)) finish();
  }
  finish();
  return groups;
};

// "size" makes the captions of a whole story bigger (1.4 is 40% bigger).
export const Captions: FC<{ scene: SceneScript; words: WordTime[]; frame: number; size?: number }> = ({
  scene,
  words,
  frame,
  size = 1,
}) => {
  const now = frame / VIDEO.fps;
  const groups = makeGroups(words, (scene.hide ?? []).map(simple), Math.round(MAX_LETTERS / size));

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
  // One very long word gets a little smaller, so it always fits. A letter is about 0.62 wide.
  const letters = group.map((word) => word.text).join(" ").length;
  const fontSize = size > 1 ? Math.min(FONT_SIZE * size, WIDEST / (letters * 0.62)) : FONT_SIZE;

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
        fontSize={fontSize}
        stroke={COLORS.background}
        strokeWidth={20 * size}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {group.map((word, i) => (
          <tspan key={i} fill={colorOf(word.text)}>
            {(i > 0 ? " " : "") + word.text.replace(/[.,]("?)$/, "$1").replace(/^"/, "“").replace(/"$/, "”")}
          </tspan>
        ))}
      </text>
    </svg>
  );
};
