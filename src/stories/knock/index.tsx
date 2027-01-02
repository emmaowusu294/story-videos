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
import { Scene07, sounds07 } from "./scenes/Scene07";
import { Scene08, sounds08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10, sounds10 } from "./scenes/Scene10";
import { script } from "./script";

// "enter" is how the camera travels INTO the scene. Scene 9 has no sounds: everything is silent.
const scenes: StoryScene[] = [
  { draw: Scene01, enter: "cut", sounds: sounds01 },
  { draw: Scene02, enter: "cut", sounds: sounds02 },
  { draw: Scene03, enter: "cut", sounds: sounds03 },
  { draw: Scene04, enter: "cut", sounds: sounds04 },
  { draw: Scene05, enter: "cut", sounds: sounds05 },
  { draw: Scene06, enter: "cut", sounds: sounds06 },
  { draw: Scene07, enter: "cut", sounds: sounds07 },
  { draw: Scene08, enter: "cut", sounds: sounds08 },
  { draw: Scene09, enter: "cut" },
  { draw: Scene10, enter: "cut", sounds: sounds10 },
];

export const KnockStory: FC<StoryProps> = ({ timings }) => <Story script={script} scenes={scenes} timings={timings} />;
