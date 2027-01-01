// The covers (thumbnails) for TikTok. This file has everything that is the SAME on every cover:
// the dark background, the glow, the title, the question mark and the safe area.
// The big picture of each cover is in its own story folder, in "cover.tsx".
import { useEffect, useId, useState } from "react";
import type { FC, ReactNode } from "react";
import { useDelayRender } from "remotion";
import { fontReady } from "./font";
import { COLORS, FONT } from "./theme";

export const COVER = { width: 1080, height: 1920 };

// The profile grid only shows the middle 1080 x 1440 (from 240 to 1680).
// We stay a little away from those edges, too. At the bottom we leave more space,
// because TikTok writes the number of views there.
export const COVER_SAFE = { left: 85, right: 995, top: 325, bottom: 1545 };

// The glow shows the topic of the video.
export const TOPICS = {
  mind: "#3D6BFF", // blue
  love: "#F0569B", // pink, also for friendship
  habits: "#27B56B", // green
  lessons: "#E3A92F", // gold
};

export type CoverInfo = {
  title: string[]; // 1 or 2 lines, together 2 to 4 words
  topic: keyof typeof TOPICS;
  glow: { x: number; y: number; size: number }; // where the light is
  Picture: FC; // the big picture of this story
};

// The biggest letters we use, and the space between the two lines.
const BIGGEST = 235;
const GAP = 42;
// Capital letters are about 0.7 times as tall as the font size.
const CAPITAL = 0.7;

// Measures how wide a text is when the font size is 100.
const widthOf = (text: string) => {
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) return text.length * 70;
  pen.font = `100px "${FONT}"`;
  return pen.measureText(text).width;
};

// Every line gets as big as possible, so we can read it when the cover is tiny.
const Title: FC<{ lines: string[] }> = ({ lines }) => {
  const space = COVER_SAFE.right - COVER_SAFE.left;
  const sizes = lines.map((line) => Math.min(BIGGEST, (space / widthOf(line)) * 100));
  // We start with the last line and go up.
  let y = COVER_SAFE.bottom;
  const places = sizes.map(() => 0);
  for (let i = lines.length - 1; i >= 0; i--) {
    places[i] = y;
    y -= sizes[i] * CAPITAL + GAP;
  }
  return (
    <g fontFamily={FONT} textAnchor="middle" fill={COLORS.line} stroke={COLORS.background} strokeWidth={34} strokeLinejoin="round" paintOrder="stroke">
      {lines.map((line, i) => (
        <text key={line} x={COVER.width / 2} y={places[i]} fontSize={sizes[i]}>
          {line}
        </text>
      ))}
    </g>
  );
};

// A dark edge around a figure, so it stays clear when other things are behind it.
// "light" makes it darker (1 is normal), for people who are less important.
export const Edge: FC<{ children: ReactNode; size?: number; light?: number }> = ({ children, size = 9, light = 1 }) => {
  const id = `edge-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // Less red and green than blue, so the shadow looks like night and not like mud.
  const [red, green, blue] = light === 1 ? [1, 1, 1] : [light * 0.9, light, Math.min(1, light * 1.35)];
  return (
    <g filter={`url(#${id})`}>
      <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
        {/* Make the shape fatter, paint it dark, and put the real shape on top. */}
        <feMorphology in="SourceAlpha" operator="dilate" radius={size} result="fat" />
        <feFlood floodColor={COLORS.background} />
        <feComposite in2="fat" operator="in" result="dark" />
        <feMerge>
          <feMergeNode in="dark" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
        <feColorMatrix values={`${red} 0 0 0 0  0 ${green} 0 0 0  0 0 ${blue} 0 0  0 0 0 1 0`} />
      </filter>
      {children}
    </g>
  );
};

export const Cover: FC<{ cover: CoverInfo }> = ({ cover }) => {
  // Wait for the font, because we need it to measure the title.
  const { delayRender, continueRender } = useDelayRender();
  const [waiting] = useState(() => delayRender("Loading the font for the cover"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontReady.then(() => {
      setReady(true);
      continueRender(waiting);
    });
  }, [continueRender, waiting]);

  const { title, topic, glow, Picture } = cover;
  return (
    <svg viewBox={`0 0 ${COVER.width} ${COVER.height}`} width={COVER.width} height={COVER.height}>
      <defs>
        {/* The coloured light */}
        <radialGradient id="cover-glow">
          <stop offset="0%" stopColor={TOPICS[topic]} stopOpacity={0.85} />
          <stop offset="45%" stopColor={TOPICS[topic]} stopOpacity={0.4} />
          <stop offset="100%" stopColor={TOPICS[topic]} stopOpacity={0} />
        </radialGradient>
        {/* Darkness behind the title */}
        <linearGradient id="cover-dark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={COLORS.background} stopOpacity={0} />
          <stop offset="32%" stopColor={COLORS.background} stopOpacity={0.88} />
          <stop offset="52%" stopColor={COLORS.background} stopOpacity={1} />
        </linearGradient>
      </defs>

      <rect width={COVER.width} height={COVER.height} fill={COLORS.background} />
      <circle cx={glow.x} cy={glow.y} r={glow.size} fill="url(#cover-glow)" />
      <Picture />
      <rect y={1110} width={COVER.width} height={COVER.height - 1110} fill="url(#cover-dark)" />

      {/* The question mark of the channel */}
      <text x={COVER_SAFE.left - 4} y={COVER_SAFE.top + 134} fontFamily={FONT} fontSize={190} fill={COLORS.water}
        stroke={COLORS.background} strokeWidth={24} strokeLinejoin="round" paintOrder="stroke">
        ?
      </text>
      {ready ? <Title lines={title} /> : null}
    </svg>
  );
};
