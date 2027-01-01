// Settings for the Remotion command line (preview and render).
import { Config } from "@remotion/cli/config";

// The first file Remotion opens.
Config.setEntryPoint("src/index.ts");

// H.264 is the video format TikTok likes best.
Config.setCodec("h264");

// Replace the old video when we render again.
Config.setOverwriteOutput(true);

// The normal colour standard for video, so the colours look the same on every phone.
Config.setColorSpace("bt709");
