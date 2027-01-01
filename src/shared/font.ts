// Loads the Poppins font from our own project, so it works without internet.
import { continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./theme";

// Tell Remotion to wait, so no frame is drawn before the font is ready.
const waiting = delayRender("Loading the font");

const font = new FontFace(
  FONT,
  `url("${staticFile("fonts/Poppins-ExtraBold.ttf")}") format("truetype")`,
);

font.load().then(() => {
  document.fonts.add(font);
  continueRender(waiting);
});
