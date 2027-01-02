// Scene 9: Then one day, you look up. "What were you saying about the bird?"
// He looks up at last. But the door is open, nobody is there, and the plate is cold.
// After his words there is no sound at all.
import type { FC } from "react";
import { move } from "../../../shared/motion";
import type { SceneProps } from "../../../shared/storyTypes";
import { Home, near, Pile, Sitter } from "../home";

// The important words (we count from 0).
const LOOK = 4;
const WHAT = 6;
const BIRD = 12;

export const Scene09: FC<SceneProps> = ({ frame, length, at }) => {
  const look = at(LOOK);
  const quiet = at(BIRD) + 14; // his last word is over
  const up = move(frame, look, look + 16, 0, 1);
  const turn = move(frame, at(WHAT) - 6, at(WHAT) + 6, -1, 1); // he turns to the door
  const pan = move(frame, quiet, quiet + 30, 0, 1); // the camera turns to the door
  const down = move(frame, quiet + 52, length, 0, 1); // and then slowly to the plate
  const view = near(1.26 + frame * 0.0003 + pan * 0.04 + down * 0.3, 410 + pan * 400 + down * 80);
  return (
    <Home view={view} open={114} warm={0}>
      <Pile />
      <Sitter frame={frame} up={up} facing={turn} lit={1 - up * 0.3} />
    </Home>
  );
};
