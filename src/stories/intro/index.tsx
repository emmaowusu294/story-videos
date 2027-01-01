// Joins the script, the scenes and the camera movement between them.
import type { FC } from "react";
import { Story } from "../../shared/Story";
import type { StoryProps } from "../../shared/Story";
import type { StoryScene } from "../../shared/storyTypes";
import { Scene01, sounds01 } from "./scenes/Scene01";
import { Scene02, sounds02 } from "./scenes/Scene02";
import { Scene03, sounds03 } from "./scenes/Scene03";
import { Scene04, sounds04 } from "./scenes/Scene04";
import { Scene05, sounds05 } from "./scenes/Scene05";
import { Scene06, sounds06 } from "./scenes/Scene06";
import { script } from "./script";

// "enter" is how the camera travels INTO the scene.
const scenes: StoryScene[] = [
  { draw: Scene01, enter: "cut", sounds: sounds01 },
  { draw: Scene02, enter: "whip", sounds: sounds02 },
  { draw: Scene03, enter: "whip", sounds: sounds03 },
  { draw: Scene04, enter: "cut", sounds: sounds04 },
  { draw: Scene05, enter: "cut", sounds: sounds05 }, // it goes on with the same quiet picture
  { draw: Scene06, enter: "whip", sounds: sounds06 },
];

export const IntroStory: FC<StoryProps> = ({ timings }) => (
  <Story script={script} scenes={scenes} timings={timings} />
);
