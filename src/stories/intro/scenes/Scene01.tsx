// Scene 1: "You replayed that conversation all night. They forgot it by lunch."
// Speech bubbles spin around him in bed, faster and faster.
// Then a hard cut: the other person is happily eating lunch.
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { Burst } from "../../../shared/effects/Impact";
import { punch, shake } from "../../../shared/effects/shake";
import { move, pop } from "../../../shared/motion";
import { shoulderOf } from "../../../shared/pose";
import type { Pose } from "../../../shared/pose";
import { SpeechBubble } from "../../../shared/props/SpeechBubble";
import { Floor, Sun } from "../../../shared/Scenery";
import { StickMan } from "../../../shared/StickMan";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, GROUND } from "../../../shared/theme";
import { beat, DigitalClock } from "../parts";

// The cut to lunch is on the word "They" (word number 6, because we count from 0).
const THEY = 6;

export const Scene01: FC<SceneProps> = ({ frame, at }) => {
  const cut = at(THEY);
  return frame < cut ? <Night frame={frame} cut={cut} /> : <Lunch frame={frame - cut} />;
};

// ---------- Night: we look down at his bed ----------

// "born" is the beat when a bubble pops up. The first three are there from the start.
const BUBBLES = [
  { text: "you too!", width: 320, born: -2 },
  { text: "umm...", width: 270, born: 1 },
  { text: "why??", width: 250, born: -2 },
  { text: "haha", width: 240, born: 2 },
  { text: "wait, what?", width: 410, born: -2 },
  { text: "NOOO", width: 270, born: 3 },
];

// The time on the clock. It jumps forward on every beat: the night flies by.
const TIMES = ["1:12", "2:37", "3:58", "5:24"];

// How far the bubbles have turned. The speed itself grows, so they spin faster and faster.
const turn = (frame: number) => 0.5 + frame * 0.035 + frame * frame * 0.0021;

const Night: FC<{ frame: number; cut: number }> = ({ frame, cut }) => {
  const speed = turn(frame) - turn(frame - 1);
  const head = { x: 540 + Math.sin(frame * 1.7) * speed * 26, y: 800 };
  const now = Math.min(Math.floor((frame + 0.5) / beat(1)), 3);
  // Just before the cut, the camera dives into his head.
  const dive = move(frame, beat(3.5), cut, 0, 1);
  const zoom = move(frame, 0, cut, 1, 1.16) + punch(frame, [beat(1), beat(2), beat(3)], 0.05) + dive * 0.8;
  return (
    <>
      <Camera zoom={zoom} x={540} y={895 - dive * 20} tilt={Math.sin(frame / 9) * (1 + speed * 12)} glow={{ x: 540, y: 820, size: 700 }}>
        {/* Bed and pillow */}
        <rect x={255} y={560} width={570} height={1500} rx={50} fill={COLORS.inside} stroke={COLORS.quiet} strokeWidth={12} />
        <rect x={345} y={645} width={390} height={270} rx={60} fill={COLORS.near} stroke={COLORS.quiet} strokeWidth={10} />
        {/* Body and head. He holds his head with both hands. */}
        <g stroke={COLORS.line} strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 540 890 V 1100" />
          <circle cx={head.x} cy={head.y} r={70} fill={COLORS.inside} strokeWidth={22} />
          <path d={`M 540 935 L 412 905 L ${head.x - 78} ${head.y + 8}`} />
          <path d={`M 540 935 L 668 905 L ${head.x + 78} ${head.y + 8}`} />
        </g>
        <path d="M 508 893 Q 540 912 572 893" stroke={COLORS.scarf} strokeWidth={33} strokeLinecap="round" fill="none" />
        {/* Blanket, with the shape of his restless legs */}
        <path d="M 255 1010 Q 540 975 825 1010 V 2100 H 255 Z" fill={COLORS.near} stroke={COLORS.line} strokeWidth={12} strokeLinejoin="round" />
        <path
          d={`M 500 1110 Q ${470 + Math.sin(frame / 3) * 26} 1190 490 1290 M 580 1110 Q ${610 + Math.cos(frame / 3.4) * 26} 1190 590 1290`}
          stroke={COLORS.quiet} strokeWidth={10} strokeLinecap="round" fill="none"
        />

        {/* The bubbles. Pale copies behind them show the speed. */}
        {BUBBLES.map(({ text, width, born }, i) => {
          const size = 0.66 * pop(frame, beat(born));
          const place = (late: number) => {
            const angle = turn(frame - late) + (i * Math.PI * 2) / BUBBLES.length;
            const near = 1 - dive * 0.6; // at the end they fly towards his head
            return { x: 540 + Math.cos(angle) * 262 * near, y: 815 + Math.sin(angle) * 315 * near };
          };
          const main = place(0);
          return (
            <g key={text}>
              {[1.5, 1, 0.5].map((late) => {
                const p = place(late);
                return (
                  <rect key={late} x={p.x - (width * size) / 2} y={p.y - 67 * size} width={width * size} height={134 * size}
                    rx={50 * size} fill={COLORS.line} opacity={Math.min(speed * 0.55, 0.16)} />
                );
              })}
              {/* The zero point of a bubble is its tail, so we move it to the middle. */}
              <SpeechBubble x={main.x - (width / 2 - 60) * size} y={main.y + 129 * size} width={width} text={text} scale={size} />
            </g>
          );
        })}
      </Camera>
      <DigitalClock time={TIMES[now]} frame={frame} changed={now === 0 ? -10 : beat(now)} />
    </>
  );
};

// ---------- Lunch ----------

const PERSON = { x: 350, size: 1.6 };

const Lunch: FC<{ frame: number }> = ({ frame }) => {
  const now = Math.floor((frame + 0.5) / beat(1)); // 0, 1 or 2
  const inBeat = frame - beat(now);
  // A bite on every beat: the sandwich goes to the mouth and then down a little.
  const up = move(inBeat, 6, 15, 0, 1) + move(inBeat, 0, 6, 1, 0);
  const bob = Math.abs(Math.sin((frame / beat(1)) * Math.PI)) * 8; // a happy little dance
  const base: Pose = {
    hip: { x: 0, y: -138 - bob * 0.4 },
    lean: 6 + up * 3,
    head: 4 + Math.sin((frame / beat(2)) * Math.PI * 2) * 9,
    // His feet swing like the feet of a child on a high chair.
    feet: [
      { x: 92 + Math.sin(frame / 4) * 16, y: -6 },
      { x: 66 - Math.sin(frame / 4) * 16, y: -6 },
    ],
    hands: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
  };
  const shoulder = shoulderOf(base);
  const hand = { x: shoulder.x + 112 - up * 4, y: shoulder.y + 62 - up * 72 };
  const pose: Pose = { ...base, hands: [hand, { x: hand.x + 10, y: hand.y + 8 }] };
  const mouth = { x: PERSON.x + (hand.x - 4) * PERSON.size, y: GROUND + (hand.y - 20) * PERSON.size };
  const bump = shake(frame, [[0, 10]]);
  return (
    <>
      <Camera
        zoom={1.02 + punch(frame, [0], 0.16) + punch(frame, [beat(1), beat(2)], 0.045)}
        x={540 + bump.x} y={930 + bump.y}
        glow={{ x: 700, y: 620, size: 820, color: COLORS.dawn, strength: 0.5 }}
      >
        {/* A window with the midday sun */}
        <rect x={600} y={430} width={300} height={300} rx={22} fill={COLORS.near} stroke={COLORS.line} strokeWidth={11} />
        <Sun x={750} y={580} size={62} />
        <Floor />
        {/* Chair */}
        <g stroke={COLORS.quiet} strokeLinecap="round" strokeWidth={14}>
          <path d={`M 300 975 L 282 ${GROUND - 8} M 388 975 L 406 ${GROUND - 8} M 282 972 V 760`} />
          <line x1={282} x2={410} y1={972} y2={972} strokeWidth={22} />
        </g>
        <StickMan pose={pose} x={PERSON.x} y={GROUND} size={PERSON.size} scarf={false} holding={<Sandwich bites={now} />} />
        {/* Table with a plate and a cup */}
        <g stroke={COLORS.line} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M 640 985 V ${GROUND - 6} M 890 985 V ${GROUND - 6}`} strokeWidth={14} />
          <line x1={590} x2={930} y1={978} y2={978} strokeWidth={22} />
          <path d="M 640 950 H 770" strokeWidth={13} />
          <path d="M 822 880 H 882 L 874 960 H 830 Z" fill={COLORS.quiet} strokeWidth={10} />
        </g>
        {/* Crumbs fly on every bite. */}
        {[0, 1, 2].map((n) => (
          <Burst key={n} x={mouth.x} y={mouth.y} frame={frame} start={beat(n)} count={9} speed={13} size={9} color={COLORS.dawn} seed={n * 7 + 3} />
        ))}
        {/* Happy music notes */}
        {[0, 1, 2].map((n) => (
          <Note key={n} x={185 + n * 58} y={570 - (n % 2) * 75} age={frame - beat(n * 0.75) - 3} tilt={n % 2 ? 14 : -12} />
        ))}
      </Camera>
      <DigitalClock time="12:30" frame={frame} changed={0} />
    </>
  );
};

// A sandwich in his hand. Every bite takes a round piece away.
const Sandwich: FC<{ bites: number }> = ({ bites }) => (
  <g transform="translate(6 -22) rotate(-8)">
    <mask id="bites">
      <rect x={-60} y={-60} width={130} height={110} fill="white" />
      {Array.from({ length: bites + 1 }, (_, i) => (
        <circle key={i} cx={-44 + i * 13} cy={-20 + (i % 2) * 14} r={20} fill="black" />
      ))}
    </mask>
    <g mask="url(#bites)">
      <rect x={-46} y={-34} width={96} height={22} rx={10} fill={COLORS.dawn} />
      <rect x={-50} y={-14} width={104} height={10} rx={5} fill={COLORS.line} />
      <rect x={-46} y={-4} width={96} height={20} rx={9} fill={COLORS.dawn} />
    </g>
  </g>
);

// One music note that floats up.
const Note: FC<{ x: number; y: number; age: number; tilt: number }> = ({ x, y, age, tilt }) =>
  age < 0 ? null : (
    <g transform={`translate(${x} ${y - age * 1.6}) rotate(${tilt}) scale(${pop(age, 0)})`} stroke={COLORS.line} strokeWidth={9} strokeLinecap="round" fill="none">
      <ellipse cx={-10} cy={22} rx={12} ry={9} fill={COLORS.line} />
      <path d="M 2 20 V -34 Q 10 -14 28 -12" />
    </g>
  );

export const sounds01: SceneSounds = ({ at }) => [
  // A pop for every new bubble
  { sound: "pop", frame: 0, volume: 0.22 },
  { sound: "pop", frame: beat(1), volume: 0.22 },
  { sound: "pop", frame: beat(2), volume: 0.24 },
  { sound: "pop", frame: beat(3), volume: 0.26 },
  // The camera dives into his head
  { sound: "whoosh", frame: beat(3.5) - 1, volume: 0.3 },
  { sound: "thud", frame: at(THEY), volume: 0.3 },
  // Small crunchy bites
  { sound: "key-3", frame: at(THEY) + beat(1), volume: 0.2 },
  { sound: "key-1", frame: at(THEY) + beat(2), volume: 0.2 },
];
