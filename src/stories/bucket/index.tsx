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
import { Scene09, sounds09 } from "./scenes/Scene09";
import { Scene10, sounds10 } from "./scenes/Scene10";
import { Scene11, sounds11 } from "./scenes/Scene11";
import { Scene12, sounds12 } from "./scenes/Scene12";
import { Scene13, sounds13 } from "./scenes/Scene13";
import { Scene14, sounds14 } from "./scenes/Scene14";
import { Scene15 } from "./scenes/Scene15";
import { Scene16 } from "./scenes/Scene16";
import { script } from "./script";

// "enter" is how the camera travels INTO the scene.
const scenes: StoryScene[] = [
  { draw: Scene01, enter: "cut", sounds: sounds01 },
  { draw: Scene02, enter: "side", sounds: sounds02 },
  { draw: Scene03, enter: "side", sounds: sounds03 },
  { draw: Scene04, enter: "cut", sounds: sounds04 },
  { draw: Scene05, enter: "side", sounds: sounds05 },
  { draw: Scene06, enter: "down", sounds: sounds06 }, // we follow the drop
  { draw: Scene07, enter: "side", sounds: sounds07 },
  { draw: Scene08, enter: "down", sounds: sounds08 }, // we follow the pouring water
  { draw: Scene09, enter: "side", sounds: sounds09 },
  { draw: Scene10, enter: "down", sounds: sounds10 }, // we follow the dripping page
  { draw: Scene11, enter: "down", sounds: sounds11 },
  { draw: Scene12, enter: "side", sounds: sounds12 },
  { draw: Scene13, enter: "cut", sounds: sounds13 },
  { draw: Scene14, enter: "side", sounds: sounds14 },
  { draw: Scene15, enter: "side" },
  { draw: Scene16, enter: "side" },
];

export const BucketStory: FC<StoryProps> = ({ timings }) => (
  <Story script={script} scenes={scenes} timings={timings} />
);
