// Scene 4: "They weren't asking about the bird. They were asking, 'Are you there?'"
// The bubble with the bird turns into a letter. It opens, and inside we read the real question.
import { useId } from "react";
import type { FC } from "react";
import { Camera } from "../../../shared/Camera";
import { move, pop, settle, sway } from "../../../shared/motion";
import type { SceneProps, SceneSounds } from "../../../shared/storyTypes";
import { COLORS, FONT } from "../../../shared/theme";
import { Home, near, Sitter } from "../home";
import { beat, Bird, Glow, Her, pointing, SIDES } from "../parts";

// The important words (we count from 0).
const THEY = 6;
const ARE = 9;

const BOX = { x: 540, top: 392, width: 620, height: 240 }; // the bubble, and later the envelope

export const Scene04: FC<SceneProps> = ({ frame, length, at }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fold = move(frame, at(THEY) - 8, at(THEY) + 4, 0, 1); // the bubble turns into an envelope
  const open = move(frame, at(THEY) + 6, at(THEY) + 16, 0, 1); // the envelope opens
  const out = settle(frame, at(THEY) + 16); // the letter comes out
  const hop = Math.abs(Math.sin(frame * 0.24)) * 16 * (1 - fold);
  const view = near(0.8 - move(frame, 0, 40, 0, 0.03) + move(frame, 60, length, 0, 0.01));

  const left = BOX.x - BOX.width / 2;
  const right = BOX.x + BOX.width / 2;
  const bottom = BOX.top + BOX.height;
  const middle = BOX.top + BOX.height * 0.56;
  const words = [{ text: "ARE", x: 412, y: 312 }, { text: "YOU", x: 666, y: 312 }, { text: "THERE?", x: 540, y: 424 }];
  return (
    <>
      <Home view={view} open={114}>
        <Her pose={pointing(frame, 0.25, 12)} x={800} y={1252} size={1.5} facing={-1} frame={frame} glow={0.9} />
        <Sitter frame={frame} />
      </Home>
      <Camera y={960 + sway(frame, 3, 5)}>
        <rect x={-100} y={-100} width={1280} height={2200} fill={COLORS.background} opacity={0.35 * out} />
        <Glow x={540} y={450} size={560} color={SIDES.pink} strength={0.3 + 0.35 * out} />
        {/* The tail of the bubble goes to her. */}
        <path d={`M ${640} ${bottom - 30} L ${748 - fold * 60} ${bottom + 44 - fold * 90} L ${728} ${bottom - 30} Z`} fill={COLORS.line} opacity={1 - fold} />
        {/* The flap at the back, when the envelope is open */}
        {open > 0.5 ? (
          <path d={`M ${left + 8} ${BOX.top + 6} L ${BOX.x} ${BOX.top - (open - 0.5) * 2 * 150} L ${right - 8} ${BOX.top + 6} Z`} fill="#CFC8B8" stroke={COLORS.quiet} strokeWidth={6} strokeLinejoin="round" />
        ) : null}
        <rect x={left} y={BOX.top} width={BOX.width} height={BOX.height} rx={96 - fold * 82} fill={fold > 0.5 ? "#CFC8B8" : COLORS.line} />
        {/* The letter. It never comes out at the bottom of the envelope. */}
        <clipPath id={`pocket-${id}`}><rect x={0} y={-100} width={1080} height={bottom + 92} /></clipPath>
        {out > 0.01 ? (
          <g clipPath={`url(#pocket-${id})`}><g transform={`translate(0 ${(1 - out) * 200})`}>
            <rect x={260} y={200} width={560} height={405} rx={12} fill="#FFFDF6" />
            <g fontFamily={FONT} fontSize={108} textAnchor="middle" fill="#D9437F">
              {words.map(({ text, x, y }, i) => (
                <text key={text} transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * pop(frame, at(ARE + i) - 2)})`} opacity={move(frame, at(ARE + i) - 3, at(ARE + i) + 4, 0, 1)}>{text}</text>
              ))}
            </g>
          </g></g>
        ) : null}
        {/* The front of the envelope */}
        {fold > 0 ? (
          <g opacity={fold} strokeLinejoin="round">
            <path d={`M ${left} ${BOX.top + 12} L ${BOX.x} ${middle + 50} L ${right} ${BOX.top + 12} V ${bottom - 14} Q ${right} ${bottom} ${right - 14} ${bottom} H ${left + 14} Q ${left} ${bottom} ${left} ${bottom - 14} Z`}
              fill={COLORS.line} stroke={COLORS.quiet} strokeWidth={6} />
            <path d={`M ${left + 8} ${bottom - 8} L ${BOX.x - 70} ${middle + 6} M ${right - 8} ${bottom - 8} L ${BOX.x + 70} ${middle + 6}`} stroke={COLORS.quiet} strokeWidth={6} />
            {open <= 0.5 ? (
              <path d={`M ${left + 8} ${BOX.top + 6} L ${BOX.x} ${BOX.top + (0.5 - open) * 2 * 170} L ${right - 8} ${BOX.top + 6} Z`} fill={COLORS.line} stroke={COLORS.quiet} strokeWidth={6} />
            ) : null}
          </g>
        ) : null}
        {/* The bird flies away when the bubble closes. */}
        {fold < 1 ? (
          <g opacity={1 - fold}>
            <Bird x={BOX.x - 6 + fold * 40} y={bottom - 42 - hop - fold * 90} size={1.75 - fold * 0.7} flap={fold > 0 ? 0.6 + Math.sin(frame) * 0.5 : 0} nod={sway(frame, 0.7, 8)} />
          </g>
        ) : null}
      </Camera>
    </>
  );
};

export const sounds04: SceneSounds = ({ at }) => [
  { sound: "knock", frame: 0, volume: 0.17 },
  { sound: "knock", frame: beat(0.5), volume: 0.15 },
  { sound: "bird", frame: 14, volume: 0.05 },
  { sound: "paper", frame: at(THEY) - 6, volume: 0.1 },
  { sound: "paper", frame: at(THEY) + 14, volume: 0.13 },
];
