// The list of all videos in this project. Each story gets one <Composition>.
import { AbsoluteFill, Composition } from "remotion";
import "./shared/font";
import { COLORS, FONT, VIDEO } from "./shared/theme";

// A simple card, only to prove that the setup works. The real scenes replace it.
const SetupCard = () => (
  <AbsoluteFill
    style={{
      background: COLORS.background,
      color: COLORS.line,
      fontFamily: FONT,
      fontSize: 120,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    The Bucket
  </AbsoluteFill>
);

export const Root = () => (
  <Composition
    id="the-bucket"
    component={SetupCard}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={30}
  />
);
