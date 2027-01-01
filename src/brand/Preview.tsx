// One picture to check the brand images: cropped and small, as TikTok shows them.
import type { FC, ReactNode } from "react";
import { AbsoluteFill, Img } from "remotion";
import { FONT } from "../shared/theme";

// The finished PNG files come from tools/brand.mjs.
export type PreviewProps = { avatar: string; banner: string };

const Round: FC<{ src: string; size: number }> = ({ src, size }) => (
  <Img src={src} style={{ width: size, height: size, borderRadius: "50%", display: "block" }} />
);

const Label: FC<{ children: ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT, fontSize: 26, color: "#555", margin: "0 0 14px" }}>{children}</div>
);

// The middle third of the banner.
const Strip: FC<{ src: string; photo?: string }> = ({ src, photo }) => (
  <div style={{ position: "relative", width: 1440, height: 270, overflow: "hidden" }}>
    <Img src={src} style={{ position: "absolute", width: 1440, top: -270, left: 0 }} />
    {photo ? (
      <div style={{ position: "absolute", left: 645, top: 60 }}>
        <Round src={photo} size={150} />
      </div>
    ) : null}
  </div>
);

export const Preview: FC<PreviewProps> = ({ avatar, banner }) => (
  <AbsoluteFill style={{ background: "#FFFFFF", padding: 80 }}>
    <Label>Profile picture at 200 px and 50 px</Label>
    {/* TikTok has a light and a dark mode, so we check both. */}
    <div style={{ display: "flex", marginBottom: 50 }}>
      {["#F1F1F2", "#000000"].map((background) => (
        <div key={background} style={{ background, display: "flex", alignItems: "center", gap: 90, padding: "30px 190px" }}>
          <Round src={avatar} size={200} />
          <Round src={avatar} size={50} />
        </div>
      ))}
    </div>
    <Label>Banner, middle third</Label>
    <Strip src={banner} />
    <div style={{ height: 40 }} />
    <Label>Banner with a photo in the centre</Label>
    <Strip src={banner} photo={avatar} />
  </AbsoluteFill>
);
