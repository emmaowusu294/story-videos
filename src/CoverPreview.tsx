// One picture to check the covers: cropped to 3:4, like in the TikTok profile grid.
// First at full size, and below that at 120 px wide.
import type { FC } from "react";
import { AbsoluteFill, Img } from "remotion";
import { COVER } from "./shared/Cover";
import { FONT } from "./shared/theme";

// The finished PNG files come from tools/cover.mjs.
export type CoverPreviewProps = { pictures: string[]; small?: boolean };

// One cover in the grid. TikTok shows the number of views in the corner.
const Crop: FC<{ src: string; width: number }> = ({ src, width }) => {
  const scale = width / COVER.width;
  return (
    <div style={{ position: "relative", width, height: (width * 4) / 3, overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", left: 0, top: -240 * scale, width, height: COVER.height * scale }} />
      <div style={{ position: "absolute", left: 54 * scale, bottom: 30 * scale, color: "white", fontFamily: FONT, fontSize: 64 * scale }}>▷ 0</div>
    </div>
  );
};

const Row: FC<{ pictures: string[]; width: number }> = ({ pictures, width }) => (
  <div style={{ display: "flex", gap: Math.max(2, width / 180) }}>
    {pictures.map((src, i) => (
      <Crop key={i} src={src} width={width} />
    ))}
  </div>
);

export const CoverPreview: FC<CoverPreviewProps> = ({ pictures, small = false }) =>
  small ? (
    // Only the tiny grid, in its real size
    <AbsoluteFill style={{ background: "#FFFFFF", padding: 10 }}>
      <Row pictures={pictures} width={120} />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#FFFFFF", padding: 40, gap: 40 }}>
      <Row pictures={pictures} width={1080} />
      <Row pictures={pictures} width={120} />
    </AbsoluteFill>
  );
